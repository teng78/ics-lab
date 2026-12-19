import type { UnitContent } from '../types';

/**
 * 7.3.1 层次化存储系统结构（教材 PDF p1587–p1588，图 7.7）。
 * 第一个 block 是考点速览；开场问题、算法伪代码与实验初态为本站按图 7.7 的字段划分整理。
 */
const content: UnitContent = {
  unitId: 'u-7-3-1',
  contentVersion: 1,
  opening: '采用两级页表时，32 位虚拟地址 0x00010040 要拆成哪几段？每一段在地址转换中起什么作用？',
  source: { tag: 'textbook', page: 1587, bookRef: '7.3.1 层次化存储系统结构' },
  requires: ['u-7-2-2', 'u-7-2-3', 'u-7-2-4', 'u-6-4-2'],
  terms: [
    { zh: '层次化存储系统', en: 'hierarchical memory system' },
    { zh: '快表', en: 'TLB', aliases: ['Translation Lookaside Buffer', '转换后备缓冲器'] },
    { zh: '慢表', en: 'page table in main memory', aliases: ['主存中的页表'] },
    { zh: '页目录', en: 'page directory', aliases: ['第一级页表'] },
    { zh: '页目录项', en: 'page directory entry', aliases: ['PDE'] },
    { zh: '页表项', en: 'page table entry', aliases: ['PTE'] },
    { zh: '页目录索引', en: 'page directory index' },
    { zh: '页表索引', en: 'page table index' },
    { zh: '页表基址寄存器', en: 'page table base register' },
    { zh: '组索引', en: 'set index' },
    { zh: '标记', en: 'tag' },
    { zh: '有效位', en: 'valid bit', aliases: ['V'] },
    { zh: 'cache 行', en: 'cache line', aliases: ['缓存行'] },
    { zh: 'cache 组', en: 'cache set' },
    { zh: '块内地址', en: 'block offset', aliases: ['块内偏移'] },
    { zh: '数据块', en: 'data block' },
    { zh: '物理页号', en: 'physical page number', aliases: ['页框号', 'PFN'] },
    { zh: '内存管理单元', en: 'MMU' },
    { zh: '多路选择器', en: 'MUX' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据先看「这次查的是哪张表」：查 TLB 用虚拟页号切成的 TLB 标记 + 组索引；查慢表用虚拟页号切成的页目录索引 + 页表索引；查 cache 用物理地址切成的标记 + 组索引 + 块内地址。',
        '图 7.7 里 TLB 与 cache 都按组相联组织：先用组索引定位到哪一组，再把组内各行的标记与地址中的高位比较，同时看有效位 V。',
        'TLB 缺失 ≠ 缺页：TLB 缺失只是要访问主存中的慢表；只有页表项的装入位 P = 0 才是缺页。',
        '顺序不能颠倒：先由 MMU 完成虚拟地址到物理地址的转换，再根据物理地址访问 cache；cache 缺失时访问主存，缺页时还要访问外存。',
        '易错：把两级页表的第一级叫「页表」——教材把第一级称为页目录，此时页表基址寄存器里放的是页目录基地址。',
        '易错：把页目录项的页框号当成物理页号——页目录项的结构与页表项相同，但它的页框号指示的是页表基地址。',
        '易错：只比标记不看有效位——冷启动的 cache 行标记可能恰好等于地址高位，但有效位为 0，不能判命中。',
      ],
      source: { tag: 'textbook', page: 1587, bookRef: '7.3.1 层次化存储系统结构' },
    },
    {
      kind: 'p',
      text: '现代计算机里缓存技术无处不在：CPU 芯片内既有缓存指令和数据的 cache，也有缓存页表项的 TLB。所以 CPU 执行指令访存时，要先查 TLB 或主存慢表做地址转换，再按物理地址查 cache；cache 缺失要访问主存，缺页还要访问外存。下面按图 7.7 把「一个地址被切成哪几段」这件事钉死，再用一台联动的教学机逐步验证。',
      source: { tag: 'supplement', page: 1587, note: '本站开场，概念依据教材 p1587 7.3 导言' },
    },
    {
      kind: 'definition',
      id: 'def-7-3-1-hierarchy',
      label: '定义 7.3.1-1 带有 TLB 和 cache 的层次化存储系统结构',
      text: '图 7.7 是一个带有 TLB 和 cache 的层次化存储系统结构示意图，图中 TLB 和 cache 都采用组相联映射方式。指令给出一个 32 位虚拟地址，由 CPU 中的 MMU 进行虚拟地址到物理地址的转换，然后根据物理地址访问 cache。MMU 查找 TLB 时，把 20 位的虚拟页号分成标记（Tag）和组索引两部分，首先由组索引确定查找 TLB 的哪一组；若 TLB 缺失，则需要访问主存查找慢表。',
      counterexample: '把「查 TLB」和「查 cache」当成同一张表：TLB 缓存的是页表项（虚拟页号 → 物理页号），cache 缓存的是主存块，两者用的地址字段与标记完全不同，缺一不可。',
      figure: {
        id: 'fig-7-7',
        caption: '图 7.7 带有 TLB 和 cache 的层次化存储系统结构（重绘，只保留字段划分与命中判据）',
        viewBox: '0 0 760 420',
        alt: '虚拟地址 32 位切成虚拟页号 20 位与页内地址 12 位；虚拟页号查 TLB 时切成 TLB 标记与组索引，查两级页表时切成页目录索引与页表索引；MMU 输出物理地址，物理地址切成标记、组索引、块内地址去查 cache；TLB 行含 V、TLB 标记、物理页号，cache 行含 V、标记、数据块，命中后经 MUX 送出数据块，再取字或字节。',
        svg:
          '<g font-size="12" fill="#1f2d3d">' +
          '<rect x="8" y="8" width="744" height="404" fill="none" stroke="#b9c7d6" stroke-dasharray="6 4"/>' +
          '<text x="20" y="30" font-weight="600">① 虚拟地址 VA（32 位）</text>' +
          '<rect x="20" y="38" width="340" height="30" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<rect x="360" y="38" width="200" height="30" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<text x="190" y="58" text-anchor="middle">虚拟页号（20 位）</text>' +
          '<text x="460" y="58" text-anchor="middle">页内地址（12 位）</text>' +
          '<text x="20" y="98" font-weight="600">② 查 TLB：虚拟页号再切成</text>' +
          '<rect x="20" y="106" width="170" height="30" fill="#fff7e6" stroke="#c98a1e"/>' +
          '<rect x="190" y="106" width="170" height="30" fill="#fff7e6" stroke="#c98a1e"/>' +
          '<text x="105" y="126" text-anchor="middle">TLB 标记（Tag）</text>' +
          '<text x="275" y="126" text-anchor="middle">组索引</text>' +
          '<text x="400" y="98" font-weight="600">③ 查慢表（两级页表）：虚拟页号再切成</text>' +
          '<rect x="400" y="106" width="170" height="30" fill="#eaf6ee" stroke="#3f8f5a"/>' +
          '<rect x="570" y="106" width="170" height="30" fill="#eaf6ee" stroke="#3f8f5a"/>' +
          '<text x="485" y="126" text-anchor="middle">页目录索引</text>' +
          '<text x="655" y="126" text-anchor="middle">页表索引</text>' +
          '<text x="20" y="172" font-weight="600">④ MMU 输出：物理地址 PA</text>' +
          '<rect x="20" y="180" width="340" height="30" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<rect x="360" y="180" width="200" height="30" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<text x="190" y="200" text-anchor="middle">物理页号</text>' +
          '<text x="460" y="200" text-anchor="middle">页内地址（转换前后不变）</text>' +
          '<text x="20" y="246" font-weight="600">⑤ 查 cache：物理地址再切成</text>' +
          '<rect x="20" y="254" width="170" height="30" fill="#f3eefb" stroke="#7a5ea8"/>' +
          '<rect x="190" y="254" width="170" height="30" fill="#f3eefb" stroke="#7a5ea8"/>' +
          '<rect x="360" y="254" width="200" height="30" fill="#f3eefb" stroke="#7a5ea8"/>' +
          '<text x="105" y="274" text-anchor="middle">标记（Tag）</text>' +
          '<text x="275" y="274" text-anchor="middle">组索引</text>' +
          '<text x="460" y="274" text-anchor="middle">块内地址</text>' +
          '<rect x="20" y="304" width="340" height="96" fill="none" stroke="#3b6ea5"/>' +
          '<text x="30" y="322" font-weight="600">TLB 的一组（组相联）</text>' +
          '<text x="30" y="342">每行：V ｜ TLB 标记（Tag）｜ 物理页号</text>' +
          '<text x="30" y="360">标记相等且 V = 1 → TLB 命中</text>' +
          '<text x="30" y="378">命中 → MUX 选出物理页号</text>' +
          '<rect x="400" y="304" width="340" height="96" fill="none" stroke="#7a5ea8"/>' +
          '<text x="410" y="322" font-weight="600">cache 的一组（组相联）</text>' +
          '<text x="410" y="342">每行：V ｜ 标记（Tag）｜ 数据块</text>' +
          '<text x="410" y="360">标记相等且 V = 1 → cache 命中</text>' +
          '<text x="410" y="378">命中 → MUX → 数据块 → 字或字节</text>' +
          '</g>',
        source: { tag: 'textbook', page: 1588, bookRef: '图 7.7' },
      },
      source: { tag: 'textbook', page: 1587, bookRef: '图 7.7' },
    },
    {
      kind: 'table',
      caption: '表 7.3.1-1 图 7.7 中三处地址字段划分',
      head: ['查哪张表', '用哪段地址', '切成哪些字段', '字段位数怎么定'],
      rows: [
        ['TLB（快表）', '虚拟页号（VA 的高 20 位）', 'TLB 标记（Tag）｜ 组索引', '组索引位数 = TLB 组数取 2 的对数，其余高位是标记'],
        ['慢表（两级页表）', '虚拟页号（VA 的高 20 位）', '页目录索引 ｜ 页表索引', '图 7.7 只画成两段，未标具体位数（未核实）'],
        ['cache', 'MMU 转换得到的物理地址 PA', '标记（Tag）｜ 组索引 ｜ 块内地址', '块内地址位数 = 块大小取 2 的对数；组索引位数 = cache 组数取 2 的对数；其余高位是标记'],
      ],
      note: '图 7.7 中虚拟地址为 32 位：虚拟页号 20 位、页内地址 12 位，即页大小 4KB。虚拟页号在查 TLB 与查慢表时按两种不同的方式切分，两次切分互不影响。',
      source: { tag: 'textbook', page: 1588, bookRef: '图 7.7' },
    },
    {
      kind: 'definition',
      id: 'def-7-3-1-two-level',
      label: '定义 7.3.1-2 两级页表与页目录',
      text: '图 7.7 假设 TLB 缺失使用硬件处理方式，采用两级页表，其中第一级页表也称为页目录，此时页表基址寄存器的内容为页目录基地址，同时虚拟页号被分成页目录索引和页表索引两部分。MMU 进行地址转换的过程如下：首先根据虚拟页号中的页目录索引在页目录基地址所指的页目录中找到一个页目录项，其结构与页表项相同，但页框号指示的是页表基地址；MMU 再根据虚拟页号中的页表索引，在页表基地址所指的页表中找到一个页表项，其页框号即为物理页号，并继续地址转换过程。',
      counterexample: '把页目录项里的页框号当成物理页号直接拼物理地址：页目录项的页框号给出的是下一级页表的基地址，只有页表项的页框号才是物理页号。',
      source: { tag: 'textbook', page: 1587 },
    },
    {
      kind: 'definition',
      id: 'def-7-3-1-cache-lookup',
      label: '定义 7.3.1-3 cache 的查找与命中判据',
      text: '在 MMU 完成地址转换后，cache 根据映射方式将转换得到的主存物理地址划分成多个字段，然后根据 cache 索引找到对应的 cache 行或 cache 组，将对应各 cache 行中的标记与物理地址中的高位地址进行比较，若其中一行标记相等且有效位为 1，则 cache 命中；此时根据块内地址取出对应的字，需要的话，再根据字节偏移量从字中取出相应字节送 CPU。',
      counterexample: '只比标记不看有效位：冷启动的 cache 行里标记字段可能恰好等于物理地址高位，但有效位为 0，这一行不能算命中，仍要判 cache 缺失。',
      source: { tag: 'textbook', page: 1587 },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-3-1-visit',
      label: '算法 7.3.1-1 按图 7.7 的字段划分走完一次访存',
      input: '32 位虚拟地址 VA；TLB 几何（组数、相联度）；两级页表；cache 几何（块大小、组数、相联度）。',
      output: '物理地址 PA，或「缺页 / 非法地址」；cache 命中时给出对应的字，需要时再给出字节。',
      preconditions: [
        '页大小是 2 的幂；虚拟页号位数 = VA 位数 − 页内地址位数',
        'TLB 组数与 cache 组数都是 2 的幂，组索引字段才能用整位数表示',
        'cache 块大小是 2 的幂，块内地址字段才能用整位数表示',
      ],
      invariant: '页内地址字段在地址转换前后不变；TLB 命中时 MMU 不再访问主存中的慢表。',
      pseudocode: [
        '1  VPN ← VA 的高位虚拟页号字段;  VPO ← VA 的低位页内地址字段',
        '2  TLB 组号 ← VPN 的低位组索引字段;  TLB 标记 ← VPN 的高位字段',
        '3  在该 TLB 组各行中找「V = 1 且 TLB 标记相等」的行',
        '4  if 找到:  PFN ← 该行的物理页号            // TLB 命中，不查慢表',
        '5  else:                                      // TLB 缺失，硬件做页表遍历',
        '6      PDE ← 页目录[页目录索引]              // 页表基址寄存器给出页目录基地址',
        '7      PTE ← 页表[PDE 指示的页表基地址][页表索引]',
        '8      if PTE 的装入位 P = 0:  抛出缺页异常，本次访存中止',
        '9      PFN ← PTE 的页框号',
        '10 PA ← PFN × 页大小 + VPO',
        '11 cache 组号 ← PA 的组索引字段;  cache 标记 ← PA 的高位字段',
        '12 在该 cache 组各行中找「V = 1 且 cache 标记相等」的行',
        '13 if 找到:  按块内地址取字，需要时再按字节偏移量取字节，送 CPU',
        '14 else:  从主存把该主存块装入 cache，置有效位、填标记，再取数',
      ],
      correctness: '第 1–2 行只用虚拟页号，第 11 行只用物理地址，与图 7.7 的三处字段划分一一对应；第 4 行与第 12 行都要求「标记相等且有效位为 1」，所以标记相同但行无效时不会被误判为命中；页内地址 VPO 在第 10 行原样拼进 PA，保证转换前后不变。',
      complexity: 'O(1) 次比较：TLB 一组内至多比较「TLB 相联度」次，cache 一组内至多比较「cache 相联度」次；TLB 缺失时两级页表遍历要访问主存 2 次。',
      storage: 'TLB 与 cache 各占一块固定大小的相联存储；两级页表与 cache 行的标记、有效位随映射关系增长。',
      python: [
        'def split_va(va, page_offset_bits):',
        '    return va >> page_offset_bits, va & ((1 << page_offset_bits) - 1)',
        '',
        'def cache_fields(addr, block_offset_bits, index_bits):',
        '    block = addr >> block_offset_bits',
        '    index = block & ((1 << index_bits) - 1)',
        '    tag = block >> index_bits',
        '    return index, tag',
      ],
      lab: 'lab-7-3-1-hierarchy',
      source: {
        tag: 'supplement',
        page: 1587,
        note: '教材 7.3.1 只给图 7.7 与文字说明，未给算法形式；伪代码与 Python 为本站按图 7.7 的字段划分整理',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-3-1-hierarchy',
        kind: 'tlb-cache',
        title: '按图 7.7 走一遍：0x00010040 的每一段分别查什么',
        question: '先自己把 0x00010040 切成虚拟页号与页内地址，再预测每一步会查哪张表、命中还是缺失；然后逐步展开对照。',
        tasks: [
          '第 1 步：虚拟页号与页内地址各是多少位、各是多少？',
          '第 2 步：快表里有没有这一页？命中时还要不要访问主存中的慢表？',
          '第 3、4 步：快表命中时，这两步为什么被跳过？',
          '第 5 步：物理地址怎么拼出来的？页内地址变了吗？',
          '第 6 步：cache 的索引字段与标记字段分别取物理地址的哪几位？',
          '第 7 步：冷启动的 cache 这一组里有没有有效行？',
          '第 8 步：缺失后主存块被装进了哪一组哪一行，标记填的是什么？',
          '把地址改成 0x00011040 重跑，看快表与慢表各自发生了什么。',
          '把地址改成 0x00012040 重跑，看缺页时 cache 有没有被访问。',
        ],
        params: {
          pageSize: 4096,
          vaBits: 32,
          paBits: 32,
          entries: [
            { vpn: 16, pfn: 32, present: true },
            { vpn: 17, pfn: 41, present: true },
            { vpn: 18, pfn: 7, present: false },
          ],
          tlb: [{ vpn: 16, pfn: 32 }],
          cache: { dataBytes: 1024, blockBytes: 64, mapping: 'set', ways: 4 },
          address: 0x00010040,
          mode: 'pipt',
        },
        notes: [
          '教学机按图 7.7 的字段划分实现：虚拟地址 32 位、页大小 4KB、虚拟页号 20 位；cache 为 1024 B 数据区、64 B 块、4 路组相联，即 4 组 × 4 行，块内地址 6 位、组索引 2 位、标记 24 位。',
          '本实验的快表按「全表查找」实现（不切组索引），用来突出「查快表 → 查慢表 → 查 cache」的层次；图 7.7 中 TLB 本身是组相联的，组索引与标记的切分见 7.2.4。',
          '两级页表在本实验里折叠成一张扁平页表：页目录索引与页表索引两段的切分见 7.2.2，本实验不逐步演示页目录访问。',
          'cache 一律按物理地址索引与比较标记（实索引实标记 PIPT），与图 7.7 一致；7.3.3 的另外三种查找方式由 mode 切换，详见 7.3.3。',
          '缺页或非法地址时本实验不给物理地址，也不访问 cache，不编造结果。',
        ],
        source: {
          tag: 'supplement',
          page: 1587,
          note: '实验初态（页表、快表、cache 几何、地址）为本站按图 7.7 的字段划分自拟；教材 7.3.1 只给结构图与文字说明',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-7-3-1-fields',
      label: '例 7.3.1-1 手算 0x00010040 的三处字段划分',
      text: '设页大小 4KB、虚拟地址与物理地址均为 32 位；快表中有一项「虚拟页号 0x10 → 物理页号 0x20」；cache 数据区 1024 B、块 64 B、4 路组相联，初态全部无效。求访问虚拟地址 0x00010040 时各字段的取值与最终结论。',
      steps: [
        '页内地址占 12 位：虚拟页号 = 0x00010040 >> 12 = 0x10（十进制 16），页内地址 = 0x040（十进制 64）。',
        '查 TLB：快表中有虚拟页号 0x10 → 物理页号 0x20 这一项，TLB 命中，MMU 不再访问主存中的慢表。',
        '物理地址 PA = 物理页号 × 页大小 + 页内地址 = 32 × 4096 + 64 = 131136 = 0x00020040；页内地址 0x040 在转换前后不变。',
        'cache 几何：1024 ÷ 64 = 16 行，4 路组相联 → 4 组；块内地址 6 位、组索引 2 位、标记 = 32 − 6 − 2 = 24 位。',
        '组号 = (0x00020040 >> 6) mod 4 = 2049 mod 4 = 1，即第 2 组；标记 = 0x00020040 >> 8 = 0x000200（十进制 512）。',
        '第 2 组的 4 行全部无效 → cache 缺失；从主存把 0x00020040 起的 64 B 装入第 2 组第 1 行，置有效位、填标记 0x000200。',
        '结论：快表命中、cache 缺失，对应教材表 7.1 的第 2 种组合，需要访问一次主存。',
      ],
      marks: [
        '页内地址 12 位来自页大小 4KB，不是来自虚拟页号 20 位。',
        'cache 标记位数 = 地址位宽 − 块内地址位数 − 组索引位数，别把组索引算进标记。',
        '组号是「主存块号对组数取模」，不是「地址对组数取模」。',
      ],
      source: { tag: 'supplement', page: 1587, note: '本站自拟算例，字段含义依据教材 p1587–p1588 与图 7.7' },
    },
    {
      kind: 'examFocus',
      title: '真题里怎么考这张结构图',
      items: [
        '见到「给一个虚拟地址 + 给出 TLB 表 / 页表 / cache 表，要求说明读取过程」→ 按图 7.7 的三处字段划分写：先切虚拟页号与页内地址，再切 TLB 的组索引与标记，再切 cache 的块内地址、组索引、标记。',
        '见到「简述某条指令的访存过程」→ 第一步先写「虚拟地址由 MMU 转换」，不要直接跳到 cache；转换与查 cache 是两个阶段。',
        '见到「TLB 缺失」→ 写「访问主存中的页表（慢表）」，并说明只有页表项装入位为 0 才是缺页。',
        '见到「cache 缺失」→ 写「从主存取回整个主存块装入 cache，置有效位、填标记」，不要写成转内核处理。',
      ],
      intermediates: [
        '虚拟页号 = 虚拟地址 >> 页内地址位数；页内地址 = 虚拟地址的低位字段，转换前后不变。',
        'TLB 组索引取虚拟页号的低位（位数由 TLB 组数决定），TLB 标记取虚拟页号的高位。',
        '物理地址 = 物理页号 × 页大小 + 页内地址。',
        'cache 组号 = (物理地址 >> 块内地址位数) mod 组数；cache 标记 = 物理地址 >> (块内地址位数 + 组索引位数)。',
      ],
      pitfalls: [
        '把 cache 查找写在地址转换之前。',
        '比完标记忘了看有效位（TLB 与 cache 都有有效位）。',
        '把 TLB 缺失直接写成缺页。',
        '漏掉 cache 缺失后「置有效位、填标记」这一步。',
        '把两级页表的第一级叫成「页表」而不是页目录。',
      ],
      verify: [
        '把算出来的物理地址按块大小对齐，看组号是否等于 (块号 mod 组数)。',
        '把标记位数与组索引位数、块内地址位数相加，应等于物理地址位宽。',
        '页内地址在虚拟地址与物理地址里应完全相同。',
      ],
      refs: ['pp-2014ji-Q6-3', 'pp-2017ji-Q3-5', 'pp-2021-Q6-5'],
      source: {
        tag: 'exam',
        note: '试卷数据未把 u-7-3-1 单列为考点；这三道小题都是真正走完「TLB → 页表 → cache」层次链路的题，按图 7.7 的字段划分作答',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-7-3-1-x1',
        kind: 'choice',
        level: 1,
        prompt: '实验初态下访问虚拟地址 0x00010040，本次访存的结论是？',
        options: [
          { label: 'A', text: '快表命中 · cache 命中' },
          { label: 'B', text: '快表命中 · cache 缺失' },
          { label: 'C', text: '快表未命中 · cache 缺失' },
          { label: 'D', text: '缺页异常' },
        ],
        answer: 'B',
        hints: ['快表里有一项「虚拟页号 0x10 → 物理页号 0x20」，而 0x00010040 的虚拟页号正是 0x10。', 'cache 初态全部无效，任何访问第一次都会缺失。'],
        solution: [
          '虚拟页号 = 0x00010040 >> 12 = 0x10，快表命中，取出物理页号 0x20。',
          '物理地址 PA = 32 × 4096 + 64 = 0x00020040。',
          'cache 冷启动，第 2 组的 4 行全部无效 → cache 缺失，随后从主存装入该块。',
          '所以选 B：快表命中 · cache 缺失。',
        ],
        keyStep: '快表命中不等于 cache 命中，两级缓存各判一次',
        replay: { labId: 'lab-7-3-1-hierarchy', step: 9 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-7-3-1-x2',
        kind: 'numeric',
        level: 2,
        prompt: '接上一题：物理地址 0x00020040 在这台 cache（1024 B 数据区、64 B 块、4 路组相联）里映射到第几组？给出组号（0 基，界面显示为第几组）。',
        answer: '1',
        accepted: ['1', '0x1', '第2组', '第 2 组'],
        unit: '组号（0 基）',
        hints: ['先算行数与组数：1024 ÷ 64 = 16 行，4 路 → 4 组。', '组号 = (物理地址 >> 6) mod 4。'],
        solution: [
          'cache 共 16 行、4 组，组索引占 2 位，块内地址占 6 位。',
          '0x00020040 >> 6 = 2049；2049 mod 4 = 1。',
          '所以映射到组号 1，界面显示为第 2 组。',
        ],
        keyStep: '组号 = 主存块号 mod 组数',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-7-3-1-x3',
        kind: 'choice',
        level: 2,
        prompt: '把实验里的地址改成 0x00011040（虚拟页号 0x11），快表与 cache 分别会怎样？',
        options: [
          { label: 'A', text: '快表未命中，查慢表得到物理页号后继续；cache 缺失并装入' },
          { label: 'B', text: '快表未命中，直接抛缺页异常，cache 不被访问' },
          { label: 'C', text: '快表命中；cache 命中' },
          { label: 'D', text: '快表未命中，查慢表后判定为非法地址' },
        ],
        answer: 'A',
        hints: ['快表里只有虚拟页号 0x10 这一项。', '页表里虚拟页号 0x11 的页表项装入位是 1。'],
        solution: [
          '虚拟页号 0x11 不在快表里 → TLB 未命中，MMU 访问主存中的慢表。',
          '页表中虚拟页号 0x11 → 物理页号 0x29，装入位 P = 1，页面在主存，所以不是缺页。',
          '物理地址 = 41 × 4096 + 64 = 0x00029040；cache 冷启动 → 缺失并装入。',
          '所以选 A：TLB 未命中只是多一次页表遍历，访存继续。',
        ],
        keyStep: 'TLB 未命中 ≠ 缺页：看的是页表项的装入位',
        replay: { labId: 'lab-7-3-1-hierarchy', step: 9, init: { address: 0x00011040 } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-7-3-1-x4',
        kind: 'choice',
        level: 3,
        prompt: '把实验里的地址改成 0x00012040（虚拟页号 0x12），本次访存会发生什么？',
        options: [
          { label: 'A', text: '快表未命中，查慢表发现装入位 P = 0 → 缺页异常；不产生物理地址，cache 也不会被访问' },
          { label: 'B', text: '快表未命中，查慢表后得到物理页号，cache 缺失并装入' },
          { label: 'C', text: '快表命中，cache 缺失并装入' },
          { label: 'D', text: '快表未命中，页表里没有这一页，判为非法地址' },
        ],
        answer: 'A',
        hints: ['页表里虚拟页号 0x12 是有页表项的，只是装入位为 0。', '缺页时 MMU 抛异常，本次访存中止。'],
        solution: [
          '虚拟页号 0x12 不在快表里 → TLB 未命中，MMU 查慢表。',
          '页表里有这一项，但装入位 P = 0，说明页面不在主存 → 缺页异常。',
          '缺页由操作系统调页处理，本次访存中止：不产生物理地址，cache 根本不会被访问。',
          '所以选 A。注意与「页表里根本没有这一项」的非法地址区分开。',
        ],
        keyStep: '缺页 = 页表项存在但装入位 P = 0，访存中止',
        replay: { labId: 'lab-7-3-1-hierarchy', step: 5, init: { address: 0x00012040 } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-7-3-1-c1',
          front: '图 7.7 里一个 32 位虚拟地址被切成哪两段？各自用来查什么？',
          back: '虚拟页号（20 位）与页内地址（12 位）。虚拟页号查 TLB 时切成 TLB 标记 + 组索引，查两级页表时切成页目录索引 + 页表索引；页内地址在地址转换前后不变，最后与物理页号拼成物理地址。',
          oneLine: '虚拟页号查 TLB 与慢表，页内地址原样带到物理地址。',
          tags: ['7.3.1', '地址字段'],
          source: { tag: 'textbook', page: 1588, bookRef: '图 7.7' },
        },
        {
          id: 'u-7-3-1-c2',
          front: '两级页表里页目录项的页框号指的是什么？',
          back: '页目录项的结构与页表项相同，但它的页框号指示的是下一级页表的基地址；只有页表项的页框号才是物理页号。此时页表基址寄存器里放的是页目录基地址。',
          oneLine: '页目录项的页框号 = 页表基地址，不是物理页号。',
          tags: ['7.3.1', '两级页表'],
          source: { tag: 'textbook', page: 1587 },
        },
        {
          id: 'u-7-3-1-c3',
          front: 'cache 命中的判据是什么？命中后怎么取数？',
          back: '先用 cache 索引找到对应的行或组，再把组内各行的标记与物理地址的高位比较；其中一行标记相等且有效位为 1 即命中。命中后按块内地址取出对应的字，需要时再按字节偏移量从字中取出字节送 CPU。',
          oneLine: '标记相等且有效位为 1 才算命中，再按块内地址取字。',
          tags: ['7.3.1', 'cache'],
          source: { tag: 'textbook', page: 1587 },
        },
        {
          id: 'u-7-3-1-c4',
          front: 'TLB 缺失与缺页有什么区别？',
          back: 'TLB 缺失只是快表里没有这一页的页表项，MMU 要访问主存中的慢表；缺页是页表项的装入位 P = 0，页面不在主存，MMU 抛缺页异常由操作系统调页，本次访存中止。',
          oneLine: 'TLB 缺失查慢表，缺页抛异常。',
          tags: ['7.3.1', '易错'],
          source: { tag: 'textbook', page: 1587 },
        },
      ],
    },
  ],
};

export default content;
