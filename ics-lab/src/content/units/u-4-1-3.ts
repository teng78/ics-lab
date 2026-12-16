import type { UnitContent } from '../types';

/**
 * 4.1.3 按值传递参数和按地址传递参数（教材 PDF p652–p656）。
 * 第一个 block 是考点速览；图 4.6 / 图 4.8 按教材图面重绘为 SVG（箭头几何已用 300 dpi 裁图核对）。
 */
const swapFramesSvg = `
<defs>
  <marker id="arw43" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#dc2626"></path>
  </marker>
</defs>
<g font-size="10" fill="#0f172a">
  <rect x="56" y="30" width="150" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="125" y="46">⋮</text>
  <rect x="56" y="54" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="66" y="70" font-weight="bold">a=15</text>
  <rect x="56" y="78" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="66" y="94" font-weight="bold">b=22</text>
  <rect x="56" y="102" width="150" height="36" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="125" y="124">⋮</text>
  <rect x="56" y="138" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="66" y="154" font-weight="bold">&amp;b</text>
  <rect x="56" y="162" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="66" y="178" font-weight="bold">&amp;a</text>
  <rect x="56" y="186" width="150" height="24" fill="#f1f5f9" stroke="#cbd5e1"></rect>
  <text x="66" y="202" fill="#64748b">返回地址</text>
  <rect x="56" y="210" width="150" height="24" fill="#f1f5f9" stroke="#cbd5e1"></rect>
  <text x="66" y="226" fill="#64748b">EBP在main中的值</text>
  <rect x="56" y="234" width="150" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="125" y="250">⋮</text>

  <rect x="396" y="30" width="150" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="465" y="46">⋮</text>
  <rect x="396" y="54" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="406" y="70" font-weight="bold">a=15</text>
  <rect x="396" y="78" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="406" y="94" font-weight="bold">b=22</text>
  <rect x="396" y="102" width="150" height="36" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="465" y="124">⋮</text>
  <rect x="396" y="138" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="406" y="154" font-weight="bold">22</text>
  <rect x="396" y="162" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="406" y="178" font-weight="bold">15</text>
  <rect x="396" y="186" width="150" height="24" fill="#f1f5f9" stroke="#cbd5e1"></rect>
  <text x="406" y="202" fill="#64748b">返回地址</text>
  <rect x="396" y="210" width="150" height="24" fill="#f1f5f9" stroke="#cbd5e1"></rect>
  <text x="406" y="226" fill="#64748b">EBP在main中的值</text>
  <rect x="396" y="234" width="150" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="465" y="250">⋮</text>

  <rect x="56" y="310" width="150" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="125" y="326">⋮</text>
  <rect x="56" y="334" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="66" y="350" font-weight="bold">a=22</text>
  <rect x="56" y="358" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="66" y="374" font-weight="bold">b=15</text>
  <rect x="56" y="382" width="150" height="36" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="125" y="404">⋮</text>
  <rect x="56" y="418" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="66" y="434" font-weight="bold">&amp;b</text>
  <rect x="56" y="442" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="66" y="458" font-weight="bold">&amp;a</text>
  <rect x="56" y="466" width="150" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="125" y="482">⋮</text>

  <rect x="396" y="310" width="150" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="465" y="326">⋮</text>
  <rect x="396" y="334" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="406" y="350" font-weight="bold">a=15</text>
  <rect x="396" y="358" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="406" y="374" font-weight="bold">b=22</text>
  <rect x="396" y="382" width="150" height="36" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="465" y="404">⋮</text>
  <rect x="396" y="418" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="406" y="434" font-weight="bold">15</text>
  <rect x="396" y="442" width="150" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="406" y="458" font-weight="bold">22</text>
  <rect x="396" y="466" width="150" height="24" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="465" y="482">⋮</text>
</g>
<g stroke="#dc2626" stroke-width="1.4" fill="none">
  <line x1="32" y1="54" x2="54" y2="54" marker-end="url(#arw43)"></line>
  <line x1="32" y1="186" x2="54" y2="186" marker-end="url(#arw43)"></line>
  <line x1="372" y1="54" x2="394" y2="54" marker-end="url(#arw43)"></line>
  <line x1="372" y1="186" x2="394" y2="186" marker-end="url(#arw43)"></line>
  <line x1="32" y1="334" x2="54" y2="334" marker-end="url(#arw43)"></line>
  <line x1="32" y1="466" x2="54" y2="466" marker-end="url(#arw43)"></line>
  <line x1="372" y1="334" x2="394" y2="334" marker-end="url(#arw43)"></line>
  <line x1="372" y1="466" x2="394" y2="466" marker-end="url(#arw43)"></line>
</g>
<g font-size="10" fill="#dc2626">
  <text x="6" y="57">EBP</text>
  <text x="6" y="189">ESP</text>
  <text x="346" y="57">EBP</text>
  <text x="346" y="189">ESP</text>
  <text x="6" y="337">EBP</text>
  <text x="6" y="469">ESP</text>
  <text x="346" y="337">EBP</text>
  <text x="346" y="469">ESP</text>
</g>
<g stroke="#0f172a" stroke-width="1" fill="none">
  <path d="M212 30 L219 30 L219 210 L212 210"></path>
  <path d="M552 30 L559 30 L559 210 L552 210"></path>
  <path d="M212 310 L219 310 L219 466 L212 466"></path>
  <path d="M552 310 L559 310 L559 466 L552 466"></path>
</g>
<g font-size="10" fill="#334155">
  <text x="224" y="124">main的栈帧</text>
  <text x="224" y="226">swap栈帧底部</text>
  <text x="564" y="124">main的栈帧</text>
  <text x="564" y="226">swap栈帧底部</text>
  <text x="224" y="392">main的栈帧</text>
  <text x="564" y="392">main的栈帧</text>
  <text x="56" y="278">a）程序一的栈及栈帧状态（执行 swap 之前）</text>
  <text x="396" y="278">b）程序二的栈及栈帧状态（执行 swap 之前）</text>
  <text x="56" y="510">a）程序一的栈及栈帧状态（执行 swap 之后）</text>
  <text x="396" y="510">b）程序二的栈及栈帧状态（执行 swap 之后）</text>
</g>
`;

