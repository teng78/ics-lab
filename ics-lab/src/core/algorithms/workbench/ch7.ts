import { choice, range, h, type Models } from './model';

export const ch7: Models = {
  '7.5.1':{
    assumptions:'IA-32 保护模式，CPL = RPL = 3，普通向上扩展的可读数据段，段限 FFH。表中索引 3 才是本题目标。两张表已装好，模拟装入 DS 后读 4 字节。',
    inputs:[choice('TI',['0 · GDT','1 · LDT']),choice('装入条件',['DPL 3，存在','DPL 0，存在','P = 0']),choice('内存中的基址',['未改','改过，未重装','改过，已重装']),{...range('段内偏移',0,255,40),format:v=>h(v)}],
    compute:([ti,bad,change,offset])=>{
      const sel=(3<<3)|(ti<<2)|3, table=ti?0x2000:0x1000;
      const base=ti?0x9000:0x4000, memory=base+(change?0x1000:0), loaded=change===2?memory:base;
      const over=offset+3>0xff, stop=bad>0||over;
      return {
        caption:'选择符 '+h(sel,4)+' · 高 13 位、TI、RPL 分开看',
        cells:[{label:'索引',value:'0000000000011',state:'active'},{label:'TI',value:ti,state:'active'},{label:'RPL',value:'11',state:'active'},{label:'描述符现基址',value:h(memory)},{label:'DS 缓存基址',value:bad?'装入失败':h(loaded),state:bad?'warn':change===1?'active':'ok'}],
        steps:[
          ['选表',ti?'LDT':'GDT',ti?'取 LDTR 中缓存的表基址。':'取 GDTR 中的表基址。'],
          ['描述符地址',h(table+24),h(table)+' + 3 × 8。'],
          ['装入与检查',bad?'拒绝':over?'访问越界':'允许',bad===1?'max(3,3) 大于 DPL 0。':bad===2?'描述符不存在。':'最后一个字节偏移 '+h(offset+3)+'，上界为 FFH。'],
          ['本次线性地址',stop?'不能访问':h(loaded+offset),bad?'本次装入没有成功，停止后续推演。':over?'跨越段界限，不能只检查起点。':h(loaded)+' + '+h(offset)+'。'],
        ],
        note:bad?'查到了描述符，并不等于允许装段。':over?'保持其他条件不变，比较偏移 FCH 和 FDH。':change===1?'内存里的表项改了，DS 隐藏部分仍保存装入时的旧基址。':'这里得到的是线性地址。若启用分页，还要按页查找物理地址。',caution:stop,
      };
    },
    try:'先记下原结果，修改表项却不重装，再执行重装。哪一步才改变读数地址？',
  },
  '7.5.2':{
    assumptions:'IA-32 非 PAE，4 KiB 页，两级均为 4 B 表项，TLB 未命中。CR3 给出 1000H。目录 i 指向第 4+i 号页框中的表，该表第 j 项映到页框号 16H+j。忽略缓存。',
    inputs:[range('目录索引',0,3,1),range('页表索引',0,7,3),{...range('页内偏移',0,4095,122),format:v=>h(v,3)},choice('用户访问',['读普通页','目录项缺席','页表项缺席','写只读页'])],
    compute:([i,j,d,fault])=>{
      const la=i*2**22+j*4096+d, pde=0x1000+4*i, pt=(4+i)*4096, pte=pt+j*4, frame=0x16+j;
      const second=fault!==1;
      return {
        diagram:{kind:'paging',pde,pt,pte,frame,offset:d,fault},
        caption:'线性地址 '+h(la,8)+'，按 10 + 10 + 12 位拆分',
        cells:[{label:'页目录索引',value:i.toString(2).padStart(10,'0'),state:'active'},{label:'页表索引',value:j.toString(2).padStart(10,'0'),state:'active'},{label:'页内偏移',value:d.toString(2).padStart(12,'0'),state:'ok'}],
        steps:[
          ['PDE 地址',h(pde,4),'1000H + '+i+' × 4。'],
          ['PTE 地址',second?h(pte,4):'未访问',second?h(pt)+' + '+j+' × 4。':'PDE 不存在，不能继续。'],
          ['页框号',!second||fault===2?'无有效映射':h(frame),!second?'没有读到第二级。':fault===2?'PTE 不存在。':fault===3?'页存在但禁止用户写。':'高位是编号，还需换算到字节。'],
          ['访问结果',fault?'页故障':h(frame*4096+d,5),fault?'CR2 记录 '+h(la,8)+'。':h(frame)+' × 1000H + '+h(d,3)+'。'],
        ],
        note:fault?'本次数据访问未完成。'+(fault===3?'权限冲突同样会触发页故障。':'缺哪一级就停在哪一级。'):'先读两次表，再读一次数据。改低 12 位时，目录项和页表项的位置都不变。',caution:!!fault,
      };
    },
    try:'把偏移调成 07AH，对照第 4 题的 128 B 页。乘数由谁决定？',
  },
  '7.6.1':{
    assumptions:'按教材这台四核机的参数。Cache 统一按 64 B 块计算。TLB 只看 4 KiB 页面，按每项映到不同虚页计算单份覆盖量。芯片合计统计硬件配置。',
    inputs:[choice('观察结构',['L1 数据','L1 指令','联合 L2','共享 L3','一级 D-TLB','一级 I-TLB','二级 TLB'])],
    compute:([v])=>{
      const tlb=v>=4, n=[512,512,4096,131072,64,128,512][v], ways=[8,8,8,16,4,4,4][v], count=v===3?1:4, groups=n/ways;
      return {
        caption:'图中的四个核共配置几份选中结构',
        cells:Array.from({length:count},(_,i)=>({label:count===1?'核 0 至核 3 共用':'核 '+i,value:tlb?n+' 项':n/16+' KiB',state:'active'})),
        steps:[['每份',n+(tlb?' 项':' 行'),tlb?'缓存的是翻译。':'每行有 64 B 数据。'],['组数',groups,'每组 '+ways+' 路。'],['组索引',Math.log2(groups)+' 位','每份结构单独选组。'],['芯片配置',tlb?n*count+' 项':n*count/16+' KiB','一共 '+count+' 份。']],
        note:tlb?'单份可覆盖 '+n*4+' KiB 虚拟地址范围。覆盖范围不等于存储了同样多的数据。':'这是配置的数据容量。不同层可能缓存同一块，统计不同块时还需考虑重复。',
      };
    },
    try:'从 L1 数据 Cache 切换到 D-TLB，两个 64 各代表什么？',
  },
  '7.6.2':{
    assumptions:'图 7.17 的 4 KiB 页。前两级 9 位索引可变，第三级为 0，第四级取虚页号最低 9 位。用四个已分配的表页演示一条未命中后的路径，每次调参独立构造表。',
    inputs:[range('一级索引',0,255,1),range('二级索引',0,511,2),range('四级索引',0,511,52),{...range('页内偏移',0,4095,714),format:v=>h(v,3)}],
    compute:([a,b,d,off])=>{
      // Keep the upper VPN in a JS number. Bitwise operators would discard the high address bits.
      const idx=[a,b,0,d], vpn=idx.reduce((v,x)=>v*512+x,0), va=vpn*4096+off;
      const bases=[0x1000,0x3000,0x6000,0x9000,0x1b000], full=va.toString(16).toUpperCase().padStart(12,'0')+'H';
      return {
        caption:'虚拟地址 '+full+' · 4 个 9 位索引和 12 位偏移',
        cells:[...idx,off].map((v,i)=>({label:i===4?'页内':'第 '+(i+1)+' 级',value:v.toString(2).padStart(i===4?12:9,'0'),state:i===4?'ok':'active'})),
        table:{headers:['层级','表基址','索引 × 8','表项地址','项指向'],rows:idx.map((x,i)=>[i+1,h(bases[i]),x*8+' B',h(bases[i]+x*8),h(bases[i+1])+(i===3?' 数据页':' 下级表')]),active:[3]},
        steps:[['一级 D-TLB 组',vpn%16,'虚页号低 4 位，高位标记为 '+h(Math.floor(vpn/16),8)+'。'],['L1 组',Math.floor(off/64),'页内偏移的高 6 位。'],['块内偏移',off%64,'页内偏移的低 6 位。'],['翻译后地址',h(bases[4]+off,5),'页框基址 1B000H 加原偏移。']],
        note:'假定数据都映到给定页框，物理标记为 1BH。选出 L1 的组后仍要比较有效标记。若 TLB 命中，可以跳过表中四次读取。',
      };
    },
    try:'只把页内偏移加 64。哪个组号变，哪四个表项地址都不变？',
  },
  '7.6.3':{
    assumptions:'甲乙映射同一页，初值为 3，已驻留。允许私写时甲乙最初共用只读页。模拟甲请求写一个数，不涉及并发与磁盘持久化。',
    inputs:[choice('甲的区域',['私有可写','共享可写','只读','地址空洞']),range('甲想写入',0,20,9)],
    compute:([mode,value])=>{
      const allow=mode<2, copy=mode===0, hole=mode===3;
      return {
        caption:'本次访问后的映射与值，乙始终保留原页的映射',
        cells:[{label:'甲的映射',value:hole?'无':copy?'页框 B':'页框 A',state:allow?'active':'warn'},{label:'乙的映射',value:'页框 A',state:'ok'},{label:'原页 A',value:mode===1?value:3,state:'ok'},{label:'新页 B',value:copy?value:'未分配',state:copy?'active':'muted'}],
        steps:[['区域检查',hole?'不属于区域':allow?'允许写入':'禁止写入','先查看 VMA 的约定。'],['处理动作',copy?'复制后重试':allow?'直接写入':'报告错误',copy?'页表起初只读，分离甲的副本。':allow?'两边仍指向相同物理页。':'不替失败的写入创建副本。'],['甲的结果',allow?value:'写入失败',allow?'新值可从甲处读出。':'本次未完成写入。'],['乙能读到',mode===1?value:3,mode===1?'共享页内容已更新。':'原页内容保留。']],
        note:allow?'当前需要 '+(copy?2:1)+' 个数据页框。'+(copy?'下一次写同一页时已有私有可写副本。':'共享可见与写回磁盘是两个问题。'):'按这里的普通用户映射，内核报告非法访问。页故障能否修复取决于区域是否合法并且允许这类操作。',caution:!allow,
      };
    },
    try:'先比较私有和共享，再对照私有可写与只读区域最初都不能直接写时的区别。',
  },
  '7.7.1':{
    assumptions:'简化堆上由左到右是 16 B 空块、16 B 占用块、24 B 空块。头部 4 B，载荷起点已按要求安排。只计满足请求的最小块长，可用时按需切分。',
    inputs:[range('申请载荷',1,60,21,'B'),choice('块长对齐',['4 B','8 B'],1),choice('中间块',['仍占用','归还并合并'])],
    compute:([request,k,joined])=>{
      const alignment=k?8:4, need=Math.ceil((request+4)/alignment)*alignment;
      const largest=joined?56:24, all=joined?56:40, fits=need<=largest;
      return {
        caption:'分配前的物理顺序',
        cells:joined?[{label:'合并后',value:'空闲 56 B',state:'ok'}]:[{label:'左侧',value:'空闲 16 B',state:'ok'},{label:'隔开',value:'占用 16 B',state:'muted'},{label:'右侧',value:'空闲 24 B',state:'ok'}],
        steps:[['需要的块长',need+' B','载荷加 4，再向上对齐。'],['最少内部开销',need-request+' B','若能按最小块长分配，含头部与 '+(need-request-4)+' B 填充。'],['最大连续空间',largest+' B','空闲总量为 '+all+' B。'],['判定',fits?'可以分配':need<=all?'外部碎片':'总量不足',fits?'至少有一块足够大。':need<=all?'合起来够大，但不相邻。':'即使把所有空闲空间合并也不够。']],
        note:fits?'实际分配若还要求余块达到一定长度，可能多占空间。下一节可以单独试这个条件。':'满足请求需要一块连续区域。释放中间块会使它也加入空闲总量。',caution:!fits,
      };
    },
    try:'载荷从 20 B 调到 21 B。多要一个字节，为什么结果变了？',
  },
  '7.7.2':{
    assumptions:'按地址顺序有三个彼此隔开的空闲块 A、B、C。4 B 块头，无尾部，块长按 8 B 对齐。下次适配这次从 C 开始，可回绕。最小块限制同时适用于分配块和余块。',
    inputs:[choice('策略',['首次适配','下次适配','最佳适配']),range('请求载荷',1,56,13,'B'),choice('最小块',['8 B','16 B'],1)],
    compute:([policy,request,lim])=>{
      const min=lim?16:8, need=Math.max(min,Math.ceil((request+4)/8)*8);
      const free=[48,32,56], order=policy===1?[2,0,1]:[0,1,2], names=['A','B','C'];
      const possible=order.filter(i=>free[i]>=need);
      if(policy===2)possible.sort((x,y)=>free[x]-free[y]);
      const pick=possible[0], fit=pick!==undefined;
      const rest=fit?free[pick]-need:0, used=fit?(rest>=min?need:free[pick]):0;
      return {
        table:{headers:['块','原大小','能否放下','实际分配','剩余空闲'],rows:free.map((n,i)=>[names[i],n+' B',n>=need?'能':'不能',i===pick?used+' B':'—',(i===pick?n-used:n)+' B']),active:fit?[pick]:[]},
        steps:[['需要',need+' B','加头、对齐并检查最小块。'],['选块',fit?names[pick]:'失败','搜索次序 '+order.map(i=>names[i]).join(' → ')+'。'],['实际占用',used+' B',!fit?'没有足够大的单块。':rest===0?'刚好放下。':rest<min?'不足最小块，整块交给申请者。':'余块足以独立存在。'],['内部开销',fit?used-request+' B':'未分配','实际占用减去有效载荷。']],
        note:fit?'理论余量为 '+rest+' B。'+(rest&&rest<min?'这部分也计入已分配块。':'地址不相邻的其他块没有变化。'):'当前假设不扩堆，三个空块无法拼成一段连续地址。',caution:!fit,
      };
    },
    try:'对 13 B 的请求，为什么最佳适配可能实际占得更多？',
  },
  '7.7.3':{
    assumptions:'精确追踪的有向图。根 1 总能指向 A，B 与 C 互相引用，D 只指向 C。全部根出发的标记都完成后才清扫。',
    inputs:[choice('A 到 B',['切断','保留'],1),choice('根 2',['无','指向 B','指向 C','指向 D'])],
    compute:([connect,extra])=>{
      const nodes=['A','B','C','D'], outgoing=[connect?[1]:[],[2],[1],[2]];
      const order:number[]=[], queue=extra?[0,extra]:[0];
      while(queue.length){
        const node=queue.shift()!;
        if(order.includes(node))continue;
        order.push(node);
        queue.push(...outgoing[node]);
      }
      const retain=order.map(i=>nodes[i]), freed=nodes.filter((_,i)=>!order.includes(i));
      return {
        diagram:{kind:'mark',connect:!!connect,secondRoot:extra,order},
        caption:'顺着箭头走，标记顺序按队列列出',
        cells:nodes.map((n,i)=>({label:n+' → '+(outgoing[i].map(j=>nodes[j]).join('、')||'无'),value:order.includes(i)?'标记 '+(order.indexOf(i)+1):'可回收',state:order.includes(i)?'ok':'warn'})),
        steps:[['根指向',extra?'A、'+nodes[extra]:'A','先把所有根的直接目标放入队列。'],['标记顺序',retain.join('、'),'同一对象只需展开一次。'],['可清扫',freed.join('、')||'无','共 '+freed.length+' 个对象未标记。']],
        note:order.includes(1)?'已有入口通到 B、C 的环。D → C 这条边自身不能让 D 也可达。':'B 和 C 互相引用，却没有来自根的路径。这个环可以整体回收。',
      };
    },
    try:'保留 A，切断 A 到 B。根 2 分别放在 C 和 D 时，结局有何区别？',
  },
  '7.7.4':{
    assumptions:'仅做访问计划检查，假设成功分配了 5 个 int，每个 4 B。初始化从下标 0 连续进行。只要条件不满足就停止推演。',
    inputs:[choice('对象状态',['仍有效','已释放']),range('已初始化',0,5,3,'个'),range('计划读取下标',0,6,4)],
    compute:([freed,n,i])=>{
      const inside=i<5, ready=i<n, valid=!freed&&inside&&ready;
      return {
        cells:Array.from({length:7},(_,j)=>({label:'下标 '+j+(i===j?' · 检查':''),value:j>=5?j===5?'尾后':'界外':freed?'失效':j<n?'已赋值':'未初始化',state:i===j?(valid?'ok':'warn'):j>=5||freed?'muted':j<n?'active':'muted'})),
        steps:[['生命期',freed?'已结束':'有效','先检查所有者是否仍持有分配。'],['元素范围',freed?'停止':inside?'范围内':'越界','可读下标只能是 0 至 4。'],['初始值',freed||!inside?'停止':ready?'已写入':'未初始化','当前有 '+n+' 个位置曾被赋值。'],['结论',valid?'可读':'阻止读取',valid?'字节偏移为 '+(4*i)+' B。':'模型不尝试读取无效位置。']],
        note:freed?'归还后即使旧别名还在，也不能拿它访问原来的对象。':!inside?(i===5?'尾后指针可以用作循环边界，不能解引用。':'不能形成超出尾后位置的数组指针。'):!ready?'先初始化要读取的位置。':'类型、存活范围和初始值条件均满足。',caution:!valid,
      };
    },
    try:'比较下标 2、4 和 5。释放后再选 2，最先失败的条件变了吗？',
  },
};
