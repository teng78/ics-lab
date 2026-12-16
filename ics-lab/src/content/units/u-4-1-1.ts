import type { UnitContent } from '../types';

/**
 * 4.1.1 IA-32 的过程调用约定（教材 PDF p647–p649）。
 * 第一个 block 是考点速览；图 4.1 按教材图面重绘为 SVG（不含外层 <svg>）。
 */
const stackFramesSvg = `
<defs>
  <marker id="arw41" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
</defs>
<g font-size="10" fill="#0f172a">
  <rect x="30" y="24" width="150" height="20" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="98" y="38">⋮</text>
  <rect x="30" y="44" width="150" height="48" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="40" y="62">调用者保存寄存器</text>
  <text x="46" y="76">（必要时）</text>
  <rect x="30" y="92" width="150" height="58" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="90" y="110">参数 n</text>
  <text x="98" y="124">⋮</text>
  <text x="90" y="140">参数 1</text>
  <rect x="30" y="150" width="150" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="86" y="168">返回地址</text>
  <rect x="30" y="178" width="150" height="104" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="98" y="236">⋮</text>

  <rect x="250" y="24" width="150" height="20" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="318" y="38">⋮</text>
  <rect x="250" y="44" width="150" height="48" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="260" y="62">调用者保存寄存器</text>
  <text x="266" y="76">（必要时）</text>
  <rect x="250" y="92" width="150" height="58" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="310" y="110">参数 n</text>
  <text x="318" y="124">⋮</text>
  <text x="310" y="140">参数 1</text>
  <rect x="250" y="150" width="150" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="306" y="168">返回地址</text>
  <rect x="250" y="178" width="150" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="292" y="196">EBP 的旧值</text>
  <rect x="250" y="206" width="150" height="48" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="260" y="224">被调用者保存寄存器</text>
  <text x="266" y="238">（存在时）</text>
  <rect x="250" y="254" width="150" height="28" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="282" y="272">非静态局部变量</text>
  <rect x="250" y="282" width="150" height="20" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="318" y="296">⋮</text>

  <rect x="470" y="24" width="150" height="20" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="538" y="38">⋮</text>
  <rect x="470" y="44" width="150" height="48" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="480" y="62">调用者保存寄存器</text>
  <text x="486" y="76">（必要时）</text>
  <rect x="470" y="92" width="150" height="58" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="530" y="110">参数 n</text>
  <text x="538" y="124">⋮</text>
  <text x="530" y="140">参数 1</text>
  <rect x="470" y="150" width="150" height="28" fill="#fef3c7" stroke="#94a3b8"></rect>
  <text x="526" y="168">返回地址</text>
  <rect x="470" y="178" width="150" height="104" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="538" y="236">⋮</text>
</g>
<g stroke="#475569" stroke-width="1.4" fill="none">
  <line x1="186" y1="178" x2="186" y2="30" marker-start="url(#arw41)" marker-end="url(#arw41)"></line>
  <line x1="406" y1="178" x2="406" y2="30" marker-start="url(#arw41)" marker-end="url(#arw41)"></line>
  <line x1="406" y1="282" x2="406" y2="178" marker-start="url(#arw41)" marker-end="url(#arw41)"></line>
  <line x1="626" y1="178" x2="626" y2="30" marker-start="url(#arw41)" marker-end="url(#arw41)"></line>
</g>
<g font-size="10" fill="#334155">
  <text x="190" y="34">高地址</text>
  <text x="190" y="296">低地址</text>
  <text x="410" y="34">高地址</text>
  <text x="410" y="296">低地址</text>
  <text x="630" y="34">高地址</text>
  <text x="630" y="296">低地址</text>
  <text x="192" y="100">调用过程栈帧</text>
  <text x="412" y="100">调用过程栈帧</text>
  <text x="412" y="240">当前栈帧</text>
  <text x="632" y="100">调用过程栈帧</text>
</g>
<g stroke="#0f172a" stroke-width="2.2">
  <line x1="24" y1="178" x2="186" y2="178"></line>
  <line x1="244" y1="178" x2="406" y2="178"></line>
  <line x1="244" y1="282" x2="406" y2="282"></line>
  <line x1="464" y1="178" x2="626" y2="178"></line>
</g>
<g stroke="#dc2626" stroke-width="1.4" fill="none">
  <line x1="2" y1="178" x2="24" y2="178" marker-end="url(#arw41)"></line>
  <line x1="214" y1="192" x2="244" y2="192" marker-end="url(#arw41)"></line>
  <line x1="214" y1="282" x2="244" y2="282" marker-end="url(#arw41)"></line>
  <line x1="442" y1="178" x2="464" y2="178" marker-end="url(#arw41)"></line>
</g>
<g font-size="10" fill="#dc2626">
  <text x="0" y="181">ESP</text>
  <text x="212" y="195">EBP</text>
  <text x="212" y="285">ESP</text>
  <text x="440" y="181">ESP</text>
</g>
<g font-size="10" fill="#334155">
  <text x="30" y="316">a）过程 Q 被调用前</text>
  <text x="250" y="316">b）过程 Q 执行中</text>
  <text x="470" y="316">c）返回到过程 P 时</text>
</g>
`;

