import type { UnitContent } from '../types';

/**
 * 4.1.4 递归过程调用（教材 PDF p656–p659）。
 * 第一个 block 是考点速览；图 4.10 与图 4.11 按教材图面重绘为 SVG（箭头几何已用 150 dpi 整页图核对）。
 */
const recursionFramesSvg = `
<defs>
  <marker id="arw44" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#dc2626"></path>
  </marker>
</defs>
<g font-size="10" fill="#0f172a">
  <rect x="90" y="20" width="190" height="28" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="180" y="38">⋮</text>
  <rect x="90" y="48" width="190" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="180" y="66">n</text>
  <rect x="90" y="76" width="190" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="180" y="94">返回地址1</text>
  <rect x="90" y="104" width="190" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="180" y="122">EBP在P中的值</text>
  <rect x="90" y="132" width="190" height="28" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="180" y="150">EBX在P中的值</text>
  <rect x="90" y="160" width="190" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="180" y="178">n−1</text>
  <rect x="90" y="188" width="190" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="180" y="206">返回地址2</text>
  <rect x="90" y="216" width="190" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="180" y="234">EBP在nn_sum(n)中的值</text>
  <rect x="90" y="244" width="190" height="28" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="180" y="262">EBX在nn_sum(n)中的值</text>
  <rect x="90" y="272" width="190" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="180" y="290">n−2</text>
  <rect x="90" y="300" width="190" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="180" y="318">返回地址3</text>
  <rect x="90" y="328" width="190" height="28" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="180" y="346">⋮</text>
</g>
<g stroke="#dc2626" stroke-width="1.4" fill="none">
  <line x1="58" y1="244" x2="88" y2="244" marker-end="url(#arw44)"></line>
  <line x1="58" y1="328" x2="88" y2="328" marker-end="url(#arw44)"></line>
</g>
<g font-size="10" fill="#dc2626">
  <text x="30" y="247">EBP</text>
  <text x="30" y="331">ESP</text>
</g>
<g stroke="#0f172a" stroke-width="1" fill="none">
  <path d="M286 20 L293 20 L293 104 L286 104"></path>
  <path d="M286 104 L293 104 L293 216 L286 216"></path>
  <path d="M286 216 L293 216 L293 328 L286 328"></path>
</g>
<g font-size="10" fill="#334155">
  <text x="300" y="66">调用过程P的栈帧</text>
  <text x="300" y="152">第一次被调用的递归</text>
  <text x="300" y="166">过程nn_sum(n)的栈帧</text>
  <text x="300" y="264">第二次被调用的递归过</text>
  <text x="300" y="278">程nn_sum(n−1)的栈帧</text>
</g>
`;

const recursionFlowSvg = `
<defs>
  <marker id="arw45" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#0284c7"></path>
  </marker>
</defs>
<g font-size="10" fill="#0f172a">
  <text x="90" y="24" text-anchor="middle">调用过程P</text>
  <text x="250" y="24" text-anchor="middle">nn_sum(n)</text>
  <text x="410" y="24" text-anchor="middle">nn_sum(n−1)</text>
  <text x="570" y="24" text-anchor="middle">nn_sum(0)</text>

  <rect x="25" y="40" width="130" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="90" y="56" text-anchor="middle">pushl %ebp</text>
  <rect x="185" y="40" width="130" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="250" y="56" text-anchor="middle">pushl %ebp</text>
  <rect x="345" y="40" width="130" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="410" y="56" text-anchor="middle">pushl %ebp</text>
  <rect x="505" y="40" width="130" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="570" y="56" text-anchor="middle">pushl %ebp</text>

  <rect x="185" y="88" width="130" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="250" y="104" text-anchor="middle">入口参数为n</text>
  <rect x="345" y="88" width="130" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="410" y="104" text-anchor="middle">入口参数为n−1</text>
  <rect x="505" y="88" width="130" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="570" y="104" text-anchor="middle">入口参数为0</text>

  <rect x="25" y="136" width="130" height="24" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="90" y="152" text-anchor="middle">call nn_sum</text>
  <rect x="185" y="136" width="130" height="24" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="250" y="152" text-anchor="middle">call nn_sum</text>
  <rect x="345" y="136" width="130" height="24" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="410" y="152" text-anchor="middle">call nn_sum</text>

  <rect x="25" y="184" width="130" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="90" y="200" text-anchor="middle">xxxxxxxxx</text>
  <rect x="185" y="184" width="130" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="250" y="200" text-anchor="middle">addl %ebx, %eax</text>
  <rect x="345" y="184" width="130" height="24" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="410" y="200" text-anchor="middle">addl %ebx, %eax</text>

  <rect x="185" y="248" width="130" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="250" y="264" text-anchor="middle">ret</text>
  <rect x="345" y="248" width="130" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="410" y="264" text-anchor="middle">ret</text>
  <rect x="505" y="248" width="130" height="24" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="570" y="264" text-anchor="middle">ret</text>
</g>
<g stroke="#0284c7" stroke-width="1.3" fill="none">
  <line x1="90" y1="64" x2="90" y2="134" marker-end="url(#arw45)"></line>
  <line x1="250" y1="64" x2="250" y2="86" marker-end="url(#arw45)"></line>
  <line x1="250" y1="112" x2="250" y2="134" marker-end="url(#arw45)"></line>
  <line x1="250" y1="160" x2="250" y2="182" marker-end="url(#arw45)"></line>
  <line x1="250" y1="208" x2="250" y2="246" marker-end="url(#arw45)"></line>
  <line x1="410" y1="64" x2="410" y2="86" marker-end="url(#arw45)"></line>
  <line x1="410" y1="112" x2="410" y2="134" marker-end="url(#arw45)"></line>
  <line x1="410" y1="160" x2="410" y2="182" marker-end="url(#arw45)"></line>
  <line x1="410" y1="208" x2="410" y2="246" marker-end="url(#arw45)"></line>
  <line x1="570" y1="64" x2="570" y2="86" marker-end="url(#arw45)"></line>
  <line x1="570" y1="112" x2="570" y2="246" marker-end="url(#arw45)"></line>
  <line x1="90" y1="208" x2="90" y2="290" marker-end="url(#arw45)"></line>

  <line x1="155" y1="140" x2="183" y2="56" marker-end="url(#arw45)"></line>
  <line x1="315" y1="140" x2="343" y2="56" marker-end="url(#arw45)"></line>
  <line x1="475" y1="140" x2="503" y2="56" marker-end="url(#arw45)"></line>
  <line x1="505" y1="256" x2="477" y2="200" marker-end="url(#arw45)"></line>
  <line x1="345" y1="256" x2="317" y2="200" marker-end="url(#arw45)"></line>
  <line x1="185" y1="256" x2="157" y2="200" marker-end="url(#arw45)"></line>
</g>
<g font-size="10" fill="#64748b">
  <text x="490" y="228">⋯</text>
  <text x="90" y="306">P 继续执行</text>
</g>
`;

