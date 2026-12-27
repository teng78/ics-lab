import { choice, type Models } from './model';

export const ch4: Models = {
  '4.1.7':{
    assumptions:'按 System V AMD64 的固定原型传递 long、double 和指针。参数名按声明顺序编号，表中仅列位置，不排栈内填充。',
    inputs:[choice('原型',['混合参数','多浮点','多地址']),choice('第一个参数',['long','double','double *'])],
    compute:([preset,first])=>{
      const arg=['long','double','double *'];
      const tail=[[1,2,1,0],[1,1,1,2,1,1,1,1,1,0],[2,0,2,2,1,0,2,1]][preset];
      const ints=['RDI','RSI','RDX','RCX','R8','R9'];
      let ng=0,nf=0,ns=0;
      const spill:number[]=[];
      const rows=[first,...tail].map((type,i)=>{
        const fp=type===1;
        const no=fp?nf++:ng++;
        const reg=fp&&no<8?'XMM'+no:fp?undefined:ints[no];
        if(!reg){ns++;spill.push(i);}
        return ['p'+(i+1),arg[type],(fp?'浮点':'整数')+'队第 '+(no+1)+' 个',reg??'经栈传递'];
      });
      return {
        table:{headers:['形参','声明类型','分类与队内序号','传递位置'],rows,active:spill.length?spill:[0]},
        steps:[['整数与地址',ng+' 个','使用 '+Math.min(ng,6)+' 个通用寄存器。'],['浮点',nf+' 个','使用 '+Math.min(nf,8)+' 个 XMM。'],['走栈',ns+' 个',ns?'高亮行已经用完该队名额。':'两队名额都够用。']],
        note:'第一个形参占用 '+rows[0][3]+'。'+(first===2?'指针指向 double，传递的仍然是地址。':'改变第一项类型后，可以逐行核对后面的编号。')+' 若函数返回 double，结果从 XMM0 读取。',
      };
    },
    try:'先选「多浮点」，把 p1 从 long 改为 double。哪一个参数刚好挤出寄存器？',
  },
};
