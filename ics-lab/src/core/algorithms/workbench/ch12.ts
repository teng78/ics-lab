import { choice, displayNumber, range, type Models, type Result, type LockStep } from './model';

type Rows = NonNullable<Result['table']>['rows'];
const ms = (time:number) => displayNumber(time,4)+' ms';

// Each word fixes the next actor, preserving R → I → W within that actor.
function interleavings(a:number,b:number):string[] {
  if (!a || !b) return ['A'.repeat(a)+'B'.repeat(b)];
  return [...interleavings(a-1,b).map(t=>'A'+t), ...interleavings(a,b-1).map(t=>'B'+t)];
}
const orders = interleavings(3,3);
function counterTrace(order:string, initial:number) {
  const reg:(number | undefined)[] = [undefined, undefined];
  const pc = [0,0];
  let count = initial;
  const rows:Rows = [];
  for (const actor of order) {
    const id = actor==='A' ? 0 : 1;
    const action = pc[id]++;
    if (action===0) reg[id] = count;
    if (action===1) reg[id] = reg[id]!+1;
    if (action===2) count = reg[id]!;
    rows.push([rows.length+1, actor, ['R 读取','I 加一','W 写回'][action], reg[0]??'—', reg[1]??'—', count]);
  }
  return {count, rows};
}

