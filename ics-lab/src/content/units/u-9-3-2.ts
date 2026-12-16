import type { UnitContent } from '../types';

/**
 * 9.3.2 设备驱动程序（教材 PDF p1971–p1977；图 9.12 / 图 9.13 在 p1972–p1973，
 * 图 9.14 / 图 9.15 在 p1974，图 9.16 在 p1976）。
 * 第一个 block 是考点速览；图 9.14 / 图 9.15 按教材图面重绘为 SVG（不含外层 <svg>）。
 * 实验用 io-path（6 层 16 步），params 与 u-9-3-1 的 io-path 实验不同。
 */

/** 图 9.14 中断控制 I/O 的过程（按教材 p1974 图面重绘）。 */
const FIG_914_SVG = `
<defs>
  <marker id="arw932a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M0 0 L10 5 L0 10 z" fill="#0284c7"></path>
  </marker>
</defs>
<g fill="#f0f9ff" stroke="#0284c7" stroke-width="1.3">
  <rect x="180" y="20" width="200" height="36"></rect>
  <rect x="180" y="72" width="200" height="36"></rect>
  <rect x="440" y="72" width="160" height="36"></rect>
  <rect x="430" y="126" width="180" height="36"></rect>
  <rect x="200" y="238" width="160" height="36"></rect>
  <rect x="180" y="374" width="200" height="36"></rect>
  <rect x="180" y="430" width="200" height="36"></rect>
  <rect x="200" y="486" width="160" height="36"></rect>
</g>
<g fill="#f0f9ff" stroke="#0284c7" stroke-width="1.3">
  <polygon points="230,187 280,161 330,187 280,213"></polygon>
  <polygon points="230,322 280,296 330,322 280,348"></polygon>
</g>
<g font-size="13" fill="#0f172a" text-anchor="middle">
  <text x="280" y="43">执行启动I/O的指令</text>
  <text x="280" y="95">CPU运行其他进程</text>
  <text x="520" y="95">外设工作</text>
  <text x="520" y="149">外设完成任务</text>
  <text x="280" y="192">是否完成</text>
  <text x="280" y="261">CPU读I/O状态</text>
  <text x="280" y="327">是否出错</text>
  <text x="280" y="397">CPU与数据端口交换数据</text>
  <text x="280" y="453">执行启动I/O的指令</text>
  <text x="280" y="509">中断返回</text>
</g>
<g font-size="13" fill="#0f172a">
  <text x="470" y="43">外设被启动</text>
</g>
<g stroke="#0284c7" stroke-width="1.4" fill="none" marker-end="url(#arw932a)">
  <line x1="280" y1="56" x2="280" y2="70"></line>
  <line x1="520" y1="52" x2="520" y2="70"></line>
  <line x1="520" y1="108" x2="520" y2="124"></line>
  <path d="M520 162 L520 187 L334 187"></path>
  <line x1="280" y1="213" x2="280" y2="236"></line>
  <line x1="280" y1="274" x2="280" y2="294"></line>
  <line x1="280" y1="348" x2="280" y2="372"></line>
  <line x1="280" y1="410" x2="280" y2="428"></line>
  <line x1="280" y1="466" x2="280" y2="484"></line>
  <line x1="230" y1="187" x2="152" y2="187"></line>
  <line x1="230" y1="322" x2="152" y2="322"></line>
</g>
<g stroke="#0284c7" stroke-width="1.2" fill="none" stroke-dasharray="5 4" marker-end="url(#arw932a)">
  <line x1="380" y1="38" x2="462" y2="38"></line>
  <path d="M380 448 L625 448 L625 38 L574 38"></path>
</g>
<g font-size="12" fill="#334155">
  <text x="336" y="181">中断请求</text>
  <text x="192" y="180">Y</text>
  <text x="292" y="228">N</text>
  <text x="192" y="315">Y</text>
  <text x="292" y="363">N</text>
</g>
<g font-size="13" fill="#0f172a" text-anchor="end">
  <text x="144" y="183">请求I/O的用户进程解除</text>
  <text x="144" y="201">阻塞，进入就绪队列</text>
  <text x="144" y="327">出错处理</text>
</g>
`;

/** 图 9.15 CPU 与外设并行工作（按教材 p1974 图面重绘）。 */
const FIG_915_SVG = `
<defs>
  <marker id="arw932b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M0 0 L10 5 L0 10 z" fill="#0284c7"></path>
  </marker>
</defs>
<g font-size="11" fill="#0f172a">
  <text x="8" y="42">外设</text>
  <text x="8" y="82">中断服务</text>
  <text x="8" y="117">CPU</text>
</g>
<g fill="none" stroke="#0284c7" stroke-width="1.3">
  <rect x="97" y="43" width="92" height="10"></rect>
  <rect x="274" y="43" width="91" height="10"></rect>
  <rect x="456" y="43" width="89" height="10"></rect>
  <line x1="214" y1="75" x2="296" y2="75"></line>
  <line x1="396" y1="75" x2="477" y2="75"></line>
  <line x1="74" y1="114" x2="215" y2="114"></line>
  <line x1="296" y1="114" x2="397" y2="114"></line>
  <line x1="477" y1="114" x2="576" y2="114"></line>
</g>
<g fill="none" stroke="#0284c7" stroke-width="1" stroke-dasharray="3 3">
  <line x1="97" y1="53" x2="97" y2="114"></line>
  <line x1="274" y1="53" x2="274" y2="75"></line>
  <line x1="456" y1="53" x2="456" y2="75"></line>
</g>
<g fill="none" stroke="#0284c7" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arw932b)">
  <line x1="189" y1="53" x2="189" y2="112"></line>
  <line x1="365" y1="53" x2="365" y2="112"></line>
  <line x1="545" y1="53" x2="545" y2="112"></line>
  <line x1="296" y1="75" x2="296" y2="112"></line>
  <line x1="477" y1="75" x2="477" y2="112"></line>
  <line x1="214" y1="114" x2="214" y2="77"></line>
  <line x1="396" y1="114" x2="396" y2="77"></line>
</g>
<g font-size="11" fill="#0f172a" text-anchor="middle">
  <text x="143" y="27">工作</text>
  <text x="320" y="27">工作</text>
  <text x="500" y="27">工作</text>
  <text x="198" y="18">完</text>
  <text x="198" y="32">成</text>
  <text x="376" y="18">完</text>
  <text x="376" y="32">成</text>
  <text x="556" y="18">完</text>
  <text x="556" y="32">成</text>
  <text x="255" y="90">启</text>
  <text x="255" y="104">动</text>
  <text x="436" y="90">启</text>
  <text x="436" y="104">动</text>
  <text x="98" y="130">启</text>
  <text x="98" y="144">动</text>
  <text x="182" y="130">请</text>
  <text x="182" y="144">求</text>
  <text x="214" y="130">响</text>
  <text x="214" y="144">应</text>
  <text x="302" y="130">返</text>
  <text x="302" y="144">回</text>
  <text x="362" y="130">请</text>
  <text x="362" y="144">求</text>
  <text x="394" y="130">响</text>
  <text x="394" y="144">应</text>
  <text x="482" y="130">返</text>
  <text x="482" y="144">回</text>
  <text x="543" y="130">请</text>
  <text x="543" y="144">求</text>
</g>
`;

