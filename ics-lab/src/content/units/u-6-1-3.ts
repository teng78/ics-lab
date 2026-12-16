import type { UnitContent } from '../types';

/**
 * 6.1.3 层次化存储结构（教材 PDF p1213）。
 * 图 6.2 按教材 p1213 的页图重绘：五层金字塔、左侧「典型存取时间」、右侧「典型容量」，
 * 以及「内部存储器 / 外部存储器」的分界（主存储器与辅助存储器之间的虚线）。
 */
const HIERARCHY_FIGURE_SVG = [
  '<text x="95" y="30" text-anchor="middle" font-size="12" fill="#0f172a">典型存取时间</text>',
  '<text x="610" y="30" text-anchor="middle" font-size="12" fill="#0f172a">典型容量</text>',
  // 寄存器
  '<rect x="245" y="50" width="110" height="32" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>',
  '<text x="300" y="71" text-anchor="middle" font-size="13" fill="#0f172a">寄存器</text>',
  '<text x="115" y="71" text-anchor="end" font-size="12" fill="#0f172a">1ns</text>',
  '<text x="565" y="71" font-size="12" fill="#0f172a">&lt;1KB</text>',
  // 高速缓存
  '<rect x="215" y="92" width="170" height="32" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>',
  '<text x="300" y="113" text-anchor="middle" font-size="13" fill="#0f172a">高速缓存</text>',
  '<text x="115" y="113" text-anchor="end" font-size="12" fill="#0f172a">2ns</text>',
  '<text x="565" y="113" font-size="12" fill="#0f172a">4MB</text>',
  // 主存储器
  '<rect x="185" y="134" width="230" height="32" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>',
  '<text x="300" y="155" text-anchor="middle" font-size="13" fill="#0f172a">主存储器</text>',
  '<text x="115" y="155" text-anchor="end" font-size="12" fill="#0f172a">10ns</text>',
  '<text x="565" y="155" font-size="12" fill="#0f172a">4GB～64GB</text>',
  // 内 / 外部分界虚线
  '<line x1="95" y1="171" x2="500" y2="171" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="6 4"/>',
  // 辅助存储器
  '<rect x="155" y="176" width="290" height="32" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>',
  '<text x="300" y="197" text-anchor="middle" font-size="13" fill="#0f172a">辅助存储器（硬盘）</text>',
  '<text x="115" y="197" text-anchor="end" font-size="12" fill="#0f172a">10ms</text>',
  '<text x="565" y="197" font-size="12" fill="#0f172a">500GB～1TB</text>',
  // 海量后备存储器
  '<rect x="125" y="218" width="350" height="32" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>',
  '<text x="300" y="239" text-anchor="middle" font-size="13" fill="#0f172a">海量后备存储器（磁带库、光盘库）</text>',
  '<text x="115" y="239" text-anchor="end" font-size="12" fill="#0f172a">10s</text>',
  '<text x="565" y="239" font-size="12" fill="#0f172a">10TB～100TB</text>',
  // 内部 / 外部存储器
  '<text x="490" y="113" font-size="12" fill="#0f172a">内部存储器</text>',
  '<text x="490" y="197" font-size="12" fill="#0f172a">外部存储器</text>',
].join('');

