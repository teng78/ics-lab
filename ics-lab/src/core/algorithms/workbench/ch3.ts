import { choice, range, type Models } from './model';

export const ch3: Models = {
  '3.3.5':{
    assumptions:'开始时 TOP = 0，八个位置都空。数值都可精确表示，FADDP 取栈顶两项求和并弹出一项。',
    inputs:[range('整数 a',-5,9,3),range('浮点 b',-3,6,2.5,'',0.5),choice('执行到',['初始','FILD a','FLD b','FADDP','存回'],2),choice('最后一步',['FST','FSTP'],1)],
    compute:([a,b,stage,pop])=>{
      const stack=[[],[a],[b,a],[a+b],pop?[]:[a+b]][stage];
      const top=(8-stack.length)%8;
      return {
        caption:'按物理编号排开，空位表示当前没有有效栈项',
        cells:Array.from({length:8},(_,i)=>{
          const k=(i+8-top)%8;
          return {label:'R'+i+(k<stack.length?' · ST('+k+')':''),value:stack[k]??'空',state:k>=stack.length?'muted':k===0?'active':'ok'};
        }),
        steps:[
          ['栈深',stack.length,'两次压入后，带 P 的操作各减少一项。'],
          ['TOP',top,'编号按模 8 环绕。即使栈空，TOP 也有数值。'],
          ['ST(0)',stack[0]??'空',stack.length?'当前逻辑栈顶对应 R'+top+'。':'现在没有有效的栈顶值。'],
          ['内存结果',stage===4?a+b:'未写入','执行到存回时才更新结果槽。'],
        ],
        note:['先给整数 a 腾一个位置。','第一次压栈从 R0 绕到 R7。','R7 中的 a 没有动，逻辑名字变成 ST(1)。','先把和写进原 ST(1)，再弹栈。现在和就在 ST(0)。',pop?'内存拿到了结果，最后一项也已弹出。':'内存和 ST(0) 各有一份结果。'][stage],
      };
    },
    try:'停在「存回」，切换 FST 和 FSTP。哪一格发生了变化？',
  },
  '3.3.6':{
    assumptions:'两个等长数组逐项相加，完整组用一条打包加法。剩下的每对元素各用一条标量加法。只计加法条数。',
    inputs:[choice('指令与元素',['MMX 字节','SSE2 字节','SSE 单精度','AVX 单精度','AVX 双精度'],1),range('元素对数',1,160,35,'对')],
    compute:([kind,n])=>{
      const width=[64,128,128,256,256][kind], bits=[8,8,32,32,64][kind], lanes=width/bits;
      const groups=Math.floor(n/lanes), tail=n%lanes, count=groups+tail;
      return {
        caption:tail?'尾部还需要处理的元素，灰格不允许越界读取':'恰好装满，展示最后一个完整组',
        cells:Array.from({length:lanes},(_,i)=>({label:'位置 '+i,value:tail&&i>=tail?'空':'第 '+(n-(tail||lanes)+1+i)+' 对',state:tail&&i>=tail?'muted':tail?'warn':'ok'})),
        steps:[
          ['通道数',lanes,width+' 位 ÷ '+bits+' 位。'],
          ['完整组',groups+' 组','覆盖 '+groups*lanes+' 对元素。'],
          ['尾数',tail+' 对','总数除以通道数的余数。'],
          ['加法条数',count,groups+' 条向量加法，加上 '+tail+' 条标量加法。'],
        ],
        note:'原来要做 '+n+' 条标量加法。这里只比较指令数量，实际耗时还要计入访存、分支等操作。'+(groups===0?'本次不足一整组。':''),
      };
    },
    try:'把元素数从 31 调到 32，观察总加法条数为什么会突然减少。',
  },
  '3.3.7':{
    assumptions:'AT&T 语法，两个源都用 XMM。把输入按所选精度重新装入，每个源的第 i 格都在首值基础上增加不同的量。只展示参与算术的格子。',
    inputs:[choice('操作',['vsubss','vsubsd','vsubps','vsubpd'],1),choice('源顺序',['A, B, D','B, A, D']),range('A 最低格',-4,9,7.75,'',0.25),range('B 最低格',-4,9,2.25,'',0.25)],
    compute:([op,reverse,a,b])=>{
      const bits=op%2?64:32, n=op<2?1:128/bits;
      const rows=Array.from({length:n},(_,i)=>{
        const x=a+i, y=b+2*i;
        return [i,x,y,reverse?x-y:y-x];
      });
      const d=rows[0][3];
      return {
        table:{headers:['低位起编号','A 的数值','B 的数值',reverse?'D = A − B':'D = B − A'],rows,active:[0]},
        steps:[
          ['元素类型',bits===64?'double':'float','每个数占 '+bits+' 位。'],
          ['参与格数',n,op<2?'标量只算最低格。':'打包使用整个 128 位。'],
          ['最低格的差',d,reverse?'第一源是 B，故 A 减 B。':'第一源是 A，故 B 减 A。'],
          ['再向零截断',Math.trunc(d)||0,'单独对最低格再做 CVTT 转换。'],
        ],
        note:'对 '+d+' 向下取整得 '+Math.floor(d)+'。'+(Math.floor(d)!==Math.trunc(d)?'负小数向下走得更远，向零截断则更接近 0。':'此时两种取整相同，试一个带小数的负差。'),
      };
    },
    try:'交换源后，先写出差的正负号，再看截断结果。',
  },
};
