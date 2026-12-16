import type { UnitContent } from '../types';

/**
 * 4.2.2 循环语句的机器级表示（教材 PDF p835–p838）。
 * 第一个 block 是考点速览；循环结构关系图为本站自绘（不含外层 <svg>）。
 */
const loopStructuresSvg = `
<text x="16" y="14" font-size="11" fill="#334155">do～while</text>
<text x="210" y="14" font-size="11" fill="#334155">while</text>
<text x="404" y="14" font-size="11" fill="#334155">for</text>
<line x1="196" y1="6" x2="196" y2="200" stroke="#cbd5e1" stroke-width="1"></line>
<line x1="390" y1="6" x2="390" y2="200" stroke="#cbd5e1" stroke-width="1"></line>
<g font-family="monospace" font-size="10" fill="#0f172a">
  <text x="16" y="36" fill="#1d4ed8">loop:</text>
  <text x="16" y="54" fill="#1d4ed8">  loop_body_statement</text>
  <text x="16" y="72" fill="#1d4ed8">c=cond_expr;</text>
  <text x="16" y="90" fill="#1d4ed8">if (c) goto loop;</text>

  <text x="210" y="36" fill="#b45309">c=cond_expr;</text>
  <text x="210" y="54" fill="#b45309">if (!c) goto done;</text>
  <text x="210" y="72" fill="#1d4ed8">loop:</text>
  <text x="210" y="90" fill="#1d4ed8">  loop_body_statement</text>
  <text x="210" y="108" fill="#1d4ed8">c=cond_expr;</text>
  <text x="210" y="126" fill="#1d4ed8">if (c) goto loop;</text>
  <text x="210" y="144" fill="#1d4ed8">done:</text>

  <text x="404" y="36" fill="#15803d">begin_expr;</text>
  <text x="404" y="54" fill="#b45309">c=cond_expr;</text>
  <text x="404" y="72" fill="#b45309">if (!c) goto done;</text>
  <text x="404" y="90" fill="#1d4ed8">loop:</text>
  <text x="404" y="108" fill="#1d4ed8">  loop_body_statement</text>
  <text x="404" y="126" fill="#15803d">update_expr;</text>
  <text x="404" y="144" fill="#1d4ed8">c=cond_expr;</text>
  <text x="404" y="162" fill="#1d4ed8">if (c) goto loop;</text>
  <text x="404" y="180" fill="#1d4ed8">done:</text>
</g>
<rect x="10" y="212" width="10" height="10" fill="#1d4ed8"></rect>
<text x="26" y="221" font-size="10" fill="#334155">三者共有的 do～while 骨架</text>
<rect x="210" y="212" width="10" height="10" fill="#b45309"></rect>
<text x="226" y="221" font-size="10" fill="#334155">while 比 do～while 多出的一段</text>
<rect x="404" y="212" width="10" height="10" fill="#15803d"></rect>
<text x="420" y="221" font-size="10" fill="#334155">for 比 while 多出的两段</text>
`;