const content: UnitContent = {
  unitId: 'u-4-1-4',
  contentVersion: 1,
  opening:
    'nn_sum(n) 一路递归下去，栈里到底会压出多少个栈帧？每个栈帧占多少字节？如果栈只有 2MB，递归到多深就会溢出？',
  source: { tag: 'textbook', page: 656, bookRef: '4.1.4 递归过程调用' },
  requires: ['u-4-1-1', 'u-4-1-2'],
  terms: [
    { zh: '嵌套调用', en: 'nested call' },
    { zh: '递归调用', en: 'recursive call' },
    { zh: '递归深度', en: 'recursion depth' },
    { zh: '栈溢出', en: 'stack overflow' },
    { zh: '跳出过程的条件', en: 'termination condition' },
    { zh: '准备阶段', en: 'prologue' },
    { zh: '结束阶段', en: 'epilogue' },
    { zh: '时间开销', en: 'time overhead' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '见到「递归过程最多形成几个栈帧」→ n + 1 个。nn_sum 的入参从 n 递减到 0，每个入参对应一个栈帧，入参为 0 的那次也占一个栈帧。',
        '见到「每个栈帧占多少字节 / 至少占用多少栈空间」→ 每个 nn_sum 栈帧占 16B，因此 nn_sum 过程在执行中至少占用 16n + 12 字节的栈空间；以入参为 0 调用 nn_sum 时没有返回地址入栈，故只分配 12 字节。',
        '见到「栈溢出深度」→ 栈大小 2MB、不考虑其他调用过程所用栈帧时，n 达到大约 2MB / 16B = 2^17 = 131 072 时发生栈溢出。',
        '见到「返回地址 2 和返回地址 3」→ 相同。递归调用过程中应该每次都回到同样的地方执行，所以它们都是 `call nn_sum` 的后一条指令（序号 13 的 `addl %ebx, %eax`）的地址；返回地址 1 不同，它是过程 P 中指令 `call nn_sum` 的后一条指令的地址。',
        '见到「`subl $4, %esp` 在 nn_sum 里干什么」→ 过程的入口参数只有一个，序号 5 的 `subl $4, %esp` 实际上是为参数 n−1（或 n−2～0 中的一个数）在栈帧中申请了 4 字节的空间，供下一次 `movl %eax, (%esp)` 写入实参。',
        '见到「nn_sum 的栈帧里除了 EBP 还存了什么」→ 用到了一个被调用者保存寄存器 EBX，所以栈帧中除了保存常规的 EBP 外，还要保存 EBX。',
        '见到「递归的时间开销」→ 每增加一次过程调用，就要增加许多条包含在准备阶段和结束阶段的额外指令，这些额外指令的执行时间开销对程序的性能影响很大，因而应尽量避免不必要的过程调用，特别是递归调用。',
        '易错：把栈帧数答成 n 个（漏掉入参为 0 的那一个）。',
        '易错：把「至少占用 16n + 12 字节」答成 16n 字节（漏掉最外层 P 的 call 压入的返回地址那 4 字节）。',
        '易错：把返回地址 1 也当成与 2、3 相同——返回地址 1 属于过程 P，与递归内部的返回地址不同。',
      ],
      source: { tag: 'textbook', page: 656, bookRef: '4.1.4 递归过程调用' },
    },
    {
      kind: 'p',
      text: '通过过程调用中使用的栈机制和寄存器使用约定，可以进行过程的嵌套调用和递归调用。下面用一个简单的例子来说明递归调用过程的执行。',
      source: { tag: 'textbook', page: 657 },
    },
    {
      kind: 'definition',
      id: 'def-recursion',
      label: '定义 4.1.4-1 递归调用（本站补充）',
      text: '一个过程在执行中直接或间接调用自身，称为递归调用；能这样调用的过程称为递归过程。递归过程必须有一个能终止递归的入口参数条件，条件满足前每次调用都压出一个新的栈帧，条件满足后逐层返回并释放栈帧。',
      counterexample:
        '递归调用不是「循环」：循环靠条件跳转在同一栈帧里重复执行，递归每次都要走完整的准备阶段与结束阶段（压参、call、保存 EBP 与被调用者保存寄存器、leave、ret），因此栈空间与时间开销都随深度增长。',
      source: {
        tag: 'supplement',
        page: 657,
        note: '教材 p657 只说「通过过程调用中使用的栈机制和寄存器使用约定，可以进行过程的嵌套调用和递归调用」，没有给形式化定义；本条为本站补充，判据与栈空间结论见 p658–p659。',
      },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '计算自然数之和的递归函数（自然数求和可以直接用公式计算，这里的程序仅为了说明问题而给出；教材 p657）',
      lines: [
        'int nn_sum(int n) {',
        '    int result;',
        '    if (n<=0)',
        '        result=0;',
        '    else',
        '        result=n+nn_sum(n-1);',
        '    return result;',
        '}',
      ],
      source: { tag: 'textbook', page: 657 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '上述递归函数对应的汇编代码（IA-32 中的 AT&T 格式；序号为教材原编号）',
      lines: [
        ' 1  nn_sum:',
        ' 2      pushl   %ebp',
        ' 3      movl    %esp, %ebp',
        ' 4      pushl   %ebx',
        ' 5      subl    $4, %esp',
        ' 6      movl    8(%ebp), %ebx',
        ' 7      movl    $0, %eax',
        ' 8      cmpl    $0, %ebx',
        ' 9      jle     .L2',
        '10      leal    -1(%ebx), %eax',
        '11      movl    %eax, (%esp)',
        '12      call    nn_sum',
        '13      addl    %ebx, %eax',
        '14  .L2:',
        '15      addl    $4, %esp',
        '16      popl    %ebx',
        '17      popl    %ebp',
        '18      ret',
      ],
      source: { tag: 'textbook', page: 657 },
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '准备阶段：序号 2～5 的 `pushl %ebp`、`movl %esp, %ebp`、`pushl %ebx`、`subl $4, %esp`。因为用到了一个被调用者保存寄存器 EBX，所以栈帧中除了保存常规的 EBP 外还要保存 EBX；入口参数只有一个，序号 5 的 `subl $4, %esp` 实际上是为参数 n−1（或 n−2～0 中的一个数）在栈帧中申请了 4 字节的空间。',
        '过程体：序号 6～13。`movl 8(%ebp), %ebx` 取入口参数 n；`movl $0, %eax` 先把返回值寄存器清零；`cmpl $0, %ebx` 与 `jle .L2` 构成跳出过程的条件（入口参数为 0）；`leal -1(%ebx), %eax` 算 n−1，`movl %eax, (%esp)` 把它写进刚才申请的那 4 字节；`call nn_sum` 递归调用自身；返回后 `addl %ebx, %eax` 把本层的 n 加上去。',
        '结束阶段：序号 15～18 的 `addl $4, %esp`、`popl %ebx`、`popl %ebp`、`ret`，释放本层栈帧并恢复现场，使 ret 时栈顶已经是返回地址。',
      ],
      source: { tag: 'textbook', page: 657 },
    },
    {
      kind: 'figure',
      id: 'fig-4-10',
      caption: '图 4.10 递归过程 nn_sum 的栈帧（第 3 次进入递归调用、即第 3 次执行完 “call nn_sum” 指令时栈帧中的状态；按教材图面重绘）',
      viewBox: '0 0 640 372',
      svg: recursionFramesSvg,
      alt: '一列自上而下的栈格：省略号、n、返回地址1、EBP在P中的值、EBX在P中的值、n−1、返回地址2、EBP在nn_sum(n)中的值、EBX在nn_sum(n)中的值、n−2、返回地址3、省略号。右侧三个花括号分别标注：前 3 格为「调用过程P的栈帧」，第 4～7 格为「第一次被调用的递归过程nn_sum(n)的栈帧」，第 8～11 格为「第二次被调用的递归过程nn_sum(n−1)的栈帧」。EBP 箭头指向「EBP在nn_sum(n)中的值」与「EBX在nn_sum(n)中的值」之间的分界线，ESP 箭头指向「返回地址3」与下方省略号之间的分界线。',
      source: { tag: 'textbook', page: 658, bookRef: '图 4.10' },
    },
    {
      kind: 'p',
      text: '递归过程 nn_sum 对应的汇编代码中，用到了一个被调用者保存寄存器 EBX，所以其栈帧中除了保存常规的 EBP 外，还要保存 EBX。过程的入口参数只有一个，因此，序号 5 对应的指令 “subl $4, %esp” 实际上是为参数 n−1（或 n−2～0 中的一个数）在栈帧中申请了 4 字节的空间，递归过程直到参数为 0 时才第一次退出 nn_sum 过程，并回到序号为 12 的指令 call nn_sum 的后一条指令（序号为 13 的指令）执行。在递归调用过程中，应该每次都回到同样的地方执行，因此，图 4.10 中的返回地址 2 和返回地址 3 是相同的，但不同于返回地址 1，因为返回地址 1 是过程 P 中指令 call nn_sum 的后一条指令的地址。',
      source: { tag: 'textbook', page: 658 },
    },
    {
      kind: 'figure',
      id: 'fig-4-11',
      caption: '图 4.11 递归过程 nn_sum 的执行流程（按教材图面重绘；「⋯」表示中间省略的递归层）',
      viewBox: '0 0 680 318',
      svg: recursionFlowSvg,
      alt: '四列流程图，列标题依次为「调用过程P」「nn_sum(n)」「nn_sum(n−1)」「nn_sum(0)」。第一列为 pushl %ebp → call nn_sum → xxxxxxxxx → 向下继续；后三列顶部都是 pushl %ebp，其下分别是「入口参数为n」「入口参数为n−1」「入口参数为0」；第二、三列接着是 call nn_sum、addl %ebx, %eax、ret；第四列没有 call 与 addl，直接到 ret。斜向箭头表示：P 的 call nn_sum 指向 nn_sum(n) 的 pushl %ebp，nn_sum(n) 的 call nn_sum 指向 nn_sum(n−1) 的 pushl %ebp，nn_sum(n−1) 的 call nn_sum 指向 nn_sum(0) 的 pushl %ebp；返回方向的斜向箭头依次从 nn_sum(0) 的 ret 指向 nn_sum(n−1) 的 addl %ebx, %eax、从 nn_sum(n−1) 的 ret 指向 nn_sum(n) 的 addl %ebx, %eax、从 nn_sum(n) 的 ret 指向 P 的 xxxxxxxxx。',
      source: { tag: 'textbook', page: 659, bookRef: '图 4.11' },
    },
    {
      kind: 'p',
      text: '从图 4.11 可看出，递归调用过程的执行一直要等到满足跳出过程的条件时才结束，这里跳出过程的条件是入口参数为 0，只要入参不为 0，就一直递归调用 nn_sum 函数自身。因此，在递归调用 nn_sum 的过程中，栈中最多会形成 n + 1 个 nn_sum 栈帧。每个 nn_sum 栈帧占用 16B 的空间，因而 nn_sum 过程在执行中至少占用（16n + 12）字节的栈空间（以入参为 0 调用 nn_sum 时，没有返回地址入栈，故只分配 12 字节的空间）。',
      source: { tag: 'textbook', page: 659 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '栈溢出与递归的时间开销',
      text: '虽然占用的栈空间是临时的，过程执行结束后其所占的所有栈空间都会被释放，但是，若递归深度非常大，则栈空间的开销会很大。操作系统为程序分配的栈会有默认的大小限制，若栈大小为 2MB，则在不考虑其他调用过程所用栈帧的情况下，当递归深度 n 达到大约 2MB/16B = 2^17 = 131 072 时，发生栈溢出（stack overflow）。此外，还必须考虑过程调用的时间开销，虽然过程的功能由过程体中的指令来实现，但是，为了支持过程调用，每个过程中还包含了准备阶段和结束阶段。每增加一次过程调用，就要增加许多条包含在准备阶段和结束阶段的额外指令，这些额外指令的执行时间开销对程序的性能影响很大，因而，应该尽量避免不必要的过程调用，特别是递归调用。',
      source: { tag: 'textbook', page: 659 },
    },
    {
      kind: 'table',
      caption: '表 4.1.4-1 nn_sum 栈帧的空间组成（按教材「每个栈帧 16B、至少 16n+12 字节」核算）',
      head: ['组成', '字节数', '说明'],
      rows: [
        ['返回地址', '4', '由本层自己的 `call nn_sum` 压入（教材图 4.10 的花括号把「返回地址2」算进 nn_sum(n) 的栈帧）；入参为 0 的最内层不再往下 call，所以它的栈帧里没有这一格，只分配 12 字节'],
        ['保存的 EBP', '4', '序号 2 的 `pushl %ebp`'],
        ['保存的 EBX', '4', '序号 4 的 `pushl %ebx`；nn_sum 用到了被调用者保存寄存器 EBX'],
        ['为下一次实参申请的 4 字节', '4', '序号 5 的 `subl $4, %esp`，供序号 11 的 `movl %eax, (%esp)` 写入 n−1'],
        ['合计', '16', '每个 nn_sum 栈帧占用 16B'],
      ],
      note: '教材说「以入参为 0 调用 nn_sum 时，没有返回地址入栈，故只分配 12 字节的空间」，并由此得到整个递归过程至少占用 16n + 12 字节：n 个完整栈帧各 16B，加上最内层那 12B。',
      source: { tag: 'textbook', page: 659 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-1-4-callstack',
        kind: 'call-stack',
        title: 'P 调用 nn_sum(2)：三个栈帧是怎么压出来又退回去的',
        question:
          '先预测每一步的 ESP / EBP 与被压入的返回地址，再执行。重点看四件事：一共压出几个 nn_sum 栈帧；每个栈帧的 4 字节实参格里写的是什么；返回地址 1 与返回地址 2、3 分别等于多少；EAX 最后是怎么一层层加回 3 的。',
        tasks: [
          '第 1–4 步：P 的准备阶段与实参。ESP、EBP 各是多少？入口参数 2 写在哪个地址？',
          '第 5–6 步：P 的 `call nn_sum` 压进去的「返回地址」是多少？它对应 P 里的哪一行？',
          '第 7–10 步：第 1 个 nn_sum 栈帧的准备阶段。EBP、ESP 各是多少？EBX 被压到哪一格？`subl $4, %esp` 又让 ESP 变成多少？',
          '第 11–14 步：`movl 8(%ebp), %ebx` 取到什么？`cmpl $0, %ebx` 之后 `jle .L2` 跳不跳？',
          '第 15–18 步：`leal -1(%ebx), %eax` 算出什么？`movl %eax, (%esp)` 写到哪一格？第 2 次 `call nn_sum` 压的返回地址是多少？',
          '第 19–30 步：第 2 个 nn_sum 栈帧（其中第 29–30 步是第 3 次 `call nn_sum` 压入返回地址 3 并跳转）。把它的 EBP、ESP、EBX、实参格与第 1 个栈帧逐格对照。',
          '第 31–38 步：第 3 个 nn_sum 栈帧（入参为 0）。`cmpl $0, %ebx` 之后 `jle .L2` 跳到哪里？此时栈里一共有几个 nn_sum 栈帧？',
          '第 39–43 步：第 3 层的结束阶段与 ret。ret 之后回到第几行？此时 EAX 是多少？',
          '第 44–49 步：第 2 层的 `addl %ebx, %eax` 与退栈。EAX 变成多少？EBX、EBP 恢复成什么？',
          '第 50–55 步：第 1 层的 `addl %ebx, %eax` 与退栈。EAX 变成多少？回到 P 的哪一行？',
          '第 56–59 步：P 把返回值存起来、leave，再由 `jmp .done` 收尾。ESP 最终回到哪里？',
          '把 P 里的 `movl $2, (%esp)` 改成 `movl $3, (%esp)` 重跑一遍，观察栈帧个数、最深栈地址与最终 EAX 各变成什么。',
        ],
        params: {
          program: [
            'P:',
            '  pushl %ebp',
            '  movl  %esp, %ebp',
            '  subl  $4, %esp',
            '  movl  $2, (%esp)',
            '  call  nn_sum',
            '  movl  %eax, -4(%ebp)',
            '  leave',
            '  jmp   .done',
            'nn_sum:',
            '  pushl %ebp',
            '  movl  %esp, %ebp',
            '  pushl %ebx',
            '  subl  $4, %esp',
            '  movl  8(%ebp), %ebx',
            '  movl  $0, %eax',
            '  cmpl  $0, %ebx',
            '  jle   .L2',
            '  leal  -1(%ebx), %eax',
            '  movl  %eax, (%esp)',
            '  call  nn_sum',
            '  addl  %ebx, %eax',
            '.L2:',
            '  addl  $4, %esp',
            '  popl  %ebx',
            '  popl  %ebp',
            '  ret',
            '.done:',
          ],
          registers: { ESP: 0x1100, EBP: 0x1100 },
          memory: { base: 0x1000, size: 256 },
          abi: 'ia32',
        },
        notes: [
          '教学机：IA-32、AT&T 语法、小端序、32 位操作数；模拟内存是 0x1000 起的 256 字节（0x1000–0x10FF），ESP 初值 0x1100，栈向低地址增长。',
          'nn_sum 的 18 行代码逐条取自教材 p657（含 `.L2:` 标号行与 `jle .L2`）；P 是教材图 4.10 中假定的「最初调用 nn_sum 函数的过程」，其序言、实参写入与 leave 为本站补充，教材未给出 P 的代码。',
          'P 末尾不写 ret：P 是本实验的最外层过程，教学机在没有活动调用时执行 ret 会报错并停在当前步，因此让控制流自然落到程序末尾。',
          '教学约定：指令地址 = 行下标（0 基）。因此 P 的 `call nn_sum` 压入的「返回地址 1」= 行下标 6；nn_sum 内部两次 `call nn_sum` 压入的「返回地址 2 / 返回地址 3」都 = 行下标 21（`addl %ebx, %eax`，即第 22 行）——这正是教材说的「返回地址 2 和返回地址 3 相同，但不同于返回地址 1」。',
          'call 展开为 `pushl $返回地址` + `jmp 目标标号`；ret 展开为 `leal 4(%esp), %esp` + `jmp 返回处`；leave 展开为 `movl %ebp, %esp` + `popl %ebp`。展开后的每一条都是一次真实单步。',
          '本实验 abi = \'ia32\'，逐步执行；同一实验组件的 AMD64 模式只做调用约定对照、界面明示「未逐步执行」，本单元不涉及。',
          '整个程序共 59 步（call / ret / leave 各展开成两条微指令后逐条计数）；入参为 2 时栈中最深用到 0x10C8，仍在模拟内存范围内。',
        ],
        source: {
          tag: 'textbook',
          page: 657,
          bookRef: '教材 p657 的 nn_sum 汇编代码（18 行）',
          note: '补充：过程 P 的序言、实参写入与 leave（教材只说明「假定最初调用 nn_sum 函数的是过程 P」，未给 P 的代码）；去掉 P 末尾的 ret',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-1-4-frames',
      label: '例 4.1.4-1 手算 nn_sum(2) 的三个栈帧与返回地址',
      text: '在实验程序里，P 的 EBP = 0x10FC。求：(1) 第 3 次执行完 `call nn_sum` 时 ESP 是多少、栈里一共压了几个 nn_sum 栈帧；(2) 返回地址 1、2、3 各是多少；(3) 三个栈帧的 EBP 依次是多少；(4) 整个程序执行完后 EAX 是多少。',
      steps: [
        'P：`pushl %ebp` 后 ESP = 0x10FC，`movl %esp, %ebp` 后 EBP = 0x10FC，`subl $4, %esp` 后 ESP = 0x10F8，`movl $2, (%esp)` 把入口参数 2 写到 M[0x10F8]。',
        'P 的 `call nn_sum`：ESP ← 0x10F4，M[0x10F4] = 6（行下标 6，即 P 里 `movl %eax, -4(%ebp)`）——这就是返回地址 1。',
        '第 1 个 nn_sum 栈帧（入参 2）：`pushl %ebp` 后 ESP = 0x10F0、M[0x10F0] = 0x10FC；EBP = 0x10F0；`pushl %ebx` 后 ESP = 0x10EC；`subl $4, %esp` 后 ESP = 0x10E8。`movl 8(%ebp), %ebx` 读 M[0x10F8] = 2。',
        '`cmpl $0, %ebx` 得 2 − 0 = 2，ZF = 0、SF = OF，`jle .L2` 不跳；`leal -1(%ebx), %eax` 得 1，`movl %eax, (%esp)` 把 1 写到 M[0x10E8]；`call nn_sum` 压入返回地址 2：ESP = 0x10E4，M[0x10E4] = 21。',
        '第 2 个 nn_sum 栈帧（入参 1）：EBP = 0x10E0，ESP 依次到 0x10DC（保存 EBX = 2）、0x10D8（实参格）；`movl 8(%ebp), %ebx` 读 M[0x10E8] = 1；`leal -1(%ebx), %eax` 得 0，写到 M[0x10D8]；`call nn_sum` 压入返回地址 3：ESP = 0x10D4，M[0x10D4] = 21。',
        '第 3 个 nn_sum 栈帧（入参 0）：EBP = 0x10D0，ESP 到 0x10C8；`movl 8(%ebp), %ebx` 读 M[0x10D8] = 0；`cmpl $0, %ebx` 得 0 − 0 = 0，ZF = 1，`jle .L2` 跳到 `.L2`，不再递归。',
        '第 3 次执行完 `call nn_sum` 的时刻就是教材图 4.10 画的状态：此时 ESP = 0x10D4（指向返回地址 3 那一格），EBP = 0x10E0（指向第 2 个栈帧保存的旧 EBP 那一格）；按图 4.10 的花括号口径，此时栈里是 P 的栈帧 + 2 个 nn_sum 栈帧（教学机按 call 计数显示「栈帧（深度 3）」），第 3 个 nn_sum(0) 栈帧要等 `jmp nn_sum` 之后才建立。',
        '第 3 层：`addl $4, %esp` → ESP = 0x10CC，`popl %ebx` 恢复 EBX = 1，`popl %ebp` 恢复 EBP = 0x10E0，`ret` 回到行下标 21，EAX = 0。',
        '第 2 层：`addl %ebx, %eax` 把 EAX 变成 0 + 1 = 1；退栈后 `ret` 回到行下标 21。',
        '第 1 层：`addl %ebx, %eax` 把 EAX 变成 1 + 2 = 3；退栈后 `ret` 回到行下标 6（返回地址 1），P 把 3 存到 −4(%ebp)，再 leave 回到 ESP = EBP = 0x1100。',
      ],
      marks: [
        '返回地址 2 与返回地址 3 都是 21（`addl %ebx, %eax`，行下标 21），返回地址 1 是 6（P 里 `movl %eax, -4(%ebp)`）——两者不同。',
        '第 3 个栈帧入参为 0，不再往下 call，按教材的口径它没有「返回地址」这一格，只分配 12B（保存的旧 EBP + 保存的旧 EBX + 为实参申请的 4 字节）；栈里它上方那一格「返回地址3」是第 2 层的 call 压入的，按图 4.10 的花括号属于第 2 个栈帧。',
        '`leal -1(%ebx), %eax` 只是算地址形式的加法，不访存；真正的写入是下一条 `movl %eax, (%esp)`。',
      ],
      source: { tag: 'supplement', page: 658, note: '地址与行下标取自本单元实验程序的初态；栈帧组成、返回地址 2/3 相同而不同于 1、n+1 个栈帧与 16n+12 字节的结论依据教材 p658–p659' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：递归与传参方式的跨卷对照',
      items: [
        '本节在本地 8 套试卷数据中只有一条回忆稿条目提到递归过程（pp-2024-Q5-2），且该条目题干、问法与分值均缺失，无法按原题练手；复习时以本单元的实验与例题为准。',
        '见到「IA-32 与 x86-64 过程调用约定的区别之一是传递参数方式不同」→ 参数走栈还是走寄存器、参数在栈上的位置与对齐、调用者与被调用者的保存约定，以及由此带来的栈帧形状差异；递归过程中栈帧如何增长也要一并准备（教材 4.1.4 与 4.1.6 成对读）。',
        '见到「递归过程栈帧数量 / 栈空间 / 栈溢出」→ n + 1 个栈帧、每个 16B、至少 16n + 12 字节、2MB 栈时 n ≈ 2^17 = 131 072 溢出。',
        '见到「要求画出递归过程某一层的栈帧」→ 每个完整的 nn_sum 栈帧固定 4 格：返回地址、保存的旧 EBP、保存的旧 EBX、为下一次实参申请的 4 字节（入参为 0 的最内层没有返回地址这一格，只有 3 格 12B）；注意区分哪一格是「返回地址 1」（按图 4.10 的花括号属于 P 的栈帧）、哪些是「返回地址 2 / 3」。',
        '见到「栈帧题从手画变成填空」→ 递归题里要填的仍然是每一格相对 EBP 的偏移与该格存放的内容，以及 ESP 所指的位置；先把 n + 1 个栈帧的层次排出来再填。',
      ],
      intermediates: [
        '栈帧数 = 入参从 n 递减到 0 的取值个数 = n + 1。',
        '单个栈帧字节数 = 4（返回地址）+ 4（旧 EBP）+ 4（旧 EBX）+ 4（实参格）= 16。',
        '总栈空间 = 16 × n + 12（最内层入参为 0 时没有返回地址入栈，只分配 12 字节）。',
        '溢出深度 n ≈ 栈大小 / 单帧字节数 = 2MB / 16B = 2^17 = 131 072。',
      ],
      pitfalls: [
        '把栈帧数答成 n 个，漏掉入参为 0 的那一个。',
        '把「至少占用 16n + 12 字节」答成 16n 或 16(n+1)。',
        '把返回地址 1 与返回地址 2、3 混为一谈。',
        '把 `subl $4, %esp` 说成「为局部变量 result 分配空间」——它是为下一次实参 n−1 申请的 4 字节。',
        '把递归的时间开销说成「主要是过程体指令多」，忽略准备阶段与结束阶段的额外指令。',
      ],
      verify: [
        '反查栈帧数：把入参逐层写出来（n、n−1、…、1、0），个数就是栈帧数。',
        '反查返回地址：递归内部的每一次 call 都回到同一条指令（序号 13 的 `addl %ebx, %eax`），所以返回地址 2 与 3 相同；最外层回到 P，地址不同。',
        '反查字节数：4 + 4 + 4 + 4 = 16B；n 个完整帧 16n，加上最内层 12B，得 16n + 12。',
      ],
      refs: ['pp-2024-Q5-2'],
      source: {
        tag: 'exam',
        note: 'refs 为 ics-lab/src/content/papers/data 中真实存在的 subId。本地 8 套试卷数据中只有这一条提到递归过程，且为回忆稿条目（题干、问法与分值未核实）；其余试卷无递归题，故不补其他 id',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-4-x1',
        kind: 'choice',
        level: 1,
        prompt: '在递归调用 nn_sum(n) 的过程中，栈中最多会形成多少个 nn_sum 栈帧？每个栈帧占用多少字节？',
        options: [
          { label: 'A', text: 'n 个栈帧，每个 12B' },
          { label: 'B', text: 'n + 1 个栈帧，每个 16B' },
          { label: 'C', text: 'n + 1 个栈帧，每个 12B' },
          { label: 'D', text: 'n 个栈帧，每个 16B' },
        ],
        answer: 'B',
        hints: [
          '入参从 n 逐层递减到 0，每一层的入参对应一个栈帧。',
          '每个栈帧里存了返回地址、旧 EBP、旧 EBX 和为下一次实参申请的 4 字节。',
        ],
        solution: [
          '递归调用过程的执行一直要等到满足跳出过程的条件时才结束，这里跳出过程的条件是入口参数为 0；只要入参不为 0，就一直递归调用 nn_sum 函数自身。',
          '因此入参依次是 n、n−1、…、1、0，共 n + 1 个，栈中最多形成 n + 1 个 nn_sum 栈帧。',
          '每个 nn_sum 栈帧占用 16B 的空间。选 B。',
          '由此得到 nn_sum 过程在执行中至少占用 16n + 12 字节的栈空间（以入参为 0 调用 nn_sum 时没有返回地址入栈，故只分配 12 字节）。',
        ],
        keyStep: '栈帧数 = n + 1，单帧 16B，总计至少 16n + 12 字节',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-4-x2',
        kind: 'numeric',
        level: 2,
        prompt:
          '在本单元实验的程序里，第 3 次执行完 `call nn_sum` 指令的那一刻（也就是教材图 4.10 画的状态），ESP 是多少？（十六进制）',
        answer: '0x10D4',
        accepted: ['0x10D4', '4308'],
        unit: '字节地址（模拟内存 0x1000–0x10FF）',
        hints: [
          'P 的 EBP = 0x10FC，`subl $4, %esp` 后 ESP = 0x10F8，实参 2 写在 0x10F8。',
          '第 1 个栈帧的 EBP = 0x10F0，`subl $4, %esp` 后 ESP = 0x10E8；第 2 个栈帧的 EBP = 0x10E0，`subl $4, %esp` 后 ESP = 0x10D8。',
          '第 3 次 `call nn_sum` 压入返回地址，ESP 再减 4。',
        ],
        solution: [
          'P：ESP 从 0x1100 依次降到 0x10FC（pushl %ebp）、0x10F8（subl $4）；`call nn_sum` 压返回地址 1 后 ESP = 0x10F4。',
          '第 1 个 nn_sum 栈帧：pushl %ebp → 0x10F0，pushl %ebx → 0x10EC，subl $4 → 0x10E8；`call nn_sum` 压返回地址 2 后 ESP = 0x10E4。',
          '第 2 个 nn_sum 栈帧：pushl %ebp → 0x10E0，pushl %ebx → 0x10DC，subl $4 → 0x10D8；`call nn_sum` 压返回地址 3 后 ESP = 0x10D4。',
          '所以第 3 次执行完 `call nn_sum` 时 ESP = 0x10D4，指向返回地址 3 那一格；按图 4.10 的花括号口径，此时栈里是 P 的栈帧 + 2 个 nn_sum 栈帧，第 3 个 nn_sum(0) 栈帧要等 `jmp nn_sum` 之后才开始建立。',
        ],
        keyStep: '每次 call 压 4 字节返回地址；完整的 nn_sum 栈帧 16B（入参为 0 的最内层只有 12B）',
        replay: { labId: 'lab-4-1-4-callstack', step: 29 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-4-x3',
        kind: 'choice',
        level: 2,
        prompt:
          '图 4.10 中的返回地址 2 和返回地址 3 相同，而与返回地址 1 不同。为什么？',
        options: [
          { label: 'A', text: '因为返回地址 2 和 3 都是 0，只有返回地址 1 是真实地址' },
          { label: 'B', text: '因为递归调用过程中应该每次都回到同样的地方执行，返回地址 2、3 都是序号 12 的 call nn_sum 的后一条指令（序号 13 的 addl %ebx, %eax）的地址；返回地址 1 是过程 P 中 call nn_sum 的后一条指令的地址' },
          { label: 'C', text: '因为返回地址 2 和 3 都被压在同一格内存里，自然相同' },
          { label: 'D', text: '因为第 3 层入参为 0，直接跳过了 call 指令' },
        ],
        answer: 'B',
        hints: [
          '递归过程直到参数为 0 时才第一次退出 nn_sum 过程，并回到序号为 12 的指令 call nn_sum 的后一条指令（序号为 13 的指令）执行。',
          '返回地址 1 是谁压的？',
        ],
        solution: [
          '在递归调用过程中，应该每次都回到同样的地方执行：每一层递归返回后都要执行序号 13 的 `addl %ebx, %eax`，把这个栈帧的 n 加到下层返回值上。',
          '所以返回地址 2 和返回地址 3 相同，都是序号 12 的 `call nn_sum` 的后一条指令（序号 13）的地址。',
          '返回地址 1 是过程 P 中指令 `call nn_sum` 的后一条指令的地址，属于 P 的代码，因此与 2、3 不同。',
          '选 B。C 错在它们是压在不同栈帧里的不同内存格；D 错在第 3 层同样执行了 call 才进入。',
        ],
        keyStep: '递归内部每次都回到同一条指令，所以返回地址 2、3 相同',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-4-x4',
        kind: 'numeric',
        level: 2,
        prompt:
          '若操作系统为程序分配的栈大小为 2MB，在不考虑其他调用过程所用栈帧的情况下，递归深度 n 达到大约多少时会发生栈溢出？',
        answer: '131072',
        accepted: ['131072', '2^17', '131072 个'],
        unit: '递归深度 n',
        hints: [
          '每个 nn_sum 栈帧占用 16B。',
          '2MB / 16B = 2^21 / 2^4 = 2^17。',
        ],
        solution: [
          '每个 nn_sum 栈帧占用 16B 的空间，栈大小 2MB = 2^21 字节。',
          '2MB / 16B = 2^21 / 2^4 = 2^17 = 131 072。',
          '所以当递归深度 n 达到大约 131 072 时发生栈溢出（stack overflow）。',
          '注意这是「不考虑其他调用过程所用栈帧」的估算值，实际可用的递归深度会更小。',
        ],
        keyStep: '溢出深度 ≈ 栈大小 / 单帧字节数 = 2MB / 16B = 2^17',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-4-x5',
        kind: 'numeric',
        level: 3,
        prompt: '在本单元实验的程序里，P 调用 nn_sum(2)，整个程序执行完之后 EAX 是多少？',
        answer: '3',
        accepted: ['3'],
        unit: 'EAX 的十进制值',
        hints: [
          'nn_sum(n) 在 n ≤ 0 时返回 0，否则返回 n + nn_sum(n−1)。',
          '三层依次返回 0、1、3；`addl %ebx, %eax` 是在返回之后执行的。',
        ],
        solution: [
          '第 3 层入参为 0：`movl $0, %eax` 后 `jle .L2` 直接跳到结束阶段，返回 EAX = 0。',
          '第 2 层入参为 1：返回后执行 `addl %ebx, %eax`，EAX = 0 + 1 = 1。',
          '第 1 层入参为 2：返回后执行 `addl %ebx, %eax`，EAX = 1 + 2 = 3。',
          '回到 P 后 `movl %eax, -4(%ebp)` 把 3 存进 P 的栈帧，所以程序执行完 EAX = 3。',
        ],
        keyStep: '返回值靠每层返回后的 addl %ebx, %eax 逐层累加',
        replay: { labId: 'lab-4-1-4-callstack', step: 55 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-1-4-c1',
          front: '递归调用 nn_sum(n) 时栈中最多形成几个栈帧？至少占用多少栈空间？',
          back: '最多形成 n + 1 个 nn_sum 栈帧（入参从 n 递减到 0）。每个 nn_sum 栈帧占用 16B，因而 nn_sum 过程在执行中至少占用 16n + 12 字节的栈空间（以入参为 0 调用 nn_sum 时，没有返回地址入栈，故只分配 12 字节的空间）。',
          oneLine: 'n + 1 个栈帧，每帧 16B，合计至少 16n + 12 字节。',
          tags: ['4.1.4', '栈空间'],
          source: { tag: 'textbook', page: 659 },
        },
        {
          id: 'u-4-1-4-c2',
          front: 'nn_sum 的一个栈帧由哪 4 格组成？',
          back: '返回地址（4B，由本层自己的 call nn_sum 压入——教材图 4.10 的花括号把「返回地址2」算进 nn_sum(n) 的栈帧）、保存的旧 EBP（4B，序号 2 的 pushl %ebp）、保存的旧 EBX（4B，序号 4 的 pushl %ebx，因为用到了被调用者保存寄存器 EBX）、为下一次实参申请的 4 字节（序号 5 的 subl $4, %esp，供序号 11 的 movl %eax, (%esp) 写入 n−1）。合计 16B；入参为 0 的最内层不再往下 call，没有返回地址这一格，只分配 12B。',
          oneLine: '返回地址 + 旧 EBP + 旧 EBX + 实参格 = 16B。',
          tags: ['4.1.4', '栈帧'],
          source: { tag: 'textbook', page: 658 },
        },
        {
          id: 'u-4-1-4-c3',
          front: '图 4.10 里返回地址 1、2、3 是什么关系？',
          back: '返回地址 2 和返回地址 3 相同，因为递归调用过程中应该每次都回到同样的地方执行——都是序号 12 的 call nn_sum 的后一条指令（序号 13 的 addl %ebx, %eax）的地址。返回地址 1 与它们不同，它是过程 P 中指令 call nn_sum 的后一条指令的地址。',
          oneLine: '2 与 3 相同（都回到 addl %ebx, %eax），1 属于 P 的代码。',
          tags: ['4.1.4', '返回地址'],
          source: { tag: 'textbook', page: 658 },
        },
        {
          id: 'u-4-1-4-c4',
          front: 'nn_sum 汇编里序号 5 的 `subl $4, %esp` 是干什么的？',
          back: '过程的入口参数只有一个，因此 `subl $4, %esp` 实际上是为参数 n−1（或 n−2～0 中的一个数）在栈帧中申请了 4 字节的空间，供下一条 `movl %eax, (%esp)` 把 `leal -1(%ebx), %eax` 算出的 n−1 写进去，作为下一次递归调用的实参。它不是给局部变量 result 分配空间。',
          oneLine: '为下一次递归的实参 n−1 申请 4 字节，不是给 result 分配空间。',
          tags: ['4.1.4', '指令'],
          source: { tag: 'textbook', page: 658 },
        },
        {
          id: 'u-4-1-4-c5',
          front: '栈大小 2MB 时，nn_sum 递归到多深会栈溢出？',
          back: '操作系统为程序分配的栈会有默认的大小限制。若栈大小为 2MB，在不考虑其他调用过程所用栈帧的情况下，当递归深度 n 达到大约 2MB / 16B = 2^17 = 131 072 时，发生栈溢出（stack overflow）。虽然占用的栈空间是临时的、过程执行结束后都会被释放，但递归深度很大时栈空间开销很大。',
          oneLine: 'n ≈ 2MB / 16B = 2^17 = 131 072 时栈溢出。',
          tags: ['4.1.4', '栈溢出'],
          source: { tag: 'textbook', page: 659 },
        },
        {
          id: 'u-4-1-4-c6',
          front: '为什么说「应该尽量避免不必要的过程调用，特别是递归调用」？',
          back: '虽然过程的功能由过程体中的指令来实现，但是为了支持过程调用，每个过程中还包含了准备阶段和结束阶段。每增加一次过程调用，就要增加许多条包含在准备阶段和结束阶段的额外指令，这些额外指令的执行时间开销对程序的性能影响很大。递归调用会成倍地增加这种开销，同时还会带来很大的栈空间开销。',
          oneLine: '每次调用都要多跑准备阶段与结束阶段的额外指令，递归会成倍放大。',
          tags: ['4.1.4', '性能'],
          source: { tag: 'textbook', page: 659 },
        },
      ],
    },
  ],
};

export default content;
