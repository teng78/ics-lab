import { defineLesson } from '../lesson';

export default defineLesson('4.1.7', {
  page:669, requires:['4.1.6','3.3.7'],
  opening:'double f(int n, double x, double *out, float y) 有四个参数。第二个参数 x 为什么走 XMM0，第三个参数 out 又为什么走 RSI？',
  focus:['本节按 Linux 下 System V AMD64 的普通标量调用约定。先分类型，再在各自队伍里编号。','指针看地址本身，哪怕指向 double，也消耗整数类名额。','普通 float 或 double 返回值看 XMM0，跨调用保留的临时量要由调用者妥善保存。'],
  guide:{
    title:'两队同时取号，指向浮点数的人排哪队？',
    story:'车站有两个窗口。一个收整数和地址，一个收浮点值。两边独立发号。信封里装着取货地址，仓库里放的货物再特殊，这封信也归地址窗口。',
    rows:[['n 和 out','整数队先取 RDI，再取 RSI。int n 用低 32 位 EDI。'],['x 和 y','浮点队分别取 XMM0、XMM1 的低位。'],['第九个 double','八个浮点名额用完，额外参数由栈传递。']],
    check:['把第一个参数从 int 改成 double，会怎样影响后面的 x？','新参数占了 XMM0，x 顺延到 XMM1，out 成为整数队第一项。'],
    near:['4.1.6','先过一遍整数寄存器顺序和调用者的保存责任。'],far:['3.3.7','通过 movss、movsd 和转换指令核实参数宽度。'],
  },
  points:[
    [669,'浮点参数寄存器','floating-point argument register','在本节约定中，普通标量 float 和 double 参数依次占用 XMM0 至 XMM7 的低位。多出来的浮点参数放在调用栈中。这里讨论固定原型，不推广到所有平台和特殊聚合类型。','把参数在原型里的绝对序号减一当成 XMM 编号，混合传参时会出错。','浮点队从零起数，前八个各用一个 XMM。','两个 int 后的第一个 float 分到哪里？','整数类不占浮点队的号，第一个 float 在 XMM0 低 32 位。'],
    [669,'混合类型传参','mixed-class arguments','普通整数和指针依次使用 RDI、RSI、RDX、RCX、R8、R9。整数队与浮点队单独计数，一队用尽时另一队仍可继续分寄存器。','double 指针传来的是地址。第一次解引用读到的值才是 double。','给每个参数标明传值种类，再分两队编号。','前六项都是 long，随后是一个 double 和一个指针，谁走栈？','double 仍有 XMM0 可用，指针属于第七个整数类参数，走栈。'],
    [669,'浮点返回与保存','floating-point return and preservation','普通标量浮点返回值放在 XMM0 低位。此约定下 XMM 寄存器都属于调用者保存。若调用之后仍需要原来的参数值，调用者要提前安排保留。','从函数回来时，不能把仍在 XMM0 中的旧实参与函数结果混为一谈。','返回读零号，跨调用仍要用的值提前留好。','调用前 XMM3 中的临时量，返回后能无条件接着用吗？','被调用过程有权改写 XMM3，调用者要保存它或能重新计算。'],
  ],
  body:[{kind:'code',lang:'c',source:{tag:'supplement'},lines:['double scale(long n, double x, double *out, float y) {','    *out = x;','    return n * (double)y;','}']}],
  table:['对照 scale 的参数和返回',['对象','进入时','使用时'],['n','RDI','转换为 double 参与乘法'],['x','XMM0 低 64 位','存向 out 指向的位置'],['out','RSI','取地址，不消耗浮点名额'],['y','XMM1 低 32 位','扩为 double'],['返回值','调用结束时看 XMM0','旧 x 已允许被覆盖']],
  example:['从一次存储反推参数','进入 scale 后看到 vmovsd %xmm0, (%rsi)，这行对应哪一句？如果 n = 3、x = 8、y = 1.5，调用后有哪些可见结果？','先按类型编号，XMM0 中是 x，RSI 中是 out。AT&T 语法中括号表示按地址访存。','因此这行完成 *out = x，写入 8.0。返回值为 3 × 1.5 = 4.5，经 XMM0 交回。'],
  lab:['两队发号','把整数、指针和浮点参数排进正确的队','编辑一处形参类型，跟踪后续寄存器是否需要改号。换到名额用尽的原型再做一次。'],
  practice:[
    ['void g(double a, long b, float c, int *p) 的 p 在哪里？',['RSI','RCX','XMM2'],'只给整数和地址发整数队的号。','b 在 RDI，p 在 RSI。a 和 c 各用一个 XMM。'],
    ['仅有 11 个 double 标量形参，按本节约定有几个经栈传递？','3','先填满八个浮点名额。','11 − 8 = 3。'],
    ['一个返回 double 的过程必须在返回前恢复 XMM0 的入参值。','false','把入参和返回分成两个时间点。','返回时 XMM0 低位承载结果，旧值没有被调用者保存保证。'],
  ],
});
