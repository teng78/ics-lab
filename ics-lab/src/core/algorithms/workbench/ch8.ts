import { choice, range, h, type Models } from './model';

export const ch8: Models = {
  '8.3.1':{
    assumptions:'传统实模式表首为 0，另外两种模式的 IDTR 基址举例为 2000H。只检查表内范围，不推断该向量上一定装有有效处理程序。',
    inputs:[choice('模式',['传统实模式','IA-32 保护','64 位'],1),range('向量号',0,255,14),choice('表容量',['256 项','128 项','32 项'])],
    compute:([mode,v,k])=>{
      const size=[4,8,16][mode], n=[256,128,32][k], base=mode?0x2000:0, offset=size*v, last=offset+size-1, limit=size*n-1;
      return {
        caption:'仅标出表内最后一格和请求位置',
        cells:[{label:'表首',value:h(base,4)},{label:'最后一格首址',value:h(base+limit+1-size,4)},{label:'请求项计算首址',value:h(base+offset,4),state:v<n?'active':'warn'}],
        steps:[['一项大小',size+' B',mode?'本模式的中断门长度。':'段值和偏移各 2 B。'],['相对偏移',h(offset,4),v+' × '+size+'。'],['末字节偏移',h(last,4),'界限是 '+h(limit,4)+'。'],['范围检查',v<n?'整项在表内':'越界',v<n?'接下来才能读这一项。':'不得读取算出的表外位置。']],
        note:(v<n?'表项的位置与处理入口是两个地址。':'缩短表时，向量号本身仍可能是合法的 8 位数。')+(mode?' 还要检查门的种类、存在位和目标。':' 实模式容量缩小仅用于练习边界计算。'),caution:v>=n,
      };
    },
    try:'让容量为 128 项，分别选择 127 和 128，比较界限。',
  },
  '8.3.2':{
    assumptions:'IA-32 的 32 位门，处理程序在内核级。事件取可修复页故障、指令间可屏蔽中断或普通 INT。若进入成功，假定处理完毕并正常返回。每个硬件栈槽按 4 B 计。',
    inputs:[choice('事件',['页故障','外部中断','软件 INT']),choice('来源',['用户级','内核级']),choice('门类型',['中断门','陷阱门']),choice('原 IF',['0','1'],1),choice('门 DPL',['0','3'])],
    compute:([event,kernel,trap,flag,userGate])=>{
      const reject=event===2&&!kernel&&!userGate, deferred=event===1&&!flag, blocked=reject||deferred;
      const saved=[...(kernel?[]:['旧 SS','旧 ESP']),'EFLAGS','CS','EIP',...(event===0?['错误码']:[])];
      const reason=reject?'软件门权限不足':deferred?'中断暂缓':'进入成功';
      return {
        caption:blocked?'原请求未进入指定处理程序':'CPU 保存顺序，按压入的先后列出',
        cells:blocked?[{label:'原请求',value:reason,state:'warn'}]:saved.map((value,i)=>({label:'槽 '+(i+1),value,state:value==='错误码'?'warn':'active'})),
        steps:[['该入口',reason,event===2?'软件主动请求需比较 CPL 与门 DPL。':'硬件事件不采用软件 INT 的门权限测试。'],['自动压栈',blocked?'—':saved.length*4+' B',kernel?'本题同级，无旧栈对。':'成功跨级时还要保存旧 SS 和 ESP。'],['刚进入的 IF',blocked?'—':trap?flag:0,trap?'陷阱门保留旧 IF。':'中断门清 IF。'],['正常返回点',blocked?'—':event?'后续指令':'故障指令',blocked?'未按原路径进入。':'iret 恢复现场，IF 恢复为 '+flag+'。']],
        note:reject?'本次会转向一般保护异常，表中没有模拟新异常的入栈。':deferred?'IF 为 0，暂不接收这次可屏蔽外部中断。':event===0?'已修复映射，软件要先处理错误码，再按保存现场重试读取。':'这里只统计硬件自动保存，入口软件还可能保护通用寄存器。',caution:blocked,
      };
    },
    try:'把原 IF 设成 0，分别尝试外部中断和页故障。再看同一门下的普通软件 INT。',
  },
  '8.3.3':{
    assumptions:'只模拟教材 i386 Linux 的 int 80H 路径，缓冲区起点 2000H。短传输示例实际完成请求量的一半向下取整。关闭文件没有短传输这一状态。',
    inputs:[choice('服务',['read','write','close'],1),range('请求长度',2,32,12,'B'),choice('情况',['成功','短传输','返回负错误码'],1)],
    compute:([service,n,state])=>{
      const close=service===2, error=state===2, no=[3,4,6][service], fd=[0,1,3][service], done=close?0:state===1?Math.floor(n/2):n;
      return {
        caption:'进入 int 80H 之前的寄存器',
        cells:[{label:'EAX · 编号',value:no,state:'active'},{label:'EBX · 描述符',value:fd},{label:'ECX · 地址',value:close?'不用':'2000H'},{label:'EDX · 长度',value:close?'不用':n}],
        steps:[['共同向量','80H','十进制 128。'],['按编号分派',no,['从标准输入读','向标准输出写','关闭描述符 3'][service]+'。'],['原始 EAX',error?'负错误码':done,close?'成功关闭返回 0。':'成功时报告实际传输量。'],['库接口返回',error?'−1':done,error?'同时设置 errno。':'本例按原始成功结果返回。']],
        note:error?'未报告成功传输量。先按接口处理错误。':close?'close 只传一个描述符。请求长度和短传输选项对它不适用。':done<n?'还剩 '+(n-done)+' B。若继续处理，下一段起点为 '+h(0x2000+done,4)+'。':'本次完成了全部请求。',caution:error,
      };
    },
    try:'保持服务号不变，只改返回情况。进入前和返回后的 EAX 有什么不同？',
  },
  '8.4.1':{
    assumptions:'初始仅父进程 40，x 取给定初值。第一次成功后父分支减 1，子分支加 1，再决定谁执行第二次创建。第二轮均成功。首次失败则只走错误分支。',
    inputs:[choice('第一次',['成功','失败']),choice('第二次由谁执行',['都执行','仅父','仅子','都跳过'],2),range('原 x',0,12,5)],
    compute:([fail,who,x])=>{
      const rows=[['40','原进程',fail?'−1':'41',fail?x:x-1] as (string|number)[]];
      if(!fail){
        rows.push(['41','40','0',x+1]);
        if(who===0||who===1)rows.push(['42','40','0',x-1]);
        if(who===0||who===2)rows.push(['43','41','0',x+1]);
      }
      const branches=rows.length;
      return {
        diagram:{kind:'fork',processes:rows.map(r=>({pid:Number(r[0]),x:Number(r[3])}))},
        caption:'每个进程刚创建时的返回路径及最后私有变量',
        table:{headers:['PID','父 PID','首次分叉或自身创建的返回值','最终 x'],rows,active:rows.flatMap((_,i)=>i>=2?[i]:[])},
        steps:[['第一次后',fail?1:2,fail?'没有新孩子。':'父子各自改变其私有 x。'],['第二轮调用',fail?0:branches-2,'只计算实际执行 fork 的进程。'],['新增进程',branches-1,'每次成功新增一个。'],['退出前合计',branches,'连同最早的一个进程。']],
        note:fail?'失败返回值小于 0，不能把它误当成创建成功的父分支。':'每个孩子继承创建瞬间的 x。PID 只是示例标签，不代表调度顺序。',caution:!!fail,
      };
    },
    try:'仅子再创建时，新进程继承的是原 x，还是子进程改变后的 x？',
  },
  '8.4.2':{
    assumptions:'父进程只有甲 41 和乙 42 两个孩子。甲仍在运行，无状态变化。使用普通终止等待，若无匹配记录则按所选选项处理。每次从相同初态重新推演。',
    inputs:[choice('乙的状态',['正常退出 7','被信号终止','尚在运行','已经回收']),choice('目标',['任一孩子','仅甲','仅乙']),choice('选项',['阻塞等待','WNOHANG'],1)],
    compute:([state,target,nonblock])=>{
      const found=target!==1&&state<=1, empty=target===2&&state===3;
      const result=found?'42':empty?'−1':nonblock?'0':'继续等待';
      return {
        cells:[{label:'甲 41',value:'运行中',state:target===2?'muted':'active'},{label:'乙 42',value:['正常退出','信号终止','运行中','已回收'][state],state:target===1?'muted':'active'},{label:'选择范围',value:['甲或乙','仅甲','仅乙'][target]}],
        steps:[['匹配',empty?'无孩子':found?'有终止记录':'暂时无记录','先看目标，再看当前状态。'],['waitpid',result,empty?'已无相应子进程，errno 为 ECHILD。':found?'返回已报告的子 PID。':nonblock?'立即返回，不解读状态。':'未等到报告，调用还没有返回。'],['状态解释',found?(state?'WIFSIGNALED':'退出码 7'):'不可用',found?'按实际终止原因选宏。':'没有正返回值，不能使用状态内容。'],['新回收',found?'乙 42':'无','成功取得终止状态才消费记录。']],
        note:found?'42 是孩子的 PID。'+(state?'不能用正常退出宏解释信号终止。':'退出码 7 由状态宏另取。'):empty?'无匹配的孩子与有孩子尚未退出要分开。':target===1&&state<=1?'乙已有终止记录，但只等甲时它仍会留着。':'本次没有收取任何终止状态。',caution:empty,
      };
    },
    try:'乙退出时只等甲，然后改为任一孩子。再试一次仅等待已经回收的乙。',
  },
  '8.4.3':{
    assumptions:'shell 的 PID 是 40，fork 后孩子是 41。孩子准备运行 demo，最多携带三个额外字符串参数。只模拟启动过程，假设父进程始终等待。',
    inputs:[choice('时刻',['创建后','调用 execve','进入新 main 或错误分支'],2),choice('文件',['有效','路径不存在']),range('额外参数',0,3,2,'个')],
    compute:([when,fail,n])=>{
      const arr=['demo','red','blue','green'].slice(0,n+1), changed=when>0&&!fail;
      return {
        caption:changed?'新程序会看到的参数向量':'子进程为调用准备的参数向量',
        cells:[...arr,'NULL'].map((value,i)=>({label:'argv['+i+']',value,state:i>n?'muted':'active'})),
        steps:[['子 PID',41,'由 fork 创建，父 PID 为 40。'],['用户映像',changed?'demo':'shell 子分支',changed?'原来的用户映像已被替换。':'仍使用原映像。'],['执行位置',!when?'准备参数':fail?when===1?'返回 −1':'处理失败':when===1?'启动路径':'新的 main',!when?'还没有调用 execve。':fail?'路径查找失败，能够返回。':'成功后不会返回旧调用点。'],['新程序 argc',changed?n+1:'尚未传入','不含末尾的空指针。']],
        note:'进程的数量保持为 2。'+(changed?'同一个 41 号正在执行新程序。':'此时还没有成功换成新程序。'),caution:!!(when&&fail),
      };
    },
    try:'停在最后一步，让文件路径出错。哪种情况会执行旧映像中的错误处理？',
  },
  '8.5.1':{
    assumptions:'单线程、同一种可捕获标准信号，始终使用同一待处理集合。若未阻塞，每次到达后都有机会递送并处理完。若阻塞，到达期间一直维持阻塞。',
    inputs:[range('到达次数',1,8,3,'次'),choice('到达期间',['保持阻塞','逐次处理']),choice('最后',['解除阻塞','维持原状态'])],
    compute:([n,now,stay])=>({
      caption:'每次到达时发生的动作',
      cells:Array.from({length:n},(_,i)=>({label:'通知 '+(i+1),value:now?'已处理':i?'并入待处理':'亮灯',state:now?'ok':i?'muted':'active'})),
      steps:[['产生',n+' 次','确定题设事件次数。'],['到达结束时待处理',now?0:1,'同类标准信号已有一份时会合并。'],['最终仍待处理',!now&&stay?1:0,'解除阻塞后给一次递送机会。'],['处理函数共执行',now?n:stay?0:1,'按实际递送的份数计算。']],
      note:'若这些通知提醒父进程收取孩子的状态，仍要核对真实记录数。这里没有采用实时信号排队规则。',
    }),
    try:'先固定三次到达。始终阻塞、最后解除、逐次处理三种情况下各执行几次？',
  },
  '8.5.2':{
    assumptions:'抽象名单仅用于计算接收范围，四个进程都属于自己的练习场景，假定权限满足。独立的闹钟题按整秒计时，第 0 秒已设 30 秒闹钟。',
    inputs:[choice('通知对象',['终端前台','PID 22','PGID 21']),choice('前台组',['作业 21','shell 组 10','作业 30']),range('重设时刻',0,29,8,'秒'),range('新闹钟',0,20,5,'秒')],
    compute:([target,fg,t,newTime])=>{
      const pids=[10,21,22,30], groups=[10,21,21,30], foreground=[21,10,30][fg];
      const selected=pids.filter((p,i)=>target===1?p===22:groups[i]===(target===2?21:foreground));
      return {
        caption:'本次选中蓝色进程，下面两格另算闹钟时间',
        cells:pids.map((p,i)=>({label:'PID '+p,value:'PGID '+groups[i],state:selected.includes(p)?'active':'muted'})),
        steps:[['前台 PGID',foreground,'前台归属可以变，成员编号不变。'],['接收者 PID',selected.join('、'),'按本次选择得到 '+selected.length+' 个目标。'],['旧计时剩余',30-t+' 秒','重设返回旧剩余值。'],['新通知时刻',newTime?'第 '+(t+newTime)+' 秒':'已取消',newTime?'当前时刻加新间隔。':'设置为 0 取消未到期闹钟。']],
        note:'名单只回答发给谁，处理时机还要看掩码。闹钟是单独的一份进程计时，重设后不会保留原来第 30 秒的那一次。',
      };
    },
    try:'只改终端前台，按 PID 选择时名单会改变吗？再把闹钟调为零。',
  },
  '8.5.3':{
    assumptions:'单线程、一次到达。SIGINT 的自定义处理只把标志从 0 设为 1。对不可修改的信号，模型假定设置未生效并按其实际动作推演。',
    inputs:[choice('信号',['SIGINT','SIGSTOP','SIGKILL']),choice('尝试处置',['默认','忽略','捕获'],2),choice('尝试阻塞',['否','是'])],
    compute:([sig,action,mask])=>{
      const denied=sig!==0&&!!(mask||action), pending=sig===0&&action!==1&&mask===1;
      const handler=sig===0&&action===2&&!pending;
      const path=sig===1?'暂停':sig===2?'终止':pending?'待处理':action===0?'终止':handler?'设置标志后返回':'丢弃并继续';
      return {
        cells:[{label:'当前处置',value:sig?'强制默认':['默认','忽略','自定义'][action],state:denied?'warn':'active'},{label:'能否阻塞',value:sig?'不能':'可以'},{label:'标志初值',value:0}],
        steps:[['设置检查',denied?'请求未生效':'允许',sig?'该信号无法捕获、阻塞或忽略。':'本例的处置可配置。'],['通知去向',path,pending?'尚未递送。':'按有效设置处理。'],['处理函数次数',handler?1:0,'只有捕获且能递送时才运行。'],['写入标志',handler?'1':'未写','结束或暂停时也没有运行自定义函数。']],
        note:pending?'切换为不阻塞，查看递送后的动作。':denied?'特殊信号保持自身的强制动作。':'忽略与暂时阻塞的结果要分开看。',caution:denied,
      };
    },
    try:'固定捕获设置，把普通 SIGINT 切换到 SIGSTOP。默认行为还能改吗？',
  },
  '8.5.4':{
    assumptions:'A 调用 B，B 调用 C。A 的保存点首次得 0。只比较正常返回、同一线程内合法跳回，以及保存点已失效的拒绝情形。',
    inputs:[choice('路径',['普通返回','从 C 跳回 A','A 已结束'],1),range('请求返回值',0,7,0),choice('掩码设置',['未要求保存','保存并恢复'])],
    compute:([path,n,mask])=>{
      const jump=path===1, invalid=path===2;
      return {
        caption:'正常控制流经过的尾部，灰色表示没有按普通路径走过',
        cells:['A 保存点','B 调用','C 调用','C 尾部','B 尾部','A 继续'].map((label,i)=>({label,value:invalid?'失效示例':jump&&(i===3||i===4)?'跳过':jump&&i===5?'恢复':'经过',state:invalid?'warn':jump&&(i===3||i===4)?'muted':'active'})),
        steps:[['直接返回',0,'第一次从保存点继续。'],['恢复检查',invalid?'禁止':jump?'目标仍活着':'无需恢复','已结束的函数不再是合法目标。'],['恢复返回值',jump?(n||1):'无',jump&&n===0?'指定 0 时实际返回 1。':'普通路径不产生恢复返回值。'],['恢复掩码',jump?(mask?'恢复已存值':'无此保证'):'不适用','保存过掩码的配对接口才能依赖这个效果。']],
        note:invalid?'模型在失效环境前停止，不实际执行跳转。':jump?'不会为你自动运行 B 和 C 尾部的普通清理，也没有把外部状态整体还原。':'沿 C、B、A 的正常顺序逐层返回，不会第二次得到保存点的值。',caution:invalid,
      };
    },
    try:'在跨层路径把请求值从 0 换成 1，两次在保存点看到的值有什么不同？',
  },
};
