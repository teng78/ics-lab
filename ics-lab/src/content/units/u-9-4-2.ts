import type { UnitContent } from '../types';

/**
 * 9.4.2 基于总线的互连结构（教材 PDF p2020–p2023；图 9.19 在 p2021，图 9.20 在 p2023）。
 * 第一个 block 是考点速览；图 9.19 / 图 9.20 按教材图面重绘为 SVG（不含外层 <svg>）。
 */

/** 图 9.19 外设、设备控制器和 CPU 及主存的连接（按教材 p2021 图面重绘）。 */
const FIG_919_SVG = `
<defs>
  <marker id="arw942a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#0284c7"></path>
  </marker>
</defs>
<g font-size="11" fill="#0f172a" text-anchor="middle">
  <text x="150" y="20">寄存器组</text>
  <rect x="110" y="26" width="80" height="72" fill="#f8fafc" stroke="#94a3b8"></rect>
  <line x1="110" y1="44" x2="190" y2="44" stroke="#94a3b8"></line>
  <line x1="110" y1="62" x2="190" y2="62" stroke="#94a3b8"></line>
  <line x1="110" y1="80" x2="190" y2="80" stroke="#94a3b8"></line>
  <text x="150" y="94">y</text>
  <text x="96" y="78" text-anchor="end">R6</text>

  <rect x="240" y="34" width="76" height="62" fill="#e0f2fe" stroke="#0284c7"></rect>
  <text x="278" y="70">ALU</text>

  <line x1="190" y1="42" x2="236" y2="42" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>
  <line x1="238" y1="58" x2="194" y2="58" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>
  <line x1="150" y1="98" x2="150" y2="128" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>
  <line x1="164" y1="128" x2="164" y2="100" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>

  <rect x="80" y="130" width="150" height="34" fill="#e0f2fe" stroke="#0284c7"></rect>
  <text x="155" y="152">CPU 总线接口</text>

  <rect x="330" y="104" width="76" height="26" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="368" y="121">显卡</text>
  <line x1="368" y1="130" x2="368" y2="146" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>

  <rect x="320" y="148" width="96" height="34" fill="#e0f2fe" stroke="#0284c7"></rect>
  <text x="368" y="170">北桥芯片</text>

  <rect x="530" y="132" width="80" height="64" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="570" y="120">主存储器</text>
  <line x1="530" y1="152" x2="610" y2="152" stroke="#94a3b8"></line>
  <line x1="530" y1="172" x2="610" y2="172" stroke="#94a3b8"></line>
  <text x="620" y="146" text-anchor="start">0</text>
  <text x="570" y="167">y</text>
  <text x="620" y="190" text-anchor="start">A</text>

  <line x1="232" y1="165" x2="316" y2="165" stroke="#0284c7" stroke-width="1.6" marker-end="url(#arw942a)" marker-start="url(#arw942a)"></line>
  <text x="274" y="158" font-size="10">CPU（前端）总线</text>
  <line x1="418" y1="165" x2="526" y2="165" stroke="#0284c7" stroke-width="1.6" marker-end="url(#arw942a)" marker-start="url(#arw942a)"></line>
  <text x="472" y="158" font-size="10">存储器总线</text>

  <rect x="30" y="214" width="590" height="30" fill="#bae6fd" stroke="#0284c7"></rect>
  <text x="120" y="234">I/O 总线</text>
  <text x="530" y="234">I/O 总线</text>
  <rect x="320" y="208" width="96" height="42" fill="#e0f2fe" stroke="#0284c7"></rect>
  <text x="368" y="234">南桥芯片</text>
  <line x1="368" y1="208" x2="368" y2="186" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>

  <line x1="140" y1="244" x2="140" y2="272" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>
  <rect x="80" y="274" width="124" height="46" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="142" y="293">USB 控制器和接口</text>
  <text x="106" y="338" font-size="10">鼠标器</text>
  <text x="176" y="338" font-size="10">键盘</text>
  <line x1="106" y1="322" x2="106" y2="326" stroke="#0284c7" stroke-width="1.2"></line>
  <line x1="176" y1="322" x2="176" y2="326" stroke="#0284c7" stroke-width="1.2"></line>

  <line x1="290" y1="244" x2="290" y2="272" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>
  <rect x="240" y="274" width="100" height="46" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="290" y="302">以太网卡</text>
  <text x="290" y="338" font-size="10">网线</text>

  <line x1="460" y1="244" x2="460" y2="272" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942a)"></line>
  <rect x="400" y="274" width="120" height="46" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="460" y="302">磁盘控制器</text>
  <rect x="404" y="332" width="46" height="22" rx="10" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="427" y="347" font-size="10">光驱</text>
  <rect x="470" y="332" width="46" height="22" rx="10" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="493" y="347" font-size="10">disk</text>

  <rect x="556" y="246" width="56" height="62" fill="#f8fafc" stroke="#94a3b8"></rect>
  <text x="584" y="262" font-size="10">主板扩展槽</text>
  <text x="584" y="276" font-size="10">PCI 接口</text>
  <text x="572" y="300" font-size="10">声卡</text>
  <text x="598" y="300" font-size="10">视频卡</text>
</g>
`;

