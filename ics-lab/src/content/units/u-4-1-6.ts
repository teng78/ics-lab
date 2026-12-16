import type { UnitContent } from '../types';

/**
 * 4.1.6 x86-64 的过程调用（教材 PDF p662–p668）。
 * 第一个 block 是考点速览；图 4.13、图 4.14 按教材图面重绘为 SVG（不含外层 <svg>）。
 */
const callerFrameSvg = `
<defs>
  <marker id="arw416a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
</defs>
<text x="12" y="12" font-size="11" fill="#334155">地址自上而下递减；左侧数字是相对 R[rsp] 的偏移（字节）</text>
<g font-size="11" fill="#0f172a">
  <rect x="130" y="22" width="230" height="22" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="245" y="37" text-anchor="middle">⋮</text>
  <rect x="130" y="44" width="230" height="30" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="245" y="63" text-anchor="middle">被调用者保存寄存器 RBX</text>
  <rect x="130" y="74" width="230" height="30" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="245" y="93" text-anchor="middle">局部变量 a = 1000</text>
  <rect x="130" y="104" width="230" height="30" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="245" y="123" text-anchor="middle">局部变量 b</text>
  <rect x="130" y="134" width="230" height="30" fill="#fee2e2" stroke="#94a3b8"></rect>
  <text x="245" y="153" text-anchor="middle">返回地址（第 9 行指令的地址）</text>
  <rect x="130" y="164" width="230" height="22" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="245" y="179" text-anchor="middle">⋮</text>
</g>
<text x="122" y="63" font-size="11" fill="#334155" text-anchor="end">24</text>
<text x="122" y="93" font-size="11" fill="#334155" text-anchor="end">16</text>
<text x="122" y="123" font-size="11" fill="#334155" text-anchor="end">8</text>
<text x="122" y="153" font-size="11" fill="#334155" text-anchor="end">0</text>
<line x1="70" y1="149" x2="124" y2="149" stroke="#475569" stroke-width="1.5" marker-end="url(#arw416a)"></line>
<text x="64" y="153" font-size="12" fill="#0f172a" text-anchor="end">RSP</text>
<text x="372" y="60" font-size="11" fill="#0f172a">caller 栈帧</text>
<path d="M366 44 h6 v120 h-6" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
`;

const callerTestFramesSvg = `
<defs>
  <marker id="arw416b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
  <pattern id="hatch416" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <line x1="0" y1="0" x2="0" y2="6" stroke="#64748b" stroke-width="1.5"></line>
  </pattern>
</defs>
<text x="12" y="12" font-size="11" fill="#334155">地址自上而下递减；左侧数字是相对当前 R[rsp] 的偏移（字节）</text>
<g font-size="11" fill="#0f172a">
  <rect x="70" y="30" width="240" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="190" y="46" text-anchor="middle">d = 4</text>
  <rect x="70" y="54" width="240" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <rect x="70" y="54" width="100" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="120" y="70" text-anchor="middle">c = 3</text>
  <rect x="170" y="54" width="72" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="206" y="70" text-anchor="middle">b = 2</text>
  <rect x="242" y="54" width="30" height="24" fill="url(#hatch416)" stroke="#94a3b8"></rect>
  <rect x="272" y="54" width="38" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="291" y="70" text-anchor="middle">a = 1</text>
  <rect x="70" y="78" width="240" height="24" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="190" y="94" text-anchor="middle">参数 8 = &amp;d</text>
  <rect x="70" y="102" width="240" height="24" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="190" y="118" text-anchor="middle">参数 7 = d = 4</text>
  <rect x="70" y="126" width="240" height="20" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="190" y="140" text-anchor="middle">⋮</text>

  <rect x="400" y="30" width="240" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="520" y="46" text-anchor="middle">d = 8</text>
  <rect x="400" y="54" width="240" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <rect x="400" y="54" width="100" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="450" y="70" text-anchor="middle">c = 6</text>
  <rect x="500" y="54" width="72" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="536" y="70" text-anchor="middle">b = 4</text>
  <rect x="572" y="54" width="30" height="24" fill="url(#hatch416)" stroke="#94a3b8"></rect>
  <rect x="602" y="54" width="38" height="24" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="621" y="70" text-anchor="middle">a = 2</text>
  <rect x="400" y="78" width="240" height="24" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="520" y="94" text-anchor="middle">参数 8 = &amp;d</text>
  <rect x="400" y="102" width="240" height="24" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="520" y="118" text-anchor="middle">参数 7 = d = 4</text>
  <rect x="400" y="126" width="240" height="24" fill="#fee2e2" stroke="#94a3b8"></rect>
  <text x="520" y="142" text-anchor="middle">返回地址 = 第 17 行指令所在地址</text>
  <rect x="400" y="150" width="240" height="20" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="520" y="164" text-anchor="middle">⋮</text>
</g>
<text x="62" y="46" font-size="11" fill="#334155" text-anchor="end">24</text>
<text x="62" y="70" font-size="11" fill="#334155" text-anchor="end">16</text>
<text x="62" y="94" font-size="11" fill="#334155" text-anchor="end">8</text>
<text x="62" y="118" font-size="11" fill="#334155" text-anchor="end">0</text>
<line x1="20" y1="114" x2="64" y2="114" stroke="#475569" stroke-width="1.5" marker-end="url(#arw416b)"></line>
<text x="16" y="118" font-size="12" fill="#0f172a" text-anchor="end">RSP</text>
<text x="392" y="46" font-size="11" fill="#334155" text-anchor="end">32</text>
<text x="392" y="70" font-size="11" fill="#334155" text-anchor="end">24</text>
<text x="392" y="94" font-size="11" fill="#334155" text-anchor="end">16</text>
<text x="392" y="118" font-size="11" fill="#334155" text-anchor="end">8</text>
<text x="392" y="142" font-size="11" fill="#334155" text-anchor="end">0</text>
<line x1="350" y1="138" x2="394" y2="138" stroke="#475569" stroke-width="1.5" marker-end="url(#arw416b)"></line>
<text x="346" y="142" font-size="12" fill="#0f172a" text-anchor="end">RSP</text>
<text x="190" y="186" font-size="11" fill="#0f172a" text-anchor="middle">a) 执行到 caller 的 call 指令时栈中的情况</text>
<text x="520" y="186" font-size="11" fill="#0f172a" text-anchor="middle">b) 执行到 test 的 ret 指令时栈中的情况</text>
`;

