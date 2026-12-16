import type { UnitContent } from '../types';

/**
 * 4.1.2 变量的作用域和生存期（教材 PDF p649–p652）。
 * 第一个 block 是考点速览；末尾的栈帧图为本站自绘示意（教材原图 4.2 已在 p651 渲染核对，
 * 原图是单列栈，本站改为左右两列以便对照 caller / add 的偏移）。
 */
const callerAddFramesSvg = `
<defs>
  <marker id="arw42" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#dc2626"></path>
  </marker>
</defs>
<g font-size="10" fill="#0f172a">
  <rect x="44" y="24" width="160" height="28" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="118" y="42">⋮</text>
  <rect x="44" y="52" width="160" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="60" y="70">返回地址（返回 P）</text>
  <rect x="44" y="80" width="160" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="56" y="98">EBP 在 P 中的旧值</text>
  <rect x="44" y="108" width="160" height="28" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="56" y="126">sum（R[ebp]−4）</text>
  <rect x="44" y="136" width="160" height="28" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="56" y="154">temp2 = 80（R[ebp]−8）</text>
  <rect x="44" y="164" width="160" height="28" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="56" y="182">temp1 = 125（R[ebp]−12）</text>
  <rect x="44" y="192" width="160" height="28" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="56" y="210" fill="#64748b">未使用（R[ebp]−16）</text>
  <rect x="44" y="220" width="160" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="56" y="238">y = 80（R[ebp]−20）</text>
  <rect x="44" y="248" width="160" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="56" y="266">x = 125（R[ebp]−24）</text>
  <rect x="44" y="276" width="160" height="28" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="118" y="294">⋮</text>

  <rect x="304" y="24" width="160" height="28" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="378" y="42">⋮</text>
  <rect x="304" y="52" width="160" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="316" y="70">y = 80（R[ebp]+12）</text>
  <rect x="304" y="80" width="160" height="28" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="316" y="98">x = 125（R[ebp]+8）</text>
  <rect x="304" y="108" width="160" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="316" y="126">返回地址（R[ebp]+4）</text>
  <rect x="304" y="136" width="160" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="316" y="154">EBP 在 caller 中的旧值</text>
  <rect x="304" y="164" width="160" height="28" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="378" y="182">⋮</text>
</g>
<g stroke="#dc2626" stroke-width="1.4" fill="none">
  <line x1="26" y1="108" x2="42" y2="108" marker-end="url(#arw42)"></line>
  <line x1="26" y1="276" x2="42" y2="276" marker-end="url(#arw42)"></line>
  <line x1="286" y1="164" x2="302" y2="164" marker-end="url(#arw42)"></line>
</g>
<g font-size="10" fill="#dc2626">
  <text x="2" y="111">EBP</text>
  <text x="2" y="279">ESP</text>
  <text x="262" y="167">EBP</text>
</g>
<g stroke="#0f172a" stroke-width="1" fill="none">
  <path d="M210 108 L216 108 L216 276 L210 276"></path>
</g>
<g font-size="10" fill="#334155">
  <text x="220" y="196">24 字节（subl $24, %esp）</text>
  <text x="220" y="70">4 字节</text>
  <text x="220" y="98">4 字节</text>
  <text x="44" y="322">caller 栈帧：4 + 24 + 4 = 32 字节（浪费 4 字节）</text>
  <text x="304" y="322">add 栈帧（叶子过程）</text>
</g>
`;

