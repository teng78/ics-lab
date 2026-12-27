export const buildStages=[
  {name:'预处理',flag:'-E',out:'demo.i',description:'看展开后的 C 源码，宏和头文件已处理。'},
  {name:'编译',flag:'-S',out:'demo.s',description:'可以读到汇编助记符，下一步才把它编码成机器指令。'},
  {name:'汇编',flag:'-c',out:'demo.o',description:'包含目标代码和重定位信息，通常仍要和其他模块链接。'},
  {name:'链接',flag:'',out:'demo',description:'各目标与所需库合在一起，产生可执行文件。'},
];
export function gccCommand(stage:number,optimization:string,debug:boolean,warn:boolean,define:boolean) {
  const current=buildStages[stage];
  return ['gcc',current.flag,optimization,warn&&'-Wall',debug&&'-g',define&&'-DLIMIT=8','demo.c','-o',current.out].filter(Boolean).join(' ');
}

// This is a trace of a known example. The next line is shown before its effects.
export const sourceLines=['int twice(int x) {','    return x * 2;','}','','int main(void) {','    int n = 3;','    int out = twice(n);','    return out;','}'];
export const executableLines=[6,7,2,8];
export type DebugAction='run'|'next'|'step'|'continue'|'finish';
export const traceEnd=executableLines.length;
export function gdbMove(pc:number,action:DebugAction,breaks:number[]) {
  const resume=(from:number)=>{
    const next=executableLines.findIndex((line,i)=>i>from&&breaks.includes(line));
    return next<0?traceEnd:next;
  };
  if(action==='run')return resume(-1);
  if(pc<0||pc===traceEnd)return pc;
  if(action==='continue')return resume(pc);
  if(action==='finish')return pc===2?3:pc;
  if(action==='next'&&pc===1&&!breaks.includes(2))return 3;
  return pc+1;
}

export function gdbStop(pc:number) {
  const line=executableLines[pc];
  const main=pc>=0&&pc<traceEnd;
  const nested=pc===2;
  const explanation=pc<0?'先用 run 运行到断点。左侧圆点可以增减断点。':
    pc===0?'断在初始化之前，此时不能把 n 当作已赋值的 3。试试 next。':
    pc===1?'现在 n 是 3。step 可进入 twice，next 通常会等它算完。':
    pc===2?'现在站在 twice 里，参数 x 为 3。返回后才把 6 写入外层 out。':
    pc===3?'twice 已经返回，out 是 6。下一行把 6 交回给运行环境。':
    '程序已退出，退出状态为 6。可重新设置断点，再按 run。';
  return {
    line:line??null,live:main,nested,explanation,
    location:pc<0?'尚未运行':!main?'已退出':(nested?'twice':'main')+' · 第 '+line+' 行',
    frames:!main?[]:nested?['#0 twice(x = 3)','#1 main()']:['#0 main()'],
    locals:!main?'无当前栈帧':nested?'x = 3':pc===0?'n 待赋值':pc===1?'n = 3，out 待赋值':'n = 3，out = 6',
  };
}