const content: UnitContent = {
  unitId: 'u-6-1-3',
  contentVersion: 1,
  opening: '一个数据在硬盘上，CPU 读它要依次惊动哪几层？cache 与主存之间、主存与硬盘之间搬的单位一样大吗？',
  source: { tag: 'textbook', page: 1213, bookRef: '6.1.3 层次化存储结构' },
  requires: ['u-6-1-1', 'u-6-1-2'],
  terms: [
    { zh: '存储器容量', en: 'memory capacity' },
    { zh: '存取时间', en: 'access time', aliases: ['访问时间'] },
    { zh: '层次化存储结构', en: 'hierarchical memory structure', aliases: ['存储器层次结构'] },
    { zh: '内部存储器', en: 'internal memory' },
    { zh: '外部存储器', en: 'external memory' },
    { zh: '主存块', en: 'block', aliases: ['块'] },
    { zh: '页', en: 'page' },
    { zh: '程序访问的局部性', en: 'locality of reference' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据：看到「速度 / 容量 / 价格」三选二 → 层次化存储结构。一种元件制造的存储器很难同时满足大容量、高速度和低成本，所以把不同容量、不同存取速度的存储器按一定结构结合起来。',
        '图 6.2 的方向性：速度越快则容量越小、越靠近 CPU；CPU 可以直接访问内部存储器，外部存储器的信息要先取到主存后才能被 CPU 访问。',
        '传送规则只有三条：数据只在相邻两层之间传送；读数据时总是从慢速存储器按固定单位传送到快速存储器；靠近 CPU 的相邻层之间传送单位较小，远离 CPU 的相邻层之间传送单位较大。',
        '两个传送单位要记住：cache 与主存之间传送主存块（block），通常几十字节；主存与硬盘之间传送页（page），通常几千字节以上。',
        '易错：把「cache 缺失」直接写成「访问硬盘」。教材的模型是：先访问 cache，不在 cache 再访问主存，不在主存才访问硬盘；硬盘读出数据送到主存，再由主存送到 cache。',
        '易错：把图 6.2 里的典型存取时间、典型容量当成固定值。教材明确它们会随存储技术迭代变化，能反映的是速度与容量的关系以及层次化存储结构的构成思想。',
      ],
      source: { tag: 'textbook', page: 1213, bookRef: '6.1.3 层次化存储结构' },
    },
    {
      kind: 'p',
      text: '层次化存储结构不是「多放几级存储器」这么随便：它靠两条约定成立——数据只在相邻两层之间按固定单位搬运，而且搬运的方向永远是慢的往快的送。局部性则保证这一趟搬运之后的一段时间里，CPU 总能在快的这一层里拿到需要的东西。',
      source: { tag: 'supplement', page: 1213, note: '本站开场，规则依据教材 p1213 正文' },
    },
    {
      kind: 'definition',
      id: 'def-capacity-time',
      label: '定义 6.1.3-1 存储器容量与存取时间',
      text: '存储器容量指存储器能存放的二进制位数或字节数。存储器的访问时间也称存取时间（access time），指访问一次数据所用的时间。存储器容量和访问时间应能随处理器速度的提高而同步提高，以保持系统性能的平衡。然而，随着时间的推移，处理器和存储器的性能差异越来越大。为了弥补两者之间的性能差距，通常在计算机系统中采用层次化存储器结构。',
      counterexample:
        '把「容量」只理解成字节数：教材的定义是「能存放的二进制位数或字节数」，两种说法都成立；把「存取时间」理解成「从发出请求到整个块搬完」也不对，教材的定义是访问一次数据所用的时间。',
      source: { tag: 'textbook', page: 1213 },
    },
    {
      kind: 'definition',
      id: 'def-hierarchy',
      label: '定义 6.1.3-2 层次化存储结构',
      text: '一种元件制造的存储器很难同时满足大容量、高速度和低成本的要求。例如，半导体存储器的存取速度快，但是难以构成大容量存储器。而大容量、低成本的磁表面存储器的存取速度又远低于半导体存储器，并且难以实现随机存取。因此，计算机系统通常把不同容量和不同存取速度的各种存储器按一定的结构有机结合，形成层次化存储结构，使整个存储系统在速度、容量和价格等方面获得较高的综合指标。',
      counterexample:
        '把「层次化」说成「每一层都做小一点、贵一点」：教材的落点是综合指标——单种元件做不到「又大又快又便宜」，层次化是让整个存储系统在速度、容量和价格方面取得较好的综合指标，而不是让每一层都变快。',
      source: { tag: 'textbook', page: 1213 },
    },
    {
      kind: 'figure',
      id: 'fig-6-2',
      caption:
        '图 6.2 层次化存储结构示意图（按教材 p1213 页图重绘）：自上而下五层依次为寄存器、高速缓存、主存储器、辅助存储器（硬盘）、海量后备存储器（磁带库、光盘库），越往下框越宽；左列「典型存取时间」自上而下为 1ns、2ns、10ns、10ms、10s，右列「典型容量」自上而下为 <1KB、4MB、4GB～64GB、500GB～1TB、10TB～100TB；主存储器与辅助存储器之间有一条横向虚线，虚线上方标「内部存储器」、下方标「外部存储器」。',
      svg: HIERARCHY_FIGURE_SVG,
      viewBox: '0 0 720 310',
      alt: '一张自上而下的五层金字塔图。最上层是「寄存器」方框，左侧标 1ns、右侧标 <1KB；第二层「高速缓存」，左 2ns、右 4MB；第三层「主存储器」，左 10ns、右 4GB～64GB；主存储器下方有一条横向虚线；第三层与第四层之间右侧标「内部存储器」；第四层「辅助存储器（硬盘）」，左 10ms、右 500GB～1TB，右侧标「外部存储器」；最底层「海量后备存储器（磁带库、光盘库）」，左 10s、右 10TB～100TB。每一层的方框自上而下逐层变宽，顶端两栏标题分别是「典型存取时间」和「典型容量」。',
      source: { tag: 'textbook', page: 1213, bookRef: '图 6.2' },
    },
    {
      kind: 'p',
      text: '图 6.2 中给出的典型存取时间和存储容量会随存储技术迭代变化，但这些数据仍然能反映出速度和容量之间的关系，以及层次化存储结构的构成思想。速度越快则容量越小、越靠近 CPU。CPU 可以直接访问内部存储器，而外部存储器的信息则要先取到主存后才能被 CPU 访问。',
      source: { tag: 'textbook', page: 1213 },
    },
    {
      kind: 'definition',
      id: 'def-transfer-unit',
      label: '定义 6.1.3-3 相邻层之间的传送单位',
      text: '在层次结构存储系统中，数据只在相邻两层之间传送，读数据时总是从慢速存储器按固定单位传送到快速存储器，且靠近 CPU 的相邻层之间传送单位较小，远离 CPU 的相邻层之间传送单位较大。例如，在高速缓存（cache）和主存之间传送的主存块（block）大小通常为几十字节，而在主存与硬盘之间传送的页（page）大小通常为几千字节以上。',
      counterexample:
        '把「按固定单位传送」说成「整层拷贝」：教材写的是相邻两层之间按固定单位传送，靠近 CPU 的单位小（主存块，几十字节），远离 CPU 的单位大（页，几千字节以上）；也不是任意两层之间直接搬运。',
      source: { tag: 'textbook', page: 1213 },
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        'CPU 需要访问存储器时，先访问 cache。',
        '若数据不在 cache 中，再访问主存。',
        '若数据不在主存中，则访问硬盘。',
        '硬盘读出数据送到主存，然后主存将数据送到 cache。',
      ],
      source: { tag: 'textbook', page: 1213, note: '教材 p1213「在层次化存储结构的模型中」一段的四步' },
    },
    {
      kind: 'table',
      caption: '表 6.1.3-1 图 6.2 各层的典型存取时间与典型容量',
      head: ['层次', '典型存取时间', '典型容量', 'CPU 能否直接访问'],
      rows: [
        ['寄存器', '1ns', '<1KB', '能（内部存储器）'],
        ['高速缓存', '2ns', '4MB', '能（内部存储器）'],
        ['主存储器', '10ns', '4GB～64GB', '能（内部存储器）'],
        ['辅助存储器（硬盘）', '10ms', '500GB～1TB', '不能，要先取到主存（外部存储器）'],
        ['海量后备存储器（磁带库、光盘库）', '10s', '10TB～100TB', '不能，要先取到主存（外部存储器）'],
      ],
      note: '教材明确这些典型值会随存储技术迭代变化，能反映的是「速度越快则容量越小、越靠近 CPU」这一关系。',
      source: { tag: 'textbook', page: 1213, bookRef: '图 6.2' },
    },
    {
      kind: 'p',
      text: '程序访问的局部性特点使得当前访问单元所在的一块信息（如主存块）从慢速存储器装入快速存储器后的一段时间内，CPU 总能在快速存储器中访问到需要的信息，而无须访问慢速存储器，从而提升了 CPU 执行程序的性能。因此，层次结构存储系统可以在速度、容量和价格方面获得较好的综合指标。',
      source: { tag: 'textbook', page: 1213 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-1-3-layers',
        kind: 'layer-pairing',
        title: '层次配对：五层金字塔、谁能直接访问、传送单位是多大',
        question:
          '把左侧每一项配到右侧「教材给的说法」，提交判定；再切换三个视角，核对每一组各自管哪几项。',
        tasks: [
          '先不看视角，把 11 项全部配完，点「提交判定」。',
          '切到「看速度与容量」：只有图 6.2 的五层，其余六项不该出现在这一组。',
          '切到「看 CPU 能不能直接访问」：内部存储器与外部存储器是一对，注意辅助存储器（硬盘）虽然写在图 6.2 里，但属于外部存储器。',
          '切到「看相邻层之间传什么单位」：主存块、页、相邻层规则与访问顺序四项在这一组。',
          '故意把「主存与硬盘之间传送的单位」配成「主存块（block），大小通常为几十字节」，提交后看判定怎么说。',
          '把「海量后备存储器」配成「典型存取时间 10ms、典型容量 500GB～1TB」，对照图 6.2 核对。',
        ],
        params: {
          pairs: [
            { id: 'reg', left: '寄存器', right: '典型存取时间 1ns、典型容量 <1KB' },
            { id: 'cache', left: '高速缓存', right: '典型存取时间 2ns、典型容量 4MB' },
            { id: 'mm', left: '主存储器', right: '典型存取时间 10ns、典型容量 4GB～64GB' },
            { id: 'aux', left: '辅助存储器（硬盘）', right: '典型存取时间 10ms、典型容量 500GB～1TB' },
            {
              id: 'backup',
              left: '海量后备存储器（磁带库、光盘库）',
              right: '典型存取时间 10s、典型容量 10TB～100TB',
            },
            { id: 'inner', left: '内部存储器', right: 'CPU 可以直接访问' },
            { id: 'outer', left: '外部存储器', right: '信息要先取到主存后才能被 CPU 访问' },
            { id: 'block', left: 'cache 与主存之间传送的单位', right: '主存块（block），大小通常为几十字节' },
            { id: 'page', left: '主存与硬盘之间传送的单位', right: '页（page），大小通常为几千字节以上' },
            {
              id: 'adjacent',
              left: '相邻两层之间',
              right: '数据只在相邻两层之间传送，读数据时总是从慢速存储器按固定单位传送到快速存储器',
            },
            {
              id: 'order',
              left: 'CPU 访问存储器的顺序',
              right: '先访问 cache，不在 cache 再访问主存，不在主存再访问硬盘',
            },
          ],
          perspectives: [
            { name: '看速度与容量', sees: ['reg', 'cache', 'mm', 'aux', 'backup'] },
            { name: '看 CPU 能不能直接访问', sees: ['inner', 'outer'] },
            { name: '看相邻层之间传什么单位', sees: ['adjacent', 'block', 'page', 'order'] },
          ],
        },
        notes: [
          '配对判定完全由 pairs 数据推出；切换视角只改变左侧条目的点亮情况，不改变判定标准。',
          '右侧选项顺序由固定种子打乱，不会出现「左边第 k 项正好对上右边第 k 项」。',
          '同一个右侧条目只能配给一个左侧条目；已被占用时会被拒绝，不会静默替换。',
          '11 条左侧条目与右侧说明全部取自教材 p1213 的正文与图 6.2；典型存取时间与典型容量教材明确说明会随存储技术迭代变化。',
          '三个视角是本站按「图 6.2 的两列」「内部 / 外部存储器」「相邻层传送规则」整理的，教材没有把它们写成三个小标题。',
        ],
        source: {
          tag: 'supplement',
          page: 1213,
          note: '条目与右侧说明取自教材 p1213 正文与图 6.2；视角分组为本站整理',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-6-1-3-read-path',
      label: '例 6.1.3-1 一次「数据在硬盘上」的读访问要穿过哪几层',
      text: '某次 CPU 读访问的数据既不在 cache 中、也不在主存中。按教材的层次化存储结构模型，写出数据从硬盘到 CPU 的传送路径、各步的传送单位，以及这条路径上谁属于内部存储器、谁属于外部存储器。',
      steps: [
        '第一步先访问 cache：数据不在 cache 中，于是转向主存。',
        '第二步访问主存：数据也不在主存中，于是访问硬盘。',
        '第三步硬盘读出数据，送到主存——这一段的传送单位是页（page），大小通常为几千字节以上。',
        '第四步主存把数据送到 cache——这一段的传送单位是主存块（block），大小通常为几十字节。',
        '第五步 CPU 从 cache 取得数据。',
        '归类：cache 与主存属于内部存储器，CPU 可以直接访问；硬盘属于外部存储器，其中的信息要先取到主存后才能被 CPU 访问。',
        '自检两条规则：数据只在相邻两层之间传送（硬盘 → 主存 → cache，没有跨层直送）；读数据时总是从慢速存储器按固定单位传送到快速存储器（页 → 主存块，单位由大变小）。',
      ],
      marks: [
        '传送单位由大到小：页（几千字节以上）在下层，主存块（几十字节）在上层。',
        '硬盘不会把数据直接送给 cache，也不会直接送给 CPU。',
      ],
      source: { tag: 'supplement', page: 1213, note: '本站自拟算例，路径与传送单位依据教材 p1213 正文' },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-1-3-x1',
        kind: 'choice',
        level: 1,
        prompt: '按教材的层次化存储结构模型，CPU 要读的数据既不在 cache 中也不在主存中，数据从硬盘到 CPU 的传送顺序是？',
        options: [
          { label: 'A', text: '硬盘 → cache → CPU' },
          { label: 'B', text: '硬盘 → 主存 → cache → CPU' },
          { label: 'C', text: '硬盘 → 主存 → CPU' },
          { label: 'D', text: '硬盘 → cache → 主存 → CPU' },
        ],
        answer: 'B',
        hints: [
          '数据只在相邻两层之间传送，不能跨层直送。',
          '教材的模型是：先访问 cache，不在 cache 再访问主存，不在主存再访问硬盘；硬盘读出数据送到主存，然后主存将数据送到 cache。',
        ],
        solution: [
          'CPU 先访问 cache，数据不在 cache 中 → 再访问主存；数据不在主存中 → 访问硬盘。',
          '硬盘读出数据送到主存，然后主存将数据送到 cache，CPU 最后从 cache 取得数据。',
          '数据只在相邻两层之间传送，所以不存在「硬盘 → cache」或「硬盘 → CPU」的直送路径。选 B。',
        ],
        keyStep: '只在相邻两层之间传送：硬盘 → 主存 → cache → CPU',
        replay: { labId: 'lab-6-1-3-layers', step: 0, init: { perspective: '看相邻层之间传什么单位' } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-1-3-x2',
        kind: 'multi',
        level: 2,
        prompt: '关于层次化存储结构中的数据传送，下列说法正确的有（多选）？',
        options: [
          { label: 'A', text: '数据只在相邻两层之间传送。' },
          { label: 'B', text: '读数据时总是从慢速存储器按固定单位传送到快速存储器。' },
          { label: 'C', text: '靠近 CPU 的相邻层之间传送单位较小，远离 CPU 的相邻层之间传送单位较大。' },
          { label: 'D', text: 'cache 与主存之间传送的是页（page），大小通常为几千字节以上。' },
          { label: 'E', text: '外部存储器中的信息可以由 CPU 直接访问，无须先取到主存。' },
        ],
        answer: 'A,B,C',
        hints: [
          '传送规则一共三条：相邻层、慢到快、靠近 CPU 的单位小。',
          'cache 与主存之间传的是主存块（block）；页（page）是主存与硬盘之间的单位。',
        ],
        solution: [
          'A 正确：教材写明数据只在相邻两层之间传送。',
          'B 正确：读数据时总是从慢速存储器按固定单位传送到快速存储器。',
          'C 正确：靠近 CPU 的相邻层之间传送单位较小，远离 CPU 的相邻层之间传送单位较大。',
          'D 错误：cache 与主存之间传送的是主存块（block），大小通常为几十字节；页（page）是主存与硬盘之间的传送单位。',
          'E 错误：CPU 可以直接访问内部存储器，外部存储器的信息要先取到主存后才能被 CPU 访问。',
          '所以选 A、B、C。',
        ],
        keyStep: '相邻层、慢到快、靠近 CPU 单位小；cache—主存传块，主存—硬盘传页',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-1-3-x3',
        kind: 'choice',
        level: 2,
        prompt:
          '在配套实验里把「主存与硬盘之间传送的单位」配成「主存块（block），大小通常为几十字节」，提交判定后会得到什么？',
        options: [
          { label: 'A', text: '判定为正确，因为主存块确实是主存与硬盘之间搬运的单位' },
          { label: 'B', text: '判定为配错，因为该右侧条目属于「cache 与主存之间传送的单位」' },
          { label: 'C', text: '判定为未配对，因为右侧条目已经被别的左侧条目占用' },
          { label: 'D', text: '整道实验报错，因为同一个右侧条目不能出现两次' },
        ],
        answer: 'B',
        hints: [
          '右侧条目「主存块（block），大小通常为几十字节」的正确归属是「cache 与主存之间传送的单位」。',
          '配对判定按 pairs 数据给出：配到别的左侧条目就是配错；未配对指的是这一项还没配任何右侧条目。',
        ],
        solution: [
          '教材 p1213：在高速缓存（cache）和主存之间传送的主存块（block）大小通常为几十字节，而在主存与硬盘之间传送的页（page）大小通常为几千字节以上。',
          '所以「主存块（block），大小通常为几十字节」这一条只能配给「cache 与主存之间传送的单位」；配给「主存与硬盘之间传送的单位」时，判定会标成配错并提示配成了哪一条。',
          '不会判成未配对：未配对指的是这一项还没配任何右侧条目；同一个右侧条目在本实验里只出现一次，也不存在重复报错。',
          '所以选 B。',
        ],
        keyStep: '主存块归 cache—主存这一层，页才归主存—硬盘这一层',
        replay: {
          labId: 'lab-6-1-3-layers',
          step: 1,
          init: {
            assignment: { page: '主存块（block），大小通常为几十字节' },
            perspective: '看相邻层之间传什么单位',
            submitted: true,
          },
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-1-3-x4',
        kind: 'numeric',
        level: 3,
        prompt: '按图 6.2 给出的典型存取时间，辅助存储器（硬盘）的 10ms 是主存储器 10ns 的多少倍？',
        answer: '1000000',
        accepted: ['1000000', '1e6'],
        unit: '倍',
        hints: [
          '先把两个时间换算成同一单位：10ms = $10^{-2}$ 秒，10ns = $10^{-8}$ 秒。',
          '相除即可，注意 ms 与 ns 之间差的是 $10^{6}$ 而不是 $10^{3}$。',
        ],
        solution: [
          '10ms = 10 × $10^{-3}$ 秒 = $10^{-2}$ 秒；10ns = 10 × $10^{-9}$ 秒 = $10^{-8}$ 秒。',
          '倍数为 $10^{-2}$ ÷ $10^{-8}$ = $10^{6}$ = 1000000。',
          '这正是教材用「层次化存储结构」弥补处理器与存储器性能差距的量级依据：越靠近 CPU 越快，但容量越小。',
        ],
        keyStep: 'ms 与 ns 相差 10 的 6 次方',
        replay: {
          labId: 'lab-6-1-3-layers',
          step: 5,
          init: {
            assignment: {
              reg: '典型存取时间 1ns、典型容量 <1KB',
              cache: '典型存取时间 2ns、典型容量 4MB',
              mm: '典型存取时间 10ns、典型容量 4GB～64GB',
              aux: '典型存取时间 10ms、典型容量 500GB～1TB',
              backup: '典型存取时间 10s、典型容量 10TB～100TB',
            },
            perspective: '看速度与容量',
          },
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-1-3-x5',
        kind: 'judge',
        level: 3,
        prompt: '判断：层次化存储结构把不同容量、不同存取速度的存储器结合起来，目的是让每一层存储器都同时具备大容量、高速度和低成本。',
        answer: 'false',
        hints: [
          '教材第一句就点明：一种元件制造的存储器很难同时满足大容量、高速度和低成本的要求。',
          '层次化的落点落在「整个存储系统」的什么指标上？',
        ],
        solution: [
          '错误。教材说的是：一种元件制造的存储器很难同时满足大容量、高速度和低成本的要求，所以把不同容量和不同存取速度的各种存储器按一定的结构有机结合。',
          '目的是使整个存储系统在速度、容量和价格等方面获得较高的综合指标，而不是让每一层都同时满足三个要求。',
          '图 6.2 正好相反：速度越快的层容量越小（寄存器 1ns / <1KB，硬盘 10ms / 500GB～1TB）。',
        ],
        keyStep: '层次化求的是整个存储系统的综合指标，不是每层都三项全优',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-6-1-3-c1',
          front: '图 6.2 的五层自上而下是什么？速度与容量的方向关系是什么？',
          back: '寄存器、高速缓存、主存储器、辅助存储器（硬盘）、海量后备存储器（磁带库、光盘库）。速度越快则容量越小、越靠近 CPU。',
          oneLine: '越靠上越快越小，越靠下越慢越大。',
          tags: ['6.1.3', '图 6.2'],
          source: { tag: 'textbook', page: 1213 },
        },
        {
          id: 'u-6-1-3-c2',
          front: '层次结构中数据传送的三条规则是什么？',
          back: '数据只在相邻两层之间传送；读数据时总是从慢速存储器按固定单位传送到快速存储器；靠近 CPU 的相邻层之间传送单位较小，远离 CPU 的相邻层之间传送单位较大。',
          oneLine: '相邻层、慢到快、靠近 CPU 单位小。',
          tags: ['6.1.3', '传送'],
          source: { tag: 'textbook', page: 1213 },
        },
        {
          id: 'u-6-1-3-c3',
          front: 'cache 与主存之间、主存与硬盘之间各传送什么单位？',
          back: 'cache 与主存之间传送主存块（block），大小通常为几十字节；主存与硬盘之间传送页（page），大小通常为几千字节以上。',
          oneLine: '上层传块（几十字节），下层传页（几千字节以上）。',
          tags: ['6.1.3', '传送单位'],
          source: { tag: 'textbook', page: 1213 },
        },
        {
          id: 'u-6-1-3-c4',
          front: '内部存储器与外部存储器怎么分？CPU 能直接访问谁？',
          back: 'CPU 可以直接访问内部存储器（图 6.2 中虚线以上的寄存器、高速缓存、主存储器）；外部存储器（辅助存储器、海量后备存储器）的信息要先取到主存后才能被 CPU 访问。',
          oneLine: '只有内部存储器能被 CPU 直接访问。',
          tags: ['6.1.3', '内部 / 外部'],
          source: { tag: 'textbook', page: 1213 },
        },
      ],
    },
  ],
};

export default content;
