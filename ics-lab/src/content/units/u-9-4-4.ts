import type { UnitContent } from '../types';

/**
 * 9.4.4 I/O端口及其编址（教材 PDF p2025–p2029）。
 * 第一个 block 是考点速览；图 9.23 按教材图面重绘为 SVG（不含外层 <svg>）。
 */

const mipsVasSvg = `
<defs>
  <marker id="arw944" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
</defs>
<g font-size="12" fill="#0f172a">
  <rect x="150" y="16" width="230" height="96" fill="#eef2ff" stroke="#94a3b8"></rect>
  <text x="265" y="58" text-anchor="middle">kseg2</text>
  <text x="265" y="78" text-anchor="middle">（1GB）</text>

  <rect x="150" y="112" width="230" height="56" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="265" y="136" text-anchor="middle">kseg1</text>
  <text x="265" y="156" text-anchor="middle">（512MB）</text>

  <rect x="150" y="168" width="230" height="56" fill="#e0f2fe" stroke="#94a3b8"></rect>
  <text x="265" y="192" text-anchor="middle">kseg0</text>
  <text x="265" y="212" text-anchor="middle">（512MB）</text>

  <rect x="150" y="224" width="230" height="44" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="265" y="252" text-anchor="middle">用户栈</text>

  <rect x="150" y="268" width="230" height="44" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4 3"></rect>
  <text x="265" y="296" text-anchor="middle">（空闲区）</text>

  <rect x="150" y="312" width="230" height="48" fill="#f1f5f9" stroke="#94a3b8"></rect>
  <text x="265" y="332" text-anchor="middle">运行时堆</text>
  <text x="265" y="350" text-anchor="middle">（用 malloc 创建）</text>

  <rect x="150" y="360" width="230" height="36" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="265" y="383" text-anchor="middle">可读写数据段</text>

  <rect x="150" y="396" width="230" height="36" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="265" y="419" text-anchor="middle">只读代码段</text>

  <rect x="150" y="432" width="230" height="30" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="265" y="452" text-anchor="middle">未使用</text>
</g>
<g font-size="11" fill="#334155" text-anchor="end">
  <text x="142" y="24">0xFFFF FFFF</text>
  <text x="142" y="118">0xC000 0000</text>
  <text x="142" y="174">0xA000 0000</text>
  <text x="142" y="230">0x8000 0000</text>
  <text x="142" y="430">0x0040 0000</text>
  <text x="142" y="462">0</text>
</g>
<path d="M388 16 h10 v208 h-10" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="406" y="112" font-size="12" fill="#0f172a">内核空间</text>
<text x="406" y="130" font-size="12" fill="#0f172a">（2GB）</text>
<path d="M388 224 h10 v238 h-10" fill="none" stroke="#0ea5e9" stroke-width="1.5"></path>
<text x="406" y="336" font-size="12" fill="#0f172a">用户空间</text>
<text x="406" y="354" font-size="12" fill="#0f172a">（2GB）</text>
<line x1="96" y1="246" x2="146" y2="246" stroke="#475569" stroke-width="1.5" marker-end="url(#arw944)"></line>
<text x="90" y="250" font-size="12" fill="#0f172a" text-anchor="end">$sp</text>
<line x1="265" y1="274" x2="265" y2="306" stroke="#475569" stroke-width="1.5" marker-end="url(#arw944)"></line>
<line x1="265" y1="306" x2="265" y2="276" stroke="#475569" stroke-width="1.5" marker-end="url(#arw944)"></line>
<text x="14" y="490" font-size="10" fill="#334155">地址自上而下递减；kseg1（0xA000 0000～0xBFFF FFFF）是非映射非缓存区域，I/O 端口地址空间通常分配在这里。</text>
`;