const content: UnitContent = {
  unitId: 'u-4-1-3',
  contentVersion: 1,
  opening:
    '程序一和程序二只差两处写法（调用处是 `swap(&a, &b)` 还是 `swap(a, b)`，形参是 `int *x, int *y` 还是 `int x, int y`），为什么只有程序一真的把 a 和 b 交换了？',
  source: { tag: 'textbook', page: 652, bookRef: '4.1.3 按值传递参数和按地址传递参数' },
  requires: ['u-4-1-1', 'u-4-1-2'],
  terms: [
    { zh: '基本数据类型', en: 'basic data type', aliases: ['基本类型'] },
    { zh: '复杂数据类型', en: 'complex data type' },
    { zh: '构造类型', en: 'constructed type', aliases: ['数组', '结构体', '联合体'] },
    { zh: '指针类型', en: 'pointer type' },
    { zh: '形式参数', en: 'formal parameter', aliases: ['形参'] },
    { zh: '实际参数', en: 'actual parameter', aliases: ['实参', '入口参数'] },
    { zh: '按值传递', en: 'pass by value' },
    { zh: '按地址传递', en: 'pass by address', aliases: ['传地址'] },
    { zh: '间接寻址', en: 'indirect addressing' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '见到「形参是什么类型」→ 直接定传参方式：形参是基本类型变量名 → 按值传递；形参是指针类型变量名或构造类型变量名（数组、结构体、联合体）→ 按地址传递。',
        '见到「传参用了哪条指令」→ `leal` 传的是地址（按地址传递），`movl` 传的是内容（按值传递）。图 4.5 里程序一用 leal、程序二用 movl，这是两个程序最直观的机器级差别。',
        '见到「被调用过程改的是谁」→ 按地址传递时，形参是指针，需要先取出地址、再根据地址存取目标值（间接寻址），改的是调用过程栈帧里的单元；按值传递时直接存取形参内容，改的是被调用过程自己的入口参数所在位置。',
        '见到「形参有没有自己的存储空间」→ 没有。编译器并不为形式参数分配存储空间，而是给形式参数对应的实参分配空间；形参实际上只是被调用函数使用实参时的一个名称。',
        '见到「CALL 之前实参的值是什么」→ 不管按值还是按地址，执行 CALL 时实参都已有具体的值，并已存放到调用过程的栈帧中作为入口参数。程序一里 &a、&b 的值分别是地址 R[ebp]−4 和 R[ebp]−8；程序二里 a、b 的值分别是 15 和 22。',
        '见到「为什么程序一的 swap 多两条指令」→ 程序一的 swap 过程体更复杂、用了较多寄存器，除了三个调用者保存寄存器外还用了被调用者保存寄存器 EBX，必须在准备阶段压栈、结束阶段弹栈，因此比程序二多一条 pushl 和一条 popl；过程体本身也多了两条指令。',
        '易错：以为「按值传递」等于「传进去的东西没被改」。按值传递时被调用过程照样能改它自己的入口参数所在位置（程序二的 swap 就把 x、y 互换了），只是改动落在调用过程的栈帧里、且调用过程不会去读那两格。',
        '易错：把「指针型形参按地址传递」说成「传的是指针变量本身的地址」。传的是指针的值，也就是目标数据的地址。',
        '易错：把例 4.1 第③问答成「能，因为修改结果不会因 caller 栈帧释放而丢失」。丢失与否不影响 P 能否引用——P 里没有对 &y 的引用，所以传不回去。',
      ],
      source: { tag: 'textbook', page: 652, bookRef: '4.1.3 按值传递参数和按地址传递参数' },
    },
    {
      kind: 'p',
      text: '使用参数传递数据是 C 语言函数间传递数据的主要方式。C 语言中的数据类型分为基本数据类型和复杂数据类型，而复杂数据类型又分为构造类型和指针类型。基本数据类型有整型、浮点型等，构造类型包括数组、结构体、联合体等类型。C 语言中函数的形式参数可以是基本类型变量名、构造类型变量名和指针类型变量名。对于不同类型的形式参数，传递参数的方式不同，总体来说分为两种：按值传递和按地址传递。当形参是基本类型变量名时，采用按值传递方式；当形参是指针类型变量名或构造类型变量名时，采用按地址传递方式。显然，上面的 add 过程采用的是按值传递方式。',
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'definition',
      id: 'def-pass-mode',
      label: '定义 4.1.3-1 按值传递与按地址传递',
      text: '按值传递：形参是基本类型变量名时采用的方式，调用过程把实参的内容存放到自己的栈帧中作为入口参数，被调用过程直接存取形参的内容。按地址传递：形参是指针类型变量名或构造类型变量名时采用的方式，调用过程把实参（一个地址）存放到自己的栈帧中作为入口参数，被调用过程需要先取出地址、再根据地址存取目标数据，相当于间接寻址。',
      counterexample:
        '「按地址传递」传的不是「形参变量的地址」，而是指针型实参的值——也就是目标数据所在的存储地址。教材例 4.1 进一步指出：形参 ptr 对应实参的值反映了实参所指向的目标数据所在的存储地址；若是栈区某地址，说明目标数据是非静态局部变量；若是静态数据区某地址，说明目标数据是全局变量或静态变量。',
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'table',
      caption: '表 4.1.3-1 形参类型与传参方式、机器级特征对照',
      head: ['形参写法', '传参方式', '调用过程的传参指令', '被调用过程改的是谁'],
      rows: [
        ['基本类型变量名，如 `int x`', '按值传递', '`movl` 传送实参的内容', '被调用过程自己的入口参数所在位置（在调用过程的栈帧里）'],
        ['指针类型变量名，如 `int *x`', '按地址传递', '`leal` 取地址后传送', '指针所指的目标单元（可能在调用过程的栈帧里，也可能在静态数据区）'],
        ['构造类型变量名，如 `INDEX rec_idx[256]`', '按地址传递', '取数组 / 结构体首地址后传送', '首地址开始的那块存储单元'],
      ],
      note: '构造类型与指针类型都属于复杂数据类型，按地址传递；基本数据类型（整型、浮点型等）按值传递。',
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '图 4.3 程序一：按地址传递参数（教材 p653）',
      lines: [
        '#include <stdio.h>',
        'int main(){',
        '    int a=15, b=22;',
        '    printf("a=%d\\tb=%d\\n", a, b);',
        '    swap(&a, &b);',
        '    printf("a=%d\\tb=%d\\n", a, b);',
        '    return 0;',
        '}',
        'void swap(int *x, int *y){',
        '    int t=*x;',
        '    *x=*y;',
        '    *y=t;',
        '}',
      ],
      source: { tag: 'textbook', page: 653, bookRef: '图 4.3 程序一' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '图 4.3 程序二：按值传递参数（教材 p653）',
      lines: [
        '#include <stdio.h>',
        'int main(){',
        '    int a=15, b=22;',
        '    printf("a=%d\\tb=%d\\n", a, b);',
        '    swap(a, b);',
        '    printf("a=%d\\tb=%d\\n", a, b);',
        '    return 0;',
        '}',
        'void swap(int x, int y){',
        '    int t=x;',
        '    x=y;',
        '    y=t;',
        '}',
      ],
      source: { tag: 'textbook', page: 653, bookRef: '图 4.3 程序二' },
    },
    {
      kind: 'table',
      caption: '图 4.4 图 4.3 中两个程序的输出结果（教材 p653）',
      head: ['程序', '第一次 printf', '第二次 printf', '是否实现交换'],
      rows: [
        ['程序一（`swap(&a, &b)`）', 'a=15  b=22', 'a=22  b=15', '实现了 a 和 b 值的交换'],
        ['程序二（`swap(a, b)`）', 'a=15  b=22', 'a=15  b=22', '没有实现对 a 和 b 值的交换'],
      ],
      source: { tag: 'textbook', page: 653, bookRef: '图 4.4' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '图 4.5 两个程序中传递 swap 过程参数的汇编代码片段（IA-32 中的 AT&T 格式；教材原图用粗体字标出两个程序的不同之处，教材假定 swap() 的局部变量 t 分配在 EDX 中；代码里的 # 注释为本站补充，原图没有注释）',
      lines: [
        '# 程序一汇编代码片段：',
        'main:',
        '    ...',
        '    leal  -8(%ebp), %eax        # 取 &b（b 在 R[ebp]-8）',
        '    movl  %eax, 4(%esp)         # 实参 y ← &b',
        '    leal  -4(%ebp), %eax        # 取 &a（a 在 R[ebp]-4）',
        '    movl  %eax, (%esp)          # 实参 x ← &a',
        '    call  swap',
        '    ...',
        '    ret',
        '',
        '# 程序二汇编代码片段：',
        'main:',
        '    ...',
        '    movl  -8(%ebp), %eax        # 取 b 的内容 22',
        '    movl  %eax, 4(%esp)         # 实参 y ← 22',
        '    movl  -4(%ebp), %eax        # 取 a 的内容 15',
        '    movl  %eax, (%esp)          # 实参 x ← 15',
        '    call  swap',
        '    ...',
        '    ret',
      ],
      source: { tag: 'textbook', page: 653, bookRef: '图 4.5' },
    },
    {
      kind: 'p',
      text: '从图 4.5 可看出，在给 swap 过程传递参数时，程序一用了 leal 指令，而程序二用的是 movl 指令，因而程序一传递的是 a 和 b 的地址，而程序二传递的是 a 和 b 的内容。',
      source: { tag: 'textbook', page: 653 },
    },
    {
      kind: 'p',
      text: '图 4.6 给出了执行 swap 之前 main 的栈帧状态。在 main 过程中，因为没有用到任何被调用者保存寄存器，所以不需要将这些寄存器内容保存到栈帧中；自动变量只有 a 和 b，分别分配在 main 栈帧的 R[ebp]−4 和 R[ebp]−8 的位置。因此，这两个程序对应栈中的状态，仅在于调用 swap() 函数前压入栈中的参数不同。在图 4.6a 所示的程序一的栈帧中，main() 函数把变量 a 和 b 的地址作为实参压栈，而在图 4.6b 所示的程序二的栈帧中，则把变量 a 和 b 的值作为实参压栈。图 4.6 粗体字处给出了这两个程序对应栈帧的差别。',
      source: { tag: 'textbook', page: 654 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '图 4.7 两个程序中 swap() 函数对应的汇编代码（教材 p654）',
      lines: [
        '# 程序一汇编代码片段：',
        'main:',
        '    ...',
        'swap:',
        '# 以下是准备阶段',
        '    pushl %ebp',
        '    movl  %esp, %ebp',
        '    pushl %ebx',
        '# 以下是过程体',
        '    movl  8(%ebp), %edx',
        '    movl  (%edx), %ecx',
        '    movl  12(%ebp), %eax',
        '    movl  (%eax), %ebx',
        '    movl  %ebx, (%edx)',
        '    movl  %ecx, (%eax)',
        '# 以下是结束阶段',
        '    popl  %ebx',
        '    popl  %ebp',
        '    ret',
        '',
        '# 程序二汇编代码片段：',
        'main:',
        '    ...',
        'swap:',
        '# 以下是准备阶段',
        '    pushl %ebp',
        '    movl  %esp, %ebp',
        '# 以下是过程体',
        '    movl  8(%ebp), %edx',
        '    movl  12(%ebp), %eax',
        '    movl  %eax, 8(%ebp)',
        '    movl  %edx, 12(%ebp)',
        '# 以下是结束阶段',
        '    popl  %ebp',
        '    ret',
      ],
      source: { tag: 'textbook', page: 654, bookRef: '图 4.7' },
    },
    {
      kind: 'p',
      text: '从图 4.7 可看出，程序一的 swap 过程体比程序二的 swap 过程体多了两条指令。而且，由于程序一的 swap 过程体更复杂，使用了较多的寄存器，除了三个调用者保存寄存器外，还使用了被调用者保存寄存器 EBX，它的值必须在准备阶段被保存到栈中，在结束阶段从栈中恢复，因此程序一比程序二又多了一条 pushl 指令和一条 popl 指令。',
      source: { tag: 'textbook', page: 655 },
    },
    {
      kind: 'figure',
      id: 'fig-4-6-4-8',
      caption: '图 4.6 / 图 4.8 执行 swap 之前与之后 main 的栈帧状态（按教材图面重绘；粗体格为两个程序 / 前后两次状态的差别所在）',
      viewBox: '0 0 700 522',
      svg: swapFramesSvg,
      alt: '上下两排、每排左右两个栈示意图。上排为图 4.6「执行 swap 之前」：a）程序一自上而下为省略号、a=15、b=22、省略号、&b、&a、返回地址、EBP在main中的值、省略号，EBP 箭头指向省略号与 a=15 之间的分界线，ESP 箭头指向 &a 与返回地址之间的分界线，右侧括注「main的栈帧」与「swap栈帧底部」；b）程序二同样的格子结构，只是 &b、&a 两格换成 22、15。下排为图 4.8「执行 swap 之后」：a）程序一自上而下为省略号、a=22、b=15、省略号、&b、&a、省略号，ESP 箭头指向 &a 与下方省略号之间的分界线；b）程序二自上而下为省略号、a=15、b=22、省略号、15、22、省略号，ESP 箭头指向 22 与下方省略号之间的分界线。下排不再有返回地址与 EBP在main中的值两格。',
      source: { tag: 'textbook', page: 654, bookRef: '图 4.6（p654）与图 4.8（p655）' },
    },
    {
      kind: 'p',
      text: '图 4.8 反映了执行 swap 过程后 main 的栈帧中的状态，与图 4.6 中反映的执行 swap 前的情况进行对照发现，粗体字处发生了变化。因为程序一的 swap() 函数的形式参数 x 和 y 用的是指针型变量，相当于间接寻址，需要先取出地址，根据地址再存取 x 和 y 的值，所以改变了调用过程 main 的栈帧中局部变量 a 和 b 所在位置的内容，如图 4.8a 中粗体字所示；而程序二中 swap() 函数的形参 x 和 y 用的是基本类型变量，直接存取 x 和 y 的内容，因而改变的是 swap() 函数的入口参数 x 和 y 所在位置的值，如图 4.8b 中粗体字所示。',
      source: { tag: 'textbook', page: 655 },
    },
    {
      kind: 'p',
      text: '综上所述，程序一调用 swap 后回到 main 执行时，a 和 b 的值已经交换过，而在程序二的执行中，swap 过程实际上交换的是其两个入口参数所在位置的内容，而没有真正交换 a 和 b 的值。由此不难理解为什么会出现图 4.4 所示的程序执行结果。',
      source: { tag: 'textbook', page: 655 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '形参没有自己的存储空间',
      text: '从上面的分析可以看出，编译器并不为形式参数分配存储空间，而是给形式参数对应的实参分配空间，形式参数实际上只是被调用函数使用实参时的一个名称，通过形参名来引用实参。不管是按值传递参数还是按地址传递参数，在调用过程用 CALL 指令调用被调用过程时，对应的实参都已有具体的值，并已将实参的值存放到了调用过程的栈帧中作为入口参数，以等待被调用过程中的指令使用。例如，在图 4.3 所示的程序一中，main() 函数调用 swap() 函数的实参是 &a 和 &b，在执行 CALL 指令调用 swap 之前，&a 和 &b 的值分别是地址 R[ebp]−4 和地址 R[ebp]−8。在程序二中，main() 函数调用 swap() 函数的实参是 a 和 b，在执行 CALL 指令调用 swap 之前，a 和 b 的值分别是 15 和 22。',
      source: { tag: 'textbook', page: 655 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 4.1 两个 C 语言函数 test() 和 caller() 的定义（教材 p655）',
      lines: [
        ' 1  void test(int x, int *ptr) {',
        ' 2      if (x>0 && *ptr>0)',
        ' 3          *ptr += x;',
        ' 4  }',
        ' 5',
        ' 6  void caller(int a, int y) {',
        ' 7      int x = a>0 ? a : a+100;',
        ' 8      test(x, &y);',
        ' 9  }',
      ],
      source: { tag: 'textbook', page: 655, bookRef: '例 4.1' },
    },
    {
      kind: 'table',
      caption: '表 4.1.3-2 例 4.1 的三个栈帧状态（按教材图 4.9 的格子顺序整理为表格；自上而下即自高地址向低地址）',
      head: ['a）执行 caller 之前过程 P 的栈帧', 'b）执行 test 之前过程 caller 的栈帧', 'c）test 过程返回前的栈帧'],
      rows: [
        ['⋮', '⋮', '⋮'],
        ['200（caller 形参 y 的实参）', '200', '200'],
        ['100（caller 形参 a 的实参）', '100', '100'],
        ['返回地址', '返回地址', '返回地址'],
        ['—', 'EBP旧值', 'EBP旧值'],
        ['—', '⋮', '⋮'],
        ['—', '&y（test 形参 ptr 的实参）', '&y'],
        ['—', 'x=100（test 形参 x 的实参）', 'x=100'],
        ['—', '返回地址', '返回地址'],
        ['—', '—', 'EBP旧值'],
        ['—', '—', '⋮'],
      ],
      note: 'P 给出的对应 caller 形参 a 和 y 的实参分别是 100 和 200；caller 中 `int x = a>0 ? a : a+100;` 在 a=100 时得到 x=100；caller 用 `&y` 作为 test 形参 ptr 的实参。图 4.9 原图的箭头几何与图 4.6 / 图 4.8 不完全一致，故此处只保留格子内容与顺序，不重绘箭头。另外，图 4.9c 原图里 caller 入口参数那一格仍印着 200，而同页解答②说 &y 指向的这一格已被修改为 300；本表按原图照录，这一处原图与解答文字不一致（是否勘误未核实）。',
      source: { tag: 'textbook', page: 656, bookRef: '图 4.9' },
    },
    {
      kind: 'example',
      id: 'ex-4-1-3-example41',
      label: '例 4.1 test() 与 caller() 的三问',
      text: '假定调用 caller 的过程为 P，P 中给出的对应 caller 形参 a 和 y 的实参分别是 100 和 200。画出相应的栈帧中的状态，并回答：①test 的形参是按值传递还是按地址传递的？test 的形参 ptr 对应的实参是一个什么类型的值？②test 中被改变的 *ptr 的结果如何返回给它的调用过程 caller？③caller 中被改变的 y 的结果能否返回给过程 P？为什么？',
      steps: [
        '先看 caller 自己的形参：a 和 y 都是基本类型变量名，按值传递。P 把 100 和 200 存到 P 的栈帧中作为 caller 的入口参数（表 4.1.3-2 的 a 列）。',
        'caller 里 `int x = a>0 ? a : a+100;`：a=100>0，所以 x=100，它是 caller 的非静态局部变量，分配在 caller 的栈帧中。',
        '①test 的两个形参中，前者 x 是基本类型变量名，后者 ptr 是指针型变量名，因此前者按值传递，后者按地址传递。形参 ptr 是指向 int 型的一个指针，因而对应的实参一定是一个地址。',
        '形参 ptr 对应实参的值反映了实参所指向的目标数据所在的存储地址：若是栈区某地址，则说明目标数据是非静态局部变量；若是静态数据区某地址，则说明目标数据是全局变量或静态变量。此例中，形参 ptr 对应实参所指目标数据就是栈中 caller 的参数 y 对应的入口参数 200，即实参为参数 y（值为 200）所在存储单元地址，因而在 caller 中用一条取地址指令 lea 即可得到该地址 &y。',
        '②test 执行的结果反映对形参 ptr 对应实参所指向的目标单元进行的修改，即将 200 修改为 300（x=100>0 且 *ptr=200>0，故执行 `*ptr += x`，200+100=300）。因为所修改的存储单元不在 test 的栈帧内，不会因 test 栈帧的释放而丢失，所以 y 的值可在 test 执行结束后继续在 caller 中使用，即第 8 行语句执行后，y 的值为 300。',
        '③caller 执行过程中对 y 所在单元内容的改变不能返回给它的调用过程 P。caller 执行的结果就是调用 test 后由 test 留下的对地址 &y 处所做的修改，即 200 被修改为 300。',
        '虽然这个修改结果不会因为 caller 栈帧的释放而丢失，似乎在过程 P 中可以访问到这个结果，但是，当从 caller 回到过程 P 后，caller 的形参 y 并不能被 P 所用，所以，P 中无法对存储单元 &y 进行引用，因而 y 的值 300 不能在 caller 执行结束后继续传递到 P 中。',
      ],
      marks: [
        '第①问要同时答「按值 / 按地址各一个」和「ptr 的实参是一个地址」，只答一半会丢分。',
        '第②问的关键句是「所修改的存储单元不在 test 的栈帧内，不会因 test 栈帧的释放而丢失」。',
        '第③问的关键句是「caller 的形参 y 并不能被 P 所用，P 中无法对存储单元 &y 进行引用」——不是「空间被释放」。',
      ],
      source: { tag: 'textbook', page: 656, bookRef: '例 4.1 解答' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-1-3-callstack',
        kind: 'call-stack',
        title: '程序一：main 用 leal 把 &a、&b 传给 swap',
        question:
          '先预测每一步会写哪一格，再执行。重点看三件事：main 压进栈的两格实参里放的是地址还是数值；swap 里 `movl 8(%ebp), %edx` 之后 EDX 是地址还是 15；swap 返回后 main 栈帧里 a、b 两格变成了什么。',
        tasks: [
          '第 1–3 步：main 的准备阶段。EBP、ESP 各是多少？a、b 分别会被写到哪两个地址？',
          '第 4–5 步：a=15、b=22 写入后，对应 R[ebp] 的什么偏移？',
          '第 6–9 步：两条 `leal` 分别算出什么？`movl %eax, 4(%esp)` 与 `movl %eax, (%esp)` 把哪两个地址写到哪两格？',
          '第 10–11 步：call 压进去的「返回地址」是多少？它对应教材图 4.5 片段里的哪条指令？',
          '第 12–14 步：swap 的准备阶段。swap 的 EBP 是多少？EBX 被压到哪一格？',
          '第 15–16 步：`movl 8(%ebp), %edx` 之后 EDX 是多少？`movl (%edx), %ecx` 读的是哪一格？',
          '第 17–18 步：`movl 12(%ebp), %eax` 之后 EAX 是多少？`movl (%eax), %ebx` 读的是哪一格？',
          '第 19–20 步：两条写内存指令分别把什么值写到哪个地址？此时 main 的 a、b 两格是什么？',
          '第 21–24 步：swap 的结束阶段与 ret。EBX、EBP、ESP 分别恢复成什么？返回地址是几？',
          '第 25–27 步：main 的 leave 与收尾的 `jmp .done`。执行完后 a、b 两格还留在模拟内存里吗？它们现在是什么值？',
          '把 main 的两条 `leal` 换成 `movl`（即改成程序二的传参写法），swap 的过程体保持不变，看 a、b 还会不会交换，并说明为什么。',
        ],
        params: {
          program: [
            'main:',
            '  pushl %ebp',
            '  movl  %esp, %ebp',
            '  subl  $16, %esp',
            '  movl  $15, -4(%ebp)',
            '  movl  $22, -8(%ebp)',
            '  leal  -8(%ebp), %eax',
            '  movl  %eax, 4(%esp)',
            '  leal  -4(%ebp), %eax',
            '  movl  %eax, (%esp)',
            '  call  swap',
            '  leave',
            '  jmp   .done',
            'swap:',
            '  pushl %ebp',
            '  movl  %esp, %ebp',
            '  pushl %ebx',
            '  movl  8(%ebp), %edx',
            '  movl  (%edx), %ecx',
            '  movl  12(%ebp), %eax',
            '  movl  (%eax), %ebx',
            '  movl  %ebx, (%edx)',
            '  movl  %ecx, (%eax)',
            '  popl  %ebx',
            '  popl  %ebp',
            '  ret',
            '.done:',
          ],
          registers: { ESP: 0x2080, EBP: 0x2080 },
          memory: { base: 0x2000, size: 128 },
          abi: 'ia32',
        },
        notes: [
          '教学机：IA-32、AT&T 语法、小端序、32 位操作数；模拟内存是 0x2000 起的 128 字节（0x2000–0x207F），ESP 初值 0x2080，栈向低地址增长。',
          'swap 的准备阶段 / 过程体 / 结束阶段逐条取自教材图 4.7 的程序一片段；main 的两条传参指令（leal / movl 到 4(%esp) 与 (%esp)）与 call swap 取自教材图 4.5 的程序一片段。',
          '教材图 4.5 只给了 main 的传参片段，没给 main 的序言与局部变量区；本实验补上 `pushl %ebp`、`movl %esp, %ebp`、`subl $16, %esp` 和 a、b 的初始化，并删掉 main 末尾的 `ret`（main 是本实验的最外层过程，教学机在没有活动调用时执行 ret 会报错）。leave 之后补一条 `jmp .done`、并在程序最后加一行纯标号 `.done:`——否则控制流会顺着行号落进后面的 swap，把 swap 再执行一遍；`.done:` 不可执行，程序到此自然结束。',
          '注意本实验的 main 只分配 16 字节（a 在 R[ebp]−4、b 在 R[ebp]−8、两个实参在 R[ebp]−16 与 R[ebp]−12），而教材图 4.6 显示 main 实际分配了 24 字节（多出 8 字节未使用）。两者的差别只在未使用空间，不影响实参位置与交换结果。',
          '教学约定：指令地址 = 行下标（0 基）。call 压栈的「返回地址」= call 之后第一条可执行行的行下标，所以 swap 返回的是行下标 11（main 的 leave）。',
          'call 展开为 `pushl $返回地址` + `jmp 目标标号`；ret 展开为 `leal 4(%esp), %esp` + `jmp 返回处`；leave 展开为 `movl %ebp, %esp` + `popl %ebp`。',
          '本实验 abi = \'ia32\'，逐步执行；同一实验组件的 AMD64 模式只做调用约定对照、界面明示「未逐步执行」，本单元不涉及。',
        ],
        source: {
          tag: 'textbook',
          page: 654,
          bookRef: '教材图 4.5（p653）与图 4.7（p654）的程序一片段',
          note: '补充：main 的序言 `subl $16, %esp` 与 a、b 的初始化（教材图 4.5 未给出）；去掉 main 末尾的 ret，并在 leave 之后补 `jmp .done` + 末尾 `.done:` 纯标号行，避免控制流落进后面的 swap',
        },
      },
    },
    {
      kind: 'examFocus',
      title: '真题回链：按值还是按地址、实参落在哪一格',
      items: [
        '见到「把某个全局数组改成函数的局部数组，问传递参数时该怎么做」→ 形参是构造类型变量名，按地址传递；调用过程要用指令把数组首地址（以及可能的长度）压栈或送寄存器，被调用过程再用 `movl 0x8(%ebp), %ecx` 之类的指令把首地址取到寄存器里。',
        '见到「改成局部数组后程序包含的指令条数会增加还是减少」→ 增加：参数传递本身需要指令，这是原来直接用绝对地址访问全局数组时没有的开销；不要把「指令条数」与「执行时间」混为一谈。',
        '见到「被调用过程里原来用绝对地址访问数组的指令（如 `movzbl 0x804a060(,%eax,8), %edx`）该怎么改」→ 首地址改由寄存器给出，指令变成 `movzbl (%ecx,%eax,8), %edx`；位移量里的绝对地址要去掉，不能写成 `0x804a060(%ecx,%eax,8)`。',
        '见到「要求写出取数组首地址的那条指令」→ IA-32 过程调用约定下 EBP 指向保存的旧 EBP，第一个实参在 8(%ebp)（EBP+4 是返回地址），所以是 `movl 0x8(%ebp), %ecx`。',
        '见到「形参是基本类型还是指针类型」→ 直接定传参方式：基本类型变量名按值传递，指针类型变量名或构造类型变量名按地址传递；传参指令相应是 movl 还是 leal。',
        '见到「要求说明某形参对应的实参是一个什么类型的值」→ 指针型形参对应的实参一定是一个地址，这个地址反映目标数据所在的存储地址：栈区某地址说明目标数据是非静态局部变量，静态数据区某地址说明目标数据是全局变量或静态变量。',
        '见到「被调用过程改了某个量，问这个改动能不能传回给它的调用者 / 上上层」→ 判据是「被改的存储单元在谁的栈帧里」加上「上层有没有对该单元的引用」：单元不在被调用过程栈帧里，就不会因栈帧释放而丢失；但上层若没有对该单元的引用（如上上层的形参不能被再上一层所用），改动就传不回去。',
      ],
      intermediates: [
        '实参在调用过程栈帧中的位置：先右后左压栈，最右实参地址最低；被调用过程里参数 1 在 R[ebp]+8、参数 2 在 R[ebp]+12。',
        '按地址传递时的两步存取：先 `movl 8(%ebp), %ecx` 取出地址，再 `movl (%ecx), %edx` / `movl %edx, (%ecx)` 存取目标值——这就是间接寻址。',
        '按值传递时改的是入口参数所在位置（仍在调用过程的栈帧里），调用过程返回后不会去读那两格，所以「没交换」不是因为写操作失败。',
        '被调用者保存寄存器：程序一的 swap 用了 EBX，准备阶段多一条 pushl、结束阶段多一条 popl。',
      ],
      pitfalls: [
        '把第一个实参的偏移写成 4(%ebp)（那是返回地址）。',
        '把 movzbl 改成 mov，忽略被访问成员是 1 字节。',
        '忘了把绝对地址 0x804a060 去掉，变成 0x804a060(%ecx,%eax,8)。',
        '把「按地址传递」理解成「传形参变量本身的地址」。',
        '把「改动传不回去」的理由写成「栈帧释放导致丢失」——例 4.1 第③问里空间并没有丢，丢的是上层对该单元的引用。',
        '把「指令条数增加」答成「减少」，误以为局部变量访问更快。',
      ],
      verify: [
        '反查按地址传递：被调用过程里取形参的指令位移（8(%ebp)、12(%ebp)）应与调用过程写入实参的位置（(%esp)、4(%esp)）落在同一格；写入目标用的是形参里存的地址，而不是形参自己那一格。',
        '反查按值传递：若被调用过程把两个入口参数所在位置的内容互换了，那么调用过程栈帧里对应两格会变，而调用过程的局部变量 a、b 两格不变——这正是图 4.8b 的现象。',
        '反查程序一的指令条数：过程体 6 条 vs 程序二 4 条，准备 / 结束阶段多 pushl %ebx / popl %ebx 两条，合计多 4 条。',
      ],
      refs: [
        'pp-2017ji-Q8-1',
        'pp-2017ji-Q8-2',
        'pp-2017ji-Q8-3',
        'pp-2024-Q4-1',
        'pp-2024-Q5-2',
        'pp-2024-Q6-4',
      ],
      source: {
        tag: 'exam',
        note: 'refs 为 ics-lab/src/content/papers/data 中真实存在的 subId；pp-2017ji-Q8-1/2/3 为有题面的原题小问，pp-2024-Q4-1 / Q5-2 / Q6-4 为回忆稿或跨卷对照条目（题干或分值未核实）',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-3-x1',
        kind: 'choice',
        level: 1,
        prompt:
          '图 4.5 中，程序一和程序二给 swap 传参时用的指令不同。下列哪一组是程序一的写法、哪一组是程序二的写法？',
        options: [
          { label: 'A', text: '程序一用 `movl -8(%ebp), %eax` 与 `movl -4(%ebp), %eax`（传内容）；程序二用 `leal -8(%ebp), %eax` 与 `leal -4(%ebp), %eax`（传地址）' },
          { label: 'B', text: '程序一用 `leal -8(%ebp), %eax` 与 `leal -4(%ebp), %eax`（传 a、b 的地址）；程序二用 `movl -8(%ebp), %eax` 与 `movl -4(%ebp), %eax`（传 a、b 的内容）' },
          { label: 'C', text: '两个程序都用 `leal`，区别只在 swap 的过程体' },
          { label: 'D', text: '两个程序都用 `movl`，区别只在 swap 的形参类型' },
        ],
        answer: 'B',
        hints: [
          'leal 的功能是把操作数的存储地址加载到目的寄存器，不访存。',
          '程序一的实参是 &a 和 &b，程序二的实参是 a 和 b。',
        ],
        solution: [
          '程序一调用 `swap(&a, &b)`，实参是地址，所以用 `leal -8(%ebp), %eax` 取 &b、`leal -4(%ebp), %eax` 取 &a，再分别送到 4(%esp) 与 (%esp)。',
          '程序二调用 `swap(a, b)`，实参是内容，所以用 `movl -8(%ebp), %eax` 取 b=22、`movl -4(%ebp), %eax` 取 a=15。',
          '选 B。A 把两个程序对调了；C、D 忽略了传参指令的差别。',
        ],
        keyStep: 'leal 传地址（按地址传递），movl 传内容（按值传递）',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-3-x2',
        kind: 'numeric',
        level: 2,
        prompt:
          '在本单元实验的程序里，swap 执行 `movl 8(%ebp), %edx` 时，读取的是模拟内存中哪个地址处的 4 字节？（十六进制）',
        answer: '0x206C',
        accepted: ['0x206C', '8300'],
        unit: '字节地址（模拟内存 0x2000–0x207F）',
        hints: [
          'main 的 EBP = 0x207C，`subl $16, %esp` 后 ESP = 0x206C；实参 x = &a 写在 (%esp) = 0x206C。',
          '`call swap` 压返回地址后 ESP = 0x2068；swap 的 `pushl %ebp` 后 ESP = 0x2064，这就是 swap 的 EBP。',
        ],
        solution: [
          'main：EBP = 0x207C，`subl $16, %esp` 后 ESP = 0x206C；`movl %eax, (%esp)` 把 &a = 0x2078 写到 0x206C。',
          '`call swap` 压返回地址：ESP = 0x2068；swap 的 `pushl %ebp`：ESP = 0x2064，`movl %esp, %ebp` 后 EBP = 0x2064。',
          'swap 的 R[ebp]+8 = 0x2064 + 8 = 0x206C，正是 main 写入实参 x 的那一格。',
          '所以读的是 0x206C 处的 4 字节（值是地址 0x2078，而不是 15）。',
        ],
        keyStep: '形参 x 那一格里放的是地址 &a，不是 a 的值',
        replay: { labId: 'lab-4-1-3-callstack', step: 14 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-3-x3',
        kind: 'choice',
        level: 3,
        prompt:
          '例 4.1 中，P 给出的对应 caller 形参 a 和 y 的实参分别是 100 和 200，caller 调用 test(x, &y) 后 y 的值变成 300。为什么这个 300 不能继续传递到过程 P？',
        options: [
          { label: 'A', text: '因为 caller 的栈帧在返回时被释放，&y 处的 300 随之丢失' },
          { label: 'B', text: '因为 test 是按值传递参数，*ptr 的修改不会生效' },
          { label: 'C', text: '因为修改结果虽然不会因 caller 栈帧释放而丢失，但回到 P 后 caller 的形参 y 并不能被 P 所用，P 中无法对存储单元 &y 进行引用' },
          { label: 'D', text: '因为 y 是 caller 的非静态局部变量，作用域仅限于 caller 函数内部' },
        ],
        answer: 'C',
        hints: [
          '教材明确说：这个修改结果不会因为 caller 栈帧的释放而丢失。',
          '关键在于 P 有没有对那个存储单元的引用。',
        ],
        solution: [
          'caller 执行的结果就是调用 test 后由 test 留下的对地址 &y 处所做的修改，即 200 被修改为 300。',
          '这个修改结果不会因为 caller 栈帧的释放而丢失，所以 A 的理由不成立。',
          '但是当从 caller 回到过程 P 后，caller 的形参 y 并不能被 P 所用，所以 P 中无法对存储单元 &y 进行引用，因而 y 的值 300 不能在 caller 执行结束后继续传递到 P 中。',
          '选 C。B 错在 test 的形参 ptr 是按地址传递的；D 错在 y 是 caller 的形参（入口参数），不是 caller 的非静态局部变量。',
        ],
        keyStep: '改动能否传回上层，看上层有没有对该存储单元的引用',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-3-x4',
        kind: 'judge',
        level: 2,
        prompt: '判断：编译器会为函数的形式参数分配独立的存储空间，被调用过程通过形参名读写这块空间。',
        answer: 'false',
        hints: [
          '教材 p655 的原话是：编译器并不为形式参数分配存储空间，而是给形式参数对应的实参分配空间。',
          '形参实际上只是被调用函数使用实参时的一个名称。',
        ],
        solution: [
          '编译器并不为形式参数分配存储空间，而是给形式参数对应的实参分配空间；形式参数实际上只是被调用函数使用实参时的一个名称，通过形参名来引用实参。',
          '不管是按值传递还是按地址传递，在调用过程用 CALL 指令调用被调用过程时，对应的实参都已有具体的值，并已将实参的值存放到了调用过程的栈帧中作为入口参数。',
          '判错。',
        ],
        keyStep: '形参没有独立存储空间，它只是引用实参的一个名称',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-1-3-c1',
          front: 'C 语言里按值传递和按地址传递怎么判？',
          back: '看形参类型：形参是基本类型变量名（整型、浮点型等）→ 按值传递；形参是指针类型变量名或构造类型变量名（数组、结构体、联合体）→ 按地址传递。基本数据类型与复杂数据类型（构造类型 + 指针类型）的划分是判据来源。',
          oneLine: '基本类型形参按值传，指针 / 构造类型形参按地址传。',
          tags: ['4.1.3', '传参方式'],
          source: { tag: 'textbook', page: 652 },
        },
        {
          id: 'u-4-1-3-c2',
          front: '图 4.5 里两个程序传参指令的差别是什么？说明什么？',
          back: '程序一用 `leal -8(%ebp), %eax` / `leal -4(%ebp), %eax` 取地址，程序二用 `movl -8(%ebp), %eax` / `movl -4(%ebp), %eax` 取内容。因此程序一传递的是 a 和 b 的地址（按地址传递），程序二传递的是 a 和 b 的内容（按值传递）。',
          oneLine: 'leal 传地址、movl 传内容，就是按地址 / 按值传递的机器级差别。',
          tags: ['4.1.3', '机器级'],
          source: { tag: 'textbook', page: 653 },
        },
        {
          id: 'u-4-1-3-c3',
          front: '按地址传递时，被调用过程是怎么存取目标数据的？改的是谁的栈帧？',
          back: '形参是指针型变量，相当于间接寻址：需要先取出地址（`movl 8(%ebp), %edx`），根据地址再存取 x 和 y 的值（`movl (%edx), %ecx`、`movl %ebx, (%edx)`）。因此改变的是调用过程栈帧中局部变量 a 和 b 所在位置的内容。按值传递时形参是基本类型变量，直接存取内容，改变的是被调用过程自己的入口参数所在位置的值。',
          oneLine: '按地址传 → 先取地址再访存，改调用者的单元；按值传 → 改自己的入口参数格。',
          tags: ['4.1.3', '间接寻址'],
          source: { tag: 'textbook', page: 655 },
        },
        {
          id: 'u-4-1-3-c4',
          front: '形式参数有没有自己的存储空间？实参的值在什么时候确定？',
          back: '编译器并不为形式参数分配存储空间，而是给形式参数对应的实参分配空间；形参实际上只是被调用函数使用实参时的一个名称，通过形参名来引用实参。不管是按值传递还是按地址传递，在调用过程用 CALL 指令调用被调用过程时，对应的实参都已有具体的值，并已将实参的值存放到了调用过程的栈帧中作为入口参数。',
          oneLine: '形参无独立空间，只是引用实参的名称；CALL 之前实参已有具体值。',
          tags: ['4.1.3', '形参实参'],
          source: { tag: 'textbook', page: 655 },
        },
        {
          id: 'u-4-1-3-c5',
          front: '为什么程序一的 swap 比程序二多出指令？多了哪几条？',
          back: '程序一的 swap 过程体比程序二多了两条指令（多了 `movl (%edx), %ecx` 与 `movl (%eax), %ebx` 这类先取地址再访存的指令）。而且程序一的 swap 过程体更复杂、使用了较多寄存器，除了三个调用者保存寄存器外还使用了被调用者保存寄存器 EBX，它的值必须在准备阶段被保存到栈中、在结束阶段从栈中恢复，因此程序一比程序二又多了一条 pushl 指令和一条 popl 指令。',
          oneLine: '过程体多 2 条（间接寻址），再加 pushl / popl %ebx 各 1 条。',
          tags: ['4.1.3', '寄存器约定'],
          source: { tag: 'textbook', page: 655 },
        },
        {
          id: 'u-4-1-3-c6',
          front: '例 4.1 里，为什么 test 对 *ptr 的修改能传回 caller，却传不回 P？',
          back: '能传回 caller：所修改的存储单元（&y）不在 test 的栈帧内，不会因 test 栈帧的释放而丢失，y 的值可在 test 执行结束后继续在 caller 中使用。不能传回 P：虽然修改结果不会因 caller 栈帧的释放而丢失，但回到 P 后 caller 的形参 y 并不能被 P 所用，P 中无法对存储单元 &y 进行引用。判据是「上层有没有对该存储单元的引用」，不是「空间是否被释放」。',
          oneLine: '看上层有没有对该单元的引用，而不是看空间是否被释放。',
          tags: ['4.1.3', '例题'],
          source: { tag: 'textbook', page: 656 },
        },
      ],
    },
  ],
};

export default content;