const content: UnitContent = {
  unitId: 'u-4-1-2',
  contentVersion: 1,
  opening:
    'caller() 返回之后，temp1、temp2、sum 这三个变量占的空间去哪了？P 里还能不能再访问它们？为什么 C 语言里两个函数可以有同名的变量？',
  source: { tag: 'textbook', page: 649, bookRef: '4.1.2 变量的作用域和生存期' },
  requires: ['u-4-1-1'],
  terms: [
    { zh: '作用域', en: 'scope' },
    { zh: '生存期', en: 'lifetime' },
    { zh: '局部生存期', en: 'local lifetime' },
    { zh: '全局生存期', en: 'global lifetime' },
    { zh: '自动变量', en: 'auto variable', aliases: ['auto 变量', '非静态局部变量'] },
    { zh: '外部变量', en: 'external variable', aliases: ['全局变量'] },
    { zh: '静态变量', en: 'static variable' },
    { zh: '静态数据区', en: 'static data area' },
    { zh: '叶子过程', en: 'leaf procedure' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '见到「变量存放在哪」→ 先分两类：函数内的非静态局部变量（auto 变量）由指令动态分配在栈帧里，函数返回时释放；外部（全局）变量与静态变量（含全局静态、局部静态）分配在静态数据区，整个程序运行期间一直占据固定存储单元。',
        '见到「作用域 / 生存期」→ auto 变量作用域仅限函数内部、生存期是「局部生存期」（只在过程执行过程中）；静态数据区里的变量具有「全局生存期」。',
        '见到「两个函数里有同名变量会不会冲突」→ 不会：同名 auto 变量分别占用各自栈帧里的空间，同名静态局部变量占用静态数据区，变量名相同但实际占用的存储单元不同。',
        '见到「caller 的栈帧有多大」→ 4 字节（保存的 EBP）+ 24 字节（subl $24 分配的局部变量与实参区）+ 4 字节（返回地址）= 32 字节，其中浪费 4 字节；原因是 GCC 为保证 x86 架构中数据的严格对齐，规定每个函数的栈帧大小必须是 16 字节的倍数。',
        '见到「temp1 / temp2 / sum 的地址」→ 依次是 R[ebp]−12、R[ebp]−8、R[ebp]−4；实参写在 (%esp) 与 4(%esp)，即 R[ebp]−24 与 R[ebp]−20。',
        '见到「leave 做了什么」→ 等价于 `movl %ebp, %esp` + `popl %ebp`：先让 ESP 指向当前 EBP 的位置，再弹出旧 EBP，使 ESP 指向返回地址；编译器也可以用 pop 指令和对 ESP 做加法来退栈，不一定用 leave。',
        '见到「叶子过程」→ 被调用过程且不再调用其他过程，没有入口参数和返回地址要保存，栈帧里除保存 EBP 以外无须保留其他任何信息。',
        '易错：把静态局部变量说成在栈上，或把非静态局部数组说成在可读可写数据段。',
        '易错：把 leave 写成「只恢复 EBP」——它同时把 ESP 拉回 EBP，是释放栈帧的那一步。',
        '易错：把 caller 栈帧算成 24 字节，漏掉保存的 EBP 与返回地址各 4 字节。',
      ],
      source: { tag: 'textbook', page: 649, bookRef: '4.1.2 变量的作用域和生存期' },
    },
    {
      kind: 'p',
      text: '从图 4.1 所示的过程调用前后栈的变化过程可看出：在当前过程 Q 栈帧中保存的 Q 的非静态局部变量只在 Q 执行过程中有效，当从 Q 返回 P 后，这些变量所占空间被全部释放，因此，在 Q 过程以外，这些变量无效。C 语言中关于变量的作用域和生存期的问题，正是这套栈帧生灭机制在语言层面的表现。',
      source: { tag: 'textbook', page: 649 },
    },
    {
      kind: 'definition',
      id: 'def-auto',
      label: '定义 4.1.2-1 自动（auto）变量',
      text: 'C 语言中自动（auto）变量就是函数内的非静态局部变量。因为它是通过执行指令而动态、自动地在栈中分配并在函数执行结束时释放的，所以其作用域仅限于函数内部，且具有的仅是「局部生存期」。',
      counterexample:
        '「局部生存期」不等于「只在函数里看得见、出了函数值还在」：函数一返回，栈帧空间被全部释放，这些变量在函数以外无效——既不能访问，也不再占用空间。同一个 auto 变量在两次调用之间不保留值（除非另外用 static 声明）。',
      source: { tag: 'textbook', page: 649 },
    },
    {
      kind: 'definition',
      id: 'def-static-data',
      label: '定义 4.1.2-2 静态数据区与全局生存期',
      text: 'C 语言中的外部（全局）变量和静态变量（包括全局静态变量和局部静态变量）都分配在静态数据区，而不是分配在栈中，因而这些变量在整个程序运行期间一直占据着固定的存储单元，它们具有「全局生存期」。栈区、堆区、静态数据区、只读数据区和代码区等位置的划分也可以由 ABI 规范规定（有关内容在第 5 章详细介绍）。',
      counterexample:
        '「静态变量」不是「不变化的变量」：static 修饰的是存储位置与生存期（静态数据区、全局生存期），不是可变性。局部静态变量的作用域仍然只在函数内，但它的存储单元在整个程序运行期间一直存在。',
      source: { tag: 'textbook', page: 649 },
    },
    {
      kind: 'table',
      caption: '表 4.1.2-1 变量类别与存储位置、作用域、生存期对照',
      head: ['变量类别', '存储位置', '作用域', '生存期'],
      rows: [
        ['函数内的非静态局部变量（auto 变量）', '调用时由指令动态分配在当前过程的栈帧中', '仅限函数内部', '局部生存期：过程执行过程中有效，返回后空间被全部释放'],
        ['局部静态变量（函数内 static）', '静态数据区', '仅限函数内部（名字作用域受限）', '全局生存期：整个程序运行期间一直占据固定存储单元'],
        ['全局静态变量（文件作用域 static）', '静态数据区', '仅限本编译单元', '全局生存期'],
        ['外部（全局）变量', '静态数据区', '跨编译单元可见', '全局生存期'],
      ],
      note: '同名变量可以共存：同名 auto 变量分别占用各自栈帧中的空间，同名静态局部变量占用静态数据区；变量名虽相同但实际占用的存储单元不同——它们分别存放在不同的栈帧中，或者一个在栈中、另一个在静态数据区中。',
      source: { tag: 'textbook', page: 649 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '同名变量为什么不会互相干扰',
      text: 'auto 变量可以和其他函数中的变量重名，因为其他函数中的同名变量实际占用的是自己栈帧中的空间（同名 auto 变量时）或静态数据区（同名静态局部变量时）。也就是说，变量名虽相同但实际占用的存储单元不同，它们分别存放在不同的栈帧中，或者一个在栈中，另一个在静态数据区中。因此「名字相同」不构成冲突的判据，「存储单元是否相同」才是。',
      source: { tag: 'textbook', page: 649 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 4.1 过程调用的机器级实现：add() 实现两个数相加，caller() 调用 add() 计算 125 + 80（教材 p650 源程序）',
      lines: [
        'int add(int x, int y) {',
        '    return x + y;',
        '}',
        '',
        'int caller() {',
        '    int temp1 = 125;',
        '    int temp2 = 80;',
        '    int sum = add(temp1, temp2);',
        '    return sum;',
        '}',
      ],
      source: { tag: 'textbook', page: 650 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: 'caller 过程对应的 IA-32 机器级代码（GCC 生成的 .s 文件；序号为教材原编号，序号 5–13 的 # 注释为教材原注释，序号 2–4 的注释为本站补充——原书这三条指令后没有注释）',
      lines: [
        ' 1  caller:',
        ' 2      pushl   %ebp                  # 保存 P 的 EBP',
        ' 3      movl    %esp, %ebp            # EBP 指向 caller 栈帧底部',
        ' 4      subl    $24, %esp             # 分配 24 字节',
        ' 5      movl    $125, -12(%ebp)       # M[R[ebp]-12] ← 125，即 temp1 = 125',
        ' 6      movl    $80,  -8(%ebp)        # M[R[ebp]-8]  ← 80，即 temp2 = 80',
        ' 7      movl    -8(%ebp), %eax        # R[eax] ← M[R[ebp]-8]，即 R[eax] = temp2',
        ' 8      movl    %eax, 4(%esp)         # M[R[esp]+4] ← R[eax]，即 temp2 入栈',
        ' 9      movl    -12(%ebp), %eax       # R[eax] ← M[R[ebp]-12]，即 R[eax] = temp1',
        '10      movl    %eax, (%esp)          # M[R[esp]] ← R[eax]，即 temp1 入栈',
        '11      call    add                   # 调用 add，将返回值保存在 EAX 中',
        '12      movl    %eax, -4(%ebp)        # M[R[ebp]-4] ← R[eax]，即 add 返回值送至 sum',
        '13      movl    -4(%ebp), %eax        # R[eax] ← M[R[ebp]-4]，即 sum 作为 caller 返回值',
        '14      leave',
        '15      ret',
      ],
      source: { tag: 'textbook', page: 650 },
    },
    {
      kind: 'p',
      text: '图 4.2 给出了 caller 栈帧的状态，其中假定 caller 被过程 P 调用。图中 ESP 的位置是执行了第 4 条指令后 ESP 的值所指的位置，可以看出 GCC 为 caller 首先分配了 24 字节的空间。从汇编代码可看出，caller 只使用了调用者保存寄存器 EAX，没有使用任何被调用者保存寄存器，因而在 caller 栈帧中无须保存除 EBP 以外的任何寄存器；caller 有三个自动变量 temp1、temp2 和 sum，都被分配在其栈帧中，地址依次是 R[ebp]−12、R[ebp]−8 和 R[ebp]−4；在用 call 指令调用 add() 函数前，caller 先从右向左依次将 temp2 和 temp1 的值（即 80 和 125）保存到栈中。在执行 call 指令时将把返回地址压栈。此外，在最初进入 caller 时，还将 EBP 压入了栈中，因此 caller 的栈帧总共有 4 字节 + 24 字节 + 4 字节 = 32 字节，其中浪费了 4 字节空间（未使用）。这是因为 GCC 为保证 x86 架构中数据的严格对齐而规定每个函数的栈帧大小必须是 16 字节的倍数。',
      source: { tag: 'textbook', page: 650 },
    },
    {
      kind: 'figure',
      id: 'fig-4-2',
      caption:
        '图 4.1.2-1 caller 与 add 的栈帧（本站自绘示意：格内地址与内容依据教材 p650–p652 的文字描述与图 4.2；教材原图 4.2 为单列栈、右侧用大括号标「caller的栈帧」并标「add栈帧底部」，本站改为左右两列以便对照 caller / add 两侧的偏移）',
      viewBox: '0 0 520 336',
      svg: callerAddFramesSvg,
      alt: '左右两列栈帧示意。左列自上而下为：省略号、返回地址（返回 P）、EBP 在 P 中的旧值、sum（R[ebp]−4）、temp2 = 80（R[ebp]−8）、temp1 = 125（R[ebp]−12）、未使用（R[ebp]−16）、y = 80（R[ebp]−20）、x = 125（R[ebp]−24）、省略号；EBP 箭头指向「EBP 在 P 中的旧值」与「sum」之间的分界线，ESP 箭头指向「x = 125」一格的下沿；右侧用花括号标出「24 字节（subl $24, %esp）」，并在前两格右侧各标「4 字节」，底部注明「caller 栈帧：4 + 24 + 4 = 32 字节（浪费 4 字节）」。右列自上而下为：省略号、y = 80（R[ebp]+12）、x = 125（R[ebp]+8）、返回地址（R[ebp]+4）、EBP 在 caller 中的旧值、省略号；EBP 箭头指向「EBP 在 caller 中的旧值」一格的下沿，底部注明「add 栈帧（叶子过程）」。',
      source: {
        tag: 'supplement',
        page: 651,
        note: '教材图 4.2（p651）已渲染核对：原图为单列栈，自上而下依次是 EBP在P中的旧值、sum、temp2=80、temp1=125、未使用、80、125、返回地址、EBP在caller中的值；EBP 箭头指向「EBP在P中的旧值」下沿，ESP 箭头指向「125」下沿，第二个 EBP 箭头指向「EBP在caller中的值」下沿（右侧标 add栈帧底部）。本站自绘图把返回地址挪到 R[ebp]+4 一侧、把 add 栈帧单独画成右列，格内偏移与内容与原图一致',
      },
    },
    {
      kind: 'table',
      caption: '表 4.1.2-2 caller 栈帧逐格布局（自高地址向低地址；偏移相对 caller 的 EBP）',
      head: ['偏移', '内容', '来源'],
      rows: [
        ['R[ebp]+4', '返回地址（返回 P）', 'P 执行 call caller 时压栈'],
        ['R[ebp]+0', 'EBP 在 P 中的旧值', 'caller 序号 2 的 pushl %ebp；EBP 指向这一格'],
        ['R[ebp]−4', 'sum', 'caller 序号 12 写入 add 的返回值'],
        ['R[ebp]−8', 'temp2 = 80', 'caller 序号 6 写入'],
        ['R[ebp]−12', 'temp1 = 125', 'caller 序号 5 写入'],
        ['R[ebp]−16', '未使用（浪费的 4 字节）', '为满足「栈帧大小是 16 字节的倍数」而留'],
        ['R[ebp]−20', '实参 y = 80（temp2 入栈）', 'caller 序号 8 的 movl %eax, 4(%esp)'],
        ['R[ebp]−24', '实参 x = 125（temp1 入栈）', 'caller 序号 10 的 movl %eax, (%esp)；第 4 条指令后 ESP 指在这里'],
        ['R[ebp]−28', '返回地址（返回 caller 的序号 12）', 'caller 序号 11 的 call add 压栈；add 的 R[ebp]+4 就是这一格'],
        ['R[ebp]−32', 'EBP 在 caller 中的旧值', 'add 的 pushl %ebp；add 的 EBP 指向这一格'],
      ],
      note: '前 8 行合计 32 字节，就是教材说的「4 字节 + 24 字节 + 4 字节」；最后两行属于 add 的栈帧。',
      source: { tag: 'textbook', page: 650, bookRef: '图 4.2 与 p650–p652 的文字描述' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: 'add 过程经 GCC 编译并链接后生成的可执行文件被反汇编后的代码（反汇编得到的汇编指令中不包含长度后缀；序号为教材原编号）',
      lines: [
        ' 1  8048469:   55           push   %ebp',
        ' 2  804846a:   89 e5        mov    %esp, %ebp',
        ' 3  804846c:   8b 45 0c     mov    0xc(%ebp), %eax',
        ' 4  804846f:   8b 55 08     mov    0x8(%ebp), %edx',
        ' 5  8048472:   8d 04 02     lea    (%edx,%eax,1), %eax',
        ' 6  8048475:   5d           pop    %ebp',
        ' 7  8048476:   c3           ret',
      ],
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'p',
      text: '一个过程对应的机器级代码包含三部分：准备阶段、过程体和结束阶段。上述序号 1 和 2 的指令序列构成准备阶段代码，这是最简单的准备阶段代码段，它通过将当前栈指针 ESP 传送到 EBP，使 EBP 指向当前栈帧底部。如图 4.2 所示，EBP 指向 add 栈帧底部，从而可方便地通过 EBP 获取入口参数。这里 add 过程的入口参数 x 和 y 对应的值 125 和 80 分别在地址为 R[ebp]+8、R[ebp]+12 的存储单元中，R[ebp]+4 处是返回地址。',
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'p',
      text: '上述序号 3、4 和 5 的指令序列是过程体代码，过程体结束时将返回值放入 EAX。这里没有加法指令，实际上序号 5 的 lea 指令执行的是加法运算：lea 指令的功能是将操作数的存储地址加载到目的寄存器，因此该指令实现的功能是将 R[edx] + R[eax] × 1 = x + y 送到 EAX 寄存器。',
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'p',
      text: '上述序号 6 和 7 的指令序列是结束阶段代码，通过将 EBP 弹出栈帧来恢复 EBP 在 caller 过程中的值，并释放 add 过程的栈帧，使执行到 ret 指令时栈顶中已经是返回地址。这里的返回地址应该是 caller 代码中序号为 12 的那条 movl 指令的地址。',
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: 'leave 等价于哪两条指令',
      text: '在执行 ret 指令之前，应将当前过程的栈帧释放并恢复旧 EBP 的值，caller 序号 14 的 leave 指令实现了这个功能，它等价于 `movl %ebp, %esp` + `popl %ebp`：第一条指令使 ESP 指向当前 EBP 的位置，第二条指令执行后，EBP 恢复为 P 中的旧值，并使 ESP 指向返回地址。因此执行完 leave 指令后，ret 指令就可以从 ESP 所指处取返回地址，以返回 P 执行。当然，编译器也可通过 pop 指令和对 ESP 内容做加法来进行退栈操作，而不一定要使用 leave 指令。',
      source: { tag: 'textbook', page: 651 },
    },
    {
      kind: 'p',
      text: '由此可见，执行完 leave 指令后，caller 栈帧所在空间就被释放了，也就意味着自动变量 temp1、temp2 和 sum 的生存期结束。因此，这三个自动变量的作用域仅在 caller() 函数内，生存期仅在 caller 代码的执行过程中。',
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'definition',
      id: 'def-leaf',
      label: '定义 4.1.2-3 叶子过程',
      text: 'add 过程中没有用到任何被调用者保存寄存器，没有局部变量。此外，add 是一个被调用过程，并且不再调用其他过程，即它是叶子过程，没有入口参数和返回地址要保存，因此，在 add 的栈帧中除了需要保存 EBP 以外，无须保留其他任何信息。',
      counterexample:
        '叶子过程不是「没有参数的过程」：add 有两个入口参数 x、y，只是这些参数由调用者 caller 压在自己的栈帧里，add 自己不需要再为它们分配空间、也不需要保存返回地址以外的任何现场。非叶子过程（内部还有嵌套调用）则要在自己的栈帧里为被调用者保存寄存器、局部变量和下一层实参留空间。',
      source: { tag: 'textbook', page: 652 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-1-2-callstack',
        kind: 'call-stack',
        title: 'caller 调用 add：三个 auto 变量是怎么生灭的',
        question:
          '先预测每一步 ESP / EBP 的值和被改写的栈格，再执行。重点看四件事：24 字节是怎么用掉的；实参写在哪两格；add 的 EBP+8 / EBP+12 里是不是 125 / 80；leave 之后那三个 auto 变量的空间还在不在。',
        tasks: [
          '第 1–3 步：caller 的准备阶段做完后 EBP、ESP 各是多少？为什么 ESP 比 EBP 低 24？',
          '第 4–5 步：temp1、temp2 分别写到哪个地址？对应 R[ebp] 的什么偏移？',
          '第 6–9 步：实参是怎么入栈的？为什么先写 4(%esp) 再写 (%esp)？哪一格是 x、哪一格是 y？',
          '第 10–11 步：call 压进去的「返回地址」是多少？对应教材序号第几条指令？',
          '第 12–13 步：add 的 EBP 是多少？此时 add 的 R[ebp]+4、+8、+12 分别存什么？',
          '第 14–16 步：add 的过程体。`movl 0xc(%ebp), %eax` 与 `movl 0x8(%ebp), %edx` 谁先取？`leal` 之后 EAX 是多少？',
          '第 17–19 步：add 的结束阶段与 ret。add 的栈帧里有几格？返回地址是几？',
          '第 20–21 步：caller 把返回值存到哪个地址？此时 sum 在 R[ebp] 的什么偏移？',
          '第 22–24 步：leave 之后 ESP、EBP 各是多少？temp1 / temp2 / sum 占过的地址现在还属于 caller 吗？最后那条 `jmp .done` 为什么不能省？',
          '把 caller 的 `subl $24, %esp` 改成 `subl $20, %esp` 再跑一遍，观察实参会不会覆盖 temp1。',
        ],
        params: {
          program: [
            'caller:',
            '  pushl %ebp',
            '  movl  %esp, %ebp',
            '  subl  $24, %esp',
            '  movl  $125, -12(%ebp)',
            '  movl  $80, -8(%ebp)',
            '  movl  -8(%ebp), %eax',
            '  movl  %eax, 4(%esp)',
            '  movl  -12(%ebp), %eax',
            '  movl  %eax, (%esp)',
            '  call  add',
            '  movl  %eax, -4(%ebp)',
            '  movl  -4(%ebp), %eax',
            '  leave',
            '  jmp   .done',
            'add:',
            '  pushl %ebp',
            '  movl  %esp, %ebp',
            '  movl  0xc(%ebp), %eax',
            '  movl  0x8(%ebp), %edx',
            '  leal  (%edx,%eax,1), %eax',
            '  popl  %ebp',
            '  ret',
            '.done:',
          ],
          registers: { ESP: 0x1080, EBP: 0x1080 },
          memory: { base: 0x1000, size: 128 },
          abi: 'ia32',
        },
        notes: [
          '教学机：IA-32、AT&T 语法、小端序、32 位操作数；模拟内存是 0x1000 起的 128 字节（0x1000–0x107F），ESP 初值 0x1080，栈向低地址增长。',
          '程序就是教材 p650 的 caller 代码与 p652 反汇编出的 add 代码（已把反汇编指令补上 AT&T 长度后缀，便于本实验的解析器识别）。',
          '与教材原代码的差别有两处：① 删掉了 caller 末尾的 `ret`——caller 在本实验里是最外层过程，教学机在没有活动调用时执行 ret 会报错并停在当前步；② 在 leave 之后补一条 `jmp .done`、并在程序最后加一行纯标号 `.done:`——否则控制流会顺着行号落进后面的 add，把 add 再执行一遍；`.done:` 不可执行，程序到此自然结束。',
          '教学约定：指令地址 = 行下标（0 基）。call 压栈的「返回地址」= call 之后第一条可执行行的行下标，所以 add 返回的是行下标 11，对应教材原代码中序号为 12 的那条 `movl %eax, -4(%ebp)`；真实 IA-32 上它是代码段内的字节地址。',
          'call 展开为 `pushl $返回地址` + `jmp 目标标号`；ret 展开为 `leal 4(%esp), %esp` + `jmp 返回处`；leave 展开为 `movl %ebp, %esp` + `popl %ebp`。展开后的每一条都是一次真实单步。',
          '本实验 abi = \'ia32\'，逐步执行；同一实验组件的 AMD64 模式只做调用约定对照、界面明示「未逐步执行」，本单元不涉及。',
        ],
        source: {
          tag: 'textbook',
          page: 650,
          bookRef: '教材 p650 的 caller 代码与 p652 反汇编的 add 代码',
          note: '改动：去掉 caller 末尾的 ret（caller 是本实验的最外层过程），并在 leave 之后补 `jmp .done` + 末尾 `.done:` 纯标号行，避免控制流落进后面的 add',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-1-2-frames',
      label: '例 4.1.2-1 手算 caller 的 32 字节与 add 的入口参数地址',
      text: '在实验程序里，caller 的 EBP = 0x107C，ESP 初值 0x1080。求：(1) 第 4 条指令（`subl $24, %esp`）之后 ESP 是多少；(2) 实参 x、y 分别写在哪个地址；(3) add 的 EBP 是多少，add 的 R[ebp]+8、R[ebp]+12 里各是什么；(4) caller 的栈帧共多少字节、浪费几字节。',
      steps: [
        'caller 的 `pushl %ebp`：ESP ← 0x107C，M[0x107C] = 0x1080（EBP 在 P 中的旧值）；`movl %esp, %ebp`：EBP = 0x107C。',
        '`subl $24, %esp`：ESP ← 0x107C − 24 = 0x1064 = R[ebp]−24，这就是教材图 4.2 中 ESP 所指的位置。',
        'temp1 = 125 写到 −12(%ebp) = 0x1070；temp2 = 80 写到 −8(%ebp) = 0x1074。',
        '实参入栈：`movl %eax, 4(%esp)` 把 temp2 = 80 写到 0x1068 = R[ebp]−20；`movl %eax, (%esp)` 把 temp1 = 125 写到 0x1064 = R[ebp]−24。先右后左，所以 y 在高地址、x 在低地址。',
        '`call add`：ESP ← 0x1060，M[0x1060] = 11（行下标 11，即教材序号 12 的 `movl %eax, -4(%ebp)`）。',
        'add 的 `pushl %ebp`：ESP ← 0x105C，M[0x105C] = 0x107C；`movl %esp, %ebp`：EBP = 0x105C。于是 add 的 R[ebp]+4 = 0x1060 = 返回地址，R[ebp]+8 = 0x1064 = x = 125，R[ebp]+12 = 0x1068 = y = 80。',
        'add 的过程体：`movl 0xc(%ebp), %eax` 取 y = 80，`movl 0x8(%ebp), %edx` 取 x = 125，`leal (%edx,%eax,1), %eax` 算 R[edx] + R[eax] × 1 = 205 送 EAX。',
        'caller 栈帧大小：保存的 EBP（4）+ subl 分配的 24 + 返回地址（4）= 32 字节；24 字节里用了 sum、temp2、temp1、y、x 共 20 字节，浪费 4 字节（−16(%ebp) 那一格），为的是让栈帧大小是 16 的倍数。',
      ],
      marks: [
        '实参写在 R[ebp]−24 与 R[ebp]−20，而 add 里读的是 R[ebp]+8 与 R[ebp]+12——同一个地址，只是参考点从 caller 的 EBP 换成了 add 的 EBP。',
        'add 是叶子过程：它的栈帧只有「EBP 在 caller 中的旧值」一格，add 自己的 EBP 指向这一格。',
        '浪费的 4 字节在 −16(%ebp)，不是最后两格实参区。',
      ],
      source: { tag: 'supplement', page: 650, note: '地址取自本单元实验程序的初态；栈帧组成与 32 字节 / 浪费 4 字节的结论依据教材 p650' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：变量放在哪、什么时候生灭',
      items: [
        '见到「把某变量改成非静态局部数组 / 静态局部数组，问分别存放在进程虚存空间的何处」→ 非静态局部变量（数组、结构体等复杂类型只能）在栈中分配，位于调用它的那个过程的栈帧里；静态局部变量与全局变量一样分配在静态数据区（可读可写数据段），不在栈上。',
        '见到「某变量的运行时存储空间位于内存映像的哪个段、初值保存在可执行文件的哪个节、什么时候完成初始化」→ 三问要分开答：运行时位置看变量类别（全局已初始化 → 数据段；非静态局部 → 用户栈段的栈帧内）；初值是否进文件看「初值是否编译期已知且对象是否静态生存」（全局 / static 变量的初值写在 .data 节，局部变量的初值不写进任何节）；初始化时间点随之确定（静态对象在装载阶段由加载器完成，局部变量在每次调用执行到那条赋值 / mov 指令时才写入栈帧）。',
        '见到「函数内有 `static int *p = &n;` 这类语句，问哪项叙述错误」→ 常见错误项是「初始化发生于函数首次执行时」：static 局部变量在程序装入时就已分配存储空间并完成初始化，生存期贯穿整个程序，不是函数首次执行时。',
        '见到「栈帧题从手画变成填空」→ 要填的仍然是那几样：每一格相对 EBP 的偏移、该格存放的内容（返回地址 / 保存的旧 EBP / 入口参数 / 局部变量）、以及 ESP 所指的位置。',
        '见到「要求说明某过程栈帧共多少字节」→ 按 4 + 局部区 + 4 累加（保存的 EBP + subl 立即数 + 返回地址），并检查是否为 16 字节的倍数；多出来的空格是「未使用」的填充。',
      ],
      intermediates: [
        '变量类别的判定顺序：先看有没有 static → 再看定义位置在函数内还是函数外 → 再看是基本类型还是数组 / 结构体（复杂类型只能在栈中分配，简单类型若有空闲通用寄存器可能被分配到寄存器）。',
        '栈帧字节数的组成：保存的 EBP（4）+ `subl $N, %esp` 的 N + 返回地址（4）；N 中真正被局部变量与实参占用的部分之和若小于 N，差额就是未使用的填充。',
        '同一格地址的两种写法：caller 侧的 R[ebp_c]−24 在 add 侧是 R[ebp_a]+8，其中 R[ebp_a] = R[ebp_c] −（caller 压栈字节数 + 4）。',
      ],
      pitfalls: [
        '把静态局部数组也说成在栈上。',
        '把非静态局部数组说成在可读可写数据段。',
        '只答一种情形，漏掉题目要求的另一种。',
        '把 static 局部变量当成普通自动变量，以为每次进入函数都会重新初始化。',
        '把局部变量的初值说成保存在可执行文件的某个节里（局部变量的初值由运行时指令写入栈帧，不进文件）。',
        '算栈帧大小时漏掉保存的 EBP 或返回地址。',
      ],
      verify: [
        '反查静态对象：若某变量的初值写在可执行文件里，目标代码里就不会出现「把该初值写进该变量」的运行时指令；卷面若真有这样一条 mov 指令，说明该变量的初值是运行时写入的。',
        '反查栈帧：caller 侧实参的写入地址（(%esp)、4(%esp)）应与 add 侧取参数的位移（0x8(%ebp)、0xc(%ebp)）落在同一格。',
        '字节数自检：4 + 24 + 4 = 32，32 是 16 的倍数；若改过的 subl 立即数使总和不是 16 的倍数，说明与 GCC 的对齐规定不符。',
      ],
      refs: ['pp-2017ji-Q8-4', 'pp-2021-Q4-1', 'pp-2023a-Q6-4', 'pp-2024-Q4-1'],
      source: {
        tag: 'exam',
        note: 'refs 为 ics-lab/src/content/papers/data 中真实存在的 subId；其中 pp-2024-Q4-1 只是回忆稿给出的「栈帧题从手画变成填空」这一题型变化，题干与材料缺失（未核实），其余三条为有题面的原题小问',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-2-x1',
        kind: 'choice',
        level: 1,
        prompt: '教材 p650 的 caller 过程中，caller 的栈帧总共有多少字节？其中有几字节是未使用的？',
        options: [
          { label: 'A', text: '24 字节，0 字节未使用' },
          { label: 'B', text: '28 字节，4 字节未使用' },
          { label: 'C', text: '32 字节，4 字节未使用' },
          { label: 'D', text: '32 字节，12 字节未使用' },
        ],
        answer: 'C',
        hints: [
          '栈帧 = 保存的 EBP（4 字节）+ `subl $24, %esp` 分配的 24 字节 + 返回地址（4 字节）。',
          '24 字节里放了 sum、temp2、temp1 三个局部变量和 x、y 两个实参，共 5 格 = 20 字节。',
        ],
        solution: [
          '最初进入 caller 时把 EBP 压栈（4 字节），`subl $24, %esp` 分配 24 字节，返回地址由 P 的 call 压栈（4 字节）。',
          '4 + 24 + 4 = 32 字节。',
          '24 字节中 temp1、temp2、sum 各 4 字节，x、y 两个实参各 4 字节，共 20 字节，剩 4 字节（−16(%ebp) 那一格）未使用。',
          '选 C。之所以要留这 4 字节，是因为 GCC 规定每个函数的栈帧大小必须是 16 字节的倍数。',
        ],
        keyStep: '栈帧 = 4 + 局部区 + 4，且局部区按 16 字节倍数对齐',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-2-x2',
        kind: 'numeric',
        level: 2,
        prompt:
          '在本单元实验的程序里，add 执行 `movl 0x8(%ebp), %edx` 时，读取的是模拟内存中哪个地址处的 4 字节？（十六进制）',
        answer: '0x1064',
        accepted: ['0x1064', '4196'],
        unit: '字节地址（模拟内存 0x1000–0x107F）',
        hints: [
          'caller 的 EBP = 0x107C，subl $24 后 ESP = 0x1064；`call add` 压返回地址后 ESP = 0x1060。',
          'add 的 `pushl %ebp` 之后 ESP = 0x105C，这就是 add 的 EBP。',
        ],
        solution: [
          'caller：EBP = 0x107C，`subl $24, %esp` 后 ESP = 0x1064，实参 x = 125 写在 (%esp) = 0x1064。',
          '`call add` 压返回地址：ESP = 0x1060；add 的 `pushl %ebp`：ESP = 0x105C，`movl %esp, %ebp` 后 EBP = 0x105C。',
          'add 的 R[ebp]+8 = 0x105C + 8 = 0x1064，正是 caller 写入实参 x 的那一格。',
          '所以读的是 0x1064 处的 4 字节（值 125）。',
        ],
        keyStep: 'caller 的 R[ebp]−24 就是 add 的 R[ebp]+8',
        replay: { labId: 'lab-4-1-2-callstack', step: 14 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-2-x3',
        kind: 'choice',
        level: 3,
        prompt:
          '某函数里先后用两种写法定义了同一个 256 元素的数组：写法一 `INDEX rec_idx[256];`，写法二 `static INDEX rec_idx[256];`。这两种写法下 rec_idx 分别存放在进程虚存空间中的何处？',
        options: [
          { label: 'A', text: '两种写法都在栈区，只是生存期不同' },
          { label: 'B', text: '写法一在栈区（调用它的那个过程的栈帧中）；写法二在可读可写数据段（静态数据区）' },
          { label: 'C', text: '写法一在可读可写数据段；写法二在栈区' },
          { label: 'D', text: '两种写法都在可读可写数据段，static 只影响名字作用域' },
        ],
        answer: 'B',
        hints: [
          '非静态局部变量是通过执行指令动态、自动地在栈中分配、并在函数执行结束时释放的。',
          '静态变量（包括局部静态变量）分配在静态数据区，而不是栈中。',
          '数组属于复杂数据类型，非静态局部数组只能在栈中分配。',
        ],
        solution: [
          '写法一是非静态局部数组：它随过程调用在栈帧中分配，函数返回后空间被全部释放，因此位于栈区、在调用它的那个过程的栈帧中。',
          '写法二是局部静态数组：虽然名字作用域仍在函数内，但存储位置是静态数据区（可读可写数据段），在整个程序运行期间一直占据固定存储单元。',
          '选 B。A 错在把静态局部数组也说成在栈上；C 把两者对调；D 错在把非静态局部数组说成在数据段。',
        ],
        keyStep: '非静态局部 → 栈帧；静态（全局 / 局部）→ 静态数据区',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-2-x4',
        kind: 'judge',
        level: 2,
        prompt: '判断：函数内的 static 局部变量在函数执行结束时其存储空间被释放，下次进入函数时重新分配。',
        answer: 'false',
        hints: [
          '静态变量（包括局部静态变量）分配在静态数据区，而不是分配在栈中。',
          '这些变量在整个程序运行期间一直占据着固定的存储单元。',
        ],
        solution: [
          '静态变量分配在静态数据区，具有「全局生存期」，在整个程序运行期间一直占据固定的存储单元。',
          '函数返回时只释放栈帧，静态数据区不受影响，所以「存储空间被释放、下次重新分配」不成立。',
          '判错。static 改变的是存储位置与生存期，不是名字作用域——该变量的作用域仍然只在函数内部。',
        ],
        keyStep: 'static 局部变量：作用域在函数内，生存期是全局',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-1-2-c1',
          front: 'C 语言里的 auto 变量是什么？它为什么叫「自动」？',
          back: 'auto 变量就是函数内的非静态局部变量。它是通过执行指令而动态、自动地在栈中分配、并在函数执行结束时释放的，所以其作用域仅限于函数内部，且具有的仅是「局部生存期」。',
          oneLine: 'auto 变量 = 函数内非静态局部变量，栈中动态分配、函数返回即释放。',
          tags: ['4.1.2', '生存期'],
          source: { tag: 'textbook', page: 649 },
        },
        {
          id: 'u-4-1-2-c2',
          front: '哪些 C 变量分配在静态数据区？它们有什么共同点？',
          back: '外部（全局）变量和静态变量（包括全局静态变量和局部静态变量）都分配在静态数据区，而不是分配在栈中；它们在整个程序运行期间一直占据着固定的存储单元，具有「全局生存期」。栈区、堆区、静态数据区、只读数据区和代码区的划分也可由 ABI 规范规定。',
          oneLine: '全局变量与静态变量（含局部静态）在静态数据区，全局生存期。',
          tags: ['4.1.2', '存储位置'],
          source: { tag: 'textbook', page: 649 },
        },
        {
          id: 'u-4-1-2-c3',
          front: '两个函数里有同名变量，为什么不会互相干扰？',
          back: '同名 auto 变量实际占用的是各自栈帧中的空间，同名静态局部变量占用静态数据区。变量名虽相同但实际占用的存储单元不同——它们分别存放在不同的栈帧中，或者一个在栈中、另一个在静态数据区中。',
          oneLine: '名字相同不等于存储单元相同；判据看实际占用的存储单元。',
          tags: ['4.1.2', '作用域'],
          source: { tag: 'textbook', page: 649 },
        },
        {
          id: 'u-4-1-2-c4',
          front: 'leave 指令等价于哪两条指令？执行完 leave 后 ESP 指向哪里？',
          back: 'leave 等价于 `movl %ebp, %esp` + `popl %ebp`。第一条使 ESP 指向当前 EBP 的位置（释放本过程栈帧），第二条使 EBP 恢复为调用者的旧值，并使 ESP 指向返回地址。因此执行完 leave 后，ret 就能从 ESP 所指处取返回地址。编译器也可通过 pop 指令和对 ESP 内容做加法来退栈，不一定用 leave。',
          oneLine: 'leave ≡ movl %ebp,%esp + popl %ebp；执行后 ESP 指向返回地址。',
          tags: ['4.1.2', '指令'],
          source: { tag: 'textbook', page: 651 },
        },
        {
          id: 'u-4-1-2-c5',
          front: '什么是叶子过程？它的栈帧里要保存什么？',
          back: '叶子过程是被调用过程并且不再调用其他过程。它没有入口参数和返回地址要保存，因此在其栈帧中除了需要保存 EBP 以外，无须保留其他任何信息（前提是它也没用到被调用者保存寄存器、没有局部变量）。教材 p652 的 add 就是这样的叶子过程：准备阶段只有 push %ebp / mov %esp,%ebp。',
          oneLine: '叶子过程 = 不再调用别人的被调用过程，栈帧里只存旧 EBP。',
          tags: ['4.1.2', '栈帧'],
          source: { tag: 'textbook', page: 652 },
        },
        {
          id: 'u-4-1-2-c6',
          front: 'GCC 对函数栈帧大小有什么规定？为什么？',
          back: 'GCC 为保证 x86 架构中数据的严格对齐，规定每个函数的栈帧大小必须是 16 字节的倍数。因此即使局部变量与实参没占满，编译器也会留出未使用的填充字节——教材 p650 的 caller 栈帧 4 + 24 + 4 = 32 字节，其中就浪费了 4 字节。',
          oneLine: '栈帧大小必须是 16 字节的倍数，不足就补填充。',
          tags: ['4.1.2', '对齐'],
          source: { tag: 'textbook', page: 650 },
        },
      ],
    },
  ],
};

export default content;