/** 图 9.20 基于 Intel Core i7-975 处理器的计算机系统互连结构（按教材 p2023 图面重绘）。 */
const FIG_920_SVG = `
<defs>
  <marker id="arw942b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#0284c7"></path>
  </marker>
</defs>
<g font-size="11" fill="#0f172a" text-anchor="middle">
  <rect x="200" y="20" width="170" height="58" fill="#e0f2fe" stroke="#0284c7"></rect>
  <text x="285" y="44">Intel Core i7-975</text>
  <text x="285" y="62">处理器</text>

  <rect x="450" y="14" width="110" height="22" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="505" y="29">DDR3 1066</text>
  <rect x="450" y="38" width="110" height="22" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="505" y="53">DDR3 1066</text>
  <rect x="450" y="62" width="110" height="22" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="505" y="77">DDR3 1066</text>
  <g font-size="10" fill="#334155" text-anchor="end">
    <text x="444" y="29">64b, 8.5GB/s</text>
    <text x="444" y="53">64b, 8.5GB/s</text>
    <text x="444" y="77">64b, 8.5GB/s</text>
  </g>
  <g stroke="#0284c7" stroke-width="1.4">
    <line x1="372" y1="25" x2="446" y2="25" marker-end="url(#arw942b)"></line>
    <line x1="372" y1="49" x2="446" y2="49" marker-end="url(#arw942b)"></line>
    <line x1="372" y1="73" x2="446" y2="73" marker-end="url(#arw942b)"></line>
  </g>

  <line x1="285" y1="78" x2="285" y2="128" stroke="#0284c7" stroke-width="1.6" marker-end="url(#arw942b)"></line>
  <text x="240" y="108" font-size="10">QPI</text>
  <text x="330" y="108" font-size="10">25.6GB/s</text>

  <rect x="200" y="130" width="170" height="58" fill="#e0f2fe" stroke="#0284c7"></rect>
  <text x="285" y="154">X58</text>
  <text x="285" y="172">IOH</text>

  <rect x="20" y="130" width="130" height="58" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="85" y="150" font-size="10">PCI-e 2.0 1×16、</text>
  <text x="85" y="165" font-size="10">2×16、4×8 或</text>
  <text x="85" y="180" font-size="10">其他组合</text>
  <text x="175" y="150" font-size="10" text-anchor="start">最多 36</text>
  <text x="175" y="165" font-size="10" text-anchor="start">条通路</text>
  <line x1="152" y1="159" x2="196" y2="159" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942b)" marker-start="url(#arw942b)"></line>

  <line x1="285" y1="188" x2="285" y2="238" stroke="#0284c7" stroke-width="1.6" marker-end="url(#arw942b)"></line>
  <text x="248" y="218" font-size="10">DMI</text>
  <text x="322" y="218" font-size="10">2 GB/s</text>

  <rect x="200" y="240" width="170" height="68" fill="#e0f2fe" stroke="#0284c7"></rect>
  <text x="285" y="268">ICH10</text>
  <text x="285" y="288">ICH10R</text>

  <rect x="30" y="240" width="130" height="24" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="95" y="256" font-size="10">6 个 PCI-e 1.0 ×1</text>
  <rect x="14" y="280" width="146" height="34" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="87" y="295" font-size="10">10/100/1000Mbps</text>
  <text x="87" y="309" font-size="10">网卡接口</text>
  <line x1="162" y1="252" x2="196" y2="252" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942b)" marker-start="url(#arw942b)"></line>
  <line x1="162" y1="297" x2="196" y2="297" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942b)" marker-start="url(#arw942b)"></line>

  <rect x="420" y="240" width="120" height="24" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="480" y="256" font-size="10">集成声卡</text>
  <rect x="420" y="270" width="120" height="24" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="480" y="286" font-size="10">6 个 SATA 口</text>
  <rect x="420" y="300" width="140" height="24" fill="#f0f9ff" stroke="#0284c7"></rect>
  <text x="490" y="316" font-size="10">12 个高速 USB 口</text>
  <line x1="372" y1="252" x2="416" y2="252" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942b)" marker-start="url(#arw942b)"></line>
  <line x1="372" y1="282" x2="416" y2="282" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942b)" marker-start="url(#arw942b)"></line>
  <line x1="372" y1="312" x2="416" y2="312" stroke="#0284c7" stroke-width="1.4" marker-end="url(#arw942b)" marker-start="url(#arw942b)"></line>
</g>
<text x="14" y="342" font-size="10" fill="#334155">教材 p2023：内存条速度 533MHz×2 = 1066MT/s，每个通道的存储器总线带宽为 64/8 × 1066 = 8.5GB/s。</text>
`;