export const ch12: Models = {
  '12.1': {
    assumptions: '两个独立任务同时就绪，每步用 1 ms。单核从 A 开始每步轮转，双核各固定一个任务。任务都只用 CPU，忽略切换开销。',
    inputs: [range('A 的步数',2,5,5), range('B 的步数',2,5,3), choice('可用核数',['单核','双核'])],
    compute: ([a,b,dual]) => {
      const rows:Rows = [];
      const active:number[] = [];
      let leftA=a, leftB=b, turnA=true;
      while (leftA+leftB>0) {
        const runA:boolean = leftA>0 && (dual===1 || turnA || leftB===0);
        const runB = leftB>0 && (dual===1 || !runA);
        if (runA && runB) active.push(rows.length);
        if (runA) leftA--;
        if (runB) leftB--;
        const first = runA ? 'A'+(a-leftA) : dual ? '空闲' : 'B'+(b-leftB);
        const second = dual ? (runB?'B'+(b-leftB):'空闲') : '—';
        rows.push([rows.length+' → '+(rows.length+1), first, second, leftA, leftB]);
        turnA = !runA;
      }
      return {
        steps: [
          ['合计工作量',a+b+' 步',a+' 步与 '+b+' 步都要完成'],
          ['同时执行',ms(active.length),dual?'两核都忙的时段取决于较短任务':'两个任务交错推进，没有同一时隙同时执行'],
          ['全部结束',ms(rows.length),dual?'等较长的一项做完即可':'每个时隙只能完成一步'],
        ],
        caption:'A1 表示 A 的第一步，余量按时隙结束时记录',
        table:{headers:['时间 / ms','核 1','核 2','A 剩余','B 剩余'],rows,active},
        note:dual
          ? '相对单核节省 '+ms(a+b-rows.length)+'。较早完成的核空闲 '+ms(Math.abs(a-b))+'，这段时间只剩一项还在运行。'
          : 'B 第一次运行时 A 尚未完成，两项任务有并发。表中每个时隙都只有一项占用 CPU，切换再快也不会凭空多出一个核。',
      };
    },
    try:'先把两项任务调成相同步数，记下双核结果。然后只增大 A 的工作量，省下的时间变了吗？',
  },
  '12.2.1': {
    assumptions: '每个客户对应一个子进程。各子进程已关闭监听项和所有不相关的旧连接，退出时关闭自己的连接。仅统计本端已连接描述符，没有其他引用。',
    inputs: [
      range('已退出的子进程',1,4,2,'个'), range('仍在服务的子进程',0,4,1,'个'),
      choice('父进程交接后',['及时关闭 C','漏关 C'],1),
    ],
    compute: ([done,busy,leak]) => {
      const clients=done+busy;
      const rows:Rows=Array.from({length:clients},(_,i)=>{
        const child=Number(i>=done);
        return ['C'+(i+1), child?'服务中':'已退出',leak,child,leak+child];
      });
      const stale=done*leak;
      return {
        steps: [
          ['全部接入',clients+' 条连接','每次 accept 得到一条新的已连接描述符'],
          ['父进程仍持有',clients*leak,leak?'每次 fork 后都留下自己那一份':'交接后及时移除本进程的引用'],
          ['本端总引用',clients*leak+busy,'父进程留下的份数加上 '+busy+' 个在服务的子进程各一份'],
          ['服务结束仍被引用',stale+' 条',stale?'这些连接仅剩父进程的表项':'已经结束的服务没有留下连接引用'],
        ],
        caption:'逐条连接核对描述符表，标出已结束但仍被引用的连接',
        table:{headers:['连接','子进程','父进程引用','子进程引用','合计'],rows,
          active:Array.from({length:stale},(_,i)=>i)},
        note:leak
          ? '父进程留下了 '+clients+' 份多余引用。即使仍在服务的 '+busy+' 个子进程也全部退出，这些表项仍在。若后续子进程还保留继承的旧项，实际引用会更多。'
          : '父进程仍能用监听项接待新客户。子进程各自服务当前连接，退出状态还应另行回收。',
        caution:!!leak,
      };
    },
    try:'把仍在服务的子进程调到 0。只改父进程是否关闭自己的 C，观察每条连接最后一列。',
  },
  '12.2.2': {
    assumptions: '单核从 A 开始交替运行。每一步把自己的进度和当前地址空间内的总数各加一，更新完整且已同步。两个进程模式下没有共享内存，所有计数从 0 开始。',
    inputs: [
      range('已运行的时间片',1,8,3,'片'), range('每片步数',1,4,2,'步'),
      choice('执行者',['同进程两条线程','两个独立进程']),
    ],
    compute: ([slices,quantum,separate]) => {
      const local=[0,0], total=[0,0];
      const rows:Rows=[];
      for (let i=0; i<slices; i++) {
        const actor=i%2;
        const resumed=local[actor]+1;
        local[actor]+=quantum;
        total[separate?actor:0]+=quantum;
        rows.push([i+1,actor?'B':'A',resumed,local[0],local[1],separate?total.join(' / '):total[0]]);
      }
      const next=slices%2;
      return {
        steps: [
          ['切换次数',slices-1,'第一片直接启动，之后每片切换一次'],
          ['各自进度','A '+local[0]+'，B '+local[1],'对方运行时，自己的局部进度保持不变'],
          ['下一片恢复',(next?'B':'A')+' 的第 '+(local[next]+1)+' 步','从该执行者自己保留的进度继续'],
          ['恢复后可见的总数',total[separate?next:0],separate?'只看到本进程的累计值':'共享总数也包含另一线程完成的更新'],
        ],
        caption:'进度和总数是每片结束时的值，起步表示本片从第几步继续',
        table:{headers:['片','运行','起步','A 进度','B 进度',separate?'总数 A / B':'共享总数'],rows,active:[slices-1]},
        note:'所有执行者合计完成 '+slices*quantum+' 步。'+(separate
          ? '两个独立进程各自保留一份总数。若要合成一份，需要再约定通信方式。'
          : '恢复线程的程序计数器和栈并不会撤销对方已经提交的共享更新。'),
      };
    },
    try:'先看三片后 B 从哪一步继续，再切成两个进程。局部进度和可见总数分别怎样变化？',
  },
  '12.2.3': {
    assumptions: '0 ms 成功创建唯一的工作线程，两个用时都是自该时刻起的墙钟时间。若同刻完成，先计工作线程结束。忽略调用开销，只追踪工作线程的回收。分离方案在主线程收尾时先 detach 再 pthread_exit。',
    inputs: [
      range('主线程开始收尾',1,12,3,'ms'), range('工作线程所需时间',1,12,9,'ms'),
      choice('主线程的操作',['join 后返回','从 main 返回','pthread_exit','分离后退出自身']),
    ],
    compute: ([main,work,mode]) => {
      const join=mode===0, returning=mode===1, detached=mode===3;
      const wait=join ? Math.max(0,work-main) : 0;
      const end=returning ? main : Math.max(main,work);
      const cut=end<work;
      const cleanup=join?'由 join 回收':detached?'分离回收':'进程退出时清理';
      const rows:Rows=[
        [0,'主线程','创建可结合工作线程'],
        [main,'主线程',['开始 join','从 main 返回','pthread_exit 结束自身','先分离工作线程，再结束自身'][mode]],
      ];
      if (!cut) rows.splice(work<=main?1:2,0,[work,'工作线程',detached&&work>main?'正常完成，自动回收':'正常完成']);
      if (join) rows.push([end,'主线程','join 成功，随后从 main 返回']);
      rows.push([end,'进程',cut?'整个进程结束，工作中断':'所有工作已完成，进程结束']);
      return {
        steps: [
          ['主线程额外等待',ms(wait),join?'只等待工作线程尚未完成的那一段':'没有执行 join'],
          ['工作线程',cut?'提前中断':'已完成',cut?'还差 '+ms(work-end):'第 '+ms(work)+' 已经做完'],
          ['进程结束时刻',ms(end),returning?'main 返回会终止整个进程':'本次进程结束需要两方都已收尾'],
          ['工作线程资源',cleanup,detached?'分离和工作结束两个条件都满足后即可回收':join?'成功等待后完成回收':'没有安排单独的结合或分离操作'],
        ],
        caption:'按实际先后列出事件，最后一行是进程结束',
        table:{headers:['时刻 / ms','执行者','动作'],rows,active:[rows.length-1]},
        note:cut?'从 main 返回时，工作线程还有 '+ms(work-main)+' 没做完。若后续需要工作结果，先成功 join。'
          : join?'主线程可以在第 '+ms(end)+' 的 join 成功后使用结果。'
          : returning?'这次工作恰好已结束。若调大它的用时，main 返回时仍可能把它中断。'
          : detached?'分离指定了资源回收方式。主线程结束自身后不再回来取结果。'
          : 'pthread_exit 只结束调用线程，其他尚未完成的线程可以继续。主线程没有等到结果再接着执行。',
        caution:cut,
      };
    },
    try:'先让主线程用 3 ms、工作线程用 9 ms。分别尝试四种操作，再让双方同一时刻完成。',
  },
  '12.2.4': {
    assumptions: '甲、乙、丙依次接入，编号依次为 5、8、11。每次写入后才执行本轮安排的读取，读写都已同步。丙立即取单。这里只检验槽的复用，不模拟无同步 C 数据竞争。',
    inputs: [
      choice('参数存放',['共用一槽','两槽轮换','各自独立']),
      choice('甲何时读取',['甲接入后','乙接入后','丙接入后'],2),
      choice('乙何时读取',['乙接入后','丙接入后']),
    ],
    compute: ([mode,readA,readB]) => {
      const clients=['甲','乙','丙'], fds=[5,8,11];
      const readAt=[readA,readB+1,2];
      const slot=clients.map((_,i)=>i%(mode+1));
      const values:number[]=[], got:number[]=[];
      fds.forEach((fd,t)=>{
        values[slot[t]]=fd;
        readAt.forEach((when,i)=>{ if (when===t) got[i]=values[slot[i]]; });
      });
      const wrong=[0,1,2].filter(i=>got[i]!==fds[i]);
      return {
        steps: [
          ['写入槽号',slot.join(' → '),'甲乙丙依次把本次编号写到这些槽里'],
          ['甲实际读到',got[0],'读槽 '+slot[0]+' 时已接入 '+(readA+1)+' 人'],
          ['乙实际读到',got[1],'读槽 '+slot[1]+' 时已接入 '+(readB+2)+' 人'],
          ['拿错工单',wrong.length+' 人',wrong.length?'需核对 '+wrong.map(i=>clients[i]).join('、')+' 的地址':'本次所有编号都对应原请求'],
        ],
        caption:'沿工作线程拿到的地址找到读取时的最终内容',
        table:{headers:['工作者','应收编号','收到的地址','读取时机','实际读到'],
          rows:clients.map((client,i)=>[client,fds[i],'槽 '+slot[i],clients[readAt[i]]+' 接入后',got[i]]), active:wrong},
        note:wrong.length?'每次读写即使都排好了先后，也可能在读取之前被换成后一个请求。给每个未完成的请求保留独立存储，或等它确认读完再复用。'
          : mode===2?'三人使用独立对象，调整读取时刻也不会互相覆盖。':'这次读取及时。再推迟甲的读取时刻，检查共用槽能否一直保持正确。',
        caution:wrong.length>0,
      };
    },
    try:'让所有人都在丙接入后读取，先比较三种存放办法，再把甲的读取提前。',
  },
  '12.3.1': {
    assumptions: '抽象机里每次读 R、加一 I、写 W 各占一个有序事件。每条线程内部固定为 R→I→W。全程互斥时，让原计划最先读取者持锁做完三步。此模型不预测无同步 C 程序的行为。',
    inputs: [
      range('起始值',0,20,0), range('交错方案',1,orders.length,6),
      choice('保护区间',['允许交错','三步共用一把锁']), range('观察第几步',1,6,4),
    ],
    compute: ([initial,index,locked,step]) => {
      const plan=orders[index-1];
      const legal=locked?orders.filter(s=>s==='AAABBB'||s==='BBBAAA'):orders;
      const actual=locked ? legal.find(s=>s[0]===plan[0])! : plan;
      const {rows,count}=counterTrace(actual,initial);
      const lost=legal.filter(s=>counterTrace(s,initial).count<initial+2).length;
      const row=rows[step-1];
      return {
        steps: [
          ['实际先后',actual,locked?'从 '+plan+' 出发，先拿到锁的线程做完整段':'先读每个字母，再看该线程下一步该做什么'],
          ['第 '+step+' 步后内存',row[5],row[1]+' 执行 '+row[2]+'，只有 W 改共享值'],
          ['最终计数',count,'完整计入两次应为 '+(initial+2)+'，此次少了 '+(initial+2-count)],
          ['丢失更新的顺序',lost+' / '+legal.length,'只统计互不相同的读改写次序，不假定它们等概率'],
        ],
        caption:'高亮当前观察步骤，寄存器与内存均列出步骤结束后的值',
        table:{headers:['步','线程','动作','A 寄存器','B 寄存器','共享内存'],rows,active:[step-1]},
        note:count<initial+2?'两次 R 都看见了 '+initial+'，最后两次写回的是同一个 '+count+'。由于两个执行者基于同一旧值计算，后一次写覆盖了前一次更新。'
          : locked?'只有 A 先做完或 B 先做完两种次序。即使中途切换线程，另一方也要等锁，不能进入这段更新。'
          : '第二次读取已经看见第一次写回的值。这一条顺序算对了，换其他次序仍可能丢失更新。',
        caution:count<initial+2,
      };
    },
    try:'从方案 1 开始调到方案 2，观察第二次 R 发生在何时。再开启三步互斥，看看合法次序还剩几种。',
  },
  '12.3.2': {
    assumptions: '一名生产者和一名消费者各做一次，双方按同一顺序申请票和锁。先到者连续操作到完成或阻塞，再换另一人，必要时回来重试。票数表示可领取数量，已领未发为两种票之间正在转换的份数。',
    inputs: [
      range('窗口容量',1,5,3,'盘'), choice('开始状态',['空','只有一盘','满'],2),
      choice('先到者',['生产者','消费者']), choice('申请顺序',['先领票','先拿锁'],1),
    ],
    compute: ([capacity,fill,first,lockFirst]) => {
      let plates=[0,1,capacity][fill];
      const tokens=[capacity-plates,plates];
      const names=['厨师','服务员'], ticket=['空位','成品'];
      const pc=[0,0], wanted=['',''];
      let owner=-1;
      const rows:Rows=[];
      const record=(event:string)=>rows.push([event,tokens[0],tokens[1],owner<0?'空闲':names[owner],
        capacity-tokens[0]-tokens[1],plates]);
      record('开始');
      function run(id:number) {
        const peer=1-id;
        const log=(s:string)=>record(names[id]+s);
        const actions=lockFirst ? ['lock','ticket','edit','unlock','post'] : ['ticket','lock','edit','unlock','post'];
        while (pc[id]<actions.length) {
          const action=actions[pc[id]];
          if (action==='ticket') {
            if (!tokens[id]) { wanted[id]=ticket[id]+'票'; log('等'+wanted[id]); return; }
            tokens[id]--;
            log('领'+ticket[id]+'票');
          } else if (action==='lock') {
            if (owner!==-1) { wanted[id]='窗口锁'; log('等窗口锁'); return; }
            owner=id;
            log('拿锁');
          } else if (action==='edit') {
            plates+=id===0?1:-1;
            log(id===0?'放入一盘':'取走一盘');
          } else if (action==='unlock') {
            owner=-1;
            log('归还锁');
          } else {
            tokens[peer]++;
            log('发'+ticket[peer]+'票');
          }
          wanted[id]='';
          pc[id]++;
        }
      }
      run(first);
      const blocked=pc[first]<5;
      run(1-first);
      if (blocked && pc[1-first]===5) run(first);
      const stuck=pc.some(i=>i<5);
      return {
        steps: [
          ['初始票数',rows[0][1]+' 空位，'+rows[0][2]+' 成品','相加等于窗口容量 '+capacity],
          ['先到的'+names[first],blocked?'暂时阻塞':'完成操作',blocked?'没有可领的'+ticket[first]+'票':'本次既有票也能取得锁'],
          ['换'+names[1-first],stuck?'等待窗口锁':'完成操作',stuck?'对方占锁等票，自己进不去':'可进窗口操作并发布'+ticket[first]+'票'],
          ['最后状态',stuck?'死锁':'两次都完成','实物 '+plates+' 盘，空位票 '+tokens[0]+'，成品票 '+tokens[1]],
        ],
        caption:'最后一列数实际盘子，票数可能已经提前变化',
        table:{headers:['动作','空位票','成品票','窗口锁','已领未发','实物'],rows,
          active:rows.flatMap((row,i)=>String(row[0]).includes('等')?[i]:[])},
        note:stuck?names[first]+'拿着锁等'+wanted[first]+'，'+names[1-first]+'等'+wanted[1-first]+'才能进去补票。先领票再拿锁，缺票的人就不会挡住补票的人。'
          : lockFirst?'本次票数足够，先拿锁恰好能做完。把窗口设满让厨师先到，或把窗口清空让服务员先到，再检查顺序。'
          : '每行的空位票、成品票和已领未发之和始终为 '+capacity+'。操作完成后，实物数回到初值，窗口锁也已归还。',
        caution:stuck,
      };
    },
    try:'设置满窗口让厨师先来，再设置空窗口让服务员先来。检查拿锁时机怎样决定谁能补票。',
  },
  '12.3.3': {
    assumptions: '同一线程恰好发生一次嵌套调用。函数先暂存输入，若为外层就调内层，再取回自己保存的数加一。锁方案使用再次申请时阻塞的普通非递归锁。',
    inputs: [
      range('外层输入',0,20,6), range('内层输入',0,20,9),
      choice('暂存办法',['共享一格','共享格加锁','独立局部量','两个指针指向同一格','两个指针分别指向不同格']),
    ],
    compute: ([outer,inner,mode]) => {
      const locked=mode===1, independent=mode===2 || mode===4;
      const target=independent?1:0;
      const slots=[outer];
      const rows:Rows=[['外层写入',outer,'—','等待内层返回']];
      if (locked) {
        rows.push(['内层申请同一把锁',outer,'—','等待外层解锁']);
      } else {
        slots[target]=inner;
        rows.push(['内层写入',slots[0],slots[1]??'—','使用第 '+(target+1)+' 格']);
        rows.push(['内层返回',slots[0],slots[1]??'—',slots[target]+1]);
        rows.push(['外层取回并返回',slots[0],slots[1]??'—',slots[0]+1]);
      }
      const hidden=!locked && !independent && outer===inner;
      return {
        steps: [
          ['外层目标结果',outer+1,'按外层自己的输入加一'],
          ['内层使用',locked?'拿不到锁':'第 '+(target+1)+' 格',independent?'有自己的工作区':'要访问外层正在使用的工作区'],
          ['外层实际结果',locked?'无法返回':slots[0]+1,locked?'外层要等内层结束才能解锁':'外层最后读到 '+slots[0]+' 再加一'],
          ['本次判定',locked?'自锁':independent?'互不覆盖':hidden?'数值碰巧相同':'结果被改写',
            independent?'修改内层输入也不影响外层':'外层调用尚未完成时又进入同一函数'],
        ],
        caption:'两层依次写入，用返回前读到的值计算结果',
        table:{headers:['事件','第 1 格','第 2 格','结果或状态'],rows,active:[rows.length-1]},
        note:locked?'内层想要的锁仍由外层持有，而外层要等内层返回。不同线程能排队通过，嵌套进入却可能卡住。'
          : independent?'两次调用的写入位置分开。内层结果为 '+(inner+1)+'，外层仍可从原位置读到 '+outer+'。'
          : hidden?'两次输入一样，覆盖没有改变数字。只改内层输入，就能看见外层依赖的内容已经被覆盖。'
          : '两次写入都落在第 1 格。不同的形参名称也可能指向同一个目标，外层原先保存的 '+outer+' 被换成了 '+inner+'。',
        caution:!independent,
      };
    },
    try:'先让两个输入相等，再只改内层。比较“两个指针指向同一格”和“两个指针分别指向不同格”。',
  },
  '12.3.4': {
    assumptions: 'a、b 各只有一把。A 先按指定步数执行，随后 B 连续执行到阻塞或结束，再让 A 继续，必要时恢复 B。每人拿齐两把后按相反次序释放，阻塞时保留已得的锁。',
    inputs: [
      choice('B 的申请顺序',['先 a 后 b','先 b 后 a'],1),
      range('A 第一轮执行步数',1,4,1,'步'),
    ],
    compute: ([reverse,burst]) => {
      const orders=[[0,1],reverse?[1,0]:[0,1]];
      const owners=[-1,-1], pc=[0,0], waits=[-1,-1];
      const actor=['A','B'], lock=['a','b'];
      const rows:Rows=[];
      const history:LockStep[]=[];
      const edge=(id:number)=>waits[id]<0?'—':actor[id]+' → '+actor[waits[id]];
      function run(id:number,limit=4) {
        const order=orders[id];
        for (let i=0; i<limit && pc[id]<4; i++) {
          const acquire=pc[id]<2;
          const key=order[acquire?pc[id]:3-pc[id]];
          const blocked=acquire && owners[key]!==-1;
          if (blocked) waits[id]=owners[key];
          else {
            owners[key]=acquire?id:-1;
            pc[id]++;
            waits[id]=-1;
            // Releasing a lock enables a previously blocked peer to retry it.
            const peer=1-id;
            if (!acquire && waits[peer]===id && orders[peer][pc[peer]]===key) waits[peer]=-1;
          }
          const action=actor[id]+(blocked?' 等待 ':acquire?' 取得 ':' 释放 ')+lock[key];
          history.push({action,owners:[...owners],waits:[...waits]});
          rows.push([rows.length+1,action,
            actor[owners[0]]??'空',actor[owners[1]]??'空',edge(0),edge(1)]);
          if (blocked) return;
        }
      }
      run(0,burst);
      run(1);
      const bWaiting=waits[1]!==-1;
      run(0);
      if (pc[0]===4 && bWaiting) run(1);
      const stuck=waits[0]===1 && waits[1]===0;
      return {
        diagram:{kind:'locks',history},
        steps: [
          ['A 首轮后持有', ['a','a、b','a','无'][burst-1],'A 总是先取 a 再取 b'],
          ['B 第一轮',bWaiting?'被阻塞':'完成',bWaiting?'等待 A 释放所需的锁':'可以连续取得所需的两把锁'],
          ['等待环',stuck?'A → B → A':'没有闭环',stuck?'A 等 b，B 等 a':'每次出现等待时仍有人能够继续'],
          ['已完成的线程',pc.filter(p=>p===4).length,stuck?'双方都无法执行下一次释放':'最终两把锁都归还'],
        ],
        caption:'每行记录动作之后的持有者，箭头从等待者指向持有者',
        table:{headers:['步','动作','持有 a','持有 b','A 等谁','B 等谁'],rows,
          active:rows.flatMap((row,i)=>String(row[1]).includes('等待')?[i]:[])},
        note:stuck?'A 与 B 各自占一把、等另一把。两人的下一步都会阻塞，没有机会到达解锁操作。'
          : reverse?'这次 A 已经拿齐过两把锁，仍有办法释放。反向申请有风险，把 A 的第一轮调到 1 步即可检查。'
          : '两者都先申请 a。没有 a 的人不会先占 b，无法形成一人手里一把再互相等待的环。',
        caution:stuck,
      };
    },
    try:'让 A 第一轮只执行一步，再改成两步。保持 B 反向取锁，比较“可能死锁”和“已经死锁”。',
  },
  '12.4.1': {
    assumptions: '输入为 0 至 n−1，线程编号从 0 开始。各组使用左闭右开区间，局部平方和全部就绪后归并。对照方案只取整数商，故意不分配余数。',
    inputs: [
      range('元素数量 n',1,24,10,'项'), range('线程数量 t',1,8,3,'条'),
      choice('分区办法',['前几组分掉余数','每组只取整数商']),
    ],
    compute: ([n,t,truncate]) => {
      const q=Math.floor(n/t), r=n%t;
      let start=0, sum=0;
      const rows:Rows=[];
      const active:number[]=[];
      for (let i=0;i<t;i++) {
        const size=q+Number(!truncate && i<r);
        const end=start+size;
        let partial=0;
        for (let j=start;j<end;j++) partial+=j*j;
        sum+=partial;
        rows.push([i,'['+start+', '+end+')',size,partial,sum]);
        if (size>q) active.push(i);
        start=end;
      }
      const expected=(n-1)*n*(2*n-1)/6;
      const lost=n-start;
      return {
        steps: [
          ['商与余数',q+' 余 '+r,n+' = '+q+' × '+t+' + '+r],
          ['实际覆盖',start+' / '+n+' 项',lost?'尾部还有 '+lost+' 项未分配':r?'前 '+r+' 组各多取一项':'刚好能够等分'],
          ['归并所得',sum,'把 '+t+' 个小计相加，空区间的贡献为 0'],
          ['公式验算',expected,'从 0 到 n−1 的平方和为 (n−1)n(2n−1)/6'],
        ],
        caption:'高亮多取一项的线程，最后一列是按编号依次相加的结果',
        table:{headers:['线程','下标区间','项数','小计','合计至此'],rows,active},
        note:lost?'未分配的区间为 ['+start+', '+n+')，遗漏的平方和为 '+(expected-sum)+'。'+(expected===sum?'漏掉的值恰好是 0，总和相同也不能证明每一项都分到了。':'把余数分给前几组就能补齐。')
          : '每一组的起点都是上一组的右端点。最终恰好到 '+n+'，各组的长度最多相差一项。'+(n<t?'其中 '+(t-n)+' 条线程领到空区间。':''),
        caution:lost>0,
      };
    },
    try:'把 n 调成 1，t 调成 4，试试只取整数商。为什么两个总和一样，覆盖范围却不合格？',
  },
  '12.4.2': {
    assumptions: '固定同一工作量，单核基准 100 ms。串行时间不变，可并行部分完全均分，额外协调时间按每多一核固定增加。所有时间均为假设值，表格按未舍入的时间计算。',
    inputs: [
      range('串行占比 s',0,100,20,'%',5),
      choice('核数 p',['1','2','4','8','16'],2),
      range('每多一核的开销',0,5,3,'ms'),
    ],
    compute: ([serial,selected,overhead]) => {
      const cores=[1,2,4,8,16];
      const times=cores.map(p=>serial+(100-serial)/p+overhead*(p-1));
      const p=cores[selected], elapsed=times[selected];
      const speedup=100/elapsed;
      const best=Math.min(...times);
      const ideal=serial>0?displayNumber(100/serial,3)+' 倍':'随核数线性增长';
      const firstSlower=times.findIndex((v,i)=>i>0 && v>times[i-1]);
      const bestCores=cores.filter((_,i)=>times[i]===best).join('、');
      return {
        steps: [
          ['保留串行段',ms(serial),'100 ms × '+serial+'%'],
          ['均分并行段',ms((100-serial)/p),ms(100-serial)+' ÷ '+p],
          ['加上协调时间',ms(elapsed),'额外 '+ms(overhead*(p-1))+'，共计三段时间'],
          ['零开销理想上限',ideal,serial?'固定串行比例，核数趋于无穷时取 1/s':'串行比例为零，零开销时 Sₚ=p'],
        ],
        caption:'高亮当前核数。加速比是 100 ms 除以总用时，效率再除以核数',
        cells:[
          {label:'加速比',value:displayNumber(speedup,3)+' 倍',state:speedup<1?'warn':'active'},
          {label:'效率',value:displayNumber(100*speedup/p,2)+'%',state:'ok'},
          {label:'表中最短用时',value:ms(best)},
        ],
        table:{headers:['核数','均分后','额外协调','总用时','加速比','效率'],
          rows:cores.map((count,i)=>[count,ms((100-serial)/count),ms(overhead*(count-1)),
            ms(times[i]),displayNumber(100/times[i],3),displayNumber(10000/(times[i]*count),2)+'%']),
          active:[selected]},
        note:'列出的核数中，'+bestCores+' 核用时最短。'+(firstSlower<0
          ? '当前各行用时没有随核数增加而变长。上限按零额外开销推导。'
          : '从 '+cores[firstSlower-1]+' 核到 '+cores[firstSlower]+' 核时，用时首次增加。多出的协调成本超过了均分计算省下的时间。'),
        caution:elapsed>100,
      };
    },
    try:'保持串行比例 20%，先把额外开销改成 0，再改成 3 ms。为什么四核与八核的快慢次序交换了？',
  },
};
