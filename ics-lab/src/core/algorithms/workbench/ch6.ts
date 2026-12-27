import { choice, range, displayNumber, type Models } from './model';

const binary=(x:number)=>x.toString(2).padStart(4,'0');

export const ch6: Models = {
  '6.3.3':{
    assumptions:'用四个位表示一小段单比特浮栅存储。只检查 1→0 的位方向，不模拟芯片整页写入次数、时序和纠错限制。',
    inputs:[{...range('旧值',0,15,5),format:binary},{...range('目标',0,15,10),format:binary}],
    compute:([before,goal])=>{
      const impossible=goal&~before;
      const bits=[3,2,1,0].map(i=>{
        const a=(before>>i)&1, b=(goal>>i)&1;
        return {label:'位 '+i+' · '+a+' → '+b,value:a===b?'保留':a?'可写零':'需恢复一',state:a===b?'muted' as const:a?'ok' as const:'warn' as const};
      });
      return {
        cells:bits,
        steps:[['旧值',binary(before),'已经为 0 的格不能直接变白。'],['只涂黑',binary(before&goal),'对应旧值和目标逐位做 AND。'],['需要恢复的位',binary(impossible),'掩码中的 1 标出需要从 0 变 1 的位置。'],['处理',impossible?'换页或擦除':'方向允许',impossible?'新值可另写到已擦除的页。':'在此简化模型里可以直接完成。']],
        note:impossible?'若在原块重新编程，先保存同块其他有效内容，擦除后从全 1 写到 '+binary(goal)+'。':'方向允许不代表实际 NAND 一定允许对已写过的页继续部分编程。',
        caution:!!impossible,
      };
    },
    try:'目标换成 0001，旧值改为 0101 和 0100 分别试一次。',
  },
  '6.3.4':{
    assumptions:'刚写满的块有 8 页。别处有足够的预留页供搬移和新增写入。只数本轮数据页编程，不含元数据。',
    inputs:[range('块内有效页',0,8,2,'页'),range('主机写入',1,8,3,'页')],
    compute:([kept,writes])=>({
      caption:'准备回收的物理块，需保留的页先移到别处',
      cells:Array.from({length:8},(_,i)=>({label:'页 '+i,value:i<kept?'有效 · 搬走':'失效',state:i<kept?'active':'muted'})),
      steps:[['搬移',kept+' 页','只有有效数据要迁移。'],['净回收',8-kept+' 页','擦出 8 页，扣掉搬移占用的空页。'],['内部编程',kept+writes+' 页','本轮主机写入加搬移量。'],['写放大',displayNumber((kept+writes)/writes)+' 倍','内部编程量 ÷ 主机请求量，最多显示两位小数。']],
      note:kept===8?'全部有效时强行回收没有净收益。真实回收通常会优先考虑失效页较多的候选块。':'计入主机写入后，整个设备的空闲页数变化为 '+(8-kept-writes)+' 页。负数表示还消耗了别处的预留空页。',caution:kept===8,
    }),
    try:'先把有效页调成 0，再调成 8。什么情况下回收一块却一个空位也没多？',
  },
  '6.4.5':{
    assumptions:'发地址占 1 拍，随后等待给定的准备拍数，每批传数据 1 拍。普通请求不可重叠。突发只等一次，此后每拍可供 1 字。',
    inputs:[choice('块长',['2 字','4 字','8 字','16 字'],1),range('准备时间',1,20,10,'拍'),choice('高亮方案',['逐字请求','双字请求','单字宽突发'],2)],
    compute:([size,wait,pick])=>{
      const n=2**(size+1), rows=[n,n/2,1].map((start,i)=>{
        const data=i===1?n/2:n;
        return {name:['逐字','双字','突发'][i],start,waiting:start*wait,data,total:start*(1+wait)+data};
      });
      const v=rows[pick];
      return {
        table:{headers:['方式','发址拍','准备拍','数据拍','总拍数'],rows:rows.map(x=>[x.name,x.start,x.waiting,x.data,x.total]),active:[pick]},
        steps:[['发地址',v.start+' 拍','本次采用'+v.name+'方式。'],['等待读取',v.waiting+' 拍',v.start+' 次 × '+wait+' 拍。'],['传送数据',v.data+' 拍','整块共 '+n+' 个字。'],['完成一块',v.total+' 拍','三段时间不重叠，直接相加。']],
        note:'与逐字请求相比，这种方案节省 '+(rows[0].total-v.total)+' 拍。双字方案需要更宽的数据通路，突发方案需要内部连续供数。',
      };
    },
    try:'同样是四个字，哪种方案减少了数据拍，哪种主要减少了准备拍？',
  },
  '6.4.6':{
    assumptions:'int a[4][8] 按行存放，首址 0，int 4 B。直接映射，每块 16 B，初始全空。只算数组读，每次基本 1 拍，缺失另罚给定拍数，完全阻塞。',
    inputs:[choice('内层步进',['换列，按行读','换行，按列读'],1),choice('Cache 行数',['2 行','4 行','8 行'],1),range('读到第几次',1,32,6),range('额外罚时',1,50,10,'拍')],
    compute:([col,size,k,penalty])=>{
      const lines=2**(size+1), slots:Array<number|undefined>=Array(lines).fill(undefined);
      let misses=0, saved=0;
      const log=Array.from({length:32},(_,i)=>{
        const r=col?i%4:Math.floor(i/8), c=col?Math.floor(i/4):i%8;
        const addr=(r*8+c)*4, block=Math.floor(addr/16), index=block%lines, old=slots[index];
        const hit=block===old;
        if(!hit)misses++;
        if(i<k)saved=misses;
        slots[index]=block;
        return {item:'a['+r+']['+c+']',addr,block,index,old,hit,slots:[...slots]};
      });
      const x=log[k-1], start=Math.max(0,k-5);
      return {
        caption:'第 '+k+' 次访问结束后的缓存。蓝色标出本次访问的行',
        cells:x.slots.map((b,i)=>({label:'行 '+i,value:b===undefined?'空':'块 '+b,state:i===x.index?'active':b===undefined?'muted':'ok'})),
        table:{headers:['次序','元素','字节地址','块号 → 行号','结果'],rows:log.slice(start,k).map((v,i)=>[i+start+1,v.item,v.addr,v.block+' → '+v.index,v.hit?'命中':v.old===undefined?'缺失，填空行':'缺失，换出块 '+v.old]),active:[k-start-1]},
        steps:[['当前块号',x.block,x.addr+' ÷ 16 向下取整。'],['当前行号',x.index,'块号对 '+lines+' 取余，标记为 '+Math.floor(x.block/lines)+'。'],['累计缺失',saved+' 次','已读 '+k+' 次，命中 '+(k-saved)+' 次。'],['累计周期',k+penalty*saved+' 拍',k+' + '+saved+' × '+penalty+'。']],
        note:'完整扫完 32 次会有 '+misses+' 次缺失，命中率为 '+((32-misses)*100/32)+'%，合计 '+(32+penalty*misses)+' 拍。'+(col&&lines===8?'八个块都能留下，按列也能复用。':'试着改变容量，注意同一个块再次被读到时还在不在。'),
      };
    },
    try:'切换读法，停在第 5 次。对照行 0 中保留的是哪一块。',
  },
};