const content: UnitContent = {
  unitId: 'u-4-1-1',
  contentVersion: 1,
  opening:
    'P 调用 Q，Q 在过程体里把 EAX 改成了别的值——回到 P 之后，EAX 还是原来那个值吗？参数 1 到底在 R[ebp]+8 还是 R[ebp]+4？',
  source: { tag: 'textbook', page: 647, bookRef: '4.1.1 IA-32的过程调用约定' },
  requires: ['u-3-2-3', 'u-3-3-4'],
  terms: [
    { zh: '过程', en: 'procedure', aliases: ['子程序', '函数'] },
    { zh: '调用约定', en: 'calling convention', aliases: ['调用接口约定'] },
    { zh: '应用程序二进制接口', en: 'ABI', aliases: ['Application Binary Interface'] },
    { zh: '调用者', en: 'caller' },
    { zh: '被调用者', en: 'callee' },
    { zh: '现场', en: 'context', aliases: ['通用寄存器内容'] },
    { zh: '调用者保存寄存器', en: 'caller saved register', aliases: ['调用者保存'] },
    { zh: '被调用者保存寄存器', en: 'callee saved register', aliases: ['被调用者保存'] },
    { zh: '准备阶段', en: 'prologue', aliases: ['序言'] },
    { zh: '结束阶段', en: 'epilogue', aliases: ['尾声'] },
    { zh: '过程体', en: 'procedure body', aliases: ['函数体'] },
    { zh: '栈帧', en: 'stack frame' },
    { zh: '帧指针寄存器', en: 'frame pointer register', aliases: ['EBP'] },
    { zh: '栈指针寄存器', en: 'stack pointer register', aliases: ['ESP'] },
    { zh: '返回地址', en: 'return address' },
    { zh: '入口参数', en: 'entry parameter', aliases: ['实参'] },
    { zh: '非静态局部变量', en: 'auto variable', aliases: ['auto 变量', '自动变量'] },
    { zh: '叶子过程', en: 'leaf procedure' },
    { zh: '嵌套调用', en: 'nested call' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '见到「画栈帧 / 填栈帧」→ 先定两个指针：EBP 指向保存的旧 EBP 那一格（帧底，高地址端），ESP 指向当前帧最低地址（帧顶）；栈从高地址向低地址增长。',
        '见到「R[ebp]+k 是谁」→ 固定顺序：R[ebp]+0 = 保存的旧 EBP，R[ebp]+4 = 返回地址，R[ebp]+8 = 参数 1，R[ebp]+12 = 参数 2，R[ebp]+16 = 参数 3，依此类推；负位移（-4、-8、-12…）是本过程的非静态局部变量。',
        '见到「参数压栈顺序」→ 先右后左：最右实参压得最晚、落在最低地址，所以参数 1 在 R[ebp]+8。',
        '见到「参数类型是 char / unsigned char / short / unsigned short」→ 栈中仍占 4 字节：i386 System V ABI 规定栈中参数按 4 字节对齐，使入口参数地址总是 4 的倍数。',
        '见到「哪些寄存器由谁保存」→ EAX、ECX、EDX 是调用者保存寄存器，Q 可直接用、不必压栈；EBX、ESI、EDI 是被调用者保存寄存器，Q 必须先压栈再用、返回前恢复。',
        '见到「整数返回值在哪」→ EAX；见到「EBP / ESP 的角色」→ EBP 帧指针（指向栈帧底部），ESP 栈指针（指向栈帧顶部），过程执行中 ESP 动态移动、EBP 固定不变。',
        '易错：把参数 1 写成 R[ebp]+4——那一格是返回地址。',
        '易错：把「栈帧底部 / 顶部」与「高 / 低地址」对应反：教材里 EBP 指向栈帧底部，ESP 指向栈帧顶部，栈向低地址增长，所以 ESP 在低地址一侧。',
        '易错：以为 P 的一切寄存器都会被 Q 保护。调用者保存寄存器（EAX、ECX、EDX）由 P 自己在 call 之前保存，Q 不负责。',
      ],
      source: { tag: 'textbook', page: 647, bookRef: '4.1.1 IA-32的过程调用约定' },
    },
    {
      kind: 'p',
      text: '把程序拆成模块后，编译器对每个模块分别编译，模块之间必须遵守同一套调用接口约定（由 ABI 规范定义、由编译器强制执行），汇编程序员也必须照办。约定覆盖三件事：寄存器怎么用、栈帧怎么建、参数怎么传。下面先把这套约定拆成 6 个执行步骤，再用一台教学机逐步验证。',
      source: { tag: 'supplement', page: 647, note: '本站开场，概念依据教材 p647' },
    },
    {
      kind: 'definition',
      id: 'def-calling-convention',
      label: '定义 4.1.1-1 调用约定',
      text: '将程序分成若干模块后，编译器对每个模块分别进行编译。为了彼此统一，编译的模块代码之间必须遵循一些调用接口约定，这些约定称为调用约定（calling convention），具体由 ABI 规范定义，由编译器强制执行。汇编语言程序员也必须按照这些约定执行，包括寄存器的使用、栈帧的建立和参数传递等。',
      counterexample:
        '调用约定不是「编译器随便选的优化」：同一个函数如果被按不同约定编译的模块调用，入口参数的位置就对不上。教材同时指出，有些指令系统（如 RISC-V、ARM、MIPS）把返回地址放进专门的返回地址寄存器而不是压栈，这正是不同约定 / 不同 ISA 的差别。',
      source: { tag: 'textbook', page: 647 },
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        'P 将入口参数（实参）放到 Q 能访问到的地方。',
        'P 将返回地址存到特定的地方，然后将控制转移到 Q。',
        'Q 保存 P 的现场，并为自己的非静态局部变量分配空间。',
        '执行 Q 的过程体（函数体）。',
        'Q 恢复 P 的现场，并释放所占的栈空间。',
        'Q 取出返回地址，将控制转移到 P。',
      ],
      source: { tag: 'textbook', page: 647 },
    },
    {
      kind: 'p',
      text: '第①、②步在调用过程 P 中完成，其中第②步由 CALL 指令实现。第③～⑥步都在被调用过程 Q 中完成：第③步（执行过程体之前）称为准备阶段，用于保存 P 的现场并为 Q 的非静态局部变量分配空间；第⑤步（执行过程体之后）称为结束阶段，用于恢复 P 的现场并释放 Q 所占的栈空间；第⑥步通过执行 RET 指令返回 P。若 Q 还有嵌套调用，则在 Q 的过程体和被 Q 调用的过程中又会出现同样的 6 步。',
      source: { tag: 'textbook', page: 647 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '为什么必须有现场保存',
      text: '每个处理器只有一套通用寄存器，通用寄存器是所有过程共享的资源。从调用过程跳到被调用过程时，原来在通用寄存器里存放的调用过程的内容不能因为被调用过程要使用这些寄存器而被破坏掉，因此被调用过程在使用这些寄存器之前要在准备阶段把它们保存到栈中，结束阶段再从栈里写回寄存器，回到调用过程后寄存器中存放的还是调用过程中的值。并不是所有通用寄存器内容都由被调用过程保存，而是调用过程和被调用过程各保存一部分，这由 ABI 的寄存器使用约定规定。',
      source: { tag: 'textbook', page: 648 },
    },
    {
      kind: 'table',
      caption: '表 4.1.1-1 i386 System V ABI 的寄存器使用约定',
      head: ['寄存器', '角色', '谁负责保存', '说明'],
      rows: [
        ['EAX、ECX、EDX', '调用者保存寄存器（caller saved）', '调用者 P', 'Q 可以直接使用这三个寄存器，不用把它们保存到栈中；若 P 在从 Q 返回后还要用它们，P 应在转到 Q 之前先保存、从 Q 返回后先恢复再使用'],
        ['EBX、ESI、EDI', '被调用者保存寄存器（callee saved）', '被调用者 Q', 'Q 必须先将它们保存到栈中再使用它们，并在返回 P 之前先恢复'],
        ['EBP', '帧指针寄存器', '—', '指向当前栈帧的底部；过程内对栈中信息的访问大多通过 EBP 进行，通常把 EBP 作为基址寄存器使用'],
        ['ESP', '栈指针寄存器', '—', '指向当前栈帧的顶部；过程执行中不断有数据入栈，ESP 动态移动'],
        ['EAX', '返回值寄存器', '—', '函数返回的整数类型参数存放在 EAX 寄存器中'],
      ],
      note: '硬件对寄存器的用法几乎没有任何规定；约定是为了让机器级程序员、编译器和库函数按统一规则处理共享的寄存器资源。',
      source: { tag: 'textbook', page: 648 },
    },
    {
      kind: 'definition',
      id: 'def-stack-frame',
      label: '定义 4.1.1-2 栈、栈帧与当前栈帧',
      text: 'IA-32 使用栈支持过程的嵌套调用，过程的入口参数、返回地址、通用寄存器内容、被调用过程中的非静态局部变量等都会被压栈。IA-32 中可通过执行 MOV、PUSH 和 POP 指令存取栈中的元素，用 ESP 寄存器指示栈顶，栈从高地址向低地址增长。每个过程都有自己的栈区，称为栈帧（stack frame），因此一个栈由若干栈帧组成，每个栈帧用专门的帧指针寄存器 EBP 指定起始位置。因而当前栈帧的范围在 EBP 和 ESP 指向区域之间。过程执行时栈指针会动态移动，而帧指针固定不变；用固定的帧指针访问变量比用变化的栈指针更方便、也不易出错。',
      counterexample:
        '栈帧不是「一块固定大小的内存块」：Q 压栈 / 退栈时 ESP 一直在动，只有 EBP 不动。所以「变量相对谁定位」要看清楚——局部变量与入口参数都相对 EBP 定位，而不是相对 ESP。',
      figure: {
        id: 'fig-4-1',
        caption: '图 4.1 IA-32 中过程调用时栈和栈帧的变化（按教材图面重绘）',
        viewBox: '0 0 680 326',
        svg: stackFramesSvg,
        alt: '三个竖直的栈示意图，自左到右为 a）过程 Q 被调用前、b）过程 Q 执行中、c）返回到过程 P 时。三幅图自上而下都依次是：省略号、调用者保存寄存器（必要时）、参数 n、省略号、参数 1、返回地址；每幅图右侧各有一条双箭头竖线标出「调用过程栈帧」的范围，顶端标「高地址」、底端标「低地址」。a）中 ESP 箭头指向「返回地址」一格的下沿，这一行同时用粗线标出，是「调用过程栈帧」的下边界。b）在「返回地址」之下多出「EBP 的旧值」「被调用者保存寄存器（存在时）」「非静态局部变量」三格：EBP 箭头指向「EBP 的旧值」这一格，ESP 箭头指向「非静态局部变量」一格的下沿；「返回地址」与「EBP 的旧值」之间的分界线用粗线标出，其上方的双箭头标「调用过程栈帧」、下方的双箭头标「当前栈帧」。c）与 a）相同，ESP 箭头重新指回「返回地址」一格的下沿。',
      },
      source: { tag: 'textbook', page: 649, bookRef: '图 4.1' },
    },
    {
      kind: 'list',
      items: [
        '在 P 中遇到一个函数调用（被调用函数为 Q）时：P 先确定是否需要把某些调用者保存寄存器（EAX、ECX、EDX）保存到自己的栈帧中；再把入口参数按顺序保存到栈帧中，参数压栈顺序是先右后左；最后执行 CALL 指令，先把返回地址保存到栈帧中，然后转去执行被调用过程 Q。',
        '在被调用函数 Q 的准备阶段：Q 先把 EBP 内容保存到栈帧中并设置 EBP 指向它（EBP 指向当前栈帧底部）；再根据需要确定是否把被调用者保存寄存器（EBX、ESI、EDI）保存到栈帧中；最后在栈中为 Q 的非静态局部变量分配空间。简单变量若有空闲通用寄存器，编译器会把寄存器分配给局部变量；数组、结构体等复杂类型变量只能在栈中分配。',
        '在 Q 过程的结束阶段：恢复被调用者保存寄存器和 EBP 的值，并使 ESP 指向返回地址所在位置，栈中状态回到开始执行 Q 时的状态；这时执行 RET 指令便能取出返回地址，回到过程 P 继续执行。',
      ],
      source: { tag: 'textbook', page: 649 },
    },
    {
      kind: 'formula',
      tex: '\\text{参数 }k\\text{ 的地址} = R[\\text{ebp}] + 8 + 4\\times(k-1)\\quad(k=1,2,3,\\dots)',
      label: 'IA-32 入口参数在 Q 栈帧中的位置（参数按 4 字节对齐）',
      source: { tag: 'textbook', page: 649 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '参数为什么总是占 4 字节',
      text: 'i386 System V ABI 规定栈中参数按 4 字节对齐，因此若参数类型为 char、unsigned char、short、unsigned short，其空间也占 4 字节，使入口参数的地址总是 4 的倍数。所以在 Q 的过程体执行时，参数 1 的地址总是 R[ebp]+8，参数 2 总是 R[ebp]+12，参数 3 总是 R[ebp]+16，依此类推——不会出现「char 型参数只占 1 字节、参数 2 紧跟其后」这种排法。',
      source: { tag: 'textbook', page: 649 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '一个过程的机器级代码固定由三部分组成：准备阶段、过程体、结束阶段（本站按教材 p647–p649 的步骤整理，原书未给统一的骨架代码）',
      lines: [
        'Q:',
        '    pushl %ebp              # 准备阶段①：保存调用者的 EBP',
        '    movl  %esp, %ebp        # 准备阶段②：EBP 指向当前栈帧底部',
        '    pushl %ebx              # 准备阶段③：按需保存被调用者保存寄存器',
        '    subl  $N, %esp          # 准备阶段④：为非静态局部变量分配空间',
        '    ...                     # 过程体：参数从 8(%ebp)、12(%ebp) 取，结果放进 EAX',
        '    addl  $N, %esp          # 结束阶段①：释放局部变量区',
        '    popl  %ebx              # 结束阶段②：恢复被调用者保存寄存器',
        '    popl  %ebp              # 结束阶段③：恢复调用者的 EBP，ESP 指向返回地址',
        '    ret                     # 取出返回地址，控制转移回 P',
      ],
      source: { tag: 'supplement', page: 648, note: '骨架代码为本站按教材 p647–p649 的准备 / 结束阶段描述整理，原书示例见 4.1.2' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-1-1-callstack',
        kind: 'call-stack',
        title: '现场与栈帧：Q 改过的寄存器，回到 P 还对吗？',
        question:
          '先预测每一步会改哪些寄存器、ESP / EBP 变成多少，再执行。重点看三件事：call 压进去的「返回地址」是多少；入口参数落在 R[ebp]+几；Q 返回后 EBX 是否还是 0x1234。',
        tasks: [
          '第 1–3 步：P 的准备阶段做完后，EBP 与 ESP 各是多少？P 的栈帧从哪一格到哪一格？',
          '第 4–6 步：入口参数 7 被写到了哪个地址？此时它相对 P 的 EBP 是多少？',
          '第 7–8 步：call 展开成两条指令。压栈的「返回地址」是多少？它指的是哪一行？',
          '第 9–11 步：Q 的准备阶段。EBP 现在指向哪一格？EBX 的旧值被压到了哪里？',
          '第 12 步：`movl 8(%ebp), %ebx` 读的是哪个地址？为什么不是 4(%ebp)？',
          '第 13 步：`leal` 执行的是加法还是访存？',
          '第 14–17 步：Q 的结束阶段与 ret。EBX、EBP、ESP 分别恢复成什么？栈帧深度怎么变？',
          '第 18–21 步：P 拿到的 EAX 是多少？P 的 leave 之后 ESP 回到哪里？最后那条 `jmp .done` 做了什么？',
          '把 Q 里的 `pushl %ebx` 与 `popl %ebx` 两条指令删掉重跑一遍，看 P 回来后 EBX 变成了什么。',
          '把 P 里的 `subl $8, %esp` 改成 `subl $4, %esp`，观察入口参数被写到了哪里、会不会覆盖 x。',
        ],
        params: {
          program: [
            'P:',
            '  pushl %ebp',
            '  movl  %esp, %ebp',
            '  subl  $8, %esp',
            '  movl  $7, -4(%ebp)',
            '  movl  -4(%ebp), %eax',
            '  movl  %eax, (%esp)',
            '  call  Q',
            '  movl  %eax, -8(%ebp)',
            '  leave',
            '  jmp   .done',
            'Q:',
            '  pushl %ebp',
            '  movl  %esp, %ebp',
            '  pushl %ebx',
            '  movl  8(%ebp), %ebx',
            '  leal  (%ebx,%ebx,1), %eax',
            '  popl  %ebx',
            '  popl  %ebp',
            '  ret',
            '.done:',
          ],
          registers: { ESP: 0x1080, EBP: 0x1080, EBX: 0x1234 },
          memory: { base: 0x1000, size: 128 },
          abi: 'ia32',
        },
        notes: [
          '教学机：IA-32、AT&T 语法、小端序、32 位操作数；模拟内存是 0x1000 起的 128 字节（0x1000–0x107F），ESP 初值 0x1080，栈向低地址增长。',
          '教学约定：指令地址 = 行下标（0 基）。因此 call 压栈的「返回地址」= call 之后第一条可执行行的行下标，界面同时给出十六进制与十进制；真实 IA-32 上返回地址是代码段内的字节地址，这里用行下标代替以便逐行对照。',
          'call 展开为 `pushl $返回地址` + `jmp 目标标号`；ret 展开为 `leal 4(%esp), %esp` + `jmp 返回处`；leave 展开为 `movl %ebp, %esp` + `popl %ebp`。展开后的每一条都是教学机的一次真实单步，界面逐条显示，不合并。',
          '本实验 abi = \'ia32\'，逐步执行；同一实验组件的 AMD64 模式只做调用约定对照、界面明示「未逐步执行」（教材 4.1.6），本单元不涉及。',
          '程序里的 P 是最外层过程，末尾没有 ret：教学机在没有活动调用时执行 ret 会报错并停在当前步。P 的 leave 之后必须用 `jmp .done` 显式跳到程序末尾——否则控制流会顺着行号落进后面的 Q，把 Q 再执行一遍；`.done:` 是纯标号行、不可执行，程序到此自然结束。',
          '只实现本单元用到的指令子集（mov / lea / add / sub / cmp / push / pop / call / ret / leave / jmp / jcc）；不支持的指令会明确提示，不会静默跳过。越出模拟内存的访问会报错并停在当前步。',
        ],
        source: {
          tag: 'supplement',
          page: 648,
          note: '程序为本站按教材 p647–p649 的 6 个执行步骤自拟的教学示例（原书 4.1.1 只给步骤、寄存器约定与图 4.1），用来说明现场保存与入口参数位置',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-1-1-frame',
      label: '例 4.1.1-1 由 P 的 ESP 推出 Q 栈帧里每一格是什么',
      text: '在实验程序中，执行 `call Q` 之前 P 的 ESP = 0x1074，且 M[0x1074] = 7（入口参数）。Q 的准备阶段是 `pushl %ebp`、`movl %esp, %ebp`、`pushl %ebx`。求 Q 过程体执行时 R[ebp]+0、R[ebp]+4、R[ebp]+8、R[ebp]-4 四格各存什么，ESP 是多少。',
      steps: [
        'call 之前：ESP = 0x1074，M[0x1074] = 7（入口参数），M[0x1078] = 7（局部变量 x，在 P 的 EBP-4）。',
        '`call Q` 先压返回地址：ESP ← 0x1070，M[0x1070] = 8（行下标 8，即 `call Q` 之后第一条可执行行 `movl %eax, -8(%ebp)`）。',
        'Q 的 `pushl %ebp`：ESP ← 0x106C，M[0x106C] = 0x107C（P 的 EBP）。',
        '`movl %esp, %ebp`：EBP = 0x106C，EBP 指向保存的旧 EBP 那一格。',
        '`pushl %ebx`：ESP ← 0x1068，M[0x1068] = 0x1234（EBX 的旧值）。',
        '于是 Q 里：R[ebp]+0 = 0x106C 存旧 EBP 0x107C；R[ebp]+4 = 0x1070 存返回地址 8；R[ebp]+8 = 0x1074 存入口参数 7；R[ebp]-4 = 0x1068 存保存的 EBX 0x1234；ESP = 0x1068 = EBP-4。',
        '对照实验第 12 步：`movl 8(%ebp), %ebx` 读 0x1074 得 7；第 13 步 `leal (%ebx,%ebx,1), %eax` 不访存，EAX = 14。',
      ],
      marks: [
        'R[ebp]+4 是返回地址，参数 1 在 R[ebp]+8——这是本节最常见的失分点。',
        '被调用者保存寄存器 EBX 压在 EBP 之下（负位移一侧），入口参数在 EBP 之上（正位移一侧）。',
        '返回地址这里是行下标 8，不是真实机器上的字节地址；这是教学机的约定，答题时按题面给的地址体系写。',
      ],
      source: { tag: 'supplement', page: 649, note: '算例取自本单元实验程序的初态，偏移关系依据教材图 4.1 与 p649 的参数地址说明' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：画栈帧 / 填栈帧',
      items: [
        '见到「给出 C 源程序 + 反汇编，要求画出某函数栈帧并用 EBP、ESP 标出底部和顶部」→ 先读序言三条指令（push %ebp、mov %esp,%ebp、sub 立即数,%esp）定出 EBP 与 ESP → 第一步先写「EBP 指向保存的旧 EBP，ESP = EBP − 局部空间」。',
        '见到「要求标出入口参数 / 返回地址的位置」→ 按固定顺序自上而下排：返回地址（EBP+4）→ 保存的旧 EBP（EBP+0）→ 局部变量（EBP−4、−8、−12…）→ ESP；入口参数在 EBP+8、EBP+12。',
        '见到「要求标出局部变量 i / swapped / temp 的位置」→ 找对该偏移被反复读写的指令（如 -0x4(%ebp)）→ 第一步把偏移与变量名对上，再按写入宽度判断成员字节数。',
        '见到「要求标出 EBP 旧值之外还保存了哪些寄存器」→ 看序言里有没有 push %ecx / push %ebx 之类的指令 → 第一步把它们标成「被保存的寄存器」，不要当成局部变量。',
        '见到「main 调用 fun，要求画出两个栈帧」→ 两个栈帧的边界在「EBP 的旧值」那一格：入口参数与返回地址属于调用者（main）的栈帧，旧 EBP 及以下属于被调用者（fun）的栈帧。',
        '见到「整数返回值存放在哪里」→ EAX（16 位用 AX、8 位用 AL/AH）；见到「浮点返回值」→ 教材本题用的是 x87 浮点寄存器栈顶 ST0，不要答 EAX。',
        '见到「给出一段指令，问 EAX 里是入口参数还是局部变量」→ 看取数指令的位移：0x8(%ebp) 是第一个入口参数，-0x4(%ebp) 之类才是局部变量。',
      ],
      intermediates: [
        'ESP 的净变化 = 每条 push 的 −4 + 每条 pop 的 +4 + 每条 sub / add 立即数；连续两条 sub 要分别累计，不能合并成一次。',
        '被调用者的帧指针关系：EBP_g = EBP_m −（调用者 push 的字节数 + 两次 sub 的字节数 + 实参个数 × 4 + 4），最后的 +4 是 call 压入的返回地址。',
        '实参与形参对号：IA-32 实参自右向左压栈，最右实参地址最低；所以被调用者 EBP+8 对应最左形参。',
        '参数位宽：栈中参数一律按 4 字节对齐，char / short 形参也占 4 字节。',
      ],
      pitfalls: [
        '把参数 1 写成 4(%ebp)（那是返回地址）。',
        '把 EBP 画在栈顶、ESP 画在栈底（IA-32 栈向低地址增长，ESP 在低地址端）。',
        '漏掉序言里 push %ecx / push %ebx 占掉的格子，或把它们当成局部变量。',
        '把两次 sub 合并成一次，导致局部变量与实参位置整体错位。',
        '把 key / idx 之类的两个实参位置对调（后压的在更低地址）。',
        '把 char 型局部变量画成 4 字节。',
      ],
      verify: [
        '回代检查：call 返回后 ESP 应回到 call 之前的值；若题目给出的后续指令里有 add 0x10,%esp 之类的退栈指令，用它验证你算出的 ESP。',
        '反查：被调用者里取形参的指令位移（8(%ebp)、0xc(%ebp)）应与你标出的实参位置一致；恢复寄存器的指令（mov -0x4(%ebp),%ecx）应与你标出的保存位置一致。',
        '格子数自检：sub 立即数给出的总字节数 = 各局部变量字节数之和 + 未用填充；栈帧总大小按教材说明还要考虑对齐（GCC 要求栈帧大小是 16 字节的倍数）。',
      ],
      refs: [
        'pp-2013ji-Q4-1',
        'pp-2014ji-Q2-3',
        'pp-2014ji-Q2-5',
        'pp-2015ji-Q6-1',
        'pp-2017ji-Q6-1',
        'pp-2017ji-Q8-2',
        'pp-2017ji-Q8-3',
        'pp-2018ji-Q2-2',
        'pp-2018ji-Q3-1',
        'pp-2018ji-Q4-1',
        'pp-2021-Q1-1',
        'pp-2023a-Q1-3',
      ],
      source: { tag: 'exam', note: 'refs 为 ics-lab/src/content/papers/data 中真实存在的 questionId / subId；题面要点见各卷对应小问的 prompt 与 analysis' },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-1-x1',
        kind: 'choice',
        level: 1,
        prompt:
          'P 调用 Q 之前把 ECX 当循环计数器用；Q 在过程体里直接改写了 ECX，没有保存也没有恢复。Q 返回后 P 再读 ECX，会得到什么？',
        options: [
          { label: 'A', text: '调用前的原值，因为被调用过程一定会在准备阶段保存全部通用寄存器' },
          { label: 'B', text: 'Q 改写后的值：ECX 属于调用者保存寄存器，Q 可以直接使用而不必保存，P 必须自己在 call 之前保存' },
          { label: 'C', text: '0，因为 Q 的结束阶段会把所有寄存器清零' },
          { label: 'D', text: '返回地址，因为 ret 会把返回地址留在 ECX 里' },
        ],
        answer: 'B',
        hints: [
          'i386 System V ABI 把 EAX、ECX、EDX 划为调用者保存寄存器。',
          '「Q 可以直接使用这三个寄存器，不用将它们保存到栈中」——这句话的含义是保存责任在 P 身上。',
        ],
        solution: [
          'ECX 是调用者保存寄存器（caller saved），Q 可以直接使用、不必压栈。',
          '因此若 P 在从 Q 返回后还要用 ECX，P 应在转到 Q 之前先保存它，并在从 Q 返回后先恢复再使用。',
          '题目里 P 没有保存，所以读到的是 Q 改写后的值。选 B。',
        ],
        keyStep: '调用者保存寄存器的保存责任在调用者',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-1-x2',
        kind: 'numeric',
        level: 2,
        prompt:
          '在本单元实验的程序里，Q 执行 `movl 8(%ebp), %ebx` 时，读取的是模拟内存中哪个地址处的 4 字节？（十六进制）',
        answer: '0x1074',
        accepted: ['0x1074', '4212'],
        unit: '字节地址（模拟内存 0x1000–0x107F）',
        hints: [
          '先算 Q 的 EBP：P 的 EBP = 0x107C，call 压返回地址后 ESP = 0x1070，Q 的 pushl %ebp 后 ESP = 0x106C，即 EBP = 0x106C。',
          'R[ebp]+8 = 0x106C + 8。',
        ],
        solution: [
          'P 的序言后 EBP = 0x107C，subl $8 后 ESP = 0x1074，入口参数 7 写在 M[0x1074]。',
          'call 压返回地址：ESP = 0x1070；Q 的 pushl %ebp：ESP = 0x106C，movl %esp,%ebp 后 EBP = 0x106C。',
          'R[ebp]+8 = 0x106C + 8 = 0x1074，正是入口参数所在的那一格。',
          '所以读的是 0x1074 处的 4 字节（值 7）。',
        ],
        keyStep: '入口参数 1 在 R[ebp]+8，而不是 R[ebp]+4',
        replay: { labId: 'lab-4-1-1-callstack', step: 11 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-1-x3',
        kind: 'choice',
        level: 3,
        prompt:
          '把实验程序里 Q 的 `pushl %ebx` 与 `popl %ebx` 两条指令删掉（其余不变，EBX 初值仍是 0x1234），整个程序执行完后 EBX 是多少？',
        options: [
          { label: 'A', text: '0x1234，因为被调用过程无论如何都会保护 EBX' },
          { label: 'B', text: '0，因为 Q 的结束阶段会清零' },
          { label: 'C', text: '7，因为 EBX 是被调用者保存寄存器，删掉保存与恢复后 Q 的改写就留在了 EBX 里' },
          { label: 'D', text: '14，因为 EBX 会等于返回值 EAX' },
        ],
        answer: 'C',
        hints: [
          'EBX 是被调用者保存寄存器：Q 必须先保存再用，返回前恢复。',
          '删掉这两条后，Q 里的 `movl 8(%ebp), %ebx` 把 EBX 改成了入口参数的值，之后没有任何指令把它写回去。',
        ],
        solution: [
          'EBX、ESI、EDI 是被调用者保存寄存器（callee saved），保存与恢复的指令写在 Q 自己的准备阶段和结束阶段里。',
          '删掉 pushl %ebx / popl %ebx 后，Q 的 `movl 8(%ebp), %ebx` 把 EBX 改成 7，ret 之前没有恢复。',
          '回到 P 后 EBX 仍是 7，程序执行完 EBX = 7。选 C。',
          '这说明「被调用者保存」不是自动发生的：少了那两条指令，调用者的现场就被破坏了。',
        ],
        keyStep: '被调用者保存寄存器必须由被调用过程自己压栈 / 恢复',
        replay: {
          labId: 'lab-4-1-1-callstack',
          step: 19,
          init: {
            program: [
              'P:',
              '  pushl %ebp',
              '  movl  %esp, %ebp',
              '  subl  $8, %esp',
              '  movl  $7, -4(%ebp)',
              '  movl  -4(%ebp), %eax',
              '  movl  %eax, (%esp)',
              '  call  Q',
              '  movl  %eax, -8(%ebp)',
              '  leave',
              '  jmp   .done',
              'Q:',
              '  pushl %ebp',
              '  movl  %esp, %ebp',
              '  movl  8(%ebp), %ebx',
              '  leal  (%ebx,%ebx,1), %eax',
              '  popl  %ebp',
              '  ret',
              '.done:',
            ],
          },
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-1-1-x4',
        kind: 'judge',
        level: 2,
        prompt:
          '判断：某函数的形参表是 `void f(char a, short b, int c)`，按 i386 System V ABI，形参 c 在 R[ebp]+12。',
        answer: 'false',
        hints: [
          'i386 System V ABI 规定栈中参数按 4 字节对齐。',
          'char、unsigned char、short、unsigned short 类型的参数在栈中也占 4 字节，所以 a、b、c 各占一整格。',
        ],
        solution: [
          '参数按 4 字节对齐：a 占 R[ebp]+8 起 4 字节，b 占 R[ebp]+12 起 4 字节，c 占 R[ebp]+16 起 4 字节。',
          '所以「c 在 R[ebp]+12」不成立，c 应在 R[ebp]+16；R[ebp]+12 那一格放的是 b。',
          '判错。',
        ],
        keyStep: '栈中参数一律按 4 字节对齐，char / short 形参也占 4 字节',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-1-1-c1',
          front: 'i386 System V ABI 里，哪些寄存器是调用者保存、哪些是被调用者保存？',
          back: '调用者保存（caller saved）：EAX、ECX、EDX——Q 可直接用、不必压栈，P 若返回后还要用则须自己先保存。被调用者保存（callee saved）：EBX、ESI、EDI——Q 必须先压栈再用、返回前恢复。EBP 是帧指针、ESP 是栈指针；整数返回值放在 EAX。',
          oneLine: 'EAX/ECX/EDX 归调用者存，EBX/ESI/EDI 归被调用者存。',
          tags: ['4.1.1', '寄存器约定'],
          source: { tag: 'textbook', page: 648 },
        },
        {
          id: 'u-4-1-1-c2',
          front: 'IA-32 栈帧里 R[ebp]+0、+4、+8、+12、−4 各是什么？',
          back: 'R[ebp]+0 = 保存的旧 EBP；R[ebp]+4 = 返回地址；R[ebp]+8 = 参数 1；R[ebp]+12 = 参数 2；负位移（如 R[ebp]−4）= 本过程的非静态局部变量或被保存的寄存器。',
          oneLine: '旧 EBP → 返回地址 → 参数 1、2、3…；局部变量在负位移一侧。',
          tags: ['4.1.1', '栈帧'],
          source: { tag: 'textbook', page: 649 },
        },
        {
          id: 'u-4-1-1-c3',
          front: 'IA-32 中实参的压栈顺序是什么？参数地址怎么排？',
          back: '压栈顺序是先右后左，最右实参落在最低地址。参数按 4 字节对齐（char / short 形参也占 4 字节），所以参数 k 的地址 = R[ebp] + 8 + 4×(k−1)。',
          oneLine: '先右后左压栈，参数 1 在 R[ebp]+8。',
          tags: ['4.1.1', '参数传递'],
          source: { tag: 'textbook', page: 649 },
        },
        {
          id: 'u-4-1-1-c4',
          front: 'CALL、RET、LEAVE 各自对栈做了什么？',
          back: 'CALL：先把返回地址压栈（ESP ← ESP−4），再把控制转移到被调用过程。RET：从栈顶取出返回地址送入 EIP，ESP ← ESP+4。LEAVE：等价于 `movl %ebp, %esp` + `popl %ebp`，先让 ESP 回到当前 EBP，再弹出保存的旧 EBP，使 ESP 指向返回地址。',
          oneLine: 'CALL 压返回地址，RET 弹返回地址，LEAVE 释放栈帧并恢复 EBP。',
          tags: ['4.1.1', '指令'],
          source: { tag: 'supplement', page: 648, note: 'CALL / RET 的作用见教材 p647，LEAVE 的等价指令见教材 p651（4.1.2），此处合并成一张卡' },
        },
        {
          id: 'u-4-1-1-c5',
          front: '为什么 EBP 固定、ESP 动态？访问栈中信息通常以谁为基址？',
          back: '过程执行时不断有数据入栈，ESP 会动态移动，而 EBP 在准备阶段设定后固定不变。用固定的帧指针访问变量比用变化的栈指针更方便、不易出错，因此过程内对栈中信息的访问大多通过 EBP，通常把 EBP 作为基址寄存器使用。',
          oneLine: 'ESP 跟着压栈 / 退栈动，EBP 不动；访问栈内数据用 EBP 作基址。',
          tags: ['4.1.1', '栈帧'],
          source: { tag: 'textbook', page: 648 },
        },
      ],
    },
  ],
};

export default content;