const content: UnitContent = {
  unitId: 'u-4-1-6',
  contentVersion: 1,
  opening:
    '同样一句 `long b = test(&a, 2000);`，在 IA-32 上要往栈里压两个 4 字节，在 x86-64 上却一条压栈指令都没有——那两个实参到底去哪了？',
  source: { tag: 'textbook', page: 662, bookRef: '4.1.6 x86-64 的过程调用' },
  requires: ['u-4-1-1', 'u-4-1-5'],
  terms: [
    { zh: '调用约定', en: 'calling convention', aliases: ['过程调用约定'] },
    { zh: '参数寄存器', en: 'argument register' },
    { zh: '调用者保存寄存器', en: 'caller-saved register', aliases: ['调用者保存'] },
    { zh: '被调用者保存寄存器', en: 'callee-saved register', aliases: ['被调用者保存'] },
    { zh: '栈指针寄存器', en: 'stack pointer', aliases: ['RSP'] },
    { zh: '帧指针寄存器', en: 'frame pointer', aliases: ['RBP', 'EBP'] },
    { zh: '返回地址', en: 'return address' },
    { zh: '栈帧', en: 'stack frame' },
    { zh: '寄存器参数传递', en: 'register argument passing' },
    { zh: '条件传送指令', en: 'conditional move', aliases: ['cmovg', 'cmov'] },
    { zh: 'AMD64 System V ABI', en: 'AMD64 System V ABI' },
    { zh: '只读数据节', en: '.rodata', aliases: ['只读数据段'] },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '见到「x86-64 前 6 个参数怎么传」→ 依次是 RDI、RSI、RDX、RCX、R8、R9，返回值在 RAX；宽度不足 8 字节时按表 4.1 换成对应宽度的寄存器部分（char 第 1 个参数在 DIL，short 返回值在 AX）。',
        '见到「调用者保存 / 被调用者保存」→ 调用者保存只有 R10、R11；被调用者保存是 RBX、RBP、R12、R13、R14、R15。',
        '见到「x86-64 用什么作基址寄存器访问栈帧」→ RSP，不是 RBP；RBP 在 x86-64 里当普通寄存器用。',
        '见到「什么时候不需要栈帧」→ 整数 / 指针型入口参数 ≤ 6 个，且过程无须在栈中存放局部变量和被调用者保存寄存器内容，则该过程不需要栈帧。',
        '见到「call / ret 对 RSP 的影响」→ call（或 callq）把 64 位返回地址压栈，含 R[rsp]←R[rsp]−8；ret 从栈中取出 64 位返回地址，含 R[rsp]←R[rsp]+8。',
        '见到「第 7、8 个参数在哪」→ 超过 6 个的参数走栈，且按 8 字节对齐；被调用过程里第 7 个在 8(%rsp)、第 8 个在 16(%rsp)（call 已在栈顶压了 8 字节返回地址）。',
        '易错：例 4.5 里 double 型实参走 XMM 寄存器而不是 ESI，printf 用 "%d" 去读 ESI 时读到的是与 a 无关的旧内容，每次运行都可能不同——格式说明符与参数类型不匹配时输出是未定义的。',
      ],
      source: { tag: 'textbook', page: 662, bookRef: '4.1.6 x86-64 的过程调用' },
    },
    {
      kind: 'p',
      text: 'IA-32 只有 8 个通用寄存器，所以参数只能走栈；x86-64 有 16 个，前 6 个参数就能走寄存器。这一节真正要练的是三件事：给参数找寄存器（表 4.1）、给栈上参数找偏移（8 字节对齐）、以及把 IA-32 与 x86-64 的同一段 C 代码放在一起对照。',
      source: { tag: 'supplement', page: 662, note: '本站开场；概念依据教材 p662–p663' },
    },
    {
      kind: 'definition',
      id: 'def-amd64-register-roles',
      label: '定义 4.1.6-1 x86-64 通用寄存器的使用约定',
      text: '传送入口参数的寄存器依次为 RDI、RSI、RDX、RCX、R8 和 R9，返回参数存放在 RAX 中。调用者保存的寄存器为 R10 和 R11，被调用者保存的寄存器为 RBX、RBP、R12、R13、R14 和 R15。',
      counterexample:
        '把 RBP 当成「x86-64 的帧指针」是错的：在 x86-64 中不再使用帧指针寄存器 RBP 指向栈帧底部，而是使用栈指针寄存器 RSP 作为基址寄存器来访问栈帧中的信息，RBP 则作为普通寄存器使用——所以 RBP 出现在被调用者保存寄存器那一组里。',
      source: { tag: 'textbook', page: 662, bookRef: 'p662–p663' },
    },
    {
      kind: 'table',
      caption: '表 4.1 x86-64 过程调用时参数对应的寄存器（教材 p663）',
      head: ['操作数宽度 / 字节', '入口参数 1', '入口参数 2', '入口参数 3', '入口参数 4', '入口参数 5', '入口参数 6', '返回参数'],
      rows: [
        ['8', 'RDI', 'RSI', 'RDX', 'RCX', 'R8', 'R9', 'RAX'],
        ['4', 'EDI', 'ESI', 'EDX', 'ECX', 'R8D', 'R9D', 'EAX'],
        ['2', 'DI', 'SI', 'DX', 'CX', 'R8W', 'R9W', 'AX'],
        ['1', 'DIL', 'SIL', 'DL', 'CL', 'R8B', 'R9B', 'AL'],
      ],
      note: '传递参数时，如果参数是 32/16/8 位，则参数被置于对应宽度的寄存器部分。例如第一个入口参数是 char 型，则放在 RDI 中对应字节宽度的寄存器 DIL 中；若返回参数是 short 型，则放在 RAX 中对应 16 位宽度的寄存器 AX 中。',
      source: { tag: 'textbook', page: 663, bookRef: '表 4.1' },
    },
    {
      kind: 'definition',
      id: 'def-amd64-frame-pointer',
      label: '定义 4.1.6-2 x86-64 的栈帧基址与「不需要栈帧」的条件',
      text: '在 IA-32 中通常使用帧指针寄存器 EBP 指向栈帧底部，通过将 EBP 作为基址寄存器来访问自动变量和入口参数；而在 x86-64 中，不再使用帧指针寄存器 RBP 指向栈帧底部，而是使用栈指针寄存器 RSP 作为基址寄存器来访问栈帧中的信息，RBP 则作为普通寄存器使用。如果入口参数是整数类型或指针类型且少于或等于 6 个，则无须用栈来传递参数；如果同时该过程无须在栈中存放局部变量和被调用者保存寄存器内容，那么，该过程就不需要栈帧。',
      counterexample:
        '例 4.3 的 caller 就不满足「不需要栈帧」的条件：它把入口参数 x 分配在 RBX 中，而 RBX 是被调用者保存寄存器，必须先在栈里保存；再加上局部变量 a、b 各 8 字节，所以第 2、3 行指令一共把 RSP 降了 24 字节。',
      source: { tag: 'textbook', page: 662, bookRef: 'p662–p664' },
    },
    {
      kind: 'p',
      text: '在 x86-64 中，最多可以有 6 个整型或指针型入口参数通过寄存器传递，入口参数超过 6 个时，后面的参数通过栈传递，在栈中传递的参数若是基本类型数据，则不管是什么基本类型都被分配 8 字节。当入口参数少于 6 个或者入口参数已经被用过而不再需要时，存放对应参数的寄存器可以作为临时寄存器使用；对于存放返回结果的 RAX 寄存器，在产生最终结果前，也可以作为临时寄存器被重复使用。',
      source: { tag: 'textbook', page: 663 },
    },
    {
      kind: 'formula',
      tex: '\\text{call（或 callq）：}\\quad R[rsp] \\leftarrow R[rsp] - 8,\\quad M[R[rsp]] \\leftarrow \\text{返回地址}',
      label: '调用指令对栈指针的影响',
      source: { tag: 'textbook', page: 663 },
    },
    {
      kind: 'formula',
      tex: '\\text{ret：}\\quad \\text{目标地址} \\leftarrow M[R[rsp]],\\quad R[rsp] \\leftarrow R[rsp] + 8',
      label: '返回指令对栈指针的影响',
      source: { tag: 'textbook', page: 663 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 4.3 的 C 源程序（教材 p663）',
      lines: [
        '1  long caller(long x) {',
        '2      long a=1000;',
        '3      long b=test(&a,2000);',
        '4      return x*32+b;',
        '5  }',
      ],
      source: { tag: 'textbook', page: 663, bookRef: '例 4.3' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '例 4.3 caller() 对应的 x86-64 汇编代码（教材 p664，行号按教材图面）',
      lines: [
        '1   caller:',
        '2     pushq  %rbx             # 被调用者保存寄存器 RBX 入栈',
        '3     subq   $16, %rsp        # R[rsp]←R[rsp]-16，生成栈帧',
        '4     movq   %rdi, %rbx       # R[rbx]←入口参数 x',
        '5     movq   $1000, 8(%rsp)   # M[R[rsp]+8]←1000，对变量 a 赋值',
        '6     movl   $2000, %esi      # R[esi]←2000，第二个参数送 ESI 寄存器',
        '7     leaq   8(%rsp), %rdi    # R[rdi]←R[rsp]+8，第一个参数送 RDI 寄存器',
        '8     callq  test             # 调用 test（R[rsp]←R[rsp]-8，返回地址入栈，R[rip]←test）',
        '9     movq   %rax, (%rsp)     # M[R[rsp]]←R[rax]，test 返回结果存入 b 处',
        '10    salq   $5, %rbx         # R[rbx]←R[rbx]<<5，计算 x×32',
        '11    movq   (%rsp), %rax     # R[rax]←M[R[rsp]]，取局部变量 b 的内容',
        '12    addq   %rbx, %rax       # R[rax]←R[rax]+R[rbx]，计算 x×32+b',
        '13    addq   $16, %rsp        # R[rsp]←R[rsp]+16，释放栈帧',
        '14    popq   %rbx             # 被调用者保存寄存器 RBX 出栈',
        '15    ret',
      ],
      source: { tag: 'textbook', page: 664, bookRef: '例 4.3 解答' },
    },
    {
      kind: 'figure',
      id: 'fig-4-13',
      caption: '图 4.13 例 4.3 的栈中信息存放状态（按教材图面重绘）',
      viewBox: '0 0 480 196',
      svg: callerFrameSvg,
      alt: '一列自上而下地址递减的存储单元：最上面是省略号；接着是「被调用者保存寄存器 RBX」，左侧标 24；然后是「局部变量 a = 1000」，左侧标 16；「局部变量 b」，左侧标 8；「返回地址（第 9 行指令的地址）」，左侧标 0，并有 RSP 箭头指向这一格；最下面是省略号。右侧方括号标出「caller 栈帧」覆盖 RBX、a、b、返回地址四格。',
      source: { tag: 'textbook', page: 664, bookRef: '图 4.13' },
    },
    {
      kind: 'p',
      text: '第 4 行 C 语句执行结束相当于执行完上述第 8 行汇编指令。因为汇编代码中，将入口参数 x（按约定存放在寄存器 RDI 中）分配在寄存器 RBX 中，而 RBX 为被调用者保存寄存器，所以在 caller 栈帧中应最先保存 RBX 的内容；然后，给局部变量 a 和 b 分配空间，其各占 8 字节，共 16 字节，因此，第 3 行汇编指令中，将 RSP 的内容减 16。在执行调用指令 callq test 前，应先准备好入口参数：这里的两个参数分别存放在 RDI 和 ESI 寄存器中，前者存放一个指针类型的参数 &a，后者存放一个 int 型常数 2000。执行完 callq 指令后，RSP 指向栈中的返回地址处，并跳转到 test 过程执行；从 test 过程返回后，RSP 又回到指向局部变量 b 所在的位置。test 过程返回的结果在 RAX 中。',
      source: { tag: 'textbook', page: 664, bookRef: '例 4.3 解答' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 4.4 的 C 源程序（教材 p665）',
      lines: [
        '1  long caller(){',
        '2      char a=1; short b=2; int c=3; long d=4;',
        '3      test(a, &a, b, &b, c, &c, d, &d);',
        '4      return a*b+c*d;',
        '5  }',
        '6  void test(char a, char *ap, short b, short *bp, int c, int *cp, long d, long *dp){',
        '7      *ap+=a; *bp+=b; *cp+=c; *dp+=d;',
        '8  }',
      ],
      source: { tag: 'textbook', page: 665, bookRef: '例 4.4' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '例 4.4 caller() 对应的 x86-64 汇编代码（教材 p665，行号按教材图面）',
      lines: [
        '1   caller:',
        '2     subq    $32, %rsp          # R[rsp]←R[rsp]-32',
        '3     movb    $1, 16(%rsp)       # M[R[rsp]+16]←1',
        '4     movw    $2, 18(%rsp)       # M[R[rsp]+18]←2',
        '5     movl    $3, 20(%rsp)       # M[R[rsp]+20]←3',
        '6     movq    $4, 24(%rsp)       # M[R[rsp]+24]←4',
        '7     leaq    24(%rsp), %rax     # R[rax]←R[rsp]+24',
        '8     movq    %rax, 8(%rsp)      # M[R[rsp]+8]←R[rax]',
        '9     movq    $4, (%rsp)         # M[R[rsp]]←4',
        '10    leaq    20(%rsp), %r9      # R[r9]←R[rsp]+20',
        '11    movl    $3, %r8d           # R[r8d]←3',
        '12    leaq    18(%rsp), %rcx     # R[rcx]←R[rsp]+18',
        '13    movw    $2, %dx            # R[dx]←2',
        '14    leaq    16(%rsp), %rsi     # R[rsi]←R[rsp]+16',
        '15    movb    $1, %dil           # R[dil]←1',
        '16    call    test',
        '17    movslq  20(%rsp), %rcx     # R[rcx]←M[R[rsp]+20]，符号扩展',
        '18    movq    24(%rsp), %rdx     # R[rdx]←M[R[rsp]+24]',
        '19    imulq   %rdx, %rcx         # R[rcx]←R[rcx]×R[rdx]',
        '20    movsbw  16(%rsp), %ax      # R[ax]←M[R[rsp]+16]，符号扩展',
        '21    movw    18(%rsp), %dx      # R[dx]←M[R[rsp]+18]',
        '22    imulw   %dx, %ax           # R[ax]←R[ax]×R[dx]',
        '23    movswq  %ax, %rax          # R[rax]←R[ax]，符号扩展',
        '24    leaq    (%rax, %rcx), %rax # R[rax]←R[rax]+R[rcx]',
        '25    addq    $32, %rsp          # R[rsp]←R[rsp]+32',
        '26    ret',
      ],
      source: { tag: 'textbook', page: 665, bookRef: '例 4.4 caller 汇编' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '例 4.4 test() 对应的 x86-64 汇编代码（教材 p665，行号按教材图面）',
      lines: [
        '1  test:',
        '2    movq   16(%rsp), %r10     # R[r10]←M[R[rsp]+16]',
        '3    addb   %dil, (%rsi)       # M[R[rsi]]←M[R[rsi]]+R[dil]',
        '4    addw   %dx, (%rcx)        # M[R[rcx]]←M[R[rcx]]+R[dx]',
        '5    addl   %r8d, (%r9)        # M[R[r9]]←M[R[r9]]+R[r8d]',
        '6    movq   8(%rsp), %rax      # R[rax]←M[R[rsp]+8]',
        '7    addq   %rax, (%r10)       # M[R[r10]]←M[R[r10]]+R[rax]',
        '8    ret',
      ],
      source: { tag: 'textbook', page: 665, bookRef: '例 4.4 test 汇编' },
    },
    {
      kind: 'figure',
      id: 'fig-4-14',
      caption: '图 4.14 caller 和 test 执行时栈中信息的存放情况（按教材图面重绘）',
      viewBox: '0 0 680 200',
      svg: callerTestFramesSvg,
      alt: '左右两列存储单元，地址均自上而下递减。a) 执行到 caller 的 call 指令时：自上而下依次是「d = 4」（偏移 24）、「c = 3 | b = 2 | 斜线填充 | a = 1」（偏移 16）、「参数 8 = &d」（偏移 8）、「参数 7 = d = 4」（偏移 0，RSP 箭头指向这一格），下面是省略号。b) 执行到 test 的 ret 指令时：自上而下依次是「d = 8」（偏移 32）、「c = 6 | b = 4 | 斜线填充 | a = 2」（偏移 24）、「参数 8 = &d」（偏移 16）、「参数 7 = d = 4」（偏移 8）、「返回地址 = 第 17 行指令所在地址」（偏移 0，RSP 箭头指向这一格），下面是省略号。',
      source: { tag: 'textbook', page: 666, bookRef: '图 4.14' },
    },
    {
      kind: 'p',
      text: '从 caller 汇编代码可以看出，栈指针寄存器 RSP 仅在第 2 行指令处做了一次减法，申请了 32 字节的空间，在第 25 行指令恢复 RSP 之前一直没有变化，说明 caller 栈帧就是 32 字节。第 3～6 行指令用来在栈帧中分配局部变量 a、b、c 和 d，并将初值存入相应单元，这 4 个变量一共占用了 16 字节。第 7～15 行指令用来将实参存入 test 入口参数对应的寄存器中：因为有 8 个入口参数，所以还有两个参数需要通过栈进行传递，其中第 7～8 行指令用于在栈中存入第 8 个参数，第 9 行指令用于在栈中存入第 7 个参数，第 10～15 行指令分别用于在相应的寄存器中存入第 6 个、第 5 个、第 4 个、第 3 个、第 2 个和第 1 个参数。因此，在执行到第 16 行的 call 指令时，前 6 个参数分别在寄存器 DIL、RSI、DX、RCX、R8D 和 R9 中，第 7 和 8 个参数在栈中的位置分别由 R[rsp] 和 R[rsp]+8 指出。',
      source: { tag: 'textbook', page: 665, bookRef: '例 4.4 解答（p665–p666）' },
    },
    {
      kind: 'p',
      text: '在 caller 中的 call 指令执行后，栈指针寄存器 RSP 的内容减 8，并将 call 指令下一条指令的地址（第 17 行指令所在地址）作为返回地址存入当前 RSP 所指单元，然后跳转到 test 执行。在 test 执行过程中，第 2 行指令用来取出第 8 个参数，第 3 行、第 4 行和第 5 行分别用于实现赋值语句 "*ap+=a;" "*bp+=b;" 和 "*cp+=c;"。其中，指针类型变量 ap、bp 和 cp 的值分别是 caller 中局部变量 a、b 和 c 在栈中的地址，即 *ap=a、*bp=b、*cp=c。执行完第 3～5 行指令后，栈中 a、b 和 c 处的内容为原来的两倍。第 6 行指令用于取第 7 个参数（其值为 4），第 7 行指令用于将 4 加到第 8 个参数所指单元 d 处，使 d 处的内容变为 8。',
      source: { tag: 'textbook', page: 666, bookRef: '例 4.4 解答' },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '栈中参数按 8 字节对齐',
      text: 'x86-64 架构对应的 AMD64 System V ABI 规定，栈中参数按 8 字节对齐。若在栈中传递的最后两个参数不是 long 型或指针类型，也都应分配 8 字节的空间。',
      items: [
        '教材举的反例：把 test 的原型改成 `void test(char a, char *ap, short b, short *bp, long d, long *dp, int c, int *cp)`，即在栈中传递的最后两个参数类型是 4 字节的 int 型和 8 字节的指针型，它们在栈中所占的空间也都是 8 字节。',
        '对照：例 4.4 中第 7、8 个参数分别是 long d 和 long *dp，本身就是 8 字节，所以图 4.14 里 R[rsp] 与 R[rsp]+8 各放一个参数，没有浪费。',
      ],
      source: { tag: 'textbook', page: 666 },
    },
    {
      kind: 'algorithm',
      id: 'algo-amd64-arg-location',
      label: '算法 4.1.6-1 由 x86-64 反汇编确定每个入口参数与返回结果的位置',
      input: '被调用过程的原型（参数个数、每个参数的类型与宽度、返回类型）以及调用者一侧为 call 做准备的指令序列。',
      output: '每个入口参数落在哪个寄存器 / 栈上哪个偏移；返回结果落在 RAX 的哪个宽度部分；被调用过程需要保存哪些寄存器。',
      preconditions: [
        '前 6 个入口参数只统计整数类型与指针类型；浮点类型参数走 XMM0～XMM7（见 4.1.7），不占 RDI～R9',
        '参数宽度为 8 / 4 / 2 / 1 字节时按表 4.1 取对应宽度的寄存器部分',
        '被调用过程视角下 RSP 指向 call 压入的 8 字节返回地址',
      ],
      invariant: '参数编号从左到右递增：编号 ≤ 6 的按 RDI → RSI → RDX → RCX → R8 → R9 依次分配；编号 ≥ 7 的按 8 字节一个依次排在返回地址之上，编号越大地址越高。',
      pseudocode: [
        '1  n ← 入口参数个数；对每个参数 i 记录类型与宽度 w_i',
        '2  k ← 0；stack_base ← 8          // 被调用过程视角，返回地址占 0..7',
        '3  for i = 1 .. n:',
        '4      if 参数 i 是整数或指针类型:',
        '5          if k < 6:',
        '6              位置_i ← 表 4.1 的第 k+1 列、宽度 w_i 那一行',
        '7              k ← k + 1',
        '8          else:',
        '9              位置_i ← stack_base(%rsp)；stack_base ← stack_base + 8',
        '10     else:',
        '11         位置_i ← XMM 寄存器（按浮点参数自己的序号）',
        '12 返回结果 ← RAX 中宽度为 w_ret 的部分',
        '13 若过程用到了 RBX / RBP / R12~R15 中的任何一个，在序言里 pushq 保存、结束前 popq 恢复',
      ],
      correctness: '第 3–11 行的分配规则就是表 4.1 与「超过 6 个走栈、按 8 字节对齐」这两条约定；第 12 行依据「返回参数存放在 RAX 中」并按表 4.1 的返回参数列取宽度；第 13 行依据被调用者保存寄存器清单。三条都只依赖调用约定本身，与具体过程体无关，所以同一原型在任何实现下得到同一张位置表。',
      complexity: 'O(参数个数)：一次线性扫描。',
      storage: 'O(参数个数)：一张「参数 → 位置」表。',
      python: [
        'ARG_REGS = {',
        '    8: ["RDI", "RSI", "RDX", "RCX", "R8", "R9"],',
        '    4: ["EDI", "ESI", "EDX", "ECX", "R8D", "R9D"],',
        '    2: ["DI", "SI", "DX", "CX", "R8W", "R9W"],',
        '    1: ["DIL", "SIL", "DL", "CL", "R8B", "R9B"],',
        '}',
        'RET_REG = {8: "RAX", 4: "EAX", 2: "AX", 1: "AL"}',
        '',
        'def arg_locations(params):',
        '    k, stack_off, out = 0, 8, []',
        '    for name, width, is_float in params:',
        '        if is_float:',
        '            out.append((name, "XMM"))',
        '        elif k < 6:',
        '            out.append((name, ARG_REGS[width][k]))',
        '            k += 1',
        '        else:',
        '            out.append((name, f"{stack_off}(%rsp)"))',
        '            stack_off += 8',
        '    return out',
      ],
      lab: 'lab-4-1-6-ia32',
      source: {
        tag: 'supplement',
        page: 663,
        note: '伪代码与 Python 为本站按教材 p663 的表 4.1 与调用约定整理，原书未给算法形式；浮点参数一条按 4.1.7（p669）补入',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-1-6-amd64',
        kind: 'call-stack',
        title: '例 4.3 的 x86-64 汇编：两个入口参数为什么一条压栈指令都没有',
        question:
          '对照左侧 15 行汇编与右侧的 System V AMD64 约定面板，先自己回答：第 6、7 行把实参放进了哪两个寄存器？第 8 行 callq 之后 RSP 指向哪一格？第 9 行的 (%rsp) 写的是哪个变量？本实验只做约定对照，不会执行这些指令。',
        tasks: [
          '第 2 行 pushq %rbx：RBX 属于哪一组寄存器？为什么必须在 caller 栈帧里最先保存它？',
          '第 3 行 subq $16, %rsp：16 字节对应哪两个变量？各占几字节？',
          '第 4 行 movq %rdi, %rbx：入口参数 x 原本在哪个寄存器？为什么不直接留在 RDI 里用？',
          '第 5 行 movq $1000, 8(%rsp)：a 被放在 R[rsp]+8 还是 R[rsp]？对照图 4.13 的偏移 16 怎么解释？',
          '第 6、7 行：两个实参分别送进哪个寄存器？按表 4.1，2000 是 int 型为什么写在 ESI 而不是 RSI？',
          '第 8 行 callq test：RSP 减多少？返回地址是哪一行的地址？',
          '第 9 行 movq %rax, (%rsp)：test 的返回结果在哪个寄存器？写入的是哪个变量？',
          '第 10～12 行：salq $5 与 addq 合起来算的是 C 里的哪个表达式？',
          '第 13、14 行：为什么释放栈帧和恢复 RBX 的顺序不能颠倒？',
          '把这份汇编与下面 IA-32 对照实验的 15 行放在一起看：同样的 C 源码，参数传递方式差在哪里？',
        ],
        params: {
          program: [
            'caller:',
            'pushq  %rbx             # 被调用者保存寄存器 RBX 入栈',
            'subq   $16, %rsp        # R[rsp]←R[rsp]-16，生成栈帧',
            'movq   %rdi, %rbx       # R[rbx]←入口参数 x',
            'movq   $1000, 8(%rsp)   # M[R[rsp]+8]←1000，对变量 a 赋值',
            'movl   $2000, %esi      # R[esi]←2000，第二个参数送 ESI 寄存器',
            'leaq   8(%rsp), %rdi    # R[rdi]←R[rsp]+8，第一个参数送 RDI 寄存器',
            'callq  test             # 调用 test（R[rsp]←R[rsp]-8，返回地址入栈，R[rip]←test）',
            'movq   %rax, (%rsp)     # M[R[rsp]]←R[rax]，test 返回结果存入 b 处',
            'salq   $5, %rbx         # R[rbx]←R[rbx]<<5，计算 x×32',
            'movq   (%rsp), %rax     # R[rax]←M[R[rsp]]，取局部变量 b 的内容',
            'addq   %rbx, %rax       # R[rax]←R[rax]+R[rbx]，计算 x×32+b',
            'addq   $16, %rsp        # R[rsp]←R[rsp]+16，释放栈帧',
            'popq   %rbx             # 被调用者保存寄存器 RBX 出栈',
            'ret',
          ],
          abi: 'amd64',
        },
        notes: [
          '本实验的 abi 为 amd64：界面只做调用约定对照，不逐步执行这些 x86-64 指令，也不给出逐步结果。',
          '左侧程序原样取自教材例 4.3 的 15 行汇编（p664），仅作为对照材料展示。',
          '右侧面板的参数寄存器表、返回寄存器、调用者 / 被调用者保存寄存器、栈指针约定与 IA-32 对照，均按教材 4.1.6（p662–p664）整理。',
          '要逐步看同一段 C 代码在 IA-32 上怎么传参，请用下面的 IA-32 对照实验。',
        ],
        source: {
          tag: 'textbook',
          page: 664,
          bookRef: '例 4.3',
          note: '程序取自教材例 4.3 的汇编；实验面板的约定对照按教材 p662–p664 整理，实验本身不执行 x86-64 代码',
        },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-1-6-ia32',
        kind: 'call-stack',
        title: '同一段 C 代码的 IA-32 版本：两个入口参数怎么压进栈里',
        question:
          '这是例 4.3 的 caller/test 在 IA-32 上的等价写法。逐步执行，重点看第 6～8 步：两个实参是按什么顺序压栈的？被调用过程用 4(%esp) 和 8(%esp) 取到的分别是哪一个？',
        tasks: [
          '第 1～3 步：序言之后 EBP 与 ESP 各是多少？局部变量 a、b 分别落在哪一格？',
          '第 4 步：入口参数 x 从 8(%ebp) 取出——它在调用者帧里还是在本帧里？',
          '第 6～8 步：先压 2000 再压 &a，哪个参数在低地址？这和 x86-64 把 &a 放 RDI、2000 放 ESI 的编号顺序一致吗？',
          '第 9 步：call 压入的返回地址是第几行的行下标？压在哪一格？',
          '第 11、12 步：test 里 4(%esp) 与 8(%esp) 各取到什么？此时 ESP 相对调用者下降了多少？',
          '第 13～16 步：test 把 a 改成了多少？返回值放在哪个寄存器？',
          '第 19 步：addl $8, %esp 释放的是什么？和例 4.3 里 addq $16, %rsp 释放的是不是同一块？',
          '第 21～23 步：shll $5 与 addl 合起来算出的是哪个值？最后 EAX 是多少？',
          '第 24～25 步：leave 展开成哪两条指令？执行完 ESP 和 EBP 回到哪里？',
          '把第 6～8 步与上面 x86-64 实验的第 6～7 行对照：同样是两个参数，IA-32 多了几条指令？',
        ],
        params: {
          program: [
            'caller: pushl %ebp',
            'movl   %esp, %ebp',
            'subl   $8, %esp                 # 局部变量 a、b 各 4 字节',
            'movl   8(%ebp), %ebx            # EBX ← 入口参数 x',
            'movl   $1000, -4(%ebp)          # a = 1000',
            'pushl  $2000                    # 第 2 个入口参数（先压栈）',
            'leal   -4(%ebp), %eax',
            'pushl  %eax                     # 第 1 个入口参数 &a（后压栈，在低地址）',
            'call   test',
            'addl   $8, %esp                 # 释放两个入口参数',
            'movl   %eax, -8(%ebp)           # b ← test 的返回值',
            'shll   $5, %ebx                 # x << 5，即 x×32',
            'movl   -8(%ebp), %eax',
            'addl   %ebx, %eax               # x×32 + b',
            'leave',
            'jmp    .done',
            'test: movl 4(%esp), %eax        # 第 1 个入口参数 &a',
            'movl   8(%esp), %ecx            # 第 2 个入口参数 2000',
            'movl   (%eax), %edx             # EDX ← a',
            'addl   %ecx, %edx               # EDX ← a + 2000',
            'movl   %edx, (%eax)             # *ap ← a + 2000',
            'movl   %edx, %eax               # 返回值放在 EAX',
            'ret',
            '.done:',
          ],
          registers: { ESP: 0x1080, EBP: 0x10f0 },
          memory: { base: 0x1000, size: 0x100, bytes: { '1084': [5, 0, 0, 0] } },
          abi: 'ia32',
        },
        notes: [
          '教学机：IA-32、AT&T 语法、小端序；模拟内存只有 0x1000 起的 256 字节，栈向低地址增长。',
          '本程序是例 4.3 的 IA-32 等价写法（本站自拟），教材只给了 x86-64 版本：long 在这里按 4 字节处理，所以 a、b 各占 4 字节而不是 8 字节。',
          'test 的功能（把第 2 个参数加到第 1 个参数所指单元并返回结果）也是本站自拟，教材例 4.3 没有给出 test 的实现。',
          '初态 R[ebp] = 0x10f0、R[esp] = 0x1080；入口参数 x 放在 0x1084（即执行完序言后的 8(%ebp)），初值为 5。',
          '指令地址 = 行下标（0 基），call 压栈的「返回地址」= call 后第一条可执行行的行下标；本程序中为 0x9（第 10 行 addl $8,%esp）。',
          '教学机不支持在唯一活动帧上执行 ret，故 caller 末尾用 jmp 跳到程序末尾收尾。',
        ],
        source: {
          tag: 'supplement',
          page: 664,
          note: 'IA-32 对照程序与 test 的实现为本站自拟，用于和例 4.3 的 x86-64 版本对照；教材 4.1.6 只给 x86-64 版本',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-1-6-double-mismatch',
      label: '例 4.1.6-1 例 4.5：为什么 IA-32 打印 a=0 而 x86-64 打印不确定的值',
      text: 'C 源程序为 `int main(){ double a = 10; printf("a=%d\\n", a); return 0; }`。上述代码在 IA-32 平台上运行时，打印出来的结果总是 a=0，但是在 x86-64 平台上运行时，打印出来的 a 却是一个不确定的值。',
      steps: [
        '本题代码的功能是，将一个 64 位双精度浮点数 10 转换为一个 32 位二进制数，然后以十进制数形式打印出来。',
        '10 = 1010B = 1.01B × 2^3，故 s = 0、e = 1023 + 3 = 100 0000 0010B、f = 0100 0…0B。',
        'a 的机器数用十六进制形式表示的字节序列为 40H、24H、00H、00H、00H、00H、00H、00H。',
        '将其高 32 位转换为十进制数，其值为 1 076 101 120，低 32 位的值为 0。',
        'IA-32 侧：过程之间采用栈传递参数。因为 IA-32 是小端方式，所以 a 的高位部分在栈中的高地址上，低位部分在栈中的低地址上。',
        'printf 用 "%d" 输出时对应的数据类型是 int 型，因此取 a 中低 4 字节作为第 2 个参数；printf 从栈中 R[ebp]+12 的位置开始从低地址到高地址读取 4 字节作为 int 型数据来解释并输出，故打印 "a=0"。',
        'x86-64 侧：printf 共有两个参数且使用 "%d" 输出，因此这两个参数应该各自通过 RDI 和 ESI 进行传递，RDI 中存放字符串 "a=%d\\n" 的首地址，而 ESI 中存放 a 的低 32 位。',
        '但 a 是 double 型浮点数，在 x86-64 中会把 a 的值送到浮点寄存器 XMM 中，而不会传到 ESI 中。因此 printf 从 ESI 读取要打印的 int 型变量时，实际上得到的是当时 ESI 寄存器的内容。',
        'main() 函数被调用时会传入 3 个参数，其中第 2 个参数 argv 是栈中某地址，通过 RSI 寄存器传入；若采用地址空间随机化策略，ESI 寄存器中就是一个数据，因此每次执行时 ESI 中的内容都可能发生变化，打印出来的值都可能不同。',
        'C 语言标准规定，当 printf() 函数的格式说明符和参数类型不匹配时，输出结果是未定义的；这个例子只是为了分析调用约定相关知识而列举的。',
      ],
      marks: [
        'IA-32 上「总是 a=0」不是巧合：小端序保证低 4 字节在低地址，而 printf 恰好从 R[ebp]+12 读 4 字节。',
        'x86-64 上「不确定」也不是随机：ESI 里装的是 main 的第 2 个参数 argv 那一类与 a 无关的内容。',
      ],
      source: { tag: 'textbook', page: 666, bookRef: '例 4.5（p666–p668）' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：x86-64 与 IA-32 的区别在往年卷里怎么被考',
      items: [
        '见到「x86-64 与 IA-32 的区别」这类对比题 → 按「地址长度 / 传递参数方式 / 数据长度」三个维度逐条写 → 第一步先写「x86-64 通用寄存器 16 个、前 6 个整数或指针型参数通过 RDI、RSI、RDX、RCX、R8、R9 传递；IA-32 通用寄存器 8 个、参数全部通过栈传递」。',
        '见到「地址长度不同」→ 答 64 位地址 / 64 位通用寄存器与 32 位的差别 → 第一步先写寄存器与地址的位宽，再写指针类型占 8 字节。',
        '见到「传递参数方式不同」→ 答寄存器传参 vs 栈传参 → 第一步列出 RDI、RSI、RDX、RCX、R8、R9 与返回参数 RAX，并说明超过 6 个的参数仍走栈且按 8 字节对齐。',
        '见到「数据长度不同」→ 答 long、指针在 x86-64 上为 8 字节、在 IA-32 上为 4 字节 → 第一步先确认题目给的平台，再决定 long 与指针的字节数。',
        '见到「栈帧基址用什么寄存器」→ x86-64 用 RSP 作基址、RBP 当普通寄存器；IA-32 用 EBP 作帧指针 → 第一步看序言里有没有 `push %rbp` / `mov %rsp,%rbp`。',
      ],
      intermediates: [
        '参数宽度与寄存器部分的对应按表 4.1：8 字节用 RDI/RSI/RDX/RCX/R8/R9，4 字节用 EDI/ESI/EDX/ECX/R8D/R9D，2 字节用 DI/SI/DX/CX/R8W/R9W，1 字节用 DIL/SIL/DL/CL/R8B/R9B。',
        '被调用过程视角下栈上参数从 8(%rsp) 起算（0..7 是 call 压入的返回地址），每 8 字节一个。',
        'call 前后 RSP 的差：调用者侧 RSP 减 8；被调用者侧 RSP 指向返回地址，栈上第 1 个参数在 RSP+8。',
      ],
      pitfalls: [
        '把 RBP 说成 x86-64 的帧指针：x86-64 用 RSP 作基址，RBP 是普通寄存器（且属于被调用者保存寄存器）。',
        '把 R10、R11 写进被调用者保存寄存器组，或漏掉 R12～R15。',
        '把第 7 个栈上参数写成 (%rsp)：(%rsp) 在被调用过程里是返回地址。',
        '认为栈上参数按各自类型宽度分配：AMD64 System V ABI 规定栈中参数按 8 字节对齐，int 型也占 8 字节。',
        '把 double 型实参说成走 RDI/RSI：浮点参数走 XMM0～XMM7（4.1.7），不占通用参数寄存器。',
      ],
      verify: [
        '写完参数位置后反查：编号 ≤ 6 的参数个数应等于被占用的参数寄存器个数，编号 ≥ 7 的参数偏移应依次为 8、16、24…。',
        '若题目给了反汇编，把汇编里 `movX reg, k(%rsp)` 的 k 与参数编号对照，应与算法 4.1.6-1 的结果一致。',
      ],
      refs: [
        'pp-2024-Q5-1',
        'pp-2024-Q5-2',
        'pp-2024-Q5-3',
        'pp-2024-Q5',
        'pp-2024-Q6-6',
        'pp-2024-Q6',
      ],
      source: {
        tag: 'exam',
        note: 'refs 取自试卷数据中真实存在、且其 points / unitLinks 已指向 u-4-1-6 的 questionId / subId；pp-2024 为回忆稿，题干、问法与分值均未核实，pp-2024-Q6-6 是跨卷对照而非 2024 原题',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-6-x1',
        kind: 'choice',
        level: 1,
        prompt:
          '在 IA-32 对照实验里执行完第 8 步（`pushl %eax`）时，栈槽表中 R[esp] 与 R[esp]+4 这两格分别存的是什么？',
        options: [
          { label: 'A', text: 'R[esp] 存 &a（0x1078），R[esp]+4 存 2000' },
          { label: 'B', text: 'R[esp] 存 2000，R[esp]+4 存 &a（0x1078）' },
          { label: 'C', text: 'R[esp] 存返回地址 0x9，R[esp]+4 存 &a（0x1078）' },
          { label: 'D', text: 'R[esp] 存 &a（0x1078），R[esp]+4 存 a 的值 1000' },
        ],
        answer: 'A',
        hints: [
          'IA-32 的参数按从右到左的顺序压栈：先压第 2 个参数 2000，再压第 1 个参数 &a。',
          '后压栈的地址更小，所以第 1 个参数在 R[esp]。',
          '返回地址要到 call 执行时才压栈，此刻还没有入栈。',
        ],
        solution: [
          '第 6 行 `pushl $2000` 把 2000 压到 R[esp]；第 8 行 `pushl %eax` 再把 &a 压到更低的地址，成为新的 R[esp]。',
          '所以 R[esp] = &a = 0x1078（a 在 -4(%ebp)，EBP = 0x107c），R[esp]+4 = 2000。',
          '返回地址此时还没入栈，所以 C 不对；a 的值 1000 在 -4(%ebp) 那一格，不在 R[esp]+4，所以 D 不对。',
          '所以选 A。',
        ],
        keyStep: '参数从右到左压栈，第 1 个参数地址最低',
        replay: { labId: 'lab-4-1-6-ia32', step: 8 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-6-x2',
        kind: 'numeric',
        level: 2,
        prompt:
          '例 4.3 中，caller 在执行到第 8 行 `callq test` 之前，RSP 相对刚进入 caller（还未执行第 2 行）时一共下降了多少字节？',
        answer: '24',
        accepted: ['24', '0x18'],
        unit: '字节',
        hints: [
          '第 2 行 pushq %rbx 压 8 字节，第 3 行 subq $16,%rsp 再降 16 字节。',
          '第 4～7 行都不改变 RSP。',
        ],
        solution: [
          '第 2 行 `pushq %rbx`：R[rsp] ← R[rsp] − 8。',
          '第 3 行 `subq $16, %rsp`：R[rsp] ← R[rsp] − 16。',
          '第 4～7 行只读写寄存器与 8(%rsp)、(%rsp)，不改变 RSP。',
          '合计下降 8 + 16 = 24 字节，与图 4.13 中 RBX 在偏移 24、a 在偏移 16、b 在偏移 8、返回地址在偏移 0 一致。',
        ],
        keyStep: 'pushq 8 字节 + subq 16 字节 = 24 字节',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-6-x3',
        kind: 'choice',
        level: 3,
        prompt:
          '例 4.4 的 test 有 8 个入口参数。在 test 的过程体里，第 7 个和第 8 个参数分别用什么操作数取出？',
        options: [
          { label: 'A', text: '第 7 个用 (%rsp)，第 8 个用 8(%rsp)' },
          { label: 'B', text: '第 7 个用 8(%rsp)，第 8 个用 16(%rsp)' },
          { label: 'C', text: '第 7 个用 16(%rsp)，第 8 个用 24(%rsp)' },
          { label: 'D', text: '第 7 个用 R8D，第 8 个用 R9' },
        ],
        answer: 'B',
        hints: [
          '前 6 个参数走寄存器，第 7、8 个走栈。',
          '在 test 的视角里，RSP 指向 call 压入的 8 字节返回地址，所以栈上第 1 个参数从 8(%rsp) 开始。',
          '教材 test 汇编的第 2 行与第 6 行分别用了哪两个偏移？',
        ],
        solution: [
          '前 6 个入口参数在 DIL、RSI、DX、RCX、R8D、R9 中，不占栈。',
          'call 压入 8 字节返回地址后，调用者原先放在 R[rsp] 的第 7 个参数变成 test 视角的 8(%rsp)，原先放在 R[rsp]+8 的第 8 个参数变成 16(%rsp)。',
          '教材 test 汇编第 2 行 `movq 16(%rsp), %r10` 取的正是第 8 个参数 &d，第 6 行 `movq 8(%rsp), %rax` 取的正是第 7 个参数 d（值为 4）。',
          '所以选 B。',
        ],
        keyStep: '被调用过程视角下 RSP 先指向返回地址，栈上第 1 个参数在 8(%rsp)',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-6-x4',
        kind: 'numeric',
        level: 2,
        prompt:
          '例 4.5 中 `double a = 10;`。a 的 64 位机器数为 0 100 0000 0010 0100 0000…，教材 p666 给出的字节序列为 40H、24H、00H、00H、00H、00H、00H、00H。这 64 位机器数的高 32 位对应的十进制值是多少？',
        answer: '1076101120',
        accepted: ['1076101120', '1 076 101 120', '0x40240000'],
        unit: '十进制无符号整数',
        hints: [
          '64 位机器数写成十六进制是 0x4024000000000000，高 32 位就是前 8 个十六进制数字 0x40240000。',
          '教材 p666 给出的结论：高 32 位的值为 1 076 101 120，低 32 位的值为 0。',
          '注意教材的字节序列是自高地址向低地址列的（40H、24H 在高地址）；按小端内存顺序反过来才是 00H、…、24H、40H，别把它当成低地址在前的内存序列去拼 32 位数。',
        ],
        solution: [
          '10 = 1010B = 1.01B × 2^3，故 s = 0、e = 1023 + 3 = 100 0000 0010B、f = 0100 0…0B。',
          '64 位机器数为 0 100 0000 0010 0100 0000…，即 0x4024000000000000；教材 p666 把它的字节序列写成 40H、24H、00H、00H、00H、00H、00H、00H（自高地址向低地址）。',
          '高 32 位 = 0x40240000 = 1 076 101 120，低 32 位 = 0x00000000 = 0。',
          '因为 IA-32 是小端方式，a 的高位部分在栈中的高地址、低位部分在低地址，printf 用 "%d" 从 R[ebp]+12 起读 4 字节，读到的正是低 32 位 0，所以打印 a=0。',
        ],
        keyStep: '高 32 位 = 0x40240000 = 1076101120',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-1-6-c1',
          front: 'x86-64 传送入口参数与返回参数分别用哪些寄存器？',
          back: '入口参数依次为 RDI、RSI、RDX、RCX、R8、R9，返回参数存放在 RAX 中。宽度不足 8 字节时按表 4.1 取对应宽度的寄存器部分（如 char 第 1 个参数在 DIL，short 返回值在 AX）。',
          oneLine: 'RDI/RSI/RDX/RCX/R8/R9 传参，RAX 返回。',
          tags: ['4.1.6', '调用约定', '表4.1'],
          source: { tag: 'textbook', page: 663 },
        },
        {
          id: 'u-4-1-6-c2',
          front: 'x86-64 的调用者保存寄存器与被调用者保存寄存器各是哪些？',
          back: '调用者保存的寄存器为 R10 和 R11；被调用者保存的寄存器为 RBX、RBP、R12、R13、R14 和 R15。',
          oneLine: '调用者保存只有 R10、R11；被调用者保存是 RBX、RBP、R12～R15。',
          tags: ['4.1.6', '调用约定'],
          source: { tag: 'textbook', page: 663 },
        },
        {
          id: 'u-4-1-6-c3',
          front: 'x86-64 用哪个寄存器作基址访问栈帧？什么情况下过程不需要栈帧？',
          back: '使用栈指针寄存器 RSP 作为基址寄存器访问栈帧中的信息，RBP 作为普通寄存器使用。若入口参数是整数或指针类型且 ≤ 6 个，同时该过程无须在栈中存放局部变量和被调用者保存寄存器内容，则该过程不需要栈帧。',
          oneLine: '基址用 RSP；参数 ≤ 6 个且栈上无局部变量、无被调用者保存内容时不需要栈帧。',
          tags: ['4.1.6', '栈帧'],
          source: { tag: 'textbook', page: 662, bookRef: 'p662–p663' },
        },
        {
          id: 'u-4-1-6-c4',
          front: '超过 6 个的入口参数怎么传？栈中参数按什么对齐？',
          back: '入口参数超过 6 个时，后面的参数通过栈传递；栈中传递的参数若是基本类型数据，则不管是什么基本类型都被分配 8 字节。AMD64 System V ABI 规定栈中参数按 8 字节对齐。',
          oneLine: '第 7 个起走栈，每个占 8 字节，按 8 字节对齐。',
          tags: ['4.1.6', '调用约定'],
          source: { tag: 'textbook', page: 663, bookRef: 'p663、p666' },
        },
        {
          id: 'u-4-1-6-c5',
          front: '例 4.5 中为什么 IA-32 打印 a=0 而 x86-64 打印不确定的值？',
          back: 'IA-32 用栈传参且是小端方式，a 的低位部分在栈中低地址，printf 用 "%d" 从 R[ebp]+12 读 4 字节，正好读到低 32 位 0。x86-64 用寄存器传参，double 型实参被送到 XMM 而不是 ESI，printf 从 ESI 读到的是与 a 无关的旧内容，故每次都可能不同。',
          oneLine: 'IA-32 小端读到低 32 位 0；x86-64 的 double 走 XMM，ESI 里是无关内容。',
          tags: ['4.1.6', '例4.5', '类型转换'],
          source: { tag: 'textbook', page: 666, bookRef: '例 4.5（p666–p668）' },
        },
      ],
    }
  ],
};

export default content;
