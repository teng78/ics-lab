import { choice, displayNumber, h, range, type Models } from './model';

const timeUs = (n:number) => displayNumber(n,3)+' μs';
const bits = (n:number) => n.toString(2).padStart(8,'0');
const octet = (n:number) => h(n).slice(0,-1);

export const ch11: Models = {
  '11.1.1': {
    assumptions: '一次同步调用，网络往返各用相同时间，服务端执行耗时另计。用一条消息发出两个整数，忽略排队及编解码开销。',
    inputs: [
      choice('运算',['加法','减法','乘法']),range('参数 a',0,20,3),range('参数 b',0,20,3),
      range('网络单程时延',1,40,6,'ms'),range('服务端执行时间',1,10,2,'ms'),
    ],
    compute: ([op,a,b,t,cost]) => {
      const fn=['Add','Sub','Mul'][op], result=[a+b,a-b,a*b][op], sign=['+','−','×'][op];
      const total=2*t+cost;
      return {
        steps: [
          ['① 客户端封装', fn+'('+a+', '+b+')', '在 0 ms 交出请求，调用者等待结果'],
          ['② 服务端执行', a+' '+sign+' '+b+' = '+result, t+' ms 收到，在 '+(t+cost)+' ms 算完'],
          ['③ 客户端取回应答', total+' ms', '拿到返回值 '+result+'，恢复本次调用'],
        ],
        caption:'这次调用的时间如何分配',
        cells:[
          {label:'请求在途',value:t+' ms',state:'active'},
          {label:'远端计算',value:cost+' ms',state:'ok'},
          {label:'应答在途',value:t+' ms',state:'active'},
        ],
        note: '总时间为 '+t+' + '+cost+' + '+t+' = '+total+' ms。网络传递占 '+displayNumber(200*t/total,1)+'%。改变单程时延会改变等待时间，算式的值只取决于运算和参数。',
      };
    },
    try: '把加法改为乘法，再把网络单程时延增加 1 ms。结果与等待时间分别改变了多少？',
  },
  '11.1.2': {
    assumptions: '把同样长度的一批字节在主存与网卡间搬一次、在链路上发一次。两段按顺序执行。M 表示一百万，忽略额外封装、排队和传播时延。',
    inputs: [
      choice('在本机观察',['发送','接收']),range('数据量',100,1500,1200,'B',100),
      range('DMA 带宽',50,1000,200,'MB/s',50),choice('链路速率',['10 Mbit/s','100 Mbit/s','1 Gbit/s','10 Gbit/s'],1),
    ],
    compute: ([receive,n,dma,speed]) => {
      const rate=[10,100,1000,10000][speed], wire=8*n/rate, transfer=n/dma;
      const path=receive ? ['介质','网卡','主存'] : ['主存','网卡','介质'];
      const dmaRow:[string,string,string]=[receive?'DMA 写主存':'DMA 读主存',timeUs(transfer),n+' B ÷ '+dma+' B/μs'];
      const linkRow:[string,string,string]=[receive?'从链路接收':'送上链路',timeUs(wire),8*n+' bit ÷ '+rate+' bit/μs'];
      return {
        steps: [receive?linkRow:dmaRow,receive?dmaRow:linkRow,['两段总计',timeUs(wire+transfer),'串行时将两段时间相加']],
        caption:'按数据实际移动的先后读',
        cells:path.map((place,i)=>({label:['起点','交接','终点'][i],value:place,state:i===1?'active':'ok'})),
        note: '链路的 '+rate+' Mbit/s 等于 '+displayNumber(rate/8)+' MB/s。'+(wire>transfer?'发完这些位比搬完内存数据更久。':wire<transfer?'链路够快，这次 DMA 搬运用时更长。':'两段有效字节率相同，花费的时间一样。'),
      };
    },
    try: '把链路从 100 Mbit/s 改为 1 Gbit/s，再调低 DMA 带宽。哪一段会变得更慢？',
  },
  '11.2.1': {
    assumptions:'一条共享的半双工总线。甲在 0 μs 开始发送，若无冲突，每帧持续 60 μs。信号刚好到达乙时按忙处理，只观察第一次尝试。',
    inputs:[range('单程传播时延',1,10,5,'μs'),range('乙准备发送的时刻',0,15,3,'μs')],
    compute:([tau,delta])=>{
      const collision=delta<tau;
      return {
        steps:[
          ['甲的信号到乙',timeUs(tau),'从 0 μs 出发，经过一个单程传播时延'],
          ['乙在 '+timeUs(delta)+' 侦听',collision?'本地空闲，开始发':'介质忙，等待',collision?'甲的信号还要 '+timeUs(tau-delta)+' 才到乙':'信号已经到达，甲的帧尚未结束'],
          ['甲发现冲突的时刻',collision?timeUs(delta+tau):'本轮无冲突',collision?'乙发信号的时刻也得加一个单程传播时延':'乙没有发出信号，甲继续发'],
        ],
        caption:'站在两端看同一轮发送',
        table:{headers:['观察者','本机开始发','听到对方的首个信号','处理'],rows:[
          ['甲','0 μs',collision?timeUs(delta+tau):'未听到',collision?'中止并退避':'继续发送'],
          ['乙',collision?timeUs(delta):'尚未发',timeUs(tau),collision?'中止并退避':'等介质空闲'],
        ],active:collision?[0,1]:[1]},
        note:delta===0?'两端同时开始发送，经过 '+timeUs(tau)+'，双方同时察觉冲突。':collision?'两端的信号在介质中相遇。乙从开始发送到察觉冲突只有 '+timeUs(tau-delta)+'，甲却已经发了 '+timeUs(delta+tau)+'。':'乙侦听时已经可以知道甲在发送。把准备时刻拨回 '+timeUs(tau-1)+' 看看。',
        caution:collision,
      };
    },
    try:'乙从信号到达前 1 μs 改为到达时才准备发，哪一个站的动作先变？',
  },
  '11.2.2': {
    assumptions:'五台主机 A～E 分别直连端口 1～5。没有 VLAN、环路和过期表项。每次重放到选中的帧为止。集线器只重复信号。',
    inputs:[
      choice('中央设备',['交换机','集线器']),
      choice('观察到哪一帧',['1 · A→B','2 · B→A','3 · A→B','4 · C→广播','5 · D→E','6 · E→D']),
      choice('交换机的初始表',['空表','已知 B 在 2 口']),
    ],
    compute:([hub,last,known])=>{
      const hosts='ABCDE',ports=[1,2,3,4,5], learned:Record<string,number>=known&&!hub?{B:2}:{};
      const sequence=[['A','B'],['B','A'],['A','B'],['C','广播'],['D','E'],['E','D']];
      let why='',total=0,exits:number[]=[];
      const rows=sequence.slice(0,last+1).map(([src,dst],i)=>{
        const input=hosts.indexOf(src)+1;
        if(!hub) learned[src]=input;
        const out=learned[dst];
        exits=out?[out]:ports.filter(p=>p!==input);
        why=hub?'重复信号':dst==='广播'?'广播，向其他端口复制':out?'已知单播':'未知单播，泛洪';
        total+=exits.length;
        return [i+1,src+' → '+dst,hub?'无地址表':src+' → '+input,why,exits.join('、')];
      });
      const [src,dst]=sequence[last];
      return {
        steps:[
          ['① 本帧入口',String(hosts.indexOf(src)+1)+' 口',hub?'不查帧头':src+' 从这里来，更新地址表'],
          ['② 本帧去向',exits.join('、')+' 口',why+'，目的仍为 '+dst],
          ['③ 累计输出',total+' 份','本帧占 '+exits.length+' 份，之前的 '+last+' 帧也计入总数'],
        ],
        caption:'从第一帧顺次重放',
        table:{headers:['序号','输入帧','学到或刷新的映射','转发依据','出口号'],rows,active:[last]},
        cells:ports.map(p=>({label:p+' 口 · '+hosts[p-1],value:hub?'无表':learned[hosts[p-1]]?'已学习':'未知',state:exits.includes(p)?'active':'muted'})),
        note:'亮起的端口是当前出口。'+(hub?'集线器对所有输入都做相同的重复。':dst==='广播'?'这次目的为六个 FF。即使表里有 A、B，也不能只发给它们。':learned[dst]?'表中已知 '+dst+' 的端口，可以定向发送。':'设备要等 '+dst+' 自己发来一帧，才能从源地址学到它的端口。'),
      };
    },
    try:'按空表重放前三帧，再换成集线器。哪一帧开始出现数量差异？',
  },
  '11.2.3': {
    assumptions:'一份数据沿直线传递。各段长度与速率相同，逐站收齐再发，每段实际发送的字节数相等。仅计算发送与传播，不计处理和排队。',
    inputs:[
      range('中转设备',0,4,2,'台'),range('每段发出的长度',100,1500,1000,'B',100),
      choice('各段速率',['10 Mbit/s','100 Mbit/s','1 Gbit/s'],1),range('单段传播',0,200,30,'μs',5),
    ],
    compute:([routers,n,speed,prop])=>{
      const links=routers+1,rate=[10,100,1000][speed],tx=n*8/rate,per=tx+prop;
      return {
        steps:[
          ['① 链路数',links+' 段',routers+' 个中转点把首尾之间的路径分成 '+links+' 段'],
          ['② 每段发送',timeUs(tx),n*8+' bit ÷ '+rate+' bit/μs'],
          ['③ 每段完成',timeUs(per),timeUs(tx)+' 发完，再等末位传播 '+timeUs(prop)],
          ['④ 末位到达目的地',timeUs(per*links),links+' 段依次进行，收齐才转发'],
        ],
        caption:'以第一位出发为零点',
        table:{headers:['段号','从哪里发','开始发','末位发出','下站收齐'],rows:Array.from({length:links},(_,i)=>[
          i+1,i?'中转点 '+i:'甲',timeUs(i*per),timeUs(i*per+tx),timeUs((i+1)*per),
        ]),active:[links-1]},
        note:'总发送时间 '+timeUs(links*tx)+'，总传播时间 '+timeUs(links*prop)+'。在这个模型中，速率只会改变发送时间。',
      };
    },
    try:'保持其余条件不变，增加一台中转设备，总时间会增加几倍单段用时？',
  },
  '11.3.1': {
    assumptions:'把 IPv4 的四个十进制分量从左到右看成四个字节。这里只算数位的写法，不判断地址能否分配给普通主机。',
    inputs:[range('第 1 组',0,255,192),range('第 2 组',0,255,168),range('第 3 组',0,255,1),range('第 4 组',0,255,11)],
    compute:values=>{
      const hex=values.map(octet).join(''),n=values.reduce((sum,b)=>sum*256+b,0);
      return {
        steps:[
          ['① 点分十进制',values.join('.'),'每组 0 至 255，四组同样宽'],
          ['② 依次拼接', '0x'+hex,'每组各用两位十六进制数，不够时在左边补 0'],
          ['③ 无符号整数',String(n),'从左到右，每纳入下一组就把已有的数乘 256 再加该组值'],
        ],
        caption:'每组的高低半字节各对应一位十六进制数',
        table:{headers:['字节','十进制','高四位','低四位','除 16 的商、余数','十六进制'],rows:values.map((b,i)=>[
          i+1,b,bits(b).slice(0,4),bits(b).slice(4),Math.floor(b/16)+'、'+(b%16),octet(b),
        ])},
        note:'按网络中从高到低的次序读是 '+values.map(octet).join(' ')+'。把第一组拨到 255，可观察最高位为 1 时的无符号表示。',
      };
    },
    try:'把最后一组从 15 调到 16，再调到 0。哪两位十六进制数字会变化？',
  },
  '11.3.2': {
    assumptions:'取一个 /16 网段内的地址，给定 /16 至 /30 的前缀。采用普通 IPv4 子网约定，网络地址与广播地址都不分配给主机。',
    inputs:[
      choice('前两组',['172.16','192.168']),range('第 3 组',0,255,1),range('第 4 组',0,255,1),range('前缀长度',16,30,19,'位'),
    ],
    compute:([pair,c,d,p])=>{
      const [a,b]=pair?[192,168]:[172,16],ip=((a*256+b)*256+c)*256+d;
      const size=2**(32-p),mask=2**32-size,base=(ip&mask)>>>0,end=base+size-1;
      const bytes=(n:number)=>[24,16,8,0].map(shift=>(n>>>shift)&255);
      const dotted=(n:number)=>bytes(n).join('.');
      const reserved=ip===base?'网络地址':ip===end?'广播地址':'可用主机地址';
      return {
        diagram:{kind:'address',bytes:bytes(ip),prefix:p},
        steps:[
          ['① /'+p+' 的掩码',dotted(mask),'高 '+p+' 位为 1，低 '+(32-p)+' 位为 0'],
          ['② 逐位相与',dotted(base),'把 '+dotted(ip)+' 的主机位清零，得到网络地址'],
          ['③ 广播地址',dotted(end),'从网络地址加 '+(size-1)+'，使主机位全为 1'],
          ['④ 可分配数量',size-2,'共有 2 的 '+(32-p)+' 次方个地址，扣除首尾两个'],
        ],
        caption:'从上到下做按位与。主机部分这一行仅保留低位。',
        table:{headers:['字段','第 1 组','第 2 组','第 3 组','第 4 组'],rows:[
          ['IP',...bytes(ip).map(bits)],['掩码',...bytes(mask).map(bits)],
          ['网络',...bytes(base).map(bits)],['主机部分',...bytes(ip-base).map(bits)],
        ],active:[2]},
        cells:[
          {label:'分类',value:reserved,state:ip===base||ip===end?'warn':'ok'},
          {label:'主机部分的整数值',value:ip-base,state:'active'},
          {label:'首个可用',value:dotted(base+1),state:'ok'},
          {label:'末个可用',value:dotted(end-1),state:'ok'},
        ],
        note:'在原来的 /16 中共划出 '+2**(p-16)+' 个这样的等长子网。当前地址距网络地址 '+(ip-base)+' 个位置。'+(ip===base||ip===end?'它位于保留的边界。':'它落在可用区间内。'),
        caution:ip===base||ip===end,
      };
    },
    try:'保持 172.16.1.1 不变，在 /19 与 /24 之间切换。主机部分为什么从 257 变为 1？',
  },
  '11.3.3': {
    assumptions:'本地纸面路由表。先在可用的匹配项中选最长前缀，同前缀的两个出口来自同一协议，取较小代价。代价相同时用表中靠前项演示一种选择。',
    inputs:[
      choice('目的地址前三组',['192.0.2','198.51.100']),range('末组',1,254,201),
      choice('明细路由',['都可用','移除两条 /26','只保留 /24']),
      range('出口 D 的代价',1,16,4),choice('默认路由',['保留','移除']),
    ],
    compute:([group,d,mode,costD,noDefault])=>{
      const dest=group?'198.51.100.'+d:'192.0.2.'+d;
      const entries=[
        {id:'A',p:24,start:0,cost:1,on:true},
        {id:'B',p:25,start:128,cost:2,on:mode!==2},
        {id:'C',p:26,start:192,cost:8,on:mode===0},
        {id:'D',p:26,start:192,cost:costD,on:mode===0},
        {id:'E',p:0,start:0,cost:1,on:!noDefault},
      ].map(e=>({...e,match:e.on&&(e.p===0||(!group&&d>=e.start&&d<e.start+2**(32-e.p)))}));
      const candidates=entries.filter(e=>e.match), max=Math.max(-1,...candidates.map(e=>e.p));
      const best=candidates.filter(e=>e.p===max).sort((a,b)=>a.cost-b.cost), pick=best[0];
      return {
        steps:[
          ['① 目的 IP',dest,candidates.length+' 个可用表项包含它'],
          ['② 最长匹配',pick?'/'+max:'无',pick?'这一长度还剩 '+best.length+' 个出口候选':'所有可用前缀均未命中'],
          ['③ 下一步',pick?'出口 '+pick.id:'无法转发',pick?(best.length>1?'比较同前缀的代价，选中 '+pick.cost:'最长前缀只剩一个候选'):'无可用默认路由，也没有匹配的明细路由'],
        ],
        caption:'先看是否可用，再从命中项中筛选',
        table:{headers:['出口','前缀','覆盖末组','代价','判定'],rows:entries.map(e=>[
          e.id,e.p?'192.0.2.'+e.start+'/'+e.p:'0.0.0.0/0',e.p?e.start+'～'+(e.start+2**(32-e.p)-1):'全部地址',
          e.cost,!e.on?'已移除':!e.match?'不匹配':e===pick?'选中':e.p<max?'前缀较短':e.cost===pick.cost?'同代价':'代价较大',
        ]),active:pick?[entries.indexOf(pick)]:[]},
        note:!pick?'无法从这张表决定下一跳。':max===0?'没有明细匹配，默认路由接手。':best.length===2&&best[0].cost===best[1].cost?'最长前缀的两个候选代价相同。本例固定选表中靠前者。':'较短前缀的代价即便更小，也不会取代一个更具体的匹配。',
        caution:!pick,
      };
    },
    try:'让末组依次为 127、128、191、192。再换成 198.51.100 并移除默认路由，结果如何？',
  },
  '11.3.4': {
    assumptions:'单个应用数据块，恰好放入一个 TCP 段或 UDP 数据报。TCP 和 IPv4 首部各 20 B，UDP 首部 8 B。无选项、分片和 VLAN 标签，帧计 FCS，未计前导码和帧开始符。',
    inputs:[range('应用数据',1,1460,3,'B'),choice('传输协议',['TCP','UDP'])],
    compute:([data,udp])=>{
      const proto=udp?'UDP':'TCP',th=udp?8:20,transport=data+th,ip=transport+20;
      const pad=Math.max(0,46-ip),frame=14+ip+pad+4;
      return {
        steps:[
          ['① 应用层',data+' B','交给传输层的原始内容'],
          ['② '+proto+(udp?' 数据报':' 段'),transport+' B',data+' B + '+th+' B 首部'],
          ['③ IPv4 包',ip+' B',transport+' B + 20 B 首部'],
          ['④ 以太网帧',frame+' B','帧头 14 B，IP 包 '+ip+' B，填充 '+pad+' B，FCS 4 B'],
        ],
        caption:'按照帧内实际次序从左向右读',
        cells:[
          {label:'帧头',value:'14 B',state:'muted'},{label:'IP 首部',value:'20 B',state:'muted'},
          {label:proto+' 首部',value:th+' B',state:'muted'},{label:'应用数据',value:data+' B',state:'ok'},
          {label:'填充',value:pad+' B',state:pad?'active':'muted'},{label:'FCS',value:'4 B',state:'muted'},
        ],
        note:'应用数据占帧长的 '+displayNumber(100*data/frame,2)+'%。'+(pad?'IP 包短于 46 B，填充只算在以太网数据区，IP 包长度保持不变。':'IP 包已够 46 B，无须为以太网补齐。'),
      };
    },
    try:'保持应用数据为 3 B 切换 TCP 与 UDP。首部差了 12 B，帧长为什么没有跟着变化？',
  },
  '11.4.1': {
    assumptions:'一台纸面 TCP 服务器用 fd 3 在端口 8000 监听。所有到达的连接均已完成握手并排队，队列足够大。按顺序取出，每次分配下一个空闲 fd，最后可关闭首条已接收连接。',
    inputs:[
      range('到达连接数',0,5,3),range('本轮最多接收',0,5,2),choice('接收后',['全部保留','关闭首条已接收连接']),
    ],
    compute:([arrivals,limit,release])=>{
      const accepted=Math.min(arrivals,limit),closed=Number(Boolean(release&&accepted)),active=accepted-closed,pending=arrivals-accepted;
      return {
        steps:[
          ['① 等待接收',arrivals+' 条','每个客户端使用不同的临时端口，服务器端口相同'],
          ['② 成功 accept',accepted+' 次',accepted?'新 fd 从 4 分配到 '+(3+accepted)+'，队列还剩 '+pending+' 条':'没有从队列取出连接'],
          ['③ 当前已连接 fd',active+' 个',closed?'fd 4 已关闭，fd 3 仍在监听':'监听描述符不计入已连接描述符'],
          ['④ 本进程的套接字 fd',active+1,'1 个监听 fd + '+active+' 个仍然打开的已连接 fd'],
        ],
        caption:'这台服务器从一条监听记录开始',
        table:{headers:['连接','客户端临时端口','本地端口','当前 fd','状态'],rows:[
          ['监听','—',8000,3,'继续监听'],
          ...Array.from({length:arrivals},(_,i)=>[
            '客户 '+(i+1),50001+i,8000,i>=accepted||(!i&&closed)?'—':i+4,
            i>=accepted?'排队中':!i&&closed?'已关闭 fd 4':'可读写',
          ]),
        ],active:[0]},
        note:(pending?'排队中的连接还没有交给应用，成功 accept 才会新增一个 fd。':'队列已空。此时再调用阻塞式 accept，在没有错误或中断时会等待下一个连接。')+(release&&!accepted?'当前没有已接收的连接可关。':''),
      };
    },
    try:'让 3 个客户端排队，只接收 2 个，再关闭首个连接。监听 fd、可读写 fd 和排队数各怎样变化？',
  },
  '11.4.2': {
    assumptions:'端口为 16 位无符号值。把数字填入本机 IPv4 地址结构的 sin_port 字段，再按网络字节序从低内存地址依次读两个字节。',
    inputs:[
      range('端口号',1,65535,8000),choice('主机字节序',['小端','大端']),choice('写入 sin_port',['调用 htons','直接写原整数']),
    ],
    compute:([port,big,skip])=>{
      const hi=port>>>8,lo=port&255,native=big?[hi,lo]:[lo,hi];
      const bytes=skip?native:[hi,lo],seen=bytes[0]*256+bytes[1],same=seen===port;
      const hostValue=big?seen:bytes[1]*256+bytes[0];
      return {
        steps:[
          ['① 原端口',h(port,4),port+' = '+hi+' × 256 + '+lo],
          ['② 本机原值的字节',native.map(octet).join(' '),big?'大端机把高位字节放在低地址':'小端机把低位字节放在低地址'],
          ['③ sin_port 的字节',bytes.map(octet).join(' '),(skip?'没有调用转换函数':'按网络序放置')+'，按本机整数查看为 '+h(hostValue,4)],
          ['④ 按网络序解释',seen,bytes[0]+' × 256 + '+bytes[1]+' = '+seen],
        ],
        caption:'把内存中较低地址的字节写在左边',
        table:{headers:['对象','低地址','高地址'],rows:[
          ['本机端口原值',...native.map(octet)],['sin_port 实际内容',...bytes.map(octet)],['网络序要求',octet(hi),octet(lo)],
        ],active:[1]},
        note:!same?'两个字节颠倒，实际指定了另一个端口。':skip?(big?'本机恰好已经是大端，换到小端就可能出错。':'这个端口的两个字节恰好相等，遗漏转换也看不出来。'):'转换保证高位字节排在前面。可移植代码依然使用 htons，不手工猜本机的字节序。',
        caution:!same,
      };
    },
    try:'在小端机器上给 8000 省去转换，再把端口改成 257。为什么第二次看不出错误？',
  },
  '11.4.3': {
    assumptions:'纸面计算器发送一行 ASCII，格式固定为 a+b-c*7 后跟一个换行字节，图中用 ↵ 标出换行。a、b、c 各占一位。假定每次读取都取得设置的块长，末次只取余下部分，收齐一行即停止。',
    inputs:[
      range('第一项 a',0,9,1),range('第二项 b',0,9,5),range('乘数 c',0,9,3),
      range('每次读取',1,8,3,'B'),range('最多读几次',1,8,3,'次'),
    ],
    compute:([a,b,c,width,limit])=>{
      const expression=a+'+'+b+'-'+c+'*7',line=expression+'\n';
      const read=Math.min(line.length,width*limit),buffer=line.slice(0,read),complete=buffer.endsWith('\n');
      const visible=(s:string)=>s.replace('\n','↵');
      const rows=Array.from({length:Math.ceil(read/width)},(_,i)=>{
        const part=buffer.slice(i*width,(i+1)*width),all=buffer.slice(0,(i+1)*width);
        return [i+1,part.length,visible(part),visible(all),all.endsWith('\n')?'收到行末':'继续等'];
      });
      const result=complete?a+b-c*7:undefined;
      return {
        steps:[
          ['① 客户端交出的内容',visible(line),expression.length+' 个可见字符加 1 个换行字节'],
          ['② 服务端已拼接',read+' B',complete?'遇到换行，取出一整行':'还缺 '+(line.length-read)+' B，不能提前返回结果'],
          ['③ 先合并乘法项',complete?'−'+c+' × 7 = '+(-c*7):'等待完整请求',complete?'前两项保留为 '+a+' 与 '+b:'拼接是接收过程，尚未交给算术处理'],
          ['④ 返回值',result===undefined?'尚未产生':String(result),result===undefined?'继续读取并检查行末':a+' + '+b+' − '+(c*7)+'，十进制结果文本占 '+String(result).length+' B，未计行末'],
        ],
        caption:'接收端每次只追加实际读到的字节',
        table:{headers:['次数','本次字节数','本次读到','已拼接','行状态'],rows,active:[rows.length-1]},
        cells:[...line].map((ch,i)=>({label:'偏移 '+i,value:i<read?visible(ch):'·',state:i>=read?'muted':ch==='\n'?'ok':'active'})),
        note:complete?'调整块长只改变拼接过程。只要接收完整，结果都由表达式决定。':'即使已经看见全部算式，按照这份协议也要等到行末。真实 TCP 读取还可能更短，需按实际返回值累计。',
        caution:!complete,
      };
    },
    try:'保持题中三个数字不变，先只读 7 B，下一次补上最后 1 B。为什么收到第 8 个字节后才能计算？',
  },
};