const content: UnitContent = {
  unitId: 'u-9-3-2',
  contentVersion: 1,
  opening: '打印一个字符要 5ms。这 5ms 里 CPU 是在那儿一直查打印机状态，还是已经去干别的了？',
  source: { tag: 'textbook', page: 1971, bookRef: '9.3.2 设备驱动程序' },
  requires: ['u-9-3-1'],
  terms: [
    { zh: '设备驱动程序', en: 'device driver' },
    { zh: '设备控制器', en: 'device controller' },
    { zh: 'I/O端口', en: 'I/O port' },
    { zh: '控制端口', en: 'control port' },
    { zh: '状态端口', en: 'status port' },
    { zh: '数据端口', en: 'data port' },
    { zh: '程序直接控制I/O方式', en: 'programmed I/O', aliases: ['查询方式', '轮询方式', 'polling'] },
    { zh: '忙等待', en: 'busy waiting' },
    { zh: '中断控制I/O方式', en: 'interrupt-driven I/O' },
    { zh: '中断请求信号', en: 'interrupt request signal' },
    { zh: '中断源', en: 'interrupt source' },
    { zh: '中断号', en: 'interrupt number' },
    { zh: '处理器调度程序', en: 'scheduler' },
    { zh: '直接存储器访问', en: 'Direct Memory Access (DMA)' },
    { zh: 'DMA控制器', en: 'DMA controller' },
    { zh: 'I/O存储管理部件', en: 'I/O Memory Management Unit (IOMMU)' },
    { zh: '连续内存分配器', en: 'Contiguous Memory Allocator (CMA)' },
    { zh: '过时数据问题', en: 'stale data problem', aliases: ['DMA一致性问题'] },
    { zh: '数据直接输入/输出', en: 'Data Direct I/O (DDIO)' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '设备驱动程序是与设备相关的 I/O 软件部分，每个驱动程序只处理一种外设或一类紧密相关的外设；CPU 通过 I/O 指令访问设备控制器里的三种 I/O 端口：向控制端口发控制命令启动外设、从状态端口读状态、与数据端口交换数据。',
        'Linux 提供 readb() / writeb() 等抽象，用于从 I/O 端口读出或向 I/O 端口写入 1 字节数据；I/O 指令与指令集体系结构相关。',
        'I/O 控制方式有三种：程序直接控制 I/O 方式（查询 / 轮询 polling）、中断控制 I/O 方式、DMA 控制 I/O 方式。',
        '程序直接控制 I/O：驱动程序执行与外设 I/O 完全串行，要等用户进程的全部 I/O 请求完成后才返回上层；**此方式下用户进程在 I/O 过程中不会被阻塞**，内核空间 I/O 软件一直代表用户进程在内核态处理。CPU 在外设未就绪时一直忙等待，外设比 CPU 慢很多时会浪费大量处理器时间。',
        '中断控制 I/O：启动外设传第一个数据 → 阻塞请求 I/O 的用户进程并调度其他进程 → 外设完成后发中断请求信号 → CPU 上下文切换调出中断服务程序 → 启动后续数据 I/O → 中断返回到被打断的进程。',
        '中断控制 I/O 每次中断只传送一个数据（字符串打印例子里每次中断只打印一个字符），而 CPU 为响应中断要额外做保存断点和程序状态字、保存现场、查询中断号、调用中断服务程序等许多操作 → 硬盘、网卡等高速设备不适合用中断控制方式，通常改用 DMA。',
        'DMA：专门的 DMA 控制器直接控制外设与主存交换数据，数据不经过 CPU；寄存器有主存地址寄存器、设备地址寄存器、字计数器、控制寄存器；传送前先做 DMA 初始化。',
        'DMA 控制器每完成一个数据的传送就把字计数器减 1 并更新主存地址，功能相当于用专用硬件执行 memcpy()；字计数器为 0 时发「DMA 结束」中断请求信号。',
        'DMA 方式下 CPU 只需在最初的 DMA 初始化和最后处理「DMA 结束」中断时介入，CPU 用于 I/O 的开销非常小；数据传送不消耗任何处理器周期。',
        '例 9.4（中断，4KB 分 8 次中断）：一轮 50μs，硬盘工作占比 64%，实际数据传输率 81.92MB/s，CPU 运行进程 B 的时间占比 40%。',
        '例 9.5（DMA 每次 4KB）：一轮 38.5μs，硬盘工作占比 83.12%，实际数据传输率 106.39MB/s，CPU 运行 B 占比 79.22%；相比例 9.4 传输率提升 29.88%，B 的时间占比达到之前的 1.98 倍。',
        '引入 DMA 后多出一条不经过 MMU 和 cache 的访存路径：DMA 用虚拟地址要靠 IOMMU 转换（OS 还要维护 MMU 与 IOMMU 的一致性）；用物理地址要处理跨页问题，Linux 用 CMA 为驱动程序分配连续物理内存。',
        '过时数据问题（DMA 一致性）：解法一硬件上让 DMA 请求进入 cache（Intel 用 DDIO 把 DMA 数据限制在末级组相联 cache 的特定几路）；解法二软件维护 cache——发起 DMA 写主存请求前让对应 cache 行无效，发起 DMA 读主存请求前对对应 cache 行做一次写回。',
      ],
      source: { tag: 'textbook', page: 1971, bookRef: '9.3.2 设备驱动程序' },
    },
    {
      kind: 'p',
      text: '设备驱动程序的实现方式与设备的 I/O 控制方式相关，而 I/O 控制方式主要有三种：程序直接控制 I/O 方式、中断控制 I/O 方式和 DMA 控制 I/O 方式。下面用同一个「打印长度为 n 的字符串」的场景把三种方式走一遍，再看例 9.4 与例 9.5 的定量对比。',
      source: { tag: 'textbook', page: 1971 },
    },
    {
      kind: 'definition',
      id: 'def-9-3-2-driver',
      label: '定义 9.3.2-1 设备驱动程序与三种 I/O 端口',
      text: '设备驱动程序是与设备相关的 I/O 软件部分，每个设备驱动程序只处理一种外设或一类紧密相关的外设。每个外设或每类外设都有一个设备控制器，其中包含各种 I/O 端口。通过执行设备驱动程序，CPU 可以向控制端口发送控制命令来启动外设，可以从状态端口读取外设或其设备控制器的状态，也可以与数据端口交换数据等。CPU 通过 I/O 指令访问设备中的 I/O 端口，I/O 指令与指令集体系结构相关。Linux 中提供了 readb() 和 writeb() 等抽象，用于从 I/O 端口中读出或向 I/O 端口写入 1 字节数据。',
      counterexample:
        '把「设备驱动程序」当成「中断服务程序」是错的：驱动程序是 CPU 主动执行的软件，中断服务程序是外设发中断请求后 CPU 被动调出的；一次中断控制 I/O 里两者都要出现（驱动程序启动第一个数据，中断服务程序启动后续数据）。',
      source: { tag: 'textbook', page: 1971 },
    },
    {
      kind: 'definition',
      id: 'def-9-3-2-polling',
      label: '定义 9.3.2-2 程序直接控制 I/O 方式（查询 / 轮询）',
      text: '程序直接控制 I/O 方式的基本思想是，直接通过查询程序来控制主机和外设的数据交换，因此这种方式也称为查询或轮询（polling）方式。该方式在查询程序中通过 I/O 指令读出外设或其设备控制器的状态后，根据状态来控制外设和主机之间的数据交换。假定用户程序 P 请求打印机打印字符长度为 n 的字符串：P 通过 open() 打开设备文件；若打印机空闲，则可通过 write() 对打印机设备文件进行写操作，从而陷入操作系统内核打印字符串。假设设备无关的 I/O 软件已将用户进程缓冲区中的字符串复制到内核空间（kernelbuf），驱动程序首先读取打印机状态端口（printer_status_port）查看打印机是否就绪；若未就绪则等待并重新检测状态端口；打印机就绪后，驱动程序将内核空间缓冲区中的一个字符输出到打印机控制器的数据端口（printer_data_port），并向打印机控制器的控制端口（printer_control_port）发出「启动打印」命令；上述过程循环执行，直到字符串中的所有字符打印结束。',
      source: { tag: 'textbook', page: 1971 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '图 9.12 程序直接控制 I/O 的一个例子（教材 p1972 图）',
      lines: [
        'for (i=0; i < n; i++) {                        // 对于每个打印字符循环执行',
        '    while (readb(printer_status_port) != READY); // 轮询，直到打印机状态"就绪"',
        '    writeb(printer_data_port, kernelbuf[i]);     // 向数据端口输出一个字符',
        '    writeb(printer_control_port, START);         // 发送"启动打印"命令',
        '}',
        'return;                                          // 返回',
      ],
      note: 'readb() 读状态端口是「查询」；三个端口分别是 printer_status_port（状态）、printer_data_port（数据）、printer_control_port（控制）。',
      source: { tag: 'textbook', page: 1972, bookRef: '图 9.12' },
    },
    {
      kind: 'p',
      text: '打印机的「就绪」和「缺纸」等状态记录在打印机控制器的状态端口中。接收到「启动打印」命令后，打印机控制器自动将「就绪」状态清 0，表示当前正在工作，无法接收新的打印任务；打印完当前数据端口中的字符时，打印机控制器自动将「就绪」状态置 1，表示数据端口已准备就绪，CPU 可以向数据端口送入下一个要打印的字符。',
      source: { tag: 'textbook', page: 1972 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '易错：程序直接控制 I/O 方式下用户进程不会被阻塞',
      items: [
        '若采用程序直接控制 I/O 方式，则驱动程序的执行与外设的 I/O 操作完全串行，驱动程序需等待用户进程的全部 I/O 请求完成后，才返回到上层 I/O 软件，最后再返回到用户进程。',
        '此方式下，用户进程在 I/O 过程中**不会被阻塞**，内核空间的 I/O 软件一直代表用户进程在内核态进行 I/O 处理。',
        '特点：简单、易控制，设备控制器中的控制电路也简单。',
        '代价：CPU 需要从设备控制器中读取状态信息，并在外设未就绪时一直处于忙等待；如果外设的速度比 CPU 慢很多，则 CPU 等待外设完成任务将浪费大量处理器时间。',
      ],
      source: { tag: 'textbook', page: 1972 },
    },
    {
      kind: 'definition',
      id: 'def-9-3-2-interrupt',
      label: '定义 9.3.2-3 中断控制 I/O 方式',
      text: '中断控制 I/O 方式的基本思想是：当需要进行 I/O 操作时，首先启动外设进行第一个数据的 I/O 操作，然后阻塞请求 I/O 的用户进程，并调度其他进程到 CPU 上执行，其间外设在设备控制器的控制下工作。外设完成 I/O 操作后，向 CPU 发送一个中断请求信号，CPU 检测到该信号后进行上下文切换，调出相应的中断服务程序执行。中断服务程序将启动后续数据的 I/O 操作，然后返回到被打断的进程继续执行。',
      counterexample:
        '「中断控制 I/O 下 CPU 一直在忙等外设」是错的：驱动程序启动打印机后就调用 scheduler() 切换到其他进程，打印机和 CPU 并行工作；只有程序直接控制 I/O 才是忙等待。',
      source: { tag: 'textbook', page: 1972 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '图 9.13a 「字符串打印」驱动程序（教材 p1972 图，图标在 p1973）',
      lines: [
        'enable_interrupts();                          // 开中断，允许外设发出中断请求',
        'while (readb(printer_status_port) != READY);  // 等待直到打印机状态为"就绪"',
        'writeb(printer_data_port, kernelbuf[i]);      // 向数据端口输出第一个字符',
        'writeb(printer_control_port, START);          // 发送"启动打印"命令',
        'scheduler();                                  // 阻塞用户进程 P，调度其他进程执行',
      ],
      note: '与图 9.12 相比，关键差别是：只启动**第一个**字符，然后调用 scheduler() 阻塞用户进程 P、调度其他进程执行。',
      source: { tag: 'textbook', page: 1972, bookRef: '图 9.13a' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '图 9.13b 「字符串打印」中断服务程序（教材 p1972 图，图标在 p1973）',
      lines: [
        'acknowledge_interrupt();                      // 中断回答（清除中断请求）',
        'if (n==0) {                                   // 若字符串打印完，则',
        '    unblock_user();                           // 用户进程 P 解除阻塞，P 进入就绪队列',
        '} else {',
        '    writeb(printer_data_port, kernelbuf[i]);  // 向数据端口输出一个字符',
        '    writeb(printer_control_port, START);      // 发送"启动打印"命令',
        '    n = n-1;                                  // 未打印字符数减 1',
        '    i = i+1;                                  // 下一个打印字符指针加 1',
        '}',
        'return_from_interrupt();                      // 中断返回',
      ],
      note: '中断服务程序的第一件事是 acknowledge_interrupt()——通知打印机控制器中断已收到、清除中断请求。',
      source: { tag: 'textbook', page: 1972, bookRef: '图 9.13b' },
    },
    {
      kind: 'p',
      text: '从图 9.13a 可以看出，驱动程序启动打印机后，就调用处理器调度程序 scheduler 切换到其他进程执行，而阻塞用户进程 P。在 CPU 执行其他进程的同时，打印机和 CPU 并行工作。若打印机打印一个字符需要 5ms，则期间其他进程可在 CPU 上执行 5ms 的时间。对于程序直接控制 I/O 方式，CPU 在这 5ms 内只是不断地查询打印机状态，因而整个系统效率很低。',
      source: { tag: 'textbook', page: 1973 },
    },
    {
      kind: 'p',
      text: '中断控制 I/O 方式下，外设一旦完成任务，就会向 CPU 发中断请求。对于图 9.13 所示的例子，当一个字符打印结束后，打印机就会发中断请求，CPU 将暂停正在执行的其他进程，调出「字符打印」中断服务程序执行。如图 9.13b 所示，中断服务程序先通知打印机控制器中断已收到，清除中断请求，然后判断是否已完成字符串中所有字符的打印。若是，则将用户进程 P 解除阻塞，将其放入就绪队列；否则，就向数据端口送出下一个要打印的字符，并启动打印，将未打印字符数减 1，将下一打印字符指针加 1。最后 CPU 从中断服务程序返回，回到被打断的进程继续执行。',
      source: { tag: 'textbook', page: 1973 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '小贴士：处理器调度程序与进程三态',
      items: [
        '在多道程序（多任务）系统中，单个处理器可以被多个进程共享，操作系统必须使用某种调度方法决定何时停止一个进程在处理器上的运行，转而使处理器运行另一个进程；进行处理器调度的程序称为处理器调度程序。',
        '运行态：正在处理器上运行着的进程。',
        '就绪态：可以被调度到处理器运行但因为时间片等原因被换下的进程。',
        '阻塞态：因为某种事件的发生而不能继续在处理器上运行的进程，也称被挂起；典型例子就是等待 I/O 完成的进程。',
        '处于就绪态的进程可能有多个，通常组成就绪队列；解除阻塞的进程可进入就绪队列。',
      ],
      source: { tag: 'textbook', page: 1973 },
    },
    {
      kind: 'figure',
      id: 'fig-9-14',
      caption: '图 9.14 中断控制 I/O 的过程（按教材图面重绘）',
      viewBox: '0 0 650 530',
      svg: FIG_914_SVG,
      alt: '左侧主干自上而下：方框「执行启动I/O的指令」→ 方框「CPU运行其他进程」；右侧自上而下：文字「外设被启动」→ 方框「外设工作」→ 方框「外设完成任务」，再由一条标「中断请求」的折线向左指向菱形「是否完成」。菱形「是否完成」的 Y 分支向左指向文字「请求I/O的用户进程解除阻塞，进入就绪队列」；N 分支向下到方框「CPU读I/O状态」→ 菱形「是否出错」；其 Y 分支向左指向文字「出错处理」，N 分支向下到方框「CPU与数据端口交换数据」→ 方框「执行启动I/O的指令」→ 方框「中断返回」。另有两条虚线：一条从顶部「执行启动I/O的指令」向右指向「外设被启动」；另一条从底部「执行启动I/O的指令」向右、再向上、再向左指回「外设被启动」。',
      source: { tag: 'textbook', page: 1974, bookRef: '图 9.14' },
    },
    {
      kind: 'figure',
      id: 'fig-9-15',
      caption: '图 9.15 CPU 与外设并行工作（按教材图面重绘）',
      viewBox: '0 0 590 155',
      svg: FIG_915_SVG,
      alt: '三条泳道自上而下为「外设」「中断服务」「CPU」。「外设」一行有三个「工作」方框，每个方框右端上方标「完成」；「中断服务」一行有两段横线，每段下方标「启动」；「CPU」一行是三段横线，下方依次标「启动」「请求」「响应」「返回」「请求」「响应」「返回」「请求」。虚线把「外设」方框的左端连到「CPU」横线或「中断服务」横线，右端连到「CPU」横线并带向下箭头；「中断服务」横线的左端由「CPU」横线向上箭头接入、右端向下箭头接回「CPU」横线。',
      source: { tag: 'textbook', page: 1974, bookRef: '图 9.15' },
    },
    {
      kind: 'p',
      text: '计算机系统中可能会存在多个可发送中断请求信号的设备，甚至一些复杂设备支持发送多种中断，它们称为中断源。硬件对不同的中断源编号加以区分，该编号称为中断号。驱动程序初始化时向操作系统注册相应的中断服务程序，同时将中断号作为参数，指示将该中断服务程序绑定到该中断号。CPU 响应中断后，可查询触发本次中断的中断号，然后根据中断号查询相应的中断服务程序并调用。',
      source: { tag: 'textbook', page: 1974 },
    },
    {
      kind: 'p',
      text: '中断控制 I/O 方式下，每次执行中断服务程序仅传送一个数据。例如对于上述字符串打印的例子，每次中断都只打印一个字符。但是，为了响应中断请求和执行中断服务程序，CPU 额外执行了许多操作，包括保存断点和程序状态字、保存现场、查询中断号、调用中断服务程序等。对于硬盘、网卡等高速设备，若采用中断控制方式，则 CPU 将会由于外设传输数据速度快而频繁响应和处理中断，从而影响整个系统的效率。',
      source: { tag: 'textbook', page: 1974 },
    },
    {
      kind: 'example',
      id: 'ex-9-3-2-interrupt-disk',
      label: '例 9.4 中断控制 I/O 下硬盘的实际数据传输率与 CPU 运行进程 B 的时间占比',
      text: '假定某字长为 32 位的单核 CPU 主频为 3GHz，某硬盘传输带宽为 128MB/s，硬盘控制器中有一个 512B 的数据缓存。系统中有 A（I/O 密集型，不断从硬盘读出数据）和 B（计算密集型，一直在用户态进行科学计算）两个用户进程。假设系统使用中断 I/O 方式进行硬盘数据传输，每次中断传输 512B 数据，CPU 从硬盘 I/O 端口中读出一个字需要 24 个 CPU 时钟周期。系统的工作过程如下：① A 通过系统调用函数 read() 读取 4KB 数据，从 A 发起系统调用到驱动程序向硬盘发出读命令，需要 3μs；② 驱动程序向硬盘发出读命令，然后阻塞 A 并调度 B，并通过上下文切换返回到 B，需要 1.5μs；③ B 执行一段时间；④ 硬盘读数据完成后发送中断请求，CPU 响应中断后查询中断源，并调出硬盘中断服务程序，需要 0.5μs；⑤ 硬盘中断服务程序从 I/O 端口中依次读出硬盘控制器数据缓存中的 512B 数据；⑥ 反复执行第②～⑤步，直到读出总计 4KB 数据；⑦ 唤醒 A 后切换到 A 的上下文，并从系统调用返回用户态，需要 3μs；⑧ 跳转到第①步，重复上述过程。问：硬盘实际的数据传输率为多少？CPU 运行进程 B 的时间占比为多少？',
      steps: [
        '每次中断传输 512B 数据，故传输 4KB 数据需要处理 8 次中断。',
        '每次传输 512B 数据需要 512B /（128MB/s）= 4μs。',
        '该 CPU 字长为 32 位，一次最多只能从 I/O 端口中读出 4B 数据，因此从 I/O 端口中读出 512B 数据需要 512B / 4B × 24 = 3072 个时钟周期，即大约 3072 / 3GHz = 1μs。',
        '从驱动程序发出读命令到 CPU 从 I/O 端口中读出全部数据，需要 4μs + 0.5μs + 1μs = 5.5μs。',
        '一轮工作（即 A 从发起系统调用到系统调用完成）需要 3μs + 5.5μs × 8 + 3μs = 50μs。',
        '在一轮工作中，硬盘实际工作的时间占比为（4μs × 8）/ 50μs = 64%，故硬盘实际的数据传输率为 128MB/s × 64% = 81.92MB/s。',
        '在一次硬盘传输的过程中，进程 B 执行的时间为 4μs − 1.5μs = 2.5μs，故 CPU 运行进程 B 的时间占比为（2.5μs × 8）/ 50μs = 40%。',
      ],
      marks: [
        '8 次中断来自 4KB / 512B；每次 5.5μs 里的 0.5μs 是「响应中断 + 查询中断源 + 调出硬盘中断服务程序」。',
        'CPU 字长 32 位决定「一次最多从 I/O 端口读 4B」，这是 3072 个时钟周期的来源。',
        'B 的 2.5μs = 4μs（外设传 512B）− 1.5μs（发读命令、阻塞 A、调度 B 并上下文切换回 B）。',
      ],
      source: { tag: 'textbook', page: 1975, bookRef: '例 9.4' },
    },
    {
      kind: 'definition',
      id: 'def-9-3-2-dma',
      label: '定义 9.3.2-4 DMA 控制 I/O 方式',
      text: '直接存储器访问（Direct Memory Access，DMA）控制 I/O 方式使用专门的 DMA 接口硬件直接控制外设和主存之间的数据交换，此时数据不经过 CPU。通常把该接口硬件称为 DMA 控制器。DMA 控制器与设备控制器一样，其中也有若干寄存器，包括主存地址寄存器、设备地址寄存器、字计数器、控制寄存器等，还有其他控制逻辑，用于控制设备通过总线与主存直接交换数据。在 DMA 传送前，应先进行 DMA 初始化，将需要传送的数据个数、数据所在设备地址以及主存首地址、数据传送方向（从主存到外设还是从外设到主存）等参数写入上述寄存器中。',
      counterexample:
        '「DMA 也要 CPU 逐字搬数据」是错的：DMA 控制 I/O 方式下数据不经过 CPU，CPU 只在最初的 DMA 初始化和最后处理「DMA 结束」中断时介入。',
      source: { tag: 'textbook', page: 1975 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '图 9.16 DMA 控制 I/O 过程（教材 p1976 图）',
      lines: [
        '/* a) write 系统调用服务例程 */',
        'initialize_DMA();                     // 初始化 DMA 控制器（准备传送参数）',
        'writeb(DMA_control_port, START);      // 发送"启动 DMA 传送"命令',
        'scheduler();                          // 阻塞用户进程，调度其他进程执行',
        '',
        '/* b) "DMA 结束" 中断服务程序 */',
        'acknowledge_interrupt();              // 中断回答（清除中断请求）',
        'unblock_user();                       // 用户进程 P 解除阻塞，进入就绪队列',
        'return_from_interrupt();              // 中断返回',
      ],
      note: '与图 9.13a / 9.13b 对比：驱动程序里没有「读状态端口、写数据端口」的循环，传送由 DMA 控制器完成；中断服务程序里也没有「送下一个字符」，只有 unblock_user()。',
      source: { tag: 'textbook', page: 1976, bookRef: '图 9.16' },
    },
    {
      kind: 'p',
      text: 'DMA 控制 I/O 过程如下：首先进行 DMA 初始化，然后发送「启动 DMA 传送」命令启动外设工作。之后 CPU 阻塞请求 I/O 的用户进程，转去执行其他进程。在 CPU 执行其他进程的过程中，DMA 控制器控制外设和主存交换数据，此时 CPU 和外设并行工作。DMA 控制器每完成一个数据的传送，就将字计数器减 1，并更新主存地址，可将其功能看作使用专用硬件来执行 memcpy() 函数。当字计数器为 0 时，完成所有 I/O 操作，此时 DMA 控制器发送「DMA 结束」中断请求信号，CPU 检测到中断请求后暂停正在执行的进程并调出「DMA 结束」中断服务程序执行；在该中断服务程序中，CPU 解除请求 I/O 的用户进程的阻塞状态，将其放入就绪队列，然后从中断返回，回到被打断的进程继续执行。',
      source: { tag: 'textbook', page: 1975 },
    },
    {
      kind: 'example',
      id: 'ex-9-3-2-dma-disk',
      label: '例 9.5 DMA 方式下的硬盘实际数据传输率与 CPU 运行进程 B 的时间占比',
      text: '考虑例 9.4 中的场景，硬盘采用 DMA 方式传输数据，每次传输的数据量为 4KB。问：硬盘实际的数据传输率为多少？CPU 运行进程 B 的时间占比为多少？若 DMA 方式每次传输的数据量为 32KB，且用户进程 A 通过 read() 一次读取 32KB 数据，此时硬盘实际的数据传输率和 CPU 运行进程 B 的时间占比各为多少？',
      steps: [
        '由于 DMA 方式每次传输 4KB 数据，因此每次系统调用只需传递一次数据并处理一次中断。',
        '每次传输 4KB 数据需要 4KB /（128MB/s）= 32μs。',
        '但由于 DMA 直接将数据传输到主存，CPU 无须从 I/O 端口中读出数据。',
        '一轮工作需要 3μs + 32μs + 0.5μs + 3μs = 38.5μs。',
        '硬盘实际工作的时间占比为 32μs / 38.5μs = 83.12%，故硬盘实际的数据传输率为 128MB/s × 83.12% = 106.39MB/s。',
        '一次硬盘传输过程中进程 B 可执行的时间为 32μs − 1.5μs = 30.5μs，故 CPU 运行进程 B 的时间占比为 30.5μs / 38.5μs = 79.22%。',
        '相比例 9.4 的中断控制 I/O 方式，采用 DMA 可使硬盘实际数据传输率提升 29.88%，而 CPU 运行进程 B 的时间占比达到了之前的 1.98 倍。',
        '若 DMA 每次传输 32KB：需要 32KB /（128MB/s）= 256μs，一轮工作需要 3μs + 256μs + 0.5μs + 3μs = 262.5μs。',
        '硬盘工作占比 256μs / 262.5μs = 97.52%，实际数据传输率 128MB/s × 97.52% = 124.83MB/s。',
        '进程 B 可执行 256μs − 1.5μs = 254.5μs，CPU 运行 B 的时间占比 254.5μs / 262.5μs = 96.95%。',
      ],
      marks: [
        'DMA 一轮里没有「CPU 从 I/O 端口读 512B」那 1μs，所以一轮只有 3 + 32 + 0.5 + 3 四项。',
        '「传输量越大，硬盘工作占比越接近 100%」是这条例题的主线：4KB → 83.12%，32KB → 97.52%。',
      ],
      source: { tag: 'textbook', page: 1976, bookRef: '例 9.5' },
    },
    {
      kind: 'table',
      caption: '表 9.3.2-1 三种 I/O 控制方式对比',
      head: ['I/O 控制方式', '数据谁来搬', '用户进程是否被阻塞', 'CPU 用于 I/O 的开销', '适用设备'],
      rows: [
        [
          '程序直接控制 I/O（查询 / 轮询）',
          'CPU 逐个字符写数据端口',
          '**不会被阻塞**（驱动程序与外设完全串行，内核 I/O 软件代表用户进程在内核态处理）',
          '外设未就绪时 CPU 一直忙等待，外设比 CPU 慢很多时浪费大量处理器时间',
          '简单、易控制，设备控制器控制电路也简单',
        ],
        [
          '中断控制 I/O',
          'CPU 在每次中断服务程序里传送一个数据',
          '会被阻塞（启动外设后调用 scheduler() 阻塞 P、调度其他进程）',
          '外设准备数据时 CPU 无 I/O 开销；但每次中断要额外保存断点与 PSW、保存现场、查询中断号、调用中断服务程序',
          '外设工作效率较低时可大幅降低 CPU 用于 I/O 的开销；高速外设不适合',
        ],
        [
          'DMA 控制 I/O',
          'DMA 控制器直接控制外设与主存交换数据，数据不经过 CPU',
          '会被阻塞（启动 DMA 后 scheduler() 阻塞 P）',
          'CPU 只需在最初的 DMA 初始化和最后处理「DMA 结束」中断时介入，开销非常小；数据传送不消耗任何处理器周期',
          '硬盘等高速外设',
        ],
      ],
      note: '教材 p1975：对于程序查询方式，在外设准备数据时 CPU 一直在等待外设完成（忙等待），因此 CPU 用于 I/O 的时间为 100%。',
      source: { tag: 'textbook', page: 1975 },
    },
    {
      kind: 'p',
      text: 'DMA 控制 I/O 方式下，数据传送不消耗任何处理器周期，因此即使硬盘一直在进行 I/O 操作，CPU 也仅需要初始化 DMA、发送「启动 DMA 传送」命令，以及处理「DMA 结束」中断。在实际场景中，硬盘大多数时间并不工作，因此 CPU 为 I/O 花费的时间会更少。当然，若 CPU 在 DMA 传送过程中需要访问存储器，则需要与 DMA 竞争存储器带宽；但通过使用 cache，CPU 可避免大多数访存冲突，因为 CPU 的大部分访存请求都在 cache 中命中，所以存储器的大部分带宽都可让给 DMA 使用。',
      source: { tag: 'textbook', page: 1976 },
    },
    {
      kind: 'p',
      text: '近年来，超高速外设开始流行，包括 SSD、万兆网卡、十万兆网卡等，甚至出现了传输速率接近 1Tb/s 的「太网卡」。这类外设的工作速度非常快，即使采用 DMA 方式，一次中断处理也会带来不可忽略的开销。有研究工作指出，通过轮询方式访问超高速外设反而可以使 CPU 能在更短的时间内完成 I/O 操作，从而提高 I/O 响应速度。',
      source: { tag: 'textbook', page: 1976 },
    },
    {
      kind: 'definition',
      id: 'def-9-3-2-iommu',
      label: '定义 9.3.2-5 引入 DMA 后的地址问题：IOMMU 与 CMA',
      text: '当系统中引入 DMA 控制 I/O 方式时，存储层次结构和 CPU 之间的关系会变得更复杂。没有 DMA 控制器时，所有访存请求都来自 CPU，它们通过 MMU 进行地址转换，并在 cache 缺失时才访问存储器；有了 DMA 控制器后，系统中就多出一条访问存储器的路径，它没有通过 MMU 和 cache。若 DMA 采用虚拟地址，则 DMA 控制器中应有一个类似页表的地址映射表，称为 I/O 存储管理部件（I/O Memory Management Unit，IOMMU），用于将 DMA 控制器发出的虚拟地址转换为物理地址，再送到存储器总线上；不过操作系统需要额外维护 CPU 中 MMU 与 DMA 控制器中 IOMMU 的一致性，否则可能会通过 IOMMU 访问到错误的物理地址。若 DMA 采用物理地址，则需要额外考虑 DMA 传送范围跨页带来的问题：每个虚拟页可被映射到主存的任意一个物理页，这意味着 DMA 请求访问连续的物理地址时，可能会访问其他已分配物理页，从而读出非预期的数据，甚至向该物理页写入数据破坏原内容，造成灾难性的后果。一种方案是由操作系统把一次传送分解成多次的小数据量传送，将每个 DMA 传送请求的范围限制在一个页面内，但该方案的灵活性较低；Linux 采用与内存管理模块协助的解决方案，通过连续内存分配器（Contiguous Memory Allocator，CMA）为驱动程序分配连续的物理内存。',
      counterexample:
        '「DMA 用虚拟地址就万事大吉」是错的：OS 还要额外维护 MMU 与 IOMMU 的一致性，否则可能通过 IOMMU 访问到错误的物理地址。',
      source: { tag: 'textbook', page: 1977 },
    },
    {
      kind: 'definition',
      id: 'def-9-3-2-coherence',
      label: '定义 9.3.2-6 过时数据问题（DMA 一致性）与两种解法',
      text: '采用 cache 的系统中，一个数据项可能会产生两个副本，一个在 cache 中，一个在主存储器中。若 DMA 控制器直接向主存储器发出访存请求而不通过 cache，此时 DMA 看到的一个主存单元的值可能与 CPU 看到的 cache 中的副本不同。考虑从磁盘中读一个数据，DMA 直接将其送到主存，如果有些被 DMA 写过的单元在 cache 中，那么以后 CPU 读取这些单元时就会得到一个旧的值；类似地，如果 cache 采用写回（write-back）策略，当在 cache 中写入一个新的值时，这个值并未被马上写回主存，而此时若 DMA 直接从主存读，那么读的值可能是旧的值。这个问题称为过时数据问题或 DMA 一致性问题。',
      counterexample:
        '「让所有 DMA 都通过 cache 就好了」是错的：教材指出其代价非常大——有时并不会马上用到 DMA 数据，如果这些数据把 CPU 正在使用的热数据替换出去会影响 cache 命中率；有时 DMA 会传送大量页面内容，造成 cache 中大量热数据被冲刷。',
      source: { tag: 'textbook', page: 1977 },
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '方法一（硬件）：在硬件上让 DMA 请求进入 cache，这样就保证了在 DMA 读时能读到最新的数据，而 DMA 写时能更新 cache 中的任何数据。代价非常大：有时并不会马上用到 DMA 数据，若这些数据把 CPU 正在使用的热数据替换出去会影响 cache 命中率；有时 DMA 会传送大量页面内容，造成 cache 中大量热数据被冲刷。针对这个问题，Intel 在一些新型处理器的末级组相联 cache 中加入了数据直接输入 / 输出（Data Direct I/O，DDIO）技术，限制 DMA 数据只能进入每个 cache 组中特定一路或几路，从而把 DMA 数据对 cache 造成的冲刷行为限制在局部范围内。L1 cache 容量较小，因而通常不让所有 DMA 数据进入 L1 cache，而是借助现有的 cache 一致性协议来维护 L1 cache 和末级 cache 的数据一致性。',
        '方法二（软件）：让驱动程序在发起 DMA 请求前通过软件方式维护 cache——在发起 DMA 写主存请求前，需要让写主存范围对应 cache 行无效；在发起 DMA 读主存请求前，需要对读主存范围对应 cache 行进行一次写回操作。这种方法需要处理器提供 cache 控制指令。大部分 RISC 指令集都提供了 cache 控制指令；不过研究表明在指令集中引入 cache 控制指令很容易造成安全问题，因此 RISC-V 将 cache 控制指令作为一个可选的标准扩展。',
      ],
      source: { tag: 'textbook', page: 1977 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-9-3-2-path',
        kind: 'io-path',
        title: '中断控制 I/O 打印字符串：谁阻塞了用户进程 P，谁又把它唤醒？',
        question:
          '先预测下一步是「软件调用」还是「硬件事件」、发生在哪一层，再提交。重点看 t = 7（驱动程序调用 scheduler()）与 t = 12–14（中断服务程序送下一个字符）：一次中断只传送一个字符。',
        tasks: [
          't = 1–2：字符串从用户空间到内核空间 kernelbuf 是哪一层做的？',
          't = 3–6：驱动程序通过哪三个端口操作打印机控制器？',
          't = 7：调用 scheduler() 之后，用户进程 P 处于什么状态？CPU 在跑谁？',
          't = 8–11：这三步都是硬件事件 —— 「就绪」状态是谁清 0、谁置 1 的？',
          't = 12–14：中断服务程序先做什么、再判断什么、最后怎么返回？',
          't = 15–16：字符串打印完时中断服务程序做什么？P 去了哪个队列？',
          '对照图 9.16：DMA 方式下 t = 5、t = 6 这两步（送字符）还在不在？',
        ],
        params: {
          layers: [
            { name: '用户进程 P', role: '用户空间进程，调用系统级 I/O 函数' },
            { name: '设备无关的 I/O 软件层', role: '文件系统、缓存层与通用块设备 I/O 层，完成设备公共的 I/O 功能' },
            { name: '设备驱动程序', role: '与设备相关的 I/O 软件，通过 I/O 端口操作设备控制器' },
            { name: '中断服务程序', role: '响应外设中断请求，启动后续数据传送' },
            { name: '设备控制器', role: '硬件：含控制端口、状态端口、数据端口' },
            { name: '打印机', role: '外设，按收到的启动命令完成字符打印' },
          ],
          events: [
            { t: 1, kind: 'software', layer: '用户进程 P', text: '用户进程 P 调用系统级 I/O 函数 write() 对打印机设备文件进行写操作，请求打印长度为 n 的字符串' },
            { t: 2, kind: 'software', layer: '设备无关的 I/O 软件层', text: '设备无关的 I/O 软件把用户进程缓冲区中的字符串复制到内核空间 kernelbuf' },
            { t: 3, kind: 'software', layer: '设备驱动程序', text: '驱动程序执行 enable_interrupts() 开中断，允许外设发出中断请求' },
            { t: 4, kind: 'software', layer: '设备驱动程序', text: '驱动程序反复执行 readb(printer_status_port) != READY，直到打印机状态为「就绪」' },
            { t: 5, kind: 'software', layer: '设备驱动程序', text: '驱动程序执行 writeb(printer_data_port, kernelbuf[0])，向数据端口输出第一个字符' },
            { t: 6, kind: 'software', layer: '设备驱动程序', text: '驱动程序执行 writeb(printer_control_port, START)，发送「启动打印」命令' },
            { t: 7, kind: 'software', layer: '设备驱动程序', text: '驱动程序调用 scheduler() 处理器调度程序：阻塞用户进程 P，调度其他进程到 CPU 上执行' },
            { t: 8, kind: 'hardware', layer: '设备控制器', text: '打印机控制器收到「启动打印」命令后自动把状态端口中的「就绪」状态清 0，表示正在工作' },
            { t: 9, kind: 'hardware', layer: '打印机', text: '打印机打印数据端口中的字符，打印一个字符需要 5ms' },
            { t: 10, kind: 'hardware', layer: '打印机', text: '打印机完成当前字符后向 CPU 发送中断请求信号' },
            { t: 11, kind: 'hardware', layer: '设备控制器', text: '打印机控制器自动把「就绪」状态置 1，表示数据端口已准备就绪' },
            { t: 12, kind: 'software', layer: '中断服务程序', text: 'CPU 检测到中断请求后进行上下文切换，调出「字符打印」中断服务程序；先执行 acknowledge_interrupt() 清除中断请求' },
            { t: 13, kind: 'software', layer: '中断服务程序', text: '中断服务程序判断 n != 0：执行 writeb(printer_data_port, kernelbuf[i]) 与 writeb(printer_control_port, START)，n 减 1、i 加 1' },
            { t: 14, kind: 'software', layer: '中断服务程序', text: '中断服务程序执行 return_from_interrupt()，CPU 回到被打断的进程继续执行' },
            { t: 15, kind: 'hardware', layer: '打印机', text: '最后一个字符打印结束后打印机再次发出中断请求' },
            { t: 16, kind: 'software', layer: '中断服务程序', text: '中断服务程序判断 n == 0：执行 unblock_user()，用户进程 P 解除阻塞并进入就绪队列，然后中断返回' },
          ],
        },
        notes: [
          '层按「离用户最近 → 离硬件最近」排列；层号变大记为下行（请求往设备送），变小记为上行（完成 / 中断往回送）。',
          '每一步的所属层都由事件里的 layer 字段显式指定，不依赖关键词推断，所以不会出现「未归属」。',
          '本实验只演示中断控制 I/O 方式下打印一个字符的一轮循环（t = 8–14），并用 t = 15–16 收尾；n 个字符的完整过程是这一轮重复 n 次。',
          't = 7 的 scheduler() 是驱动程序自己调的：教材 p1972 明确写驱动程序启动打印机后就调用 scheduler 切换到其他进程，而阻塞用户进程 P。',
          't = 8 与 t = 11 是设备控制器自动完成的状态翻转，教材 p1972 原文：「接收到启动打印命令后，打印机控制器自动将就绪状态清 0」「打印完当前数据端口中的字符时，打印机控制器自动将就绪状态置 1」。',
          '若改成 DMA 控制 I/O 方式，t = 5 / t = 6 的逐字符传送由 DMA 控制器完成，t = 13 也不存在，只剩一次「DMA 结束」中断里的 unblock_user()（见教材图 9.16）。',
        ],
        source: {
          tag: 'supplement',
          page: 1972,
          note: '三种 I/O 控制方式与图 9.12 / 9.13 / 9.16 的代码取自教材 p1972–p1976；按时间顺序编排的具体事件为本站按教材文字自拟',
        },
      },
    },
    {
      kind: 'examFocus',
      title: '真题回链：DMA 的特点与「谁在内核态运行」',
      items: [
        '见到「DMA 方式实现系统 I/O 的特点」→ 写：使用专门的 DMA 控制器直接控制外设与主存之间的数据交换，数据不经过 CPU；CPU 只需在最初的 DMA 初始化和最后处理「DMA 结束」中断时介入，无须参与整个数据传送过程，CPU 用于 I/O 的开销非常小；传送前要先做 DMA 初始化（数据个数、设备地址、主存首地址、传送方向写入主存地址寄存器 / 设备地址寄存器 / 字计数器 / 控制寄存器）。',
        '见到「以下程序中，不在内核态运行的是」→ 设备驱动程序、系统调用服务例程、中断服务程序都在内核态；命令行解释程序（shell）在用户态。',
        '见到「描述 printf / read 的全过程」→ 内核侧写设备无关的 I/O 软件层 → 设备驱动程序（通过控制端口 / 状态端口 / 数据端口操作设备控制器）→ 中断服务程序。',
        '见到「高速外设为什么不用中断控制 I/O」→ 每次中断只传送一个数据，而响应中断要额外保存断点和程序状态字、保存现场、查询中断号、调用中断服务程序；高速设备中断频率高，CPU 被频繁打断，额外开销很大。',
        '见到「gets 读字符串各层执行顺序」→ 用户程序 → gets 标准库函数 → read() 系统调用封装函数 → system_call → sys_read → 设备驱动程序（→ 中断服务程序）。',
      ],
      intermediates: [
        '例 9.4：8 次中断；每次 5.5μs = 4μs（传 512B）+ 0.5μs（响应中断）+ 1μs（从 I/O 端口读 512B，3072 个时钟周期）；一轮 50μs；硬盘工作占比 64% → 81.92MB/s；B 占比 40%。',
        '例 9.5（DMA 4KB）：一轮 38.5μs；硬盘工作占比 83.12% → 106.39MB/s；B 占比 79.22%；相比例 9.4 传输率提升 29.88%，B 的时间占比是之前的 1.98 倍。',
        '三种端口：控制端口（发控制命令启动外设）、状态端口（读外设 / 设备控制器状态）、数据端口（交换数据）；Linux 用 readb() / writeb() 读写 1 字节。',
      ],
      pitfalls: [
        '把 DMA 说成「CPU 仍要逐字搬运数据」：DMA 方式下数据不经过 CPU。',
        '把程序直接控制 I/O 方式说成「用户进程会被阻塞」：教材 p1972 明确写此方式下用户进程在 I/O 过程中不会被阻塞。',
        '漏掉 DMA 初始化（数据个数、设备地址、主存首地址、传送方向写入寄存器）这一步。',
        '把「DMA 结束」中断说成「每传一个数据就中断一次」：DMA 是在字计数器为 0、完成所有 I/O 操作时才发中断。',
        '把 shell（命令行解释程序）判成在内核态运行。',
      ],
      verify: [
        '定量题按「一轮工作时间 = 发起系统调用 3μs + 每轮传送与中断开销 + 返回用户态 3μs」搭式子，再分别除出硬盘工作占比与进程 B 的时间占比。',
        '判断题先问「这一步有没有执行 I/O 指令或陷入内核」：没有就留在用户态。',
      ],
      refs: [
        'pp-2014ji-Q1-1',
        'pp-2015ji-Q12-1',
        'pp-2018ji-Q9-1',
        'pp-2018ji-Q10-10',
        'pp-2021-Q7-1',
        'pp-2023a-Q6-9',
      ],
      source: { tag: 'exam', note: 'refs 为试卷数据文件中真实存在的 questionId / subId' },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-3-2-x1',
        kind: 'choice',
        level: 1,
        prompt: '三种 I/O 控制方式中，CPU 只需在最初的初始化和最后处理一次结束中断时介入、无须参与整个数据传送过程的是哪一种？',
        options: [
          { label: 'A', text: '程序直接控制 I/O 方式（查询 / 轮询）' },
          { label: 'B', text: '中断控制 I/O 方式' },
          { label: 'C', text: 'DMA 控制 I/O 方式' },
          { label: 'D', text: '三种方式都需要 CPU 参与整个传送过程' },
        ],
        answer: 'C',
        hints: [
          '哪一种方式下数据不经过 CPU？',
          '哪一种方式只在字计数器为 0 时才发一次中断？',
        ],
        solution: [
          'DMA 控制 I/O 方式使用专门的 DMA 接口硬件直接控制外设和主存之间的数据交换，此时数据不经过 CPU。',
          'DMA 控制 I/O 方式下，CPU 只需在最初的 DMA 初始化和最后处理「DMA 结束」中断时介入，无须参与整个数据传送过程，因而 CPU 用于 I/O 的开销非常小。',
          '程序直接控制 I/O 要 CPU 逐字符查询并写端口；中断控制 I/O 每次中断只传送一个数据。',
          '所以选 C。',
        ],
        keyStep: 'DMA：数据不经过 CPU，只在初始化与结束中断时介入',
        replay: { labId: 'lab-9-3-2-path', step: 0 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-3-2-x2',
        kind: 'choice',
        level: 3,
        prompt: '采用程序直接控制 I/O 方式打印字符串时，请求 I/O 的用户进程 P 在 I/O 过程中处于什么状态？',
        options: [
          { label: 'A', text: '被阻塞（挂起），CPU 去执行其他进程' },
          { label: 'B', text: '不会被阻塞：内核空间的 I/O 软件一直代表用户进程在内核态进行 I/O 处理' },
          { label: 'C', text: '进入就绪队列等待调度' },
          { label: 'D', text: '被换出主存，页面被替换' },
        ],
        answer: 'B',
        hints: [
          '程序直接控制 I/O 方式下，驱动程序的执行与外设的 I/O 操作是完全串行还是并行？',
          '驱动程序要等全部 I/O 请求完成后才返回上层 —— 那 P 在这段时间里被阻塞了吗？',
        ],
        solution: [
          '若采用程序直接控制 I/O 方式，则驱动程序的执行与外设的 I/O 操作完全串行，驱动程序需等待用户进程的全部 I/O 请求完成后，才返回到上层 I/O 软件，最后再返回到用户进程。',
          '教材明确指出：此方式下，用户进程在 I/O 过程中不会被阻塞，内核空间的 I/O 软件一直代表用户进程在内核态进行 I/O 处理。',
          '被阻塞的是中断控制 I/O 方式（驱动程序启动外设后调用 scheduler() 阻塞 P）和 DMA 方式。',
          '所以选 B —— 这一条是本节最容易答反的结论。',
        ],
        keyStep: '程序直接控制 I/O 下用户进程不会被阻塞（内核代表它在内核态处理）',
        replay: { labId: 'lab-9-3-2-path', step: 7 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-3-2-x3',
        kind: 'numeric',
        level: 2,
        prompt:
          '例 9.4 中 CPU 字长 32 位、从硬盘 I/O 端口读出一个字需要 24 个 CPU 时钟周期。硬盘中断服务程序从 I/O 端口读出 512B 数据需要多少个时钟周期？',
        answer: '3072',
        accepted: ['3072', '3072 个'],
        unit: '个时钟周期',
        hints: [
          'CPU 字长 32 位 → 一次最多只能从 I/O 端口读出多少字节？',
          '先算要读几次，再乘每次的 24 个周期。',
        ],
        solution: [
          '该 CPU 字长为 32 位，一次最多只能从 I/O 端口中读出 4B 数据。',
          '从 I/O 端口中读出 512B 数据需要 512B / 4B = 128 次读操作。',
          '每次读一个字需要 24 个 CPU 时钟周期，所以共需 128 × 24 = 3072 个时钟周期。',
          '按主频 3GHz 折算，大约 3072 / 3GHz = 1μs。',
        ],
        keyStep: '512B ÷ 4B × 24 = 3072 个时钟周期 ≈ 1μs',
        replay: { labId: 'lab-9-3-2-path', step: 12 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-3-2-x4',
        kind: 'numeric',
        level: 2,
        prompt: '例 9.4 中，硬盘实际的数据传输率是多少（单位 MB/s）？',
        answer: '81.92',
        accepted: ['81.92', '81.92MB/s', '81.92 MB/s'],
        unit: 'MB/s',
        hints: [
          '先算一轮工作总时间：3μs + 5.5μs × 8 + 3μs。',
          '再算硬盘实际工作的时间占比，最后乘 128MB/s。',
        ],
        solution: [
          '每次中断传输 512B，传输 4KB 需处理 8 次中断；每次传输 512B 需要 512B /（128MB/s）= 4μs。',
          '从驱动程序发出读命令到 CPU 从 I/O 端口读出全部数据需要 4μs + 0.5μs + 1μs = 5.5μs。',
          '一轮工作需要 3μs + 5.5μs × 8 + 3μs = 50μs。',
          '硬盘实际工作的时间占比为（4μs × 8）/ 50μs = 64%，故硬盘实际的数据传输率为 128MB/s × 64% = 81.92MB/s。',
        ],
        keyStep: '硬盘工作占比 64% × 128MB/s = 81.92MB/s',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-3-2-x5',
        kind: 'numeric',
        level: 2,
        prompt: '例 9.5 中 DMA 每次传输 4KB，此时 CPU 运行进程 B 的时间占比是多少（百分数，保留两位小数）？',
        answer: '79.22%',
        accepted: ['79.22%', '79.22', '0.7922'],
        unit: '%',
        hints: [
          'DMA 一次系统调用只传一次数据、只处理一次中断，所以一轮工作没有 ×8。',
          'B 可执行时间 = 32μs − 1.5μs；一轮工作 = 3 + 32 + 0.5 + 3。',
        ],
        solution: [
          'DMA 每次传输 4KB，每次系统调用只需传递一次数据并处理一次中断；每次传输 4KB 需要 4KB /（128MB/s）= 32μs。',
          '由于 DMA 直接将数据传输到主存，CPU 无须从 I/O 端口中读出数据，因此一轮工作需要 3μs + 32μs + 0.5μs + 3μs = 38.5μs。',
          '一次硬盘传输过程中进程 B 可执行的时间为 32μs − 1.5μs = 30.5μs。',
          '故 CPU 运行进程 B 的时间占比为 30.5μs / 38.5μs = 79.22%。',
        ],
        keyStep: '30.5μs / 38.5μs = 79.22%',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-9-3-2-x6',
        kind: 'choice',
        level: 2,
        prompt: '驱动程序用软件方式维护 cache 以解决 DMA 一致性（过时数据）问题。在发起 DMA 写主存请求前和发起 DMA 读主存请求前，分别要做什么？',
        options: [
          { label: 'A', text: '写主存前对对应 cache 行做一次写回；读主存前让对应 cache 行无效' },
          { label: 'B', text: '写主存前让写主存范围对应 cache 行无效；读主存前对读主存范围对应 cache 行做一次写回' },
          { label: 'C', text: '写主存前和读主存前都让对应 cache 行无效' },
          { label: 'D', text: '写主存前和读主存前都做一次写回' },
        ],
        answer: 'B',
        hints: [
          '先想 DMA「写主存」之后 CPU 会从 cache 里读到什么：cache 里的旧副本必须作废。',
          '再想 DMA「读主存」之前 cache 里如果有新值没写回，DMA 会读到什么。',
        ],
        solution: [
          '在发起 DMA 写主存请求前，需要让写主存范围对应 cache 行无效 —— 否则 DMA 写进主存的新值之后 CPU 还会从 cache 里读到旧值。',
          '在发起 DMA 读主存请求前，需要对读主存范围对应 cache 行进行一次写回操作 —— 否则 cache 里尚未写回的新值会被 DMA 从主存读到的旧值覆盖。',
          '这两种操作都需要处理器提供 cache 控制指令；RISC-V 将 cache 控制指令作为一个可选的标准扩展。',
          '所以选 B。',
        ],
        keyStep: 'DMA 写主存前使 cache 行无效；DMA 读主存前对 cache 行写回',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-9-3-2-c1',
          front: '设备控制器里的三种 I/O 端口各做什么？CPU 怎么访问？',
          back: '控制端口：CPU 发送控制命令来启动外设；状态端口：CPU 读取外设或其设备控制器的状态；数据端口：CPU 与外设交换数据。CPU 通过 I/O 指令访问 I/O 端口，I/O 指令与指令集体系结构相关；Linux 提供 readb() / writeb() 等抽象，用于从 I/O 端口读出或向 I/O 端口写入 1 字节数据。',
          oneLine: '控制端口发命令、状态端口读状态、数据端口交换数据；用 I/O 指令 / readb / writeb。',
          tags: ['9.3.2', 'I/O端口'],
          source: { tag: 'textbook', page: 1971 },
        },
        {
          id: 'u-9-3-2-c2',
          front: '三种 I/O 控制方式下，用户进程是否被阻塞？CPU 的开销各如何？',
          back: '程序直接控制 I/O（查询 / 轮询）：驱动与外设完全串行，用户进程**不会被阻塞**，内核 I/O 软件代表它在内核态处理；CPU 在外设未就绪时忙等待，CPU 用于 I/O 的时间为 100%。中断控制 I/O：启动外设后调用 scheduler() 阻塞用户进程、调度其他进程，外设与 CPU 并行；每次中断只传一个数据，响应中断还要额外保存断点与 PSW、保存现场、查询中断号、调用中断服务程序。DMA：CPU 只在 DMA 初始化和「DMA 结束」中断时介入，数据传送不消耗任何处理器周期。',
          oneLine: '查询方式不阻塞但忙等待；中断方式阻塞并并行；DMA 阻塞且开销极小。',
          tags: ['9.3.2', 'I/O控制方式'],
          source: { tag: 'textbook', page: 1975 },
        },
        {
          id: 'u-9-3-2-c3',
          front: '例 9.4 与例 9.5 的关键数字各是多少？',
          back: '例 9.4（中断，每次 512B，4KB 分 8 次中断）：每次 5.5μs = 4 + 0.5 + 1；一轮 3 + 5.5×8 + 3 = 50μs；硬盘工作占比 64% → 实际数据传输率 81.92MB/s；B 执行 2.5μs × 8，占比 40%。例 9.5（DMA 每次 4KB）：一轮 3 + 32 + 0.5 + 3 = 38.5μs；硬盘工作占比 83.12% → 106.39MB/s；B 占比 79.22%；传输率提升 29.88%，B 占比是之前的 1.98 倍。DMA 每次 32KB：262.5μs、97.52%、124.83MB/s、96.95%。',
          oneLine: '中断 50μs / 64% / 81.92MB/s / 40%；DMA 4KB 38.5μs / 83.12% / 106.39MB/s / 79.22%。',
          tags: ['9.3.2', '例9.4', '例9.5'],
          source: { tag: 'textbook', page: 1976 },
        },
        {
          id: 'u-9-3-2-c4',
          front: '过时数据问题（DMA 一致性）是什么？有哪两种解法？',
          back: '采用 cache 的系统中一个数据项可能有两个副本（cache 与主存）。DMA 直接访问主存而不经过 cache，DMA 看到的主存值可能与 CPU 看到的 cache 副本不同：DMA 写过的单元若在 cache 中，CPU 之后会读到旧值；cache 写回策略下未写回的新值会被 DMA 从主存读成旧值。解法一（硬件）：让 DMA 请求进入 cache，Intel 用 DDIO 把 DMA 数据限制在末级组相联 cache 的特定一路或几路。解法二（软件）：发起 DMA 写主存请求前让对应 cache 行无效，发起 DMA 读主存请求前对对应 cache 行做一次写回。',
          oneLine: '硬件让 DMA 进 cache（DDIO 限制冲刷范围）；软件在 DMA 写前使 cache 行无效、读前写回。',
          tags: ['9.3.2', 'DMA一致性'],
          source: { tag: 'textbook', page: 1977 },
        },
      ],
    },
  ],
};

export default content;