const content: UnitContent = {
  unitId: 'u-9-4-4',
  contentVersion: 1,
  opening:
    '同一个地址 0xf000 0000，CPU 怎么知道它指的是主存单元，还是串口的状态寄存器？又为什么一个 `-O1` 就会让轮询串口的驱动程序陷入死循环？',
  source: { tag: 'textbook', page: 2025, bookRef: '9.4.4 I/O端口及其编址' },
  requires: ['u-9-4-3', 'u-6-4-1'],
  terms: [
    { zh: 'I/O端口', en: 'I/O port' },
    { zh: '数据端口', aliases: ['数据缓冲寄存器'] },
    { zh: '状态/控制端口', aliases: ['状态/控制寄存器'] },
    { zh: 'I/O地址空间', en: 'I/O address space' },
    { zh: '独立编址方式', aliases: ['隔离编址', 'I/O 映射方式'] },
    { zh: '统一编址方式', aliases: ['存储器映射 I/O', 'MMIO', 'Memory Mapping I/O'] },
    { zh: 'I/O指令', en: 'I/O instruction' },
    { zh: '总线事务', en: 'bus transaction' },
    { zh: 'kseg1', aliases: ['非映射非缓存区域'] },
    { zh: '非映射', en: 'unmapped' },
    { zh: '非缓存', en: 'uncached' },
    { zh: '数据一致性', en: 'data consistency' },
    { zh: 'volatile 关键字', en: 'volatile' },
    { zh: '禁止缓存位', aliases: ['页表项中的禁止缓存位'] },
    { zh: 'readb() / writeb()', aliases: ['I/O 指令抽象'] },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据：先问「这个地址能不能靠地址码本身区分出是主存还是 I/O」。不能区分 → 独立编址，必须有专门的 I/O 指令；能按地址范围区分 → 统一编址（MMIO），用一般访存指令即可。',
        'I/O 端口 = 设备控制器中的数据缓冲寄存器、状态/控制寄存器等的统称；数据缓冲寄存器简称数据端口，状态/控制寄存器简称状态/控制端口。所有 I/O 端口编号组成的空间叫 I/O 地址空间（p2025）。',
        'x86 是独立编址：I/O 地址空间共 65 536 个 8 位端口（两个连续的 8 位端口可看成一个 16 位端口），专用指令只有 in、ins、out、outs 四条（p2026）。',
        'MIPS / RISC-V 是统一编址：I/O 端口靠 Load/Store 指令读写，总线按访存指令的物理地址范围区分主存还是 I/O 端口；MIPS 32 把 I/O 端口地址空间放在 kseg1（0xA000 0000～0xBFFF FFFF），因为该区域非缓存（p2026–p2027）。',
        'kseg1 换算只做一件事：把虚拟地址最高三位清零。0xB0C0 0010 → 0x10C0 0010 落在 0x0000 0000～0x1FFF FFFF 内；上电第一条指令 0xBFC0 0000 → 0x1FC0 0000（p2026）。',
        '易错：独立编址不是「更安全」，统一编址也不是「更省指令」——独立编址的好处是地址译码逻辑简单、程序结构清晰，代价是 I/O 指令只提供简单传输操作、灵活性差；统一编址的好处是任何访存指令都能用、保护机制可由虚拟存储管理机制实现。',
        '易错（例 9.6）：`-O1` 把 `while (*status_port != READY);` 里的读状态操作提到循环外，因为编译器认为「主存里的值不会主动改变」。I/O 端口的值会随设备状态主动改变，所以必须用 `volatile` 修饰，否则轮询变成死循环（p2028）。',
        '易错（cache）：I/O 端口的数据绝不能装入 cache。cache 正确工作的假设是「主存块在主存中的副本不会自动变化」，I/O 端口不满足；cache 收到访存请求时要检查物理地址是否位于 I/O 地址空间，是则绕过 cache 直接走总线（p2029）。',
        '易错：写回法下，即使状态读到的是新值，写进数据端口的字符也可能因为留在 cache 里而无法及时输出到串口——绕过 cache 是双向的，读和写都要绕（p2029）。',
      ],
      source: { tag: 'textbook', page: 2025, bookRef: '9.4.4 I/O端口及其编址' },
    },
    {
      kind: 'p',
      text: '9.4.3 节说，设备控制器在主机侧通过 I/O 总线和主机相连，CPU 可通过指令把控制信息写入控制寄存器、从状态寄存器读出状态信息，或与数据缓冲寄存器交换数据，这类指令统称 I/O 指令（p2025）。那 CPU 凭什么指定要访问哪个设备控制器的哪个寄存器？答案就是给这些寄存器编址——这就是本节要解决的问题。',
      source: { tag: 'supplement', page: 2025, note: '本站开场，概念依据教材 p2025' },
    },
    {
      kind: 'definition',
      id: 'def-io-port',
      label: '定义 9.4.4-1 I/O 端口与 I/O 地址空间',
      text: '通常把设备控制器中的数据缓冲寄存器、状态/控制寄存器等统称为 I/O 端口（I/O port）。数据缓冲寄存器简称数据端口，状态/控制寄存器简称状态/控制端口。为了让 CPU 指定访问的外设和 I/O 端口，必须给 I/O 端口编址，所有 I/O 端口编号组成的空间称为 I/O 地址空间。I/O 端口的编址方式有两种：独立编址方式和统一编址方式。',
      counterexample:
        'I/O 端口不是「外设上的一个引脚」，也不是「主存里的一个单元」：它是设备控制器里的寄存器。同一个物理设备可以同时有数据端口和状态/控制端口，两个端口的编号不同；有些设备控制器因为状态信息和控制信息传送方向相反、CPU 又在时间上交错访问它们，会把两者合并成一个寄存器（p2025）。',
      source: { tag: 'textbook', page: 2025 },
    },
    {
      kind: 'table',
      caption: '表 9.4.4-1 独立编址与统一编址对比',
      head: ['比较项', '独立编址方式', '统一编址方式（MMIO）'],
      rows: [
        ['I/O 地址空间', '与主存地址空间相互独立，对所有 I/O 端口单独编号', '与主存地址空间统一编址，主存地址空间分出一部分地址给 I/O 端口编号'],
        ['靠什么区分 I/O 与主存', '地址码无法区分，必须由专门的 I/O 指令表明访问的是 I/O 地址空间', 'I/O 端口和主存单元在同一地址空间的不同区域，按地址范围区分'],
        ['用什么指令访问', '专门的 I/O 指令（x86 的 in / ins / out / outs）', '一般的访存指令（Load/Store）即可，无须专门指令'],
        ['地址译码逻辑', 'I/O 端口数比主存单元少得多，只需少量地址线，译码逻辑较简单', '与主存共用地址线与译码'],
        ['程序结构', '专用 I/O 指令使程序结构清晰，容易判断哪部分代码用于 I/O 操作，可读性与可维护性更好', 'I/O 与主存访问共用同一组指令，界限不如独立编址明显'],
        ['灵活性', 'I/O 指令往往只提供简单的传输操作，程序设计的灵活性差一些', '任何访问内存的指令都可用于访问 I/O 端口；可用 and、or、test 操作控制/状态寄存器'],
        ['保护机制', '由 I/O 指令的特权级决定（教材本节未展开）', '可由虚拟存储管理机制实现'],
        ['典型架构', 'x86（65 536 个 8 位端口）', '大多数 RISC 架构：RISC-V、MIPS（通过 Load/Store 指令读写 I/O 端口）'],
      ],
      note: '统一编址也称存储器映射 I/O（Memory Mapping I/O，MMIO），因为它是把 I/O 端口映射到主存空间的某段地址。',
      source: { tag: 'textbook', page: 2026 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '独立编址：x86 的 I/O 地址空间与 in / out',
      anchor: 'isolated-addressing',
    },
    {
      kind: 'p',
      text: '独立编址方式对所有 I/O 端口单独编号，使它们成为一个与主存地址空间独立的 I/O 地址空间。采用该编址方式时，无法从地址码区分 CPU 访问的是 I/O 端口还是主存单元，因此指令系统中需要有专门的 I/O 指令表明访问的是 I/O 地址空间，I/O 指令中地址码部分给出 I/O 端口号。CPU 执行 I/O 指令时，会产生 I/O 读写的总线事务，CPU 通过该总线事务访问 I/O 端口。',
      source: { tag: 'textbook', page: 2025 },
    },
    {
      kind: 'p',
      text: '通常 I/O 端口数比主存单元少得多，选择 I/O 端口时只需少量地址线，因此在设备控制器中的地址译码逻辑较简单。独立编址方式的另一个好处是，专用 I/O 指令使程序的结构较清晰，容易判断出哪部分代码用于 I/O 操作，因而可读性和可维护性更好。不过 I/O 指令往往只提供简单的传输操作，故程序设计的灵活性差一些。',
      source: { tag: 'textbook', page: 2025 },
    },
    {
      kind: 'p',
      text: 'x86 架构支持独立编址方式：其 I/O 地址空间共有 65 536 个 8 位的 I/O 端口，可将两个连续的 8 位端口看成一个 16 位端口；同时提供了 4 条专门的 I/O 指令 in、ins、out 和 outs。其中的 in 和 ins 指令用于将设备控制器中某个寄存器的内容取到 CPU 的通用寄存器中，out 和 outs 用于将通用寄存器的内容输出到设备控制器中的某个寄存器。',
      source: { tag: 'textbook', page: 2026 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '把 AL 中的字符数据送到打印机数据缓冲寄存器（端口号为 378H）',
      lines: [
        'movl $0x378, %edx      # 将数据缓冲寄存器编号 378H 送 DX',
        'outb %al, %edx         # 将 AL 中的字符数据送数据缓冲寄存器',
      ],
      note: '教材 p2026 原文；注意端口号 378H 先进通用寄存器，再由 out 指令把它当作 I/O 端口号使用——这两条指令都不是访存指令。',
      source: { tag: 'textbook', page: 2026 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '统一编址（MMIO）：MIPS 32 的 kseg1',
      anchor: 'mmio',
    },
    {
      kind: 'p',
      text: '统一编址方式下，I/O 地址空间与主存地址空间统一编址，主存地址空间分出一部分地址给 I/O 端口编号。由于 I/O 端口和主存单元在同一个地址空间的不同区域中，可根据地址范围区分访问的是 I/O 端口还是主存单元，因此无须添加专门的 I/O 指令，只要用一般的访存指令即可访问 I/O 端口。因为这种方式是将 I/O 端口映射到主存空间的某段地址，所以也称为存储器映射 I/O（MMIO）方式。',
      source: { tag: 'textbook', page: 2026 },
    },
    {
      kind: 'p',
      text: '因为统一编址方式下 I/O 访问和主存访问共用同一组指令，所以其保护机制可由虚拟存储管理机制实现。统一编址方式大大增加了编程的灵活性，任何访问内存的指令均可用于访问设备控制器中的 I/O 端口。例如，可用访存指令在 CPU 通用寄存器和 I/O 端口之间传送数据，可用 and、or 或 test 等指令操作设备控制器中的控制/状态寄存器。',
      source: { tag: 'textbook', page: 2026 },
    },
    {
      kind: 'p',
      text: '大多数 RISC 架构都采用统一编址方式。如在 RISC-V 和 MIPS 两种架构中，I/O 端口采用存储器统一编址方式，通过 Load/Store 指令读/写 I/O 端口中的信息，总线可根据访存指令的物理地址范围区分读写的是主存单元还是 I/O 端口。',
      source: { tag: 'textbook', page: 2026 },
    },
    {
      kind: 'definition',
      id: 'def-kseg1',
      label: '定义 9.4.4-2 MIPS 32 的 kseg1（非映射非缓存区域）',
      text: 'MIPS 32 内核空间中位于 0xA000 0000～0xBFFF FFFF 的 kseg1 区域是非映射非缓存区域：它被固定映射到物理地址空间最开始的 512MB（0x0000 0000～0x1FFF FFFF）区间，只需将虚拟地址最高三位清零即可转换为物理地址，无须经过 MMU 转换，因此它是非映射（unmapped）区域；同时它也是非缓存（uncached）区域，该区域中的信息不能送 cache 进行缓存。',
      counterexample:
        'kseg1 不是「没有地址转换」的意思，而是「转换规则写死、不查页表」；也不是「I/O 专用区」——它只是通常被用来放 I/O 端口地址空间，理由见下面两条：非缓存保证数据一致性，以及它是唯一能在系统启动时（MMU 和 cache 尚未正常工作）访问的地址空间。',
      source: { tag: 'textbook', page: 2026 },
    },
    {
      kind: 'formula',
      tex: 'PA = VA \\ \\& \\ \\mathrm{0x1FFF\\ FFFF} \\quad (VA \\in \\text{kseg1})',
      label: 'kseg1 的虚实地址换算：最高三位清零',
      source: { tag: 'supplement', page: 2026, note: '公式为本站按教材 p2026「只需将虚拟地址最高三位清零即可转换为物理地址」整理' },
    },
    {
      kind: 'figure',
      id: 'fig-9-23',
      caption: '图 9.23 MIPS 32 虚拟地址空间（按教材图面重绘）',
      viewBox: '0 0 620 500',
      svg: mipsVasSvg,
      alt: '一个竖直矩形，自上而下地址递减：最上格标注 0xFFFF FFFF，是 kseg2（1GB）；往下依次是 kseg1（512MB，上边界标注 0xC000 0000、下边界标注 0xA000 0000）、kseg0（512MB，下边界标注 0x8000 0000）；再往下是「用户栈」，左侧有 $sp 箭头指向它；接着是一个带上下两个箭头的空白格；然后是「运行时堆（用 malloc 创建）」、「可读写数据段」、「只读代码段」（下边界标注 0x0040 0000）、「未使用」（底边标注 0）。右侧两个大括号分别标出「内核空间（2GB）」（覆盖 kseg2、kseg1、kseg0）与「用户空间（2GB）」（覆盖用户栈及其以下各格）。',
      source: { tag: 'textbook', page: 2027, bookRef: '图 9.23' },
    },
    {
      kind: 'p',
      text: '通常将 I/O 端口地址空间分配在 kseg1 区域，原因是该区域的非缓存特性（即在 cache 中没有副本）能保证对 I/O 空间访问的数据一致性。此外，kseg1 是唯一能在系统启动时（此时 MMU 和 cache 还未能正常工作）可以访问的地址空间，因此 MIPS 32 规定，上电重启后所运行程序的第一条指令的地址为 0xBFC0 0000，所映射的物理地址是 0x1FC0 0000。',
      source: { tag: 'textbook', page: 2026 },
    },
    {
      kind: 'p',
      text: '如果将 kseg1 区域中的一块地址分配给 I/O 地址空间，其中的地址对应到不同外设控制器中的 I/O 端口号，例如可将 0xB0C0 0000～0xB0C0 0FFF 范围的地址分配给网卡（网络控制器）中的 I/O 端口。执行加载指令 lw 时，只要通过简单的虚实地址变换（最高三位清 0），将分配给 I/O 端口号的虚拟地址变换为对应的物理地址，CPU 将该物理地址送到系统总线上，最终通过 I/O 总线的地址线传送到 I/O 接口中，从而选中要访问的 I/O 端口，就可完成从指定 I/O 端口加载信息的过程。',
      source: { tag: 'textbook', page: 2027 },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '把 I/O 端口 B0C0 0010H 中的信息（数据或状态）取到寄存器 $t8',
      lines: [
        'lui $t9, 0xb0c0        # 将立即数 B0C0 0000H 送入寄存器 $t9',
        'lw  $t8, 0x10($t9)     # 从 I/O 端口 B0C0 0010H 中读取信息到 $t8 中',
      ],
      note: '教材 p2027 原文；lw 是一条普通的访存指令，端口号就藏在地址里，所以这里不需要任何专用 I/O 指令。',
      source: { tag: 'textbook', page: 2027 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '统一编址带来的新问题：端口值会自己变',
      text: '采用统一编址方式时，访存指令既可能访问主存，也可能访问 I/O 端口。与主存单元不同，即使 CPU 未主动写入 I/O 端口，其值也可能会随设备的工作状态发生变化，这会给软件编程和 CPU 设计带来若干新问题（p2027）。后面例 9.6 的死循环和 cache 绕过，都是这句话的具体后果。',
      source: { tag: 'textbook', page: 2027 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '例 9.6：MMIO 串口、-O1 优化与 volatile',
      anchor: 'example-9-6',
    },
    {
      kind: 'example',
      id: 'ex-9-4-4-uart',
      label: '例 9.6 MMIO 串口驱动程序为何在 -O1 下无响应',
      text: '某 x86 嵌入式处理器配置了 MMIO 方式的串口，其状态寄存器的地址为 0xf000 0000，1 表示就绪，0 表示忙碌；其数据寄存器的地址为 0xf000 0004，串口就绪时向往该地址写入字符可通过串口输出该字符。某学生为该串口开发了一个简单的驱动程序（代码见下），通过 -O1 选项编译后发现频繁调用上述函数时有一定概率造成系统无响应。请分析原因并给出解决方案。',
      steps: [
        '原始 C 代码的意图：第 5 行 `while (*status_port != READY);` 在串口忙碌时一直轮询状态寄存器，直到读出 1 才退出循环；第 6 行才把字符写进数据端口。',
        '编译器 -O1 优化后的汇编（教材 p2028）：`movl 4(%esp), %edx` 取参数 ch；`movzbl 0xf0000000, %eax` 读状态寄存器；标号 `.L2` 处 `comb $1, %al` / `jne .L2` 循环；`movb %dl, 0xf0000004` 写数据端口；`ret`。',
        '死循环发生在哪一步：当串口忙碌时，`movzbl` 指令从状态寄存器中读出 0，`jne` 指令的执行结果为跳转，但跳转目标为标号 `.L2`，而 `.L2` 之后只有 `comb` / `jne`，没有重新读状态寄存器——因此陷入死循环。当频繁调用上述函数时，可能会在串口忙碌时再次进入该函数查询串口的状态，从而陷入死循环，造成系统无响应。',
        '根因：编译器在优化时认为 `status_port` 是一个指向主存的指针，而主存中的值不会主动改变，因此判断在循环中多次读出 `status_port` 的结果相同，故将读出 `status_port` 的操作提前到循环外进行，通过减少读出 `status_port` 的次数优化程序。但实际上 `status_port` 是一个指向设备寄存器的指针，即使程序未写入设备寄存器，其中的值也可能会主动改变，因此编译器进行上述优化的前提不成立，导致优化后的代码行为不符合预期。',
        '解决方案：用 C 语言的 `volatile` 关键字修饰指针所指类型，表示指针指向的存储单元可能会因其他因素被修改，或者访问该存储单元会产生其他副作用。在该前提下，编译器将严格按照 C 语言的语义规则来生成访问该存储单元的代码。',
        '修改后重新编译的汇编（教材 p2029）：`mov 4(%esp), %edx` 之后，标号 `.L2` 移到 `movzbl 0xf0000000, %eax` 之前，于是 `comb $1, %al` / `jne .L2` 每次跳转后都会重新从状态寄存器读出串口状态，正确实现了轮询功能。',
      ],
      marks: [
        '死循环不是「编译器有 bug」，而是编译器的优化前提（主存值不会主动改变）在 I/O 端口上不成立。',
        '`volatile` 修饰的是「指针所指类型」，不是指针本身：`volatile char *status_port = (volatile char *)0xf0000000L;`。',
      ],
      source: { tag: 'textbook', page: 2028, bookRef: '例 9.6' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 9.6 的原始驱动程序（教材 p2028）',
      lines: [
        '#define READY 1',
        'void uart_putch(char ch) {',
        '    char *status_port = (char *)0xf0000000L;',
        '    char *data_port = (char *)0xf0000004L;',
        '    while (*status_port != READY); //wait until ready',
        '    *data_port = ch;',
        '}',
      ],
      source: { tag: 'textbook', page: 2028, bookRef: '例 9.6' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '例 9.6 原始代码在 -O1 下的汇编（教材 p2028）',
      lines: [
        'uart_putch:',
        '    movl 4(%esp), %edx',
        '    movzbl 0xf0000000, %eax',
        '.L2:',
        '    comb $1, %al',
        '    jne .L2',
        '    movb %dl, 0xf0000004',
        '    ret',
      ],
      note: '`movzbl` 被提到了循环外：`.L2` 之后只有 `comb` / `jne`，循环体内不再读状态寄存器，所以一旦首次读到 0 就永远跳不出去。',
      source: { tag: 'textbook', page: 2028, bookRef: '例 9.6' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '例 9.6 的修改：给指针所指类型加 volatile（教材 p2028）',
      lines: [
        '3    volatile char *status_port = (volatile char *)0xf0000000L;',
        '4    volatile char *data_port = (volatile char *)0xf0000004L;',
      ],
      source: { tag: 'textbook', page: 2028, bookRef: '例 9.6' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '例 9.6 修改后重新编译得到的汇编（教材 p2029）',
      lines: [
        'uart_putch:',
        '    mov 4(%esp), %edx',
        '.L2:',
        '    movzbl 0xf0000000, %eax',
        '    comb $1, %al',
        '    jne .L2',
        '    movb %dl, 0xf0000004',
        '    ret',
      ],
      note: '标号 `.L2` 现在在 `movzbl` 之前，循环体每次都重新读状态寄存器。',
      source: { tag: 'textbook', page: 2029, bookRef: '例 9.6' },
    },
    {
      kind: 'heading',
      level: 3,
      text: 'I/O 端口与 cache：为什么必须绕过',
      anchor: 'io-cache',
    },
    {
      kind: 'p',
      text: '现代 CPU 通常包含 cache，但架构师应保证通过访存指令访问 I/O 端口时，数据不应装入 cache。cache 可正确工作的其中一个假设是，装入的主存块在主存中的副本不会自动变化，使 CPU 可以从 cache 中访问到最新的数据。但是 I/O 端口的性质不符合上述假设，因此若 I/O 端口的数据装入 cache，将会使程序无法读取 I/O 端口的最新值，或者使程序发送的命令字无法及时传送到设备。',
      source: { tag: 'textbook', page: 2029 },
    },
    {
      kind: 'p',
      text: '考虑例 9.6：假设 CPU 首次访问 status_port 端口时串口忙碌，则 movzbl 指令读出 0。若将该读出结果装入 cache，后续通过 movzbl 指令对该 I/O 端口的访问将会在 cache 中命中，从而一直读出 0；即使串口已就绪，movzbl 指令仍然读出 0，使 jne 指令的执行结果为跳转，从而陷入死循环。即使 CPU 首次访问 status_port 端口时串口就绪，若写入 data_port 端口的字符经过 cache，则也可能会因为 cache 采用写回法，而使字符无法及时输出到串口。',
      source: { tag: 'textbook', page: 2029 },
    },
    {
      kind: 'p',
      text: '为了避免上述问题，cache 在接收来自 CPU 的访存请求时，需要检查物理地址是否位于 I/O 地址空间。若是，则将该访存请求绕过 cache，直接通过总线传送到设备，从设备中读出的结果也绕过 cache，直接返回给 CPU。在虚拟存储系统中，页表项中的禁止缓存位也可以用于指示该页面能否装入 cache，操作系统可借助该位在虚拟地址空间中标识 I/O 端口所在的页面。',
      source: { tag: 'textbook', page: 2029 },
    },
    {
      kind: 'definition',
      id: 'def-readb-writeb',
      label: '定义 9.4.4-3 readb() / writeb()：对 I/O 指令的抽象',
      text: '由于 I/O 指令与指令集相关，因此 Linux 提供 readb() 和 writeb() 等函数对 I/O 指令进行抽象。在 x86 架构中两者均采用内联汇编实现：readb() 将参数 addr 作为 movb 取数指令的访存地址，将读出的结果作为 ret 变量的值并返回；writeb() 将参数 addr 作为 movb 存数指令的访存地址，将参数 val 作为 movb 存数指令的写入数据。',
      counterexample:
        'readb() / writeb() 不是系统调用，也不会陷入内核：它们是驱动程序里的内联汇编，直接用访存指令访问 I/O 端口地址。参数类型写成 `const volatile void *addr` / `volatile void *addr`，本身就带着 volatile 语义。',
      source: { tag: 'textbook', page: 2029 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: 'x86 架构下 readb() 与 writeb() 的实现（教材 p2029）',
      lines: [
        'unsigned char readb(const volatile void *addr) {',
        '    unsigned char ret;',
        '    asm volatile("movb %1, %0" : "=q" (ret) : "m" (*(volatile unsigned char *)addr):"memory");',
        '    return val;',
        '}',
        '',
        'void writeb(unsigned char val, volatile void *addr) {',
        '    asm volatile("movb %0, %1" : : "q" (val), "m" (*(volatile unsigned char *)addr):"memory");',
        '}',
      ],
      note: '教材 p2029 印的 readb() 末行是 `return val;`，而函数内声明并被赋值的变量名是 `ret`（未核实是原书排印问题还是原书确实如此，此处按扫描页逐字保留）。',
      source: { tag: 'textbook', page: 2029 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-9-4-4-port-access',
        kind: 'io-path',
        title: '一次 writeb() 是怎么落到串口数据端口上的',
        question:
          '先预测每一步是软件调用还是硬件事件、发生在哪一层，再提交判定。重点看第 4 步和第 9 步：为什么访问 I/O 端口时 cache 必须让路。',
        tasks: [
          '第 1 步：应用程序/驱动调用 writeb()，这一步算软件还是硬件？',
          '第 2 步：writeb() 被展开成什么指令？地址是什么？',
          '第 3 步：CPU 算出物理地址后，接下来是谁接手？',
          '第 4 步：cache 会不会把这次访问缓存下来？依据是什么？',
          '第 5 步：地址译码逻辑选中了设备控制器里的哪个寄存器？',
          '第 6 步：数据缓冲寄存器里的字符由谁发出去？',
          '第 7 步：状态寄存器发生了什么变化？CPU 写过它吗？',
          '第 8 步：驱动再次轮询状态端口，这一步属于哪一层？',
          '第 9 步：这次读为什么不会读到 cache 里的旧值？',
          '只筛「硬件事件」，数一数一次输出里硬件动作有几步、分别落在哪几层。',
          '回退到第 7 步，确认「状态寄存器自己变了」这一事件不会被算成软件调用。',
        ],
        params: {
          layers: [
            { name: '应用程序', role: '调用 readb() / writeb() 读写设备控制器里的寄存器' },
            { name: '设备驱动程序', role: '把 readb() / writeb() 展开成内联汇编的 movb 访存指令' },
            { name: 'CPU 与 cache', role: '执行访存指令，检查物理地址是否位于 I/O 地址空间' },
            { name: '系统总线与 I/O 接口', role: '地址译码选中 I/O 端口，数据缓冲寄存器与状态/控制寄存器' },
            { name: '外设', role: '串口按通信协议把字符发送出去' },
          ],
          events: [
            {
              t: 1,
              kind: 'software',
              text: '应用程序调用 writeb()，要把一个字符写进串口的数据端口',
              layer: '应用程序',
            },
            {
              t: 2,
              kind: 'software',
              text: '设备驱动程序把 writeb() 展开成内联汇编的 movb 存数指令，访存地址就是 I/O 端口地址 0xf000 0004',
              layer: '设备驱动程序',
            },
            {
              t: 3,
              kind: 'software',
              text: 'CPU 执行 movb 指令，算出该地址对应的物理地址并准备发起总线事务',
              layer: 'CPU 与 cache',
            },
            {
              t: 4,
              kind: 'hardware',
              text: 'cache 检查物理地址，发现位于 I/O 地址空间，于是把这次访存请求绕过 cache 直接送到总线',
              layer: 'CPU 与 cache',
            },
            {
              t: 5,
              kind: 'hardware',
              text: '系统总线把写事务送到 I/O 接口，地址译码和 I/O 控制逻辑选中数据缓冲寄存器',
              layer: '系统总线与 I/O 接口',
            },
            {
              t: 6,
              kind: 'hardware',
              text: '外设处理逻辑把数据缓冲寄存器里的字符按通信协议发送到串口线路上',
              layer: '外设',
            },
            {
              t: 7,
              kind: 'hardware',
              text: '串口状态寄存器由 1（就绪）变成 0（忙碌），尽管 CPU 从未写过它',
              layer: '系统总线与 I/O 接口',
            },
            {
              t: 8,
              kind: 'software',
              text: '设备驱动程序再次执行 movb 取数指令轮询状态端口 0xf000 0000',
              layer: '设备驱动程序',
            },
            {
              t: 9,
              kind: 'hardware',
              text: '读事务同样绕过 cache，从状态寄存器直接返回最新值，CPU 拿到的不是 cache 里的旧值',
              layer: 'CPU 与 cache',
            },
          ],
        },
        notes: [
          '本实验只追踪「一次输出 + 一次轮询」的 I/O 路径，不含中断服务程序（中断系统见 9.4.5，实验 lab-9-4-5-interrupt-system）。',
          '所有事件都显式写了 layer 字段，归属由 layer 决定，不依赖关键词推断；t 严格递增。',
          '教学假设：统一编址（MMIO）串口，状态寄存器 0xf000 0000、数据寄存器 0xf000 0004，取自教材例 9.6（p2028）。',
          '第 4、9 步的「绕过 cache」是架构师必须保证的行为（p2029）；本实验不模拟 cache 内部状态，只标注该检查发生在 CPU 与 cache 这一层。',
          '教材未给出 x86 之外架构下 writeb() 的实现，本实验只按教材 p2029 的 x86 内联汇编口径描述。',
        ],
        source: {
          tag: 'supplement',
          page: 2029,
          note: '层次与事件为本站按教材 p2025–p2029 的 I/O 端口、MMIO、cache 绕过与 readb()/writeb() 整理；教材本节未给分层路径图',
        },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-4-x1',
        kind: 'choice',
        level: 1,
        prompt:
          '某处理器采用独立编址方式。下列说法中，与教材 9.4.4 的描述相符的是？',
        options: [
          { label: 'A', text: '从地址码就能区分 CPU 访问的是 I/O 端口还是主存单元' },
          { label: 'B', text: '指令系统中需要有专门的 I/O 指令表明访问的是 I/O 地址空间，地址码部分给出 I/O 端口号' },
          { label: 'C', text: '任何访存指令都可以用来访问 I/O 端口' },
          { label: 'D', text: 'I/O 端口与主存单元在同一个地址空间的不同区域中' },
        ],
        answer: 'B',
        hints: [
          '独立编址的关键是「无法从地址码区分」，所以必须靠指令本身表明。',
          'C、D 描述的是统一编址（MMIO）。',
        ],
        solution: [
          '独立编址方式对所有 I/O 端口单独编号，使它们成为一个与主存地址空间独立的 I/O 地址空间。',
          '采用该编址方式时，无法从地址码区分 CPU 访问的是 I/O 端口还是主存单元，因此指令系统中需要有专门的 I/O 指令表明访问的是 I/O 地址空间，I/O 指令中地址码部分给出 I/O 端口号。',
          '所以选 B。C、D 是统一编址的特征；A 与独立编址的定义直接矛盾。',
        ],
        keyStep: '独立编址 → 地址码不能区分 → 必须有专用 I/O 指令',
        replay: { labId: 'lab-9-4-4-port-access', step: 1 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-4-x2',
        kind: 'numeric',
        level: 2,
        prompt:
          'MIPS 32 中，某 I/O 端口的虚拟地址为 0xB0C0 0010（位于 kseg1 区域）。按教材给出的换算规则，它对应的物理地址是多少（十六进制）？',
        answer: '0x10c00010',
        accepted: ['0x10c00010', '0x10C00010', '281018384'],
        unit: '物理地址（字节地址）',
        hints: [
          'kseg1 固定映射到物理地址空间最开始的 512MB（0x0000 0000～0x1FFF FFFF）。',
          '换算只需把虚拟地址最高三位清零。',
        ],
        solution: [
          '0xB0C0 0010 的最高三位是 101（0xB = 1011，最高三位取 101），清零后 0xB → 0x1。',
          'PA = 0xB0C0 0010 & 0x1FFF FFFF = 0x10C0 0010，落在 0x0000 0000～0x1FFF FFFF 之内。',
          '这条换算不需要 MMU 查页表，因为 kseg1 是非映射区域。',
        ],
        keyStep: 'kseg1 虚实换算 = 最高三位清零',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-4-x3',
        kind: 'choice',
        level: 2,
        prompt:
          '例 9.6 的驱动在 -O1 下陷入死循环。若把 `status_port` 声明为 `volatile char *`（指针所指类型带 volatile）后重新编译，循环体变成什么样？',
        options: [
          { label: 'A', text: '读状态寄存器的 movzbl 仍被提到循环外，循环体内只有 comb / jne' },
          { label: 'B', text: '标号 .L2 移到 movzbl 之前，每次跳转后都重新从状态寄存器读出串口状态' },
          { label: 'C', text: '编译器把轮询循环整体删除，直接写数据端口' },
          { label: 'D', text: '编译器插入一条 I/O 指令 in 来读状态寄存器' },
        ],
        answer: 'B',
        hints: [
          'volatile 表示指针指向的存储单元可能会因其他因素被修改，或者访问该存储单元会产生其他副作用。',
          '在该前提下，编译器将严格按照 C 语言的语义规则来生成访问该存储单元的代码。',
        ],
        solution: [
          '加 volatile 后，编译器不能再假设「多次读出 status_port 的结果相同」，于是不能把读操作提到循环外。',
          '教材 p2029 给出的修改后汇编里，标号 .L2 在 `movzbl 0xf0000000, %eax` 之前：循环体先读状态寄存器，再 comb / jne。',
          '当串口忙碌时，jne 指令的执行结果为跳转，跳转后重新从状态寄存器读出串口状态，正确实现了轮询功能。选 B。',
          'D 错在：统一编址（MMIO）下访问 I/O 端口用的是普通访存指令，不存在 in 这类专用 I/O 指令。',
        ],
        keyStep: 'volatile → 编译器不得把读端口提到循环外',
        replay: { labId: 'lab-9-4-4-port-access', step: 7 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-4-x4',
        kind: 'multi',
        level: 3,
        prompt:
          '关于「访问 I/O 端口时数据不应装入 cache」，下列哪些是教材 9.4.4 明确给出的理由或做法？（多选）',
        options: [
          { label: 'A', text: 'cache 正确工作的假设之一是装入的主存块在主存中的副本不会自动变化，I/O 端口的性质不符合该假设' },
          { label: 'B', text: '若把读出的状态值装入 cache，后续访问会一直命中并读出旧值，使程序读不到 I/O 端口的最新值' },
          { label: 'C', text: '写回法下，写进数据端口的字符可能留在 cache 里而无法及时输出到设备' },
          { label: 'D', text: 'cache 收到访存请求时检查物理地址是否位于 I/O 地址空间，是则绕过 cache 直接通过总线传送到设备' },
          { label: 'E', text: '虚拟存储系统中可用页表项中的禁止缓存位标识 I/O 端口所在的页面' },
          { label: 'F', text: '把 I/O 端口的数据写进 cache 之后，需要在每次设备状态变化时由硬件自动使该 cache 行失效' },
        ],
        answer: 'A,B,C,D,E',
        hints: [
          '教材 p2029 给了两条危害（读不到最新值、命令字无法及时传到设备）、一条做法（绕过 cache）和一条虚拟存储系统的补充手段。',
          'F 描述的是「硬件自动维护一致性」，教材给出的是「绕过 cache」而不是「自动失效」。',
        ],
        solution: [
          'A：教材原话——cache 可正确工作的其中一个假设是装入的主存块在主存中的副本不会自动变化，但 I/O 端口的性质不符合上述假设。',
          'B：教材举例——首次访问时串口忙碌，movzbl 读出 0 装入 cache 后，后续访问一直在 cache 中命中、一直读出 0，即使串口已就绪 movzbl 仍然读出 0，jne 跳转而陷入死循环。',
          'C：教材原话——若写入 data_port 端口的字符经过 cache，则也可能会因为 cache 采用写回法，而使字符无法及时输出到串口。',
          'D：教材给出的做法——cache 检查物理地址是否位于 I/O 地址空间，若是则绕过 cache 直接通过总线传送到设备，从设备读出的结果也绕过 cache 直接返回给 CPU。',
          'E：教材补充——页表项中的禁止缓存位也可以用于指示该页面能否装入 cache，操作系统可借助该位在虚拟地址空间中标识 I/O 端口所在的页面。',
          'F 不是教材的做法，教材选择的是「绕过」而不是「失效后重取」，故不选。',
        ],
        keyStep: '绕过 cache（读写都绕），不是靠硬件自动失效',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-9-4-4-c1',
          front: '独立编址与统一编址最本质的区别是什么？',
          back: '独立编址下 I/O 地址空间与主存地址空间独立，地址码无法区分二者，必须有专门的 I/O 指令；统一编址（MMIO）下两者统一编址，按地址范围区分，用一般访存指令即可访问 I/O 端口。',
          oneLine: '能不能只凭地址码区分 I/O 与主存。',
          tags: ['9.4.4', '编址方式'],
          source: { tag: 'textbook', page: 2026 },
        },
        {
          id: 'u-9-4-4-c2',
          front: 'x86 的 I/O 地址空间有多大？专用 I/O 指令是哪几条？',
          back: '65 536 个 8 位的 I/O 端口（两个连续的 8 位端口可看成一个 16 位端口）；专用指令是 in、ins、out、outs——in / ins 把设备控制器中某个寄存器的内容取到 CPU 通用寄存器，out / outs 把通用寄存器的内容输出到设备控制器中的某个寄存器。',
          oneLine: '65 536 个 8 位端口，in / ins / out / outs 四条。',
          tags: ['9.4.4', 'x86'],
          source: { tag: 'textbook', page: 2026 },
        },
        {
          id: 'u-9-4-4-c3',
          front: 'MIPS 32 为什么把 I/O 端口地址空间放在 kseg1？',
          back: 'kseg1（0xA000 0000～0xBFFF FFFF）是非映射非缓存区域：非缓存特性（在 cache 中没有副本）能保证对 I/O 空间访问的数据一致性；而且 kseg1 是唯一能在系统启动时（MMU 和 cache 尚未正常工作）访问的地址空间。',
          oneLine: '非缓存保证数据一致性，且启动时唯一可访问。',
          tags: ['9.4.4', 'MIPS'],
          source: { tag: 'textbook', page: 2026 },
        },
        {
          id: 'u-9-4-4-c4',
          front: '为什么访问 I/O 端口时数据不能装入 cache？',
          back: 'cache 正确工作的假设之一是装入的主存块在主存中的副本不会自动变化，而 I/O 端口的值会随设备状态主动改变。若装入 cache，程序会读不到最新值，写回法下命令字也无法及时传送到设备。做法是 cache 检查物理地址是否位于 I/O 地址空间，是则读写都绕过 cache。',
          oneLine: 'cache 的一致性假设在 I/O 端口上不成立。',
          tags: ['9.4.4', 'cache'],
          source: { tag: 'textbook', page: 2029 },
        },
        {
          id: 'u-9-4-4-c5',
          front: '例 9.6 里 -O1 为什么会把轮询变成死循环？',
          back: '编译器认为 status_port 是指向主存的指针、主存中的值不会主动改变，于是判断循环中多次读出结果相同，把读状态寄存器的操作提到循环外。但 I/O 端口的值会主动改变，优化前提不成立；解决办法是用 volatile 修饰指针所指类型。',
          oneLine: '优化前提「主存值不会主动改变」在端口上不成立。',
          tags: ['9.4.4', 'volatile'],
          source: { tag: 'textbook', page: 2028, bookRef: '例 9.6' },
        },
      ],
    },
  ],
};

export default content;