const content: UnitContent = {
  unitId: 'u-4-2-2',
  contentVersion: 1,
  opening:
    '`for (i=1; i<=n; i++) result+=i;` 编译出来有两条条件跳转指令，例 4.10 的 for 循环却只有一条。少掉的那一条被编译器省在了哪里？',
  source: { tag: 'textbook', page: 835, bookRef: '4.2.2 循环语句的机器级表示' },
  requires: ['u-4-2-1', 'u-3-3-4'],
  terms: [
    { zh: '循环结构', en: 'loop structure' },
    { zh: '循环体', en: 'loop body' },
    { zh: '循环变量', en: 'loop variable' },
    { zh: '回边', en: 'back edge' },
    { zh: '循环头', en: 'loop header' },
    { zh: '初始化表达式', en: 'begin_expr' },
    { zh: '更新表达式', en: 'update_expr' },
    { zh: '条件表达式', en: 'cond_expr' },
    { zh: '基本块', en: 'basic block' },
    { zh: '控制流图', en: 'control flow graph', aliases: ['CFG'] },
    { zh: '尾循环', en: 'do-while loop' },
    { zh: '迭代次数', en: 'iteration count' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '见到「三种循环的机器级表示有什么差别」→ 编译器一般统一转成 do～while 形式 → while 比 do～while 只在开头多一段「算条件 + 条件不成立就跳 done」；for 比 while 再多两段：开头的 begin_expr 与循环体里的 update_expr。',
        '见到「for 循环的标准汇编骨架」→ 两条条件跳转：循环体前一条 `if(!c) goto done`，循环体后一条 `if(c) goto loop` → 第一步先标出 `loop:` 与 `done:` 两个标号。',
        '见到「只有一条条件跳转的 for 循环」→ 说明编译器判定首次条件一定成立，省掉了循环体前的那次判断 → 例 4.10 的循环变量 i 初值 0、终止条件 i>10，第一次终止条件肯定不满足。',
        '见到「非递归 vs 递归的栈空间 / 指令数」→ 教材 nn_sum 的非递归栈帧只占 4 字节（仅保存 EBP 原值），4.1.4 节的递归方式占 (16n+12) 字节，多用 (16n+8) 字节；每次过程调用 16 条指令，递归多 n 次调用，至少多执行 16n 条指令。',
        '见到「循环变量、累加器放在哪」→ 教材 nn_sum 把 i 放 EDX、result 放 EAX、入口参数 n 始终放 ECX，返回参数也在 EAX → 第一步先在汇编里找累加器与计数器的寄存器。',
        '易错：把 `jg .L2` 读成「循环体出口」之外的东西——它对应的是「循环体之前先判断一次」，i>n 时一次循环体都不执行。',
      ],
      source: { tag: 'textbook', page: 835, bookRef: '4.2.2 循环语句的机器级表示（p835–p838）' },
    },
    {
      kind: 'p',
      text: '教材图 4.16 总结了 C 语言中所有程序控制语句，其中循环语句有三种：for 语句、while 语句和 do～while 语句。大多数编译器将这三种循环结构都转换为 do～while 形式来产生机器级代码，下面按照与 do～while 结构相似程度由大到小的顺序介绍三种循环语句的机器级表示。',
      source: { tag: 'textbook', page: 835 },
    },
    {
      kind: 'figure',
      id: 'fig-loop-structures',
      caption: '三种循环结构的低级行为描述及其包含关系（本站自绘；三种结构本身依据教材 p836）',
      viewBox: '0 0 620 236',
      svg: loopStructuresSvg,
      alt: '三栏伪代码对照。do～while 栏：loop: / loop_body_statement / c=cond_expr; / if (c) goto loop;（全部标蓝色）。while 栏：c=cond_expr; / if (!c) goto done;（橙色，while 多出的一段），然后 loop: / loop_body_statement / c=cond_expr; / if (c) goto loop; / done:（蓝色）。for 栏：begin_expr;（绿色），c=cond_expr; / if (!c) goto done;（橙色），loop: / loop_body_statement（蓝色），update_expr;（绿色），c=cond_expr; / if (c) goto loop; / done:（蓝色）。图例：蓝色为三者共有的 do～while 骨架，橙色为 while 比 do～while 多出的一段，绿色为 for 比 while 多出的两段。',
      source: {
        tag: 'supplement',
        page: 836,
        note: '本站自绘的对照图；三种结构的伪代码逐行取自教材 p836，图号未核实',
      },
    },
    {
      kind: 'code',
      lang: 'text',
      caption: '三种循环结构的低级行为描述（教材 p836）',
      lines: [
        'do～while：',
        '    loop: loop_body_statement',
        '          c=cond_expr;',
        '          if (c) goto loop;',
        '',
        'while：',
        '    c=cond_expr;',
        '    if (!c) goto done;',
        '    loop: loop_body_statement',
        '          c=cond_expr;',
        '          if (c) goto loop;',
        '    done:',
        '',
        'for：',
        '    begin_expr;',
        '    c=cond_expr;',
        '    if (!c) goto done;',
        '    loop: loop_body_statement',
        '          update_expr;',
        '          c=cond_expr;',
        '          if (c) goto loop;',
        '    done:',
      ],
      note: '教材 p836 以图的形式给出这三种结构；对应的图号未核实，故此处用代码块原样列出。',
      source: { tag: 'textbook', page: 836 },
    },
    {
      kind: 'definition',
      id: 'def-loop-relation',
      label: '定义 4.2.2-1 三种循环结构在机器级表示上的包含关系',
      text: '与 do～while 循环结构相比，while 循环仅在开头多了一段计算条件表达式的值并根据条件选择是否跳出循环体执行的指令序列，其他与 do～while 语句一样。与 while 循环结构相比，for 循环仅在两个地方多了一段指令序列：一个是开头多了一段循环变量赋初值的指令序列（begin_expr），另一个是循环体中多了更新循环变量值的指令序列（update_expr），其他与 while 语句一样。',
      counterexample:
        '不要以为 for 循环一定对应两条条件跳转指令：例 4.10 的 for 循环只有一条，因为编译器能静态判定第一次终止条件肯定不满足，于是省掉了循环体前面的一次条件判断。',
      source: { tag: 'textbook', page: 836, bookRef: 'p836、p838' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 nn_sum 的 C 源程序（教材 p837）',
      lines: [
        '1  int nn_sum (int n) {',
        '2      int i;',
        '3      int result=0;',
        '4      for (i=1; i<=n; i++)',
        '5          result+=i;',
        '6      return result;',
        '7  }',
      ],
      source: { tag: 'textbook', page: 837, bookRef: 'nn_sum' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: 'nn_sum 中 for 循环对应的 IA-32 汇编代码（教材 p837，行号按教材图面）',
      lines: [
        '1   movl  8(%ebp), %ecx    # R[ecx]←n，入口参数',
        '2   movl  $0, %eax         # R[eax]←0，result 初值',
        '3   movl  $1, %edx         # R[edx]←1，i 初值（begin_expr）',
        '4   cmpl  %ecx, %edx       # 根据 i-n 的结果置标志（cond_expr）',
        '5   jg    .L2              # 若 i>n，则转 .L2（循环体前的那次判断）',
        '6  .L1:',
        '7   addl  %edx, %eax       # result += i（循环体）',
        '8   addl  $1, %edx         # i++（update_expr）',
        '9   cmpl  %ecx, %edx       # 根据 i-n 的结果置标志（cond_expr）',
        '10  jle   .L1              # 若 i<=n，则转 .L1',
        '11 .L2:',
      ],
      source: { tag: 'textbook', page: 837, bookRef: 'nn_sum 汇编' },
    },
    {
      kind: 'p',
      text: '过程 nn_sum 中的非静态局部变量 i 和 result 被分别分配在寄存器 EDX 和 EAX 中，ECX 中始终存放入口参数 n，返回参数在 EAX 中。这个过程体中没有用到被调用过程保存寄存器。因而，可以推测在该过程的栈帧中仅保留了 EBP 的原值，即其栈帧仅占用了 4 字节的空间，而 4.1.4 节给出的递归方式则占用了（16n+12）字节的栈空间，多用了（16n+8）字节的栈空间。特别是每次过程调用都要执行 16 条指令，递归情况下共多了 n 次过程调用，因而，递归方式比非递归方式至少多执行了 16n 条指令。',
      source: { tag: 'textbook', page: 837, bookRef: 'nn_sum 讲解' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '例 4.10 的 x86-64 汇编代码（教材 p837，行号按教材图面）',
      lines: [
        '1   movslq %edi, %rdi        # R[rdi]←符号扩展后的 x',
        '2   movq   $0, %rax          # R[rax]←0，result 初值',
        '3   movl   $0, %ecx          # R[ecx]←0，i 初值（begin_expr）',
        '4  .L1:',
        '5   leaq   (%rax,%rax), %rdx # R[rdx]←R[rax]+R[rax]，即 result<<1',
        '6   movq   %rdi, %rax        # R[rax]←x',
        '7   andq   $15, %rax         # R[rax]←x & 0x0f',
        '8   orq    %rdx, %rax        # R[rax]←(result<<1) | (x & 0x0f)',
        '9   shrq   $1, %rdi          # x >>= 1',
        '10  addl   $1, %ecx          # i++（update_expr）',
        '11  cmpl   $10, %ecx         # 根据 i-10 的结果置标志（cond_expr）',
        '12  jle    .L1               # 若 i<=10，则转 .L1',
      ],
      source: { tag: 'textbook', page: 837, bookRef: '例 4.10 汇编' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 4.10 的 C 源程序框架与填空答案（教材 p838）',
      lines: [
        'long func_test(int x) {',
        '    long result=0;',
        '    int i;',
        '    for ( ① ; ② ; ③ ) {',
        '        ④',
        '    }',
        '    return result;',
        '}',
        '',
        '答案：',
        '①  i = 0',
        '②  i <= 10',
        '③  i++',
        '④  result = (result << 1) | (x & 0x0f);  x >>= 1;',
      ],
      source: { tag: 'textbook', page: 838, bookRef: '例 4.10 解答' },
    },
    {
      kind: 'p',
      text: '因为本例中循环终止条件是 i>10，而循环变量 i 的初值为 0，可以确定第一次终止条件肯定不满足，所以可以省掉循环体前面的一次条件判断。因此它确实只有一条条件转移指令，而不像前面给出的 for 循环对应低级行为描述结构那样有两条条件转移指令。',
      source: { tag: 'textbook', page: 838, bookRef: '例 4.10 解答' },
    },
    {
      kind: 'algorithm',
      id: 'algo-loop-to-dowhile',
      label: '算法 4.2.2-1 把 for / while 循环改写成 do～while 骨架并定位各段指令',
      input: '一段循环的 C 源码（或一段已编译好的汇编），以及循环体、循环条件、初始化表达式、更新表达式。',
      output: '标出 loop: 与 done: 两个标号，并说明每条指令属于 begin_expr / cond_expr / loop_body / update_expr 中的哪一段。',
      preconditions: [
        '循环体内部没有 goto 跳出循环之外的跳转',
        '循环变量在循环体中被更新，且循环条件只依赖循环变量与不变量',
      ],
      invariant: '控制流只可能沿两条边离开循环体：回边 `if(c) goto loop` 与出口 `if(!c) goto done`（循环体前或循环体后）。',
      pseudocode: [
        '1  在循环体入口放标号 loop:',
        '2  循环体之后写 c = cond_expr;',
        '3  写 if (c) goto loop;                      // 回边',
        '4  若原循环是 do～while：到此结束',
        '5  若原循环是 while 或 for：',
        '6      在 loop: 之前补 c = cond_expr; if (!c) goto done;',
        '7  若原循环是 for：',
        '8      在第 6 行之前补 begin_expr;             // 循环变量赋初值',
        '9      在循环体末尾补 update_expr;            // 更新循环变量',
        '10 在循环之后放标号 done:',
        '11 若能静态判定第一次 cond_expr 一定为真，则可省掉第 6 行，得到只有一条条件跳转的循环',
      ],
      correctness: '第 1–3 行就是 do～while 的低级行为描述；第 5–6 行对应教材所说「while 循环仅在开头多了一段计算条件表达式的值并根据条件选择是否跳出循环体执行的指令序列」；第 7–9 行对应「for 循环仅在两个地方多了一段指令序列」；第 11 行对应例 4.10 省掉循环体前那次条件判断的情形。四处都只改变指令段的位置，不改变循环语义。',
      complexity: '改写本身 O(1)：只搬运三段指令。循环运行时执行次数由 cond_expr 决定，do～while 与 while 的次数差只在首次条件是否成立。',
      storage: 'O(1)：两个标号，不额外占用数据空间。',
      python: [
        'def loop_skeleton(kind, first_cond_known_true=False):',
        '    seg = []',
        '    if kind == "for":',
        '        seg.append("begin_expr;")',
        '    if kind in ("for", "while") and not first_cond_known_true:',
        '        seg.append("c=cond_expr;")',
        '        seg.append("if (!c) goto done;")',
        '    seg.append("loop: loop_body_statement")',
        '    if kind == "for":',
        '        seg.append("      update_expr;")',
        '    seg.append("      c=cond_expr;")',
        '    seg.append("      if (c) goto loop;")',
        '    seg.append("done:")',
        '    return seg',
        '',
        'for line in loop_skeleton("for"):',
        '    print(line)',
        'print("---- 例 4.10：省掉循环体前的判断 ----")',
        'for line in loop_skeleton("for", first_cond_known_true=True):',
        '    print(line)',
      ],
      lab: 'lab-4-2-2',
      source: {
        tag: 'supplement',
        page: 836,
        note: '伪代码与 Python 为本站按教材 p836 的三种低级行为描述结构与例 4.10 的解答整理，原书未给算法形式',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-2-2',
        kind: 'control-flow',
        title: 'nn_sum 的 for 循环 + 一个 do～while：数清基本块、迭代次数与回边',
        question:
          '程序分两段：① 是教材 nn_sum 的 for 循环（n = 5），② 是一个 do～while。逐步执行后看基本块表与循环表：① 有几个基本块、几条回边？② 的迭代次数是多少？跑完 EBX 是多少？',
        tasks: [
          '第 2 行 movl 8(%ebp),%ecx：n 从哪个内存地址读出来？初态 EBP = 0x1000。',
          '第 3、4 行 movl $0,%eax / movl $1,%edx：EAX 与 EDX 分别对应 C 里的哪个变量？这两行是 for 的哪一段？',
          '第 5、6 行 cmpl %ecx,%edx 与 jg .L2：这是 for 的哪一段？n = 5、i = 1 时跳不跳？',
          '第 7 行 .L1: 是循环头标号。循环表里第一个循环的「回边行」与「目标行」分别是第几行？',
          '第 8、9 行 addl %edx,%eax 与 addl $1,%edx：分别是循环体和 update_expr。缺了第 9 行会怎样？',
          '第 10、11 行是第二次 cmpl + jle 回边：它一共被取走了几次？',
          '第 12 行 .L2: 之后的第 13 行 movl %eax,%ebx：此时 EAX 是不是 1+2+…+5？',
          '第 16～20 行的 do～while：循环体先执行再判断，k 从 3 递减到 0，一共迭代几次？',
          '把 for 段和 do～while 段的循环表对照：iterations 与 backEdgeTaken 差多少？为什么？',
          '如果把初态 M[0x1008] 改成 0 重跑，第 6 行的 jg 会跳走吗？① 段还会执行循环体吗？',
        ],
        params: {
          program: [
            '# ① 教材 nn_sum 的 for 循环（IA-32，AT&T）',
            'movl  8(%ebp), %ecx       # ECX ← n（入口参数）',
            'movl  $0, %eax            # result = 0',
            'movl  $1, %edx            # i = 1（begin_expr）',
            'cmpl  %ecx, %edx          # i - n，置标志（cond_expr）',
            'jg    .L2                 # i > n → 跳出循环',
            '.L1:',
            'addl  %edx, %eax          # result += i（循环体）',
            'addl  $1, %edx            # i++（update_expr）',
            'cmpl  %ecx, %edx          # i - n，置标志（cond_expr）',
            'jle   .L1                 # i <= n → 回到 .L1（回边）',
            '.L2:',
            'movl  %eax, %ebx          # EBX ← 1+2+…+n',
            '# ② do～while：先执行循环体，再判断条件',
            'movl  $3, %ecx            # k = 3',
            '.L3:',
            'addl  %ecx, %ebx          # EBX += k',
            'subl  $1, %ecx            # k--',
            'cmpl  $0, %ecx            # k - 0，置标志',
            'jne   .L3                 # k != 0 → 回到 .L3',
          ],
          registers: { ESP: 0x10f0, EBP: 0x1000 },
          memory: { base: 0x1000, size: 0x100, bytes: { '1008': [5, 0, 0, 0] } },
        },
        notes: [
          '教学机：IA-32、AT&T 语法、小端序；模拟内存只有 0x1000 起的 256 字节。',
          '① 段逐行取自教材 p837 的 nn_sum 汇编（11 行），未做任何改写；n 放在 0x1008，即执行序言后的 8(%ebp)，初值为 5。',
          '② 段的 do～while 是本站自拟的对照程序，教材 4.2.2 没有给出 do～while 的具体汇编实例。',
          '教材 nn_sum 的 11 行汇编里第 1 行读取 8(%ebp)，本实验为省去序言直接给出 EBP = 0x1000。',
          '循环表中的「目标行」指向循环头基本块的第一条可执行指令（即标号行的下一行），「回边行」指向取走的回边指令；界面显示的行号 = 程序数组下标 + 1，注释行计入行号但不进入基本块。',
          '教学机不支持 `movslq`、`leaq (%rax,%rax)` 这类 x86-64 指令，所以例 4.10 的循环不在本实验内，请看上面的例 4.2.2-1。',
        ],
        source: {
          tag: 'textbook',
          page: 837,
          bookRef: 'nn_sum 汇编',
          note: '① 段取自教材 p837 的 nn_sum 汇编原文；② 段的 do～while 与初态内存为本站自拟，用于和 for 段对照',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-2-2-ex410',
      label: '例 4.2.2-1 例 4.10：由 12 行汇编反推 for 循环的四个空',
      text: '例 4.10 给出一段 12 行 x86-64 汇编，要求补全 `long func_test(int x)` 中 for 循环的四个空。汇编里没有循环体前的条件判断，只有一条 `jle .L1`。',
      steps: [
        '先找循环体边界：第 4 行 `.L1:` 是循环头，第 12 行 `jle .L1` 是唯一的回边，所以循环体是第 5～11 行。',
        '第 3 行 `movl $0, %ecx` 在循环体之外且紧挨着循环头，是 begin_expr；第 10 行 `addl $1, %ecx` 在循环体尾部，是 update_expr。',
        'ECX 只被第 3 行赋 0、被第 10 行加 1，再被第 11 行 `cmpl $10, %ecx` 比较，所以 ECX 就是循环变量 i：① i = 0，③ i++。',
        '第 11、12 行是 cond_expr：i 与 10 比较，i<=10 时回到 .L1，所以 ② i <= 10。',
        '第 5 行 `leaq (%rax,%rax), %rdx` 等价于 R[rdx] ← R[rax] << 1，而 R[rax] 正是 result，所以这一步是 result<<1。',
        '第 6、7 行把 x 搬到 R[rax] 再 `andq $15`，得到 x & 0x0f；第 8 行 `orq %rdx, %rax` 把两者按位或，得到 (result<<1) | (x & 0x0f)，并写回 R[rax]，即写回 result。',
        '第 9 行 `shrq $1, %rdi` 是无符号右移 1 位，即 x >>= 1。',
        '所以 ④ 是 `result = (result << 1) | (x & 0x0f);  x >>= 1;`，整个循环体是把 x 的低 4 位逐个移进 result 的低位。',
        '为什么循环体前没有 `cmpl $10,%ecx` + `jg .done`：i 初值为 0、终止条件是 i>10，第一次终止条件肯定不满足，所以编译器省掉了循环体前面的一次条件判断。',
      ],
      marks: [
        '区分 begin_expr 与 update_expr 的唯一标准是「指令在循环头之前还是循环体尾部」，不看它是不是给同一个寄存器赋值。',
        '`leaq (%rax,%rax), %rdx` 是「R[rax]+R[rax]」，等价于左移 1 位，不是取地址。',
      ],
      source: { tag: 'textbook', page: 837, bookRef: '例 4.10（p837–p838）' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：循环语句的机器级表示在往年卷里怎么被考',
      items: [
        '见到「这几行指令实现什么功能」→ 先找循环头标号与回边，再区分 begin_expr / 循环体 / update_expr / cond_expr → 第一步先写「循环体是第几行到第几行」。',
        '见到「输入 0 后程序一直没有反应」→ 先看循环的终止条件与循环变量的更新是否被条件短路掉 → 第一步检查循环变量是否可能不更新（有无 break / 条件里是否把它排除）。',
        '见到「把 unsigned 改成 int 后哪条指令会变」→ 找比较指令后面紧跟的条件跳转 → 第一步判断是 jb/jbe/ja/jae（无符号）还是 jl/jle/jg/jge（有符号），改类型后应改成对应的有符号形式。',
        '见到「第一次执行该指令时源操作数的有效地址是多少」→ 先确定循环变量的初值与寻址方式 → 第一步写出有效地址 = 基址 + 变址 × 比例因子 + 位移，再代入初值。',
        '见到「循环内层某数组的 Cache 命中率」→ 先算循环执行次数与每次循环访问该数组的次数 → 第一步写出总访问次数 = 迭代次数 × 每轮访问次数，再判断是否在同一个 cache 行内。',
        '见到「调用 fun(j) 时 main 的逻辑控制流」→ 把调用点前后基本块的控制流接起来 → 第一步先画出 main 的 CFG，再标出调用点。',
      ],
      intermediates: [
        '标准 for 循环的两条条件跳转：循环体前 `if(!c) goto done`、循环体后 `if(c) goto loop`；只有一条时说明循环体前的判断被省掉了。',
        'do～while 的一条条件跳转：`if(c) goto loop`，先执行循环体再判断，至少迭代 1 次。',
        '单重循环的验算式：iterations = backEdgeTaken + 1 = headerExecutions（回边最后一次不被取走时）。',
        'nn_sum 的寄存器分配：EDX = i、EAX = result、ECX = n（始终不变），返回参数也在 EAX。',
        '递归与非递归的代价：栈空间多用 (16n+8) 字节，指令至少多执行 16n 条。',
      ],
      pitfalls: [
        '把 `jg .L2`（循环体前判断）与 `jle .L1`（循环体后回边）搞混，导致「i>n 时一次循环体都不执行」被漏掉。',
        '认为 for 循环一定对应两条条件跳转，忽略编译器可省掉循环体前那次判断的情形。',
        '把 `leaq (%rax,%rax), %rdx` 读成取地址，它实际是 R[rax]+R[rax]，等价于左移 1 位。',
        '把 do～while 当成「可能一次都不执行」，它至少执行一次循环体。',
        '在 unsigned→int 的改写题里只改比较指令不改成对的 jcc（应把 jb/jbe/ja/jae 改成 jl/jle/jg/jge）。',
      ],
      verify: [
        '任取一组循环变量初值，手推前两次 cond_expr 的结果，应能确认 iterations 与 backEdgeTaken 是否相差 1。',
        '把 nn_sum 的汇编与 C 源码逐行对齐：应恰好找到 begin_expr（i 初值）、cond_expr（cmpl）、循环体（addl %edx,%eax）、update_expr（addl $1,%edx）各一处。',
      ],
      refs: [
        'pp-2013ji-Q6-2',
        'pp-2013ji-Q6',
        'pp-2015ji-Q1-1',
        'pp-2015ji-Q1',
        'pp-2015ji-Q2-1',
        'pp-2015ji-Q2',
        'pp-2017ji-Q1-2',
        'pp-2017ji-Q3-2',
        'pp-2017ji-Q3',
        'pp-2017ji-Q9-7',
        'pp-2017ji-Q9',
        'pp-2018ji-Q8-6',
        'pp-2018ji-Q8',
        'pp-2021-Q4-2',
        'pp-2021-Q4',
      ],
      source: {
        tag: 'exam',
        note: 'refs 取自试卷数据中真实存在、且其 points / unitLinks 已指向 u-4-2-2 的 questionId / subId',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-2-2-x1',
        kind: 'numeric',
        level: 1,
        prompt: '实验跑完后，EBX 的值是多少？',
        answer: '21',
        accepted: ['21', '0x15'],
        unit: '十进制整数',
        hints: [
          '① 段把 1+2+…+n 累加进 EAX，n = 5。',
          '② 段的 do～while 把 k = 3、2、1 依次加到 EBX 上。',
          'EBX ← EAX 的那条指令在 .L2 之后、② 段之前。',
        ],
        solution: [
          '① 段：for 循环执行 5 次（i = 1…5），EAX = 1+2+3+4+5 = 15；.L2 之后 `movl %eax, %ebx` 使 EBX = 15。',
          '② 段：k 从 3 开始，循环体先执行再判断，迭代 3 次，依次把 3、2、1 加到 EBX 上。',
          'EBX = 15 + 3 + 2 + 1 = 21。',
          '注意 ② 段是 do～while，k = 0 时循环体已不再执行；ECX 最后停在 0。',
        ],
        keyStep: 'EBX = (1+2+3+4+5) + (3+2+1) = 15 + 6 = 21',
        replay: { labId: 'lab-4-2-2', step: 39 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-2-2-x2',
        kind: 'choice',
        level: 2,
        prompt: '例 4.10 的 12 行汇编里只有一条条件转移指令 `jle .L1`。这条指令对应 for 循环的哪一段？循环体前那次条件判断去哪了？',
        options: [
          { label: 'A', text: '对应循环体后的回边；循环体前的那次判断被编译器省掉了，因为 i 初值为 0、终止条件 i>10，第一次终止条件肯定不满足' },
          { label: 'B', text: '对应循环体前的那次判断；循环体后的回边被省掉了，因为 i<=10 恒成立' },
          { label: 'C', text: '对应 update_expr；循环体前后的两次判断都被合并进 `addl $1, %ecx` 了' },
          { label: 'D', text: '对应 cond_expr 的两次求值；for 循环本来就只需要一条条件转移指令' },
        ],
        answer: 'A',
        hints: [
          '第 4 行 .L1: 是循环头，第 12 行 jle .L1 跳回循环头，所以它是回边。',
          '标准 for 结构有两条条件跳转，例 4.10 只有一条。',
          '教材原话：因为循环终止条件是 i>10，而循环变量 i 的初值为 0，可以确定第一次终止条件肯定不满足。',
        ],
        solution: [
          '标准 for 循环对应两条条件转移指令：循环体前 `if(!c) goto done`，循环体后 `if(c) goto loop`。',
          '第 12 行 `jle .L1` 跳回循环头 .L1，属于循环体后的回边。',
          '循环体前那次判断被省掉了：因为循环终止条件是 i>10，而循环变量 i 的初值为 0，可以确定第一次终止条件肯定不满足，所以可以省掉循环体前面的一次条件判断。',
          '所以选 A。B 错在循环体后的回边不能省；C、D 都曲解了 for 的低级行为描述结构。',
        ],
        keyStep: '例 4.10 只剩回边一条 jcc；循环体前的判断因首次条件必不成立而被省',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-2-2-x3',
        kind: 'numeric',
        level: 2,
        prompt:
          '教材 p837 指出：nn_sum 的非递归方式栈帧仅占 4 字节，4.1.4 节的递归方式占用 (16n+12) 字节。当 n = 5 时，递归方式比非递归方式多用多少字节的栈空间？',
        answer: '88',
        accepted: ['88', '0x58'],
        unit: '字节',
        hints: [
          '教材原话：多用了（16n+8）字节的栈空间。',
          '代入 n = 5。',
          '也可以先算 16n+12 再减去 4。',
        ],
        solution: [
          '教材给出：非递归栈帧 4 字节，递归栈帧 (16n+12) 字节，多用 (16n+8) 字节。',
          '代入 n = 5：16 × 5 + 8 = 80 + 8 = 88 字节。',
          '交叉验算：16 × 5 + 12 = 92，92 − 4 = 88 字节，两种算法一致。',
          '同页还指出：每次过程调用都要执行 16 条指令，递归情况下共多了 n 次过程调用，因而递归方式比非递归方式至少多执行 16n 条指令（n = 5 时至少多 80 条）。',
        ],
        keyStep: '多用 (16n+8) = 16×5+8 = 88 字节',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-2-2-x4',
        kind: 'choice',
        level: 3,
        prompt:
          '实验跑完后看循环表。① 段（nn_sum 的 for 循环）对应的那个循环，iterations、backEdgeTaken、headerExecutions 分别是多少？',
        options: [
          { label: 'A', text: 'iterations = 4，backEdgeTaken = 4，headerExecutions = 4' },
          { label: 'B', text: 'iterations = 5，backEdgeTaken = 5，headerExecutions = 5' },
          { label: 'C', text: 'iterations = 5，backEdgeTaken = 4，headerExecutions = 5' },
          { label: 'D', text: 'iterations = 6，backEdgeTaken = 5，headerExecutions = 6' },
        ],
        answer: 'C',
        hints: [
          'n = 5，i 从 1 到 5，循环体一共执行几次？',
          '回边 jle .L1 在第 5 次循环体结束时（i = 6）还会取走吗？',
          'headerExecutions 数的是循环头被进入的次数，比回边被取走的次数多 1。',
        ],
        solution: [
          'i = 1…5，循环体共执行 5 次，所以 iterations = 5。',
          '前 4 次循环体结束时 i 分别为 2、3、4、5，都满足 i<=n，回边被取走 4 次；第 5 次结束时 i = 6 > 5，回边不再取走，所以 backEdgeTaken = 4。',
          '循环头 .L1 一共被进入 5 次（每次迭代一次），所以 headerExecutions = 5。',
          'iterations = backEdgeTaken + 1 是一条可复用的验算式；本题 5 = 4 + 1。',
          '所以选 C。',
        ],
        keyStep: 'iterations = backEdgeTaken + 1 = headerExecutions（单重循环）',
        replay: { labId: 'lab-4-2-2', step: 39 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-2-2-c1',
          front: 'while 与 do～while、for 与 while 在机器级表示上各差什么？',
          back: '与 do～while 循环结构相比，while 循环仅在开头多了一段计算条件表达式的值并根据条件选择是否跳出循环体执行的指令序列，其他与 do～while 语句一样。与 while 循环结构相比，for 循环仅在两个地方多了一段指令序列：一个是开头多了一段循环变量赋初值的指令序列（begin_expr），另一个是循环体中多了更新循环变量值的指令序列（update_expr），其他与 while 语句一样。',
          oneLine: 'while 比 do～while 多开头的条件判断；for 再多 begin_expr 与 update_expr。',
          tags: ['4.2.2', '循环结构'],
          source: { tag: 'textbook', page: 836 },
        },
        {
          id: 'u-4-2-2-c2',
          front: '标准 for 循环的低级行为描述有哪几段？用几条条件跳转？',
          back: 'begin_expr; c=cond_expr; if (!c) goto done; loop: loop_body_statement; update_expr; c=cond_expr; if (c) goto loop; done:。共两条条件跳转：循环体前一条 `if(!c) goto done`、循环体后一条 `if(c) goto loop`。',
          oneLine: 'begin/cond/body/update/cond，共两条条件跳转。',
          tags: ['4.2.2', 'for'],
          source: { tag: 'textbook', page: 836 },
        },
        {
          id: 'u-4-2-2-c3',
          front: '例 4.10 的 for 循环为什么只有一条条件转移指令？',
          back: '因为本例中循环终止条件是 i>10，而循环变量 i 的初值为 0，可以确定第一次终止条件肯定不满足，所以可以省掉循环体前面的一次条件判断。因此它确实只有一条条件转移指令，而不像前面给出的 for 循环对应低级行为描述结构那样有两条条件转移指令。',
          oneLine: '首次终止条件必不成立 → 省掉循环体前的那次判断。',
          tags: ['4.2.2', '例4.10'],
          source: { tag: 'textbook', page: 838 },
        },
        {
          id: 'u-4-2-2-c4',
          front: '教材 nn_sum 把非静态局部变量与入口参数分配在哪些寄存器？栈帧多大？',
          back: '非静态局部变量 i 和 result 被分别分配在寄存器 EDX 和 EAX 中，ECX 中始终存放入口参数 n，返回参数在 EAX 中。过程体中没有用到被调用过程保存寄存器，栈帧中仅保留了 EBP 的原值，即栈帧仅占用了 4 字节的空间。',
          oneLine: 'EDX = i、EAX = result、ECX = n；栈帧只占 4 字节（保存 EBP）。',
          tags: ['4.2.2', 'nn_sum', '寄存器分配'],
          source: { tag: 'textbook', page: 837 },
        },
        {
          id: 'u-4-2-2-c5',
          front: 'nn_sum 用递归实现比非递归实现多用多少栈空间和多少条指令？',
          back: '非递归栈帧仅占 4 字节，4.1.4 节给出的递归方式则占用了（16n+12）字节的栈空间，多用了（16n+8）字节的栈空间。特别是每次过程调用都要执行 16 条指令，递归情况下共多了 n 次过程调用，因而递归方式比非递归方式至少多执行了 16n 条指令。',
          oneLine: '栈空间多用 (16n+8) 字节，指令至少多执行 16n 条。',
          tags: ['4.2.2', 'nn_sum', '递归'],
          source: { tag: 'textbook', page: 837 },
        },
      ],
    }
  ],
};

export default content;