const content: UnitContent = {
  unitId: 'u-9-4-2',
  contentVersion: 1,
  opening:
    '一条读磁盘的指令从 CPU 出发，要穿过哪几段总线才到磁盘控制器？数据块回来时又是沿着哪条路进内存条？带宽是按「MHz」算还是按「MT/s」算？',
  source: { tag: 'textbook', page: 2020, bookRef: '9.4.2 基于总线的互连结构' },
  requires: ['u-9-4-1'],
  terms: [
    { zh: '芯片组', en: 'chipset' },
    { zh: '北桥芯片', en: 'Memory Controller Hub (MCH)', aliases: ['主存控制器集线器'] },
    { zh: '南桥芯片', en: 'I/O Controller Hub (ICH)', aliases: ['I/O 控制器集线器'] },
    { zh: '处理器总线', en: 'processor bus', aliases: ['前端总线', 'FSB'] },
    { zh: '存储器总线', en: 'memory bus' },
    { zh: 'I/O 总线', en: 'I/O bus' },
    { zh: 'QPI 总线', en: 'Quick Path Interconnect' },
    { zh: 'IOH 芯片', en: 'Input/Output Hub' },
    { zh: 'DMI 总线', en: 'Direct Media Interface' },
    { zh: 'PCH 芯片', en: 'Platform Controller Hub' },
    { zh: 'PCI-Express 总线', en: 'PCI-Express', aliases: ['PCI-e'] },
    { zh: '链路', en: 'link' },
    { zh: '通路', en: 'lane' },
    { zh: '4 倍并发', en: 'quad pumped' },
    { zh: '8b/10b 编码', en: '8b/10b encoding' },
    { zh: '128b/130b 编码', en: '128b/130b encoding' },
    { zh: '锁相环', en: 'Phase-Locked Loop (PLL)' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '传统三芯片结构：CPU + 北桥（MCH）+ 南桥（ICH）。北桥本质上是 DMA 控制器，可通过 MCH 直接访问主存和显卡中的显存；南桥集成 USB 控制器、磁盘控制器、以太网控制器等外设控制器，并引出主板扩展槽。',
        '传统上总线分两类：处理器-存储器总线（短、高速）与 I/O 总线；有的系统把处理器总线和存储器总线分开，中间用北桥芯片（桥接器）连接。',
        '带宽算式要分清单位：FSB 的传输速率单位是 MT/s（每秒传输多少兆次），习惯说的 MHz 其实是时钟频率；从 Pentium Pro 起 FSB 用 4 倍并发，数据传输速率 = 时钟频率 × 4。',
        'FSB 带宽 = 数据传输速率 × 数据宽度 ÷ 8：1333MT/s × 64 位 ÷ 8 = 10.664GB/s。',
        'QPI 带宽 = 每秒传输次数 × 每次传输的有效数据 × 2：每次传输 20 位里有效数据 16 位 = 2B，双向所以乘 2；4.8GT/s × 2B × 2 = 19.2GB/s，6.4GT/s × 2B × 2 = 25.6GB/s。',
        'PCI-e 1.0 总带宽（GB/s）= 2.5Gb/s × 2 × 通路数 ÷ 10：×1 = 0.5GB/s，×2 = 1GB/s，×16 = 8GB/s。',
        '易错：PCI-e 是串行传输，前两代 I/O 总线（XT/ISA/EISA/VESA、PCI/AGP/PCI-X）才是并行传输的同步总线。',
        '易错：PCI-e 1.0/2.0 用 8b/10b 编码，PCI-e 3.0/4.0/5.0 用 128b/130b 编码；链路上没有专门的时钟信号，接收器用锁相环从 0-1、1-0 跳变中恢复时钟。',
      ],
      source: { tag: 'textbook', page: 2020, bookRef: '9.4.2 基于总线的互连结构' },
    },
    {
      kind: 'p',
      text: '在基于总线互连的传统计算机系统结构中，除 CPU、主存储器以及各种接插在主板扩展槽上的 I/O 控制卡（如声卡、视频卡）外，还有北桥芯片和南桥芯片，这两个超大规模集成电路芯片组成的芯片组是计算机中各个部件相互连接和通信的枢纽。该芯片组几乎集成了主板上所有的存储器控制功能和 I/O 控制功能，既实现了总线功能，又提供了各种 I/O 接口及相关控制功能。',
      source: { tag: 'textbook', page: 2020 },
    },
    {
      kind: 'definition',
      id: 'def-9-4-2-chipset',
      label: '定义 9.4.2-1 北桥芯片与南桥芯片',
      text: '北桥芯片是一个主存控制器集线器（Memory Controller Hub，MCH）芯片，本质上是一个 DMA 控制器，因此可通过 MCH 芯片直接访问主存和显卡中的显存。南桥芯片是一个 I/O 控制器集线器（I/O Controller Hub，ICH）芯片，可集成 USB 控制器、磁盘控制器、以太网控制器等各种外设控制器，也可通过南桥芯片引出若干主板扩展槽，用于接插一些 I/O 控制卡。',
      counterexample:
        '「北桥管存储、南桥管外设」只是传统三芯片结构；Intel 推出 Core i7 时北桥功能被集成到 CPU 芯片内，CPU 通过存储器总线直接和内存条相连，主板不再是传统的三芯片结构。',
      source: { tag: 'textbook', page: 2020 },
    },
    {
      kind: 'figure',
      id: 'fig-9-19',
      caption: '图 9.19 外设、设备控制器和 CPU 及主存的连接（按教材图面重绘）',
      viewBox: '0 0 650 360',
      svg: FIG_919_SVG,
      alt: '左上角是寄存器组（含 R6、y）与 ALU，二者之间有双向箭头；寄存器组下方是「CPU 总线接口」。「CPU（前端）总线」双向箭头把 CPU 总线接口与「北桥芯片」相连；北桥芯片上方接「显卡」，右侧经「存储器总线」双向箭头接「主存储器」（内部标 0、y、A）。下方一条横贯的「I/O 总线」中间嵌着「南桥芯片」，I/O 总线向下接「USB 控制器和接口」（下挂鼠标器、键盘）、「以太网卡」（下挂网线）、「磁盘控制器」（下挂光驱与 disk），右端是「主板扩展槽 PCI 接口」（下挂声卡、视频卡）。',
      source: { tag: 'textbook', page: 2021, bookRef: '图 9.19' },
    },
    {
      kind: 'p',
      text: '如图 9.19 所示，CPU 与主存之间由处理器总线（也称为前端总线）和存储器总线相连，各类 I/O 设备通过相应的设备控制器（如 USB 控制器、以太网卡、磁盘控制器）连接到 I/O 总线上，而 I/O 总线通过芯片组与主存和 CPU 连接。传统上，总线分为处理器-存储器总线和 I/O 总线。处理器-存储器总线比较短，通常是高速总线，有的系统将处理器总线和存储器总线分开，中间通过北桥芯片（桥接器）连接，CPU 芯片通过 CPU 插座插在处理器总线上，内存条通过内存条插槽插在存储器总线上。',
      source: { tag: 'textbook', page: 2021 },
    },
    {
      kind: 'definition',
      id: 'def-9-4-2-fsb',
      label: '定义 9.4.2-2 处理器总线（前端总线 FSB）与 4 倍并发',
      text: '早期 Intel 微处理器的处理器总线称为前端总线（Front Side Bus，FSB），它是主板上最快的总线，主要用于在处理器与北桥芯片之间交换信息。FSB 的传输速率单位实际上是 MT/s，表示每秒钟传输多少兆次；通常所说的总线传输速率单位 MHz 是习惯上的称呼，实际上是时钟频率单位。早期的 FSB 每个时钟传送一次数据，时钟频率与数据传输速率一致；从 Pentium Pro 开始，FSB 采用 4 倍并发（quad pumped）技术，在每个总线时钟周期内传送 4 次数据，即总线的数据传输速率等于总线时钟频率的 4 倍。',
      counterexample:
        '「1333MHz 前端总线」实际时钟频率只有 333MHz，1333 是每秒钟传输次数（MT/s），不是时钟频率。若前端总线的工作频率为 1333MHz（实际时钟频率为 333MHz）、数据宽度 64 位，则总线带宽为 10.664GB/s。',
      source: { tag: 'textbook', page: 2021 },
    },
    {
      kind: 'formula',
      tex: '\\text{FSB 数据传输速率} = \\text{时钟频率} \\times 4',
      label: '4 倍并发（quad pumped）下的数据传输速率',
      source: { tag: 'textbook', page: 2021 },
    },
    {
      kind: 'formula',
      tex: '\\text{总线带宽} = \\text{每秒传输次数} \\times \\text{数据宽度} \\div 8',
      label: '总线带宽（GB/s，数据宽度按位计）',
      source: { tag: 'textbook', page: 2021 },
    },
    {
      kind: 'definition',
      id: 'def-9-4-2-qpi',
      label: '定义 9.4.2-3 QPI 总线',
      text: 'Intel 推出 Core i7 时，北桥芯片的功能被集成到 CPU 芯片内，CPU 通过存储器总线（即内存条插槽）直接和内存条相连，而在 CPU 芯片与其他 CPU 芯片之间，以及 CPU 芯片与 IOH（Input/Output Hub）芯片之间，则通过 QPI（Quick Path Interconnect）总线相连。QPI 总线是一种基于包传输的高速点对点连接协议，采用差分信号与专门的时钟信号进行传输。QPI 总线有 20 条数据线，发送方（TX）和接收方（RX）有各自的时钟信号，每个时钟周期传输两次。一个 QPI 数据包包含 80 位，需要两个时钟周期或 4 次传输才能完成整个数据包的传送；在每次传输的 20 位数据中，有效数据占 16 位，其余 4 位用于循环冗余校验。由于 QPI 是双向的，在发送的同时也可以接收另一端传输的数据。',
      counterexample:
        'QPI 的速度单位是 GT/s 而不是「每次传输 20 位全算有效」：每次传输 20 位里只有 16 位是有效数据，另外 4 位用于循环冗余校验。',
      source: { tag: 'textbook', page: 2021 },
    },
    {
      kind: 'formula',
      tex: '\\text{QPI 总带宽} = \\text{每秒传输次数} \\times \\text{每次传输的有效数据} \\times 2',
      label: 'QPI 总线带宽（乘 2 是因为双向同时收发）',
      source: { tag: 'textbook', page: 2022 },
    },
    {
      kind: 'p',
      text: 'QPI 总线的速度单位通常为 GT/s，若 QPI 的时钟频率为 2.4GHz，则速度为 4.8GT/s，表示每秒传输 4.8G 次数据，并称该 QPI 工作频率为 4.8GT/s。因此，QPI 工作频率为 4.8GT/s 的总带宽为 4.8GT/s × 2B × 2 = 19.2GB/s；QPI 工作频率为 6.4GT/s 的总带宽为 6.4GT/s × 2B × 2 = 25.6GB/s。',
      source: { tag: 'textbook', page: 2022 },
    },
    {
      kind: 'definition',
      id: 'def-9-4-2-memory-bus',
      label: '定义 9.4.2-4 存储器总线',
      text: '早期的存储器总线由北桥芯片控制，处理器通过北桥芯片和主存、图形卡（显卡）以及南桥芯片进行互连；但后来的处理器芯片（如 Core i7）集成了主存控制器，因而存储器总线直接连接到处理器。设计芯片组时需要确定其能够处理的主存类型，故存储器总线有不同的运行速度。Core i7 处理器支持三通道 DDR3 SDRAM 内存条插槽，因此处理器中包含一个主存控制器，并有三组并行传输的存储器总线，连接的内存条以并行方式存取信息，从而提升主存带宽。',
      counterexample:
        '图 9.20 中存储器总线宽度 64 位、每秒传输 1066M 次，单通道带宽 1066M × 64/8 ≈ 8.5GB/s，3 个通道总带宽约 25.6GB/s——8.5GB/s 是「每个通道」的带宽，不是三通道合计。',
      source: { tag: 'textbook', page: 2022 },
    },
    {
      kind: 'table',
      caption: '表 9.4.2-1 三代 I/O 总线',
      head: ['代', '总线', '传输方式', '状态'],
      rows: [
        ['第一代', 'XT 总线、ISA 总线、EISA 总线、VESA 总线', '并行传输的同步总线', '早已被淘汰'],
        ['第二代', 'PCI 总线、AGP 总线、PCI-X 总线', '并行传输的同步总线', '——'],
        ['第三代', 'PCI-Express（PCI-e）总线', '串行传输', '现行'],
      ],
      note: '教材 p2022 原文：前两代 I/O 总线采用并行传输的同步总线，而 PCI-e 总线采用串行传输方式。',
      source: { tag: 'textbook', page: 2022 },
    },
    {
      kind: 'definition',
      id: 'def-9-4-2-pcie',
      label: '定义 9.4.2-5 PCI-e 链路、通路与编码',
      text: '两个 PCI-e 设备之间以一个链路（link）相连，每个链路可包含多条通路（lane），可能的通路数为 1、2、4、8、16 或 32，PCI-e×n 表示具有 n 个通路的 PCI-e 链路。PCI-e 每条通路由发送和接收数据线构成，发送和接收两个方向各有两条差分信号线，可同时发送和接收数据。在发送和接收过程中会对每个数据字节进行编码，以保证所有位都含有信号电平的跳变——因为链路上没有专门的时钟信号，接收器使用锁相环（PLL）从进入的位流 0-1 和 1-0 跳变中恢复时钟。PCI-e 1.0 和 PCI-e 2.0 采用 8b/10b 编码方案（每 8 位数据编码成 10 位），PCI-e 3.0、PCI-e 4.0、PCI-e 5.0 采用 128b/130b 编码方案（每 128 位数据编码成 130 位）。',
      counterexample:
        '通路数不是任意整数：只能是 1、2、4、8、16 或 32；「PCI-e×3」这种写法不在教材给出的取值里。',
      source: { tag: 'textbook', page: 2022 },
    },
    {
      kind: 'formula',
      tex: '\\text{PCI-e 1.0 总带宽（GB/s）} = \\frac{2.5\\,\\text{Gb/s} \\times 2 \\times \\text{通路数}}{10}',
      label: 'PCI-e 1.0 总带宽（除以 10 来自 8b/10b 编码，分子乘 2 是因为收发两个方向）',
      source: { tag: 'textbook', page: 2022 },
    },
    {
      kind: 'p',
      text: '将北桥芯片功能集成到 CPU 芯片后，主板上的芯片组不再是传统的三芯片结构（CPU + 北桥 + 南桥）。根据需求有多种主板芯片组结构，有的是双芯片结构（CPU + PCH），有的是三芯片结构（CPU + IOH + ICH）。其中，双芯片结构中的 PCH（Platform Controller Hub）芯片除包含原南桥芯片 ICH 的 I/O 控制器集线器功能外，原北桥芯片中的图形显示控制单元和管理引擎（Management Engine，ME）单元也集成到 PCH 中，另外还包括非易失 RAM（NVRAM）控制单元等，因此 PCH 比以前南桥芯片的功能复杂得多。',
      source: { tag: 'textbook', page: 2022 },
    },
    {
      kind: 'figure',
      id: 'fig-9-20',
      caption: '图 9.20 基于 Intel Core i7-975 处理器的计算机系统互连结构（按教材图面重绘）',
      viewBox: '0 0 580 350',
      svg: FIG_920_SVG,
      alt: '顶部是「Intel Core i7-975 处理器」方框，右侧三条箭头各标「64b, 8.5GB/s」分别接到三个「DDR3 1066」内存条方框。处理器向下经标「QPI 25.6GB/s」的箭头连到「X58 IOH」方框；IOH 左侧是「PCI-e 2.0 1×16、2×16、4×8 或其他组合」方框，中间标注「最多 36 条通路」。IOH 向下经标「DMI 2 GB/s」的箭头连到「ICH10 / ICH10R」方框；ICH 左侧接「6 个 PCI-e 1.0 ×1」与「10/100/1000Mbps 网卡接口」，右侧接「集成声卡」「6 个 SATA 口」「12 个高速 USB 口」。',
      source: { tag: 'textbook', page: 2023, bookRef: '图 9.20' },
    },
    {
      kind: 'p',
      text: '在图 9.20 中，IOH 的重要功能是提供对 PCI-e 2.0 的支持，最多可支持 36 条 PCI-e 2.0 通路，可以配置为一个或两个 PCI-e 2.0 × 16 的链路，或者 4 个 PCI-e 2.0 × 8 的链路，或者其他的组合，如 8 个 PCI-e 2.0 × 4 的链路等。这些 PCI-e 链路可以支持多个图形显示卡。IOH 与 ICH 芯片（ICH10 或 ICH10R）通过 DMI（Direct Media Interface）总线连接。DMI 采用点对点方式，时钟频率为 100MHz，因为上行与下行各有 1GB/s 的数据传输率，所以总带宽为 2GB/s。ICH 芯片中集成了相对慢速的外设 I/O 接口，包括 6 个 PCI-e 1.0 × 1 接口、10/100/1000Mbps 网卡接口、集成声卡（HD Audio）、6 个 SATA 硬盘控制接口和 12 个支持 USB 2.0 标准的 USB 接口。若采用 ICH10R 芯片，则还支持 RAID 功能，即 ICH10R 芯片中还包含 RAID 控制器，所支持的 RAID 等级有 SATA RAID 0、RAID 1、RAID 5、RAID 10 等。',
      source: { tag: 'textbook', page: 2023 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-9-4-2-bus-path',
        kind: 'io-path',
        title: '一条读磁盘命令穿过三芯片结构：下行与上行各走哪几段总线？',
        question:
          '先预测下一步是软件调用还是硬件事件、发生在哪一层，再提交。注意 t = 7 之后层号开始变小——数据是沿着命令的反方向回来的。',
        tasks: [
          't = 1：这一层发起的「总线事务」是什么？它属于软件还是硬件？',
          't = 2：QPI 传一个数据包要几次传输？为什么每次 20 位里只有 16 位有效？',
          't = 4：DMI 的 2GB/s 是怎么来的？',
          't = 7→8：层号为什么变小了？下行与上行分别对应什么？',
          't = 13：写内存条走的是哪一段总线？带宽按几个通道算？',
          't = 14：中断请求为什么又落回最靠近硬件的那一层？',
          '只看硬件事件：这条路径上一共几段总线？',
        ],
        params: {
          layers: [
            { name: 'CPU（Core i7-975 处理器芯片）', role: '集成主存控制器，执行 I/O 指令并发起总线事务' },
            { name: '存储器总线', role: '内存条插槽，三通道 DDR3 SDRAM，每通道 64 位、约 8.5GB/s' },
            { name: 'QPI 总线', role: '处理器与 IOH 之间的点对点包传输互连，双向同时收发' },
            { name: 'IOH 芯片（X58）', role: '提供对 PCI-e 2.0 的支持，最多 36 条通路' },
            { name: 'DMI 总线', role: 'IOH 与 ICH 之间的点对点互连，上行与下行各 1GB/s' },
            { name: 'ICH 芯片（ICH10 / ICH10R）', role: '集成相对慢速的外设 I/O 接口（PCI-e 1.0 ×1、网卡、声卡、SATA、USB）' },
            { name: 'I/O 总线（PCI-e / SATA）', role: '为主板扩展槽与外设控制器提供输入/输出通路' },
            { name: '磁盘控制器与磁盘', role: '设备控制器（I/O 接口）及其驱动的外设' },
          ],
          events: [
            { t: 1, kind: 'software', layer: 'CPU（Core i7-975 处理器芯片）', text: 'CPU 执行 I/O 指令，把读命令写往磁盘控制器的控制寄存器，发起一次总线事务' },
            { t: 2, kind: 'hardware', layer: 'QPI 总线', text: '命令以 QPI 数据包形式从 CPU 送往 IOH：一个包 80 位，需 2 个时钟周期或 4 次传输，每次 20 位中有效数据 16 位' },
            { t: 3, kind: 'hardware', layer: 'IOH 芯片（X58）', text: 'IOH 收到命令，按 PCI-e 2.0 通路转发到相应链路' },
            { t: 4, kind: 'hardware', layer: 'DMI 总线', text: '命令经 DMI 送到 ICH：DMI 点对点、时钟频率 100MHz，上行与下行各 1GB/s，总带宽 2GB/s' },
            { t: 5, kind: 'hardware', layer: 'ICH 芯片（ICH10 / ICH10R）', text: 'ICH 译码后把命令送到它集成的 6 个 SATA 硬盘控制接口之一' },
            { t: 6, kind: 'hardware', layer: 'I/O 总线（PCI-e / SATA）', text: '命令经 I/O 总线到达磁盘控制器' },
            { t: 7, kind: 'hardware', layer: '磁盘控制器与磁盘', text: '磁盘控制器驱动磁盘读出一个固定大小的数据块' },
            { t: 8, kind: 'hardware', layer: 'I/O 总线（PCI-e / SATA）', text: '读出的数据块由 DMA 经 I/O 总线上行' },
            { t: 9, kind: 'hardware', layer: 'ICH 芯片（ICH10 / ICH10R）', text: '数据块经过 ICH' },
            { t: 10, kind: 'hardware', layer: 'DMI 总线', text: '数据块经 DMI 上行（上行方向 1GB/s）' },
            { t: 11, kind: 'hardware', layer: 'IOH 芯片（X58）', text: '数据块到达 IOH' },
            { t: 12, kind: 'hardware', layer: 'QPI 总线', text: '数据块经 QPI 上行送回 CPU 芯片内的主存控制器' },
            { t: 13, kind: 'hardware', layer: '存储器总线', text: '主存控制器经存储器总线把数据块写入内存条：每通道 64 位、约 8.5GB/s，三通道合计约 25.6GB/s' },
            { t: 14, kind: 'hardware', layer: '磁盘控制器与磁盘', text: '整个数据块传送完成，磁盘控制器向中断控制器发出中断请求，通知 CPU' },
          ],
        },
        notes: [
          '层按「离用户最近 → 离硬件最近」排列；层号变大记为下行（请求往设备送），变小记为上行（数据往回送）。',
          '每一步的所属层都由事件里的 layer 字段显式指定，不依赖关键词推断。',
          't = 14 落在最靠近硬件的那一层，所以它的方向标签会显示「下行」——这是因为中断请求确实来自设备侧，而不是因为数据又走了一遍下行路径。',
          't = 2 的「80 位 / 2 个时钟周期 / 4 次传输 / 每次 20 位中 16 位有效」取自教材 p2021–p2022；带宽算式见上方 QPI 公式。',
          '本实验只画一条数据块传送，不演示中断响应与中断服务程序的三个阶段（见 9.3.3）。',
          '传统三芯片结构下，QPI 与 IOH 的位置由北桥芯片承担；教材 p2022 指出 Core i7 已把北桥功能集成进 CPU 芯片。',
        ],
        source: {
          tag: 'supplement',
          page: 2023,
          note: '互连结构与各段带宽取自教材 p2020–p2023（图 9.19、图 9.20）；逐事件的时间线为本站按图 9.20 的连接关系自拟',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-9-4-2-bandwidth',
      label: '例 9.4.2-1 按图 9.20 逐段算带宽',
      text: '基于 Intel Core i7-975 的三芯片结构中，处理器提供一组 QPI 总线与 IOH 相连；内存条速度为 533MHz × 2 = 1066MT/s，存储器总线宽度 64 位，共三个通道；IOH 与 ICH 之间是 DMI；ICH 上有 6 个 PCI-e 1.0 × 1 接口。请逐段算出各总线的带宽。',
      steps: [
        'QPI：教材 p2023 直接给出该 QPI 总线带宽为 25.6GB/s。按算式核对：QPI 工作频率 6.4GT/s 时，总带宽 = 6.4GT/s × 2B × 2 = 25.6GB/s（每次传输 20 位中 16 位有效 = 2B，双向所以乘 2）。',
        '存储器总线（单通道）：每秒传输 1066M 次、数据宽度 64 位，带宽 = 1066M × 64 ÷ 8 ≈ 8.5GB/s。教材 p2022 也用 1066M × 64/8 ≈ 8.5GB/s 给出同一结果。',
        '存储器总线（三通道）：Core i7 支持三通道 DDR3 SDRAM，三组并行传输的存储器总线，3 × 8.5GB/s ≈ 25.6GB/s，与配套内存条型号 DDR3-1066 对应。',
        'DMI：时钟频率 100MHz，上行与下行各有 1GB/s 的数据传输率，总带宽 = 1 + 1 = 2GB/s。',
        'PCI-e 1.0 × 1：总带宽 = 2.5Gb/s × 2 × 1 ÷ 10 = 0.5GB/s。',
        'PCI-e 1.0 × 16：总带宽 = 2.5Gb/s × 2 × 16 ÷ 10 = 8GB/s（教材 p2022 给出的数值）。',
        'IOH 侧：最多支持 36 条 PCI-e 2.0 通路，可配置为 1 或 2 个 ×16、4 个 ×8，或 8 个 ×4 等组合。',
      ],
      marks: [
        '「MHz」与「MT/s」不要混：533MHz 的内存条速度写成 533MHz × 2 = 1066MT/s，带宽用的是 1066 这个每秒传输次数。',
        'DMI 的 2GB/s 是「上行 1GB/s + 下行 1GB/s」，不是单方向 2GB/s。',
        'PCI-e 公式里的 ÷10 来自 8b/10b 编码（每 8 位数据编码成 10 位）。',
      ],
      source: { tag: 'textbook', page: 2023, bookRef: '图 9.20' },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-2-x1',
        kind: 'numeric',
        level: 2,
        prompt:
          '某前端总线采用 4 倍并发（quad pumped）技术，实际时钟频率为 333MHz，总线数据宽度为 64 位。求该总线的带宽（单位 GB/s，保留三位小数）。',
        answer: '10.664',
        accepted: ['10.664', '10.664GB/s', '10.66', '10.656'],
        unit: 'GB/s',
        hints: [
          '先由时钟频率算数据传输速率：4 倍并发下每秒传输次数 = 时钟频率 × 4。',
          '再由带宽 = 每秒传输次数 × 数据宽度 ÷ 8（数据宽度按位计）。',
        ],
        solution: [
          '数据传输速率 = 333MHz × 4 = 1332MT/s，教材按 1333MT/s（1.333GT/s）计，习惯上称 1333MHz。',
          '带宽 = 1333M 次/秒 × 64 位 ÷ 8 = 1333M × 8 字节/秒 = 10664MB/s = 10.664GB/s。',
          '教材 p2021 原文给出的数值正是 10.664GB/s。',
        ],
        keyStep: '时钟频率 × 4 得到 MT/s，再乘数据宽度 ÷ 8',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-2-x2',
        kind: 'numeric',
        level: 2,
        prompt: '按 PCI-e 1.0 规范，一个 PCI-e × 8 链路的总带宽是多少（单位 GB/s）？',
        answer: '4',
        accepted: ['4', '4GB/s', '4.0'],
        unit: 'GB/s',
        hints: [
          'PCI-e 1.0 通路中每个方向的发送或接收速率为 2.5Gb/s。',
          '总带宽（GB/s）= 2.5Gb/s × 2 × 通路数 ÷ 10。',
        ],
        solution: [
          '代入公式：2.5Gb/s × 2 × 8 ÷ 10 = 40 ÷ 10 = 4GB/s。',
          '核对教材给出的锚点：×1 = 0.5GB/s、×2 = 1GB/s、×16 = 8GB/s，×8 恰为其中间值 4GB/s。',
        ],
        keyStep: '2.5 × 2 × 通路数 ÷ 10',
        replay: { labId: 'lab-9-4-2-bus-path', step: 5 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-2-x3',
        kind: 'choice',
        level: 1,
        prompt: '教材指出，北桥芯片（MCH）本质上是一个什么部件，因此可通过它直接访问主存和显卡中的显存？',
        options: [
          { label: 'A', text: 'DMA 控制器' },
          { label: 'B', text: '中断控制器' },
          { label: 'C', text: '锁相环（PLL）' },
          { label: 'D', text: 'RAID 控制器' },
        ],
        answer: 'A',
        hints: ['教材 p2020 对北桥芯片的定性只有一句话。', '它叫「主存控制器集线器」。'],
        solution: [
          '教材原文：北桥芯片是一个主存控制器集线器（Memory Controller Hub，MCH）芯片，本质上是一个 DMA 控制器，因此，可通过 MCH 芯片，直接访问主存和显卡中的显存。',
          '中断控制器在 9.4.5 讨论；锁相环用于 PCI-e 接收端恢复时钟；RAID 控制器在 ICH10R 里。选 A。',
        ],
        keyStep: 'MCH 本质是 DMA 控制器',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-2-x4',
        kind: 'choice',
        level: 2,
        prompt: '关于 PCI-e 总线，下列说法正确的是？',
        options: [
          { label: 'A', text: 'PCI-e 采用并行传输的同步总线，链路上有专门的时钟信号' },
          { label: 'B', text: 'PCI-e 采用串行传输；链路上没有专门的时钟信号，接收器用锁相环从位流跳变中恢复时钟' },
          { label: 'C', text: 'PCI-e 3.0 / 4.0 / 5.0 采用 8b/10b 编码方案' },
          { label: 'D', text: '一个 PCI-e 链路的通路数可以是任意正整数' },
        ],
        answer: 'B',
        hints: [
          '教材 p2022：前两代 I/O 总线采用并行传输的同步总线，而 PCI-e 总线采用串行传输方式。',
          '编码方案分两档：1.0 / 2.0 用 8b/10b，3.0 / 4.0 / 5.0 用 128b/130b。',
        ],
        solution: [
          'PCI-e 采用串行传输；每条通路由发送和接收数据线构成，发送和接收两个方向各有两条差分信号线，可同时收发。',
          '链路上没有专门的时钟信号，接收器使用锁相环（PLL）从进入的位流 0-1 和 1-0 跳变中恢复时钟。',
          'C 错：3.0/4.0/5.0 用 128b/130b；D 错：通路数只能是 1、2、4、8、16 或 32。选 B。',
        ],
        keyStep: 'PCI-e 串行 + 无专用时钟线 + PLL 恢复时钟',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-4-2-x5',
        kind: 'numeric',
        level: 3,
        prompt:
          '某计算机的存储器总线宽度为 64 位，每秒传输 1066M 次，采用三通道并行传输。求三个通道的总带宽（单位 GB/s，保留一位小数）。',
        answer: '25.6',
        accepted: ['25.6', '25.6GB/s', '25.584'],
        unit: 'GB/s',
        hints: [
          '先算单通道：每秒传输次数 × 数据宽度 ÷ 8。',
          '三通道是三组并行传输的存储器总线，把单通道带宽乘 3。',
        ],
        solution: [
          '单通道带宽 = 1066M × 64 ÷ 8 = 1066M × 8 = 8528MB/s ≈ 8.5GB/s。',
          '三通道总带宽 = 3 × 8.5GB/s ≈ 25.6GB/s。',
          '教材 p2022 给出的正是「3 个通道的总带宽约为 25.6GB/s，与此配套的内存条型号为 DDR3-1066」。',
        ],
        keyStep: '先单通道 1066×64/8≈8.5，再乘 3',
        replay: { labId: 'lab-9-4-2-bus-path', step: 12 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-9-4-2-c1',
          front: '前端总线（FSB）的带宽怎么算？「1333MHz」实际指什么？',
          back: 'FSB 的传输速率单位实际是 MT/s（每秒传输多少兆次），习惯说的 MHz 是时钟频率。从 Pentium Pro 起 FSB 采用 4 倍并发，数据传输速率 = 时钟频率 × 4。带宽 = 每秒传输次数 × 数据宽度 ÷ 8。例：时钟 333MHz、数据宽度 64 位 → 1333MT/s × 64 ÷ 8 = 10.664GB/s。',
          oneLine: '4 倍并发 → MT/s = 时钟 × 4；带宽 = MT/s × 位宽 ÷ 8。',
          tags: ['9.4.2', '前端总线', '带宽'],
          source: { tag: 'textbook', page: 2021 },
        },
        {
          id: 'u-9-4-2-c2',
          front: 'QPI 总线的带宽公式是什么？一次传输里有多少位是有效数据？',
          back: 'QPI 总带宽 = 每秒传输次数 × 每次传输的有效数据 × 2。QPI 有 20 条数据线，每个时钟周期传输两次；一个数据包 80 位，需 2 个时钟周期或 4 次传输；每次传输的 20 位中有效数据占 16 位（= 2B），其余 4 位用于循环冗余校验。乘 2 是因为双向可同时收发。例：4.8GT/s × 2B × 2 = 19.2GB/s；6.4GT/s × 2B × 2 = 25.6GB/s。',
          oneLine: '带宽 = 每秒传输次数 × 2B × 2（20 位里 16 位有效）。',
          tags: ['9.4.2', 'QPI', '带宽'],
          source: { tag: 'textbook', page: 2022 },
        },
        {
          id: 'u-9-4-2-c3',
          front: 'PCI-e 1.0 的总带宽怎么算？通路数能取哪些值？',
          back: '总带宽（GB/s）= 2.5Gb/s × 2 × 通路数 ÷ 10。通路数只能是 1、2、4、8、16 或 32，PCI-e × n 表示具有 n 个通路的链路。锚点：×1 = 0.5GB/s，×2 = 1GB/s，×16 = 8GB/s。除以 10 来自 8b/10b 编码。',
          oneLine: '2.5 × 2 × 通路数 ÷ 10；通路数 ∈ {1,2,4,8,16,32}。',
          tags: ['9.4.2', 'PCI-e', '带宽'],
          source: { tag: 'textbook', page: 2022 },
        },
        {
          id: 'u-9-4-2-c4',
          front: '北桥芯片和南桥芯片各管什么？',
          back: '北桥芯片是主存控制器集线器（MCH），本质上是一个 DMA 控制器，可通过它直接访问主存和显卡中的显存。南桥芯片是 I/O 控制器集线器（ICH），可集成 USB 控制器、磁盘控制器、以太网控制器等各种外设控制器，也可引出若干主板扩展槽接插 I/O 控制卡。',
          oneLine: '北桥 MCH（本质是 DMA 控制器）管主存与显存；南桥 ICH 管外设控制器与扩展槽。',
          tags: ['9.4.2', '芯片组'],
          source: { tag: 'textbook', page: 2020 },
        },
        {
          id: 'u-9-4-2-c5',
          front: 'PCI-e 为什么要在链路上做编码？两档编码方案分别是什么？',
          back: '因为链路上没有专门的时钟信号，接收器使用锁相环（PLL）从进入的位流 0-1 和 1-0 跳变中恢复时钟，所以要对每个数据字节编码以保证所有位都含有信号电平的跳变。PCI-e 1.0 和 2.0 用 8b/10b（每 8 位编码成 10 位）；PCI-e 3.0、4.0、5.0 用 128b/130b（每 128 位编码成 130 位），大大提升了数据传输效率。',
          oneLine: '无专用时钟线 → 靠跳变恢复时钟 → 8b/10b（1.0/2.0）与 128b/130b（3.0 起）。',
          tags: ['9.4.2', 'PCI-e', '编码'],
          source: { tag: 'textbook', page: 2022 },
        },
      ],
    },
  ],
};

export default content;
