import type { UnitContent } from '../types';

/**
 * 7.3.2 CPU 访存过程（教材 PDF p1588–p1589，图 7.8 与表 7.1）。
 * 第一个 block 是考点速览；表 7.1 按教材原表转写，图 7.8 重绘为 SVG。
 */
const content: UnitContent = {
  unitId: 'u-7-3-2',
  contentVersion: 1,
  opening: 'TLB 缺失、cache 缺失和缺页，哪些情况可以同时出现？怎样逐步统计主存访问次数，判断是否需要读盘？',
  source: { tag: 'textbook', page: 1588, bookRef: '7.3.2 CPU 访存过程' },
  requires: ['u-7-3-1', 'u-7-2-3', 'u-7-2-4', 'u-6-4-1'],
  terms: [
    { zh: 'CPU 访存过程', en: 'memory access process' },
    { zh: 'TLB 缺失', en: 'TLB miss' },
    { zh: 'cache 缺失', en: 'cache miss' },
    { zh: '缺页', en: 'page miss', aliases: ['page fault', '缺页异常'] },
    { zh: '缺页异常处理程序', en: 'page fault handler' },
    { zh: 'TLB 缺失处理', en: 'TLB miss handling' },
    { zh: 'cache 缺失处理', en: 'cache miss handling' },
    { zh: '空闲页框', en: 'free page frame' },
    { zh: '空闲行', en: 'free cache line' },
    { zh: '页表遍历', en: 'page walk' },
    { zh: '有效位', en: 'valid bit', aliases: ['V'] },
    { zh: '标记', en: 'tag' },
    { zh: '外存', en: 'secondary storage', aliases: ['磁盘'] },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据先分清三种缺失各看什么：TLB 缺失看「虚拟页对应的页表项是否在 TLB 中」，缺页看「虚拟页是否在主存中」，cache 缺失看「主存块是否在 cache 中」。',
        '表 7.1 的八种组合里，第 6、7、8 种不可能：页缺失说明信息不在主存，TLB 里一定没有该页表项，cache 里也一定没有该信息。',
        '主存访问次数：第 1 种 0 次；第 2、3 种各 1 次；第 4 种 2 次；第 5 种抛缺页异常、要访问外存并至少访问主存 2 次。',
        '谁来处理：cache 缺失由硬件处理；缺页由软件（操作系统的缺页异常处理程序）处理；TLB 缺失按指令集体系结构设计不同，可硬件也可软件。',
        '易错：把「TLB 缺失」当成「缺页」——TLB 缺失只是要多查一次主存中的页表，页面可能好端端在主存里。',
        '易错：把「cache 缺失」说成转内核处理——cache 缺失由硬件完成装入与替换，不进异常处理程序。',
        '易错：把「主存中存在空闲页框」这一步漏掉——缺页处理要先看有没有空闲页框，没有才换出一页。',
      ],
      source: { tag: 'textbook', page: 1588, bookRef: '7.3.2 CPU 访存过程' },
    },
    {
      kind: 'p',
      text: '在一个既有 cache 又有虚拟存储器的系统里，CPU 的一次访存可能涉及 TLB、页表、cache、主存和外存的访问。三种缺失可以任意组合，但并不是每种组合都真的会发生。下面把图 7.8 的判定顺序和表 7.1 的八种组合钉死，再用一台联动教学机把「第 3 种组合」和「第 5 种组合」各跑一遍。',
      source: { tag: 'supplement', page: 1588, note: '本站开场，概念依据教材 p1588–p1589' },
    },
    {
      kind: 'definition',
      id: 'def-7-3-2-three-miss',
      label: '定义 7.3.2-1 访存过程中的三种缺失',
      text: 'CPU 访存过程中存在以下三种缺失情况。TLB 缺失（TLB miss）：要访问的虚拟页对应的页表项不在 TLB 中。cache 缺失（cache miss）：要访问的主存块不在 cache 中。缺页（page miss）：要访问的虚拟页不在主存中。',
      counterexample: '把「TLB 缺失」直接写成「缺页」：TLB 缺失只说明快表里没有这一页的页表项，只要主存中页表项的装入位为 1，页面就在主存里，访存照常继续。',
      figure: {
        id: 'fig-7-8',
        caption: '图 7.8 CPU 访存过程（重绘，保留三处判断与三种缺失处理）',
        viewBox: '0 0 860 710',
        alt: 'CPU 给出虚拟地址后先判断对应页表项是否在 TLB 中；否进入 TLB 缺失处理，访问主存中的页表，再判断访问页面是否在主存中，是则更新 TLB 并转换为物理地址，否则进入缺页处理：判断主存中是否存在空闲页框，否就先从主存换出一页，再从磁盘读出一页到主存，最后更新页表和 TLB。得到物理地址后判断对应主存块是否在 cache 中；否进入 cache 缺失处理：判断 cache 中是否存在空闲行，否就从 cache 替换出一块，再把主存块送 cache 并置标记和有效位；最后访问 cache 存取数据。',
        svg:
          '<defs>' +
          '<marker id="ar732" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 z" fill="#3b6ea5"/></marker>' +
          '<marker id="ar732b" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 z" fill="#c98a1e"/></marker>' +
          '</defs>' +
          '<g font-size="12" fill="#1f2d3d">' +
          '<rect x="30" y="16" width="260" height="32" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<text x="160" y="37" text-anchor="middle">CPU 给出虚拟地址 VA</text>' +
          '<line x1="160" y1="48" x2="160" y2="88" stroke="#3b6ea5" marker-end="url(#ar732)"/>' +
          '<rect x="30" y="90" width="260" height="32" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<text x="160" y="111" text-anchor="middle">对应页表项在 TLB 中？</text>' +
          '<line x1="160" y1="122" x2="160" y2="168" stroke="#3b6ea5" marker-end="url(#ar732)"/>' +
          '<text x="168" y="150">是</text>' +
          '<rect x="30" y="170" width="260" height="32" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<text x="160" y="191" text-anchor="middle">将 VA 转换为物理地址 PA</text>' +
          '<line x1="160" y1="202" x2="160" y2="248" stroke="#3b6ea5" marker-end="url(#ar732)"/>' +
          '<rect x="30" y="250" width="260" height="32" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<text x="160" y="271" text-anchor="middle">对应主存块在 cache 中？</text>' +
          '<line x1="160" y1="282" x2="160" y2="328" stroke="#3b6ea5" marker-end="url(#ar732)"/>' +
          '<text x="168" y="310">是</text>' +
          '<rect x="30" y="330" width="260" height="32" fill="#eef4fa" stroke="#3b6ea5"/>' +
          '<text x="160" y="351" text-anchor="middle">访问 cache 存取数据</text>' +
          '<rect x="400" y="40" width="380" height="190" fill="#f6f9fc" stroke="#b9c7d6" stroke-dasharray="6 4"/>' +
          '<text x="412" y="62" font-weight="600">TLB 缺失处理</text>' +
          '<rect x="420" y="74" width="320" height="28" fill="#ffffff" stroke="#3b6ea5"/>' +
          '<text x="580" y="93" text-anchor="middle">访问主存中的页表</text>' +
          '<line x1="580" y1="102" x2="580" y2="112" stroke="#3b6ea5" marker-end="url(#ar732)"/>' +
          '<rect x="420" y="114" width="320" height="28" fill="#ffffff" stroke="#3b6ea5"/>' +
          '<text x="580" y="133" text-anchor="middle">访问页面在主存中？</text>' +
          '<line x1="580" y1="142" x2="580" y2="172" stroke="#3b6ea5" marker-end="url(#ar732)"/>' +
          '<text x="588" y="162">是</text>' +
          '<rect x="420" y="174" width="320" height="28" fill="#ffffff" stroke="#3b6ea5"/>' +
          '<text x="580" y="193" text-anchor="middle">更新 TLB 并将 VA 转换为物理地址 PA</text>' +
          '<line x1="290" y1="106" x2="398" y2="106" stroke="#3b6ea5" marker-end="url(#ar732)"/>' +
          '<text x="298" y="99" font-size="11">否：TLB 缺失</text>' +
          '<line x1="420" y1="188" x2="292" y2="188" stroke="#3b6ea5" marker-end="url(#ar732)"/>' +
          '<text x="300" y="181" font-size="11">得到 PA</text>' +
          '<rect x="400" y="250" width="380" height="210" fill="#fdf6f0" stroke="#b9c7d6" stroke-dasharray="6 4"/>' +
          '<text x="412" y="272" font-weight="600">缺页处理</text>' +
          '<rect x="420" y="284" width="320" height="28" fill="#ffffff" stroke="#c98a1e"/>' +
          '<text x="580" y="303" text-anchor="middle">主存中存在空闲页框？</text>' +
          '<line x1="580" y1="312" x2="580" y2="330" stroke="#c98a1e" marker-end="url(#ar732b)"/>' +
          '<text x="588" y="326" font-size="11">否</text>' +
          '<rect x="420" y="332" width="320" height="28" fill="#ffffff" stroke="#c98a1e"/>' +
          '<text x="580" y="351" text-anchor="middle">从主存换出一页</text>' +
          '<line x1="580" y1="360" x2="580" y2="370" stroke="#c98a1e" marker-end="url(#ar732b)"/>' +
          '<rect x="420" y="372" width="320" height="28" fill="#ffffff" stroke="#c98a1e"/>' +
          '<text x="580" y="391" text-anchor="middle">从磁盘读出一页到主存</text>' +
          '<line x1="580" y1="400" x2="580" y2="410" stroke="#c98a1e" marker-end="url(#ar732b)"/>' +
          '<rect x="420" y="412" width="320" height="28" fill="#ffffff" stroke="#c98a1e"/>' +
          '<text x="580" y="431" text-anchor="middle">更新页表和 TLB</text>' +
          '<path d="M740,128 L810,128 L810,268 L782,268" fill="none" stroke="#c98a1e" marker-end="url(#ar732b)"/>' +
          '<text x="792" y="200" font-size="11">否：缺页</text>' +
          '<path d="M740,298 L762,298 L762,386 L742,386" fill="none" stroke="#c98a1e" marker-end="url(#ar732b)"/>' +
          '<text x="766" y="345" font-size="11">是</text>' +
          '<rect x="400" y="480" width="380" height="190" fill="#f6f4fb" stroke="#b9c7d6" stroke-dasharray="6 4"/>' +
          '<text x="412" y="502" font-weight="600">cache 缺失处理</text>' +
          '<rect x="420" y="514" width="320" height="28" fill="#ffffff" stroke="#7a5ea8"/>' +
          '<text x="580" y="533" text-anchor="middle">cache 中存在空闲行？</text>' +
          '<line x1="580" y1="542" x2="580" y2="560" stroke="#7a5ea8" marker-end="url(#ar732)"/>' +
          '<text x="588" y="556" font-size="11">否</text>' +
          '<rect x="420" y="562" width="320" height="28" fill="#ffffff" stroke="#7a5ea8"/>' +
          '<text x="580" y="581" text-anchor="middle">从 cache 替换出一块</text>' +
          '<line x1="580" y1="590" x2="580" y2="608" stroke="#7a5ea8" marker-end="url(#ar732)"/>' +
          '<rect x="420" y="610" width="320" height="28" fill="#ffffff" stroke="#7a5ea8"/>' +
          '<text x="580" y="629" text-anchor="middle">主存块送 cache，并置标记和有效位</text>' +
          '<path d="M740,528 L762,528 L762,624 L742,624" fill="none" stroke="#7a5ea8" marker-end="url(#ar732)"/>' +
          '<text x="766" y="580" font-size="11">是</text>' +
          '<path d="M290,266 L360,266 L360,520 L398,520" fill="none" stroke="#7a5ea8" marker-end="url(#ar732)"/>' +
          '<text x="296" y="259" font-size="11">否：cache 缺失</text>' +
          '<text x="30" y="695" font-size="11">虚线框内是三种缺失的处理；缺页处理完回到「更新 TLB 并将 VA 转换为物理地址 PA」，cache 缺失处理完回到「访问 cache 存取数据」。</text>' +
          '</g>',
        source: { tag: 'textbook', page: 1589, bookRef: '图 7.8' },
      },
      source: { tag: 'textbook', page: 1589, bookRef: '图 7.8' },
    },
    {
      kind: 'table',
      caption: '表 7.1 TLB、page、cache 三种缺失的组合情况',
      head: ['序号', 'TLB', 'page', 'cache', '说明'],
      rows: [
        ['1', '命中', '命中', '命中', '可能，TLB 命中则页一定命中，信息在主存中，就可能在 cache 中'],
        ['2', '命中', '命中', '缺失', '可能，TLB 命中则页一定命中，信息在主存中，但可能不在 cache 中'],
        ['3', '缺失', '命中', '命中', '可能，TLB 缺失但页可能命中，信息在主存中，就可能在 cache 中'],
        ['4', '缺失', '命中', '缺失', '可能，TLB 缺失但页可能命中，信息在主存中，但可能不在 cache 中'],
        ['5', '缺失', '缺失', '缺失', '可能，TLB 缺失，则页也可能缺失，信息不在主存中，一定也不在 cache'],
        ['6', '命中', '缺失', '缺失', '不可能，页缺失，说明信息不在主存中，TLB 中一定没有该页表项'],
        ['7', '命中', '缺失', '命中', '不可能，页缺失，说明信息不在主存中，TLB 中一定没有该页表项'],
        ['8', '缺失', '缺失', '命中', '不可能，页缺失，说明信息不在主存中，cache 中一定也没有该信息'],
      ],
      note: '原表「说明」列逐字转写自教材 p1589。表中「page」列的「命中」指页面在主存中，「缺失」即缺页。',
      source: { tag: 'textbook', page: 1589, bookRef: '表 7.1' },
    },
    {
      kind: 'p',
      text: '很显然，最好的情况是第 1 种组合，此时无须访问主存；第 2 和第 3 两种组合都需要访问一次主存；第 4 种组合要访问两次主存；第 5 种组合会抛出缺页异常，需访问外存，并至少访问主存两次。',
      source: { tag: 'textbook', page: 1589 },
    },
    {
      kind: 'definition',
      id: 'def-7-3-2-handler',
      label: '定义 7.3.2-2 三种缺失各由谁处理',
      text: 'cache 缺失由硬件处理；缺页由软件处理，操作系统通过缺页异常处理程序来实现；而对于 TLB 缺失，根据指令集体系结构设计的不同，可由硬件处理，也可由软件处理。',
      counterexample: '把 cache 缺失也写成「转内核处理」：cache 缺失时硬件直接把主存块装入 cache、置有效位、填标记，不进入异常处理程序；只有缺页才需要操作系统介入。',
      source: { tag: 'textbook', page: 1589 },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-3-2-access',
      label: '算法 7.3.2-1 按图 7.8 的判定顺序走一次访存并归类',
      input: '虚拟地址 VA；快表内容；主存中的页表；cache 内容；主存与外存状态。',
      output: '取到的字或字节；或「缺页异常」；以及本次访存属于表 7.1 的哪一种组合。',
      preconditions: [
        '页大小、cache 块大小与组数都是 2 的幂',
        '快表只缓存已装入主存的页的映射',
      ],
      invariant: '判定顺序固定为「先 TLB、再页表装入位、最后 cache」；缺页一旦发生，本次访存立即中止，cache 不会被访问。',
      pseudocode: [
        '1  if VA 的页表项在 TLB 中:                     // TLB 命中',
        '2      PFN ← TLB 项的物理页号',
        '3      tlbState ← 命中;  pageState ← 命中',
        '4  else:                                        // TLB 缺失处理',
        '5      访问主存中的页表，找到 VA 对应的页表项',
        '6      tlbState ← 缺失',
        '7      if 访问页面在主存中:                     // 页表项装入位 P = 1',
        '8          pageState ← 命中;  PFN ← 页表项的页框号',
        '9          更新 TLB，并将 VA 转换为物理地址 PA',
        '10     else:                                    // 缺页处理',
        '11         pageState ← 缺失',
        '12         if 主存中存在空闲页框:  直接用它',
        '13         else:  从主存换出一页，腾出页框',
        '14         从磁盘读出一页到主存',
        '15         更新页表和 TLB，转第 9 行',
        '16 if PA 对应的主存块在 cache 中:               // cache 命中',
        '17     cacheState ← 命中;  按块内地址取字，需要时再取字节',
        '18 else:                                        // cache 缺失处理',
        '19     cacheState ← 缺失',
        '20     if cache 中存在空闲行:  直接用空闲行',
        '21     else:  从 cache 替换出一块',
        '22     主存块送 cache，并置标记和有效位',
        '23     访问 cache 存取数据',
        '24 按 (tlbState, pageState, cacheState) 查表 7.1 得组合序号',
      ],
      correctness: '第 1、7、16 行的三次判断与三种缺失的定义一一对应；第 11 行一旦置为缺页，第 16 行之前已经抛异常中止，所以表 7.1 第 6、7、8 种「页缺失但 cache 命中 / TLB 命中」的组合在流程上走不出来；第 15 行缺页处理完回到第 9 行，保证重新转换时快表已是最新。',
      complexity: '主存访问次数按组合而定：第 1 种 0 次，第 2、3 种 1 次，第 4 种 2 次，第 5 种至少 2 次并要访问外存。',
      storage: '需要快表、主存页表、cache 与外存四级存储；缺页处理可能改动页表与快表。',
      python: [
        'def classify(tlb_hit, page_hit, cache_hit):',
        '    if not page_hit and (tlb_hit or cache_hit):',
        '        return "不可能（表 7.1 第 6/7/8 种）"',
        '    return {',
        '        (True, True, True): 1,',
        '        (True, True, False): 2,',
        '        (False, True, True): 3,',
        '        (False, True, False): 4,',
        '        (False, False, False): 5,',
        '    }[(tlb_hit, page_hit, cache_hit)]',
      ],
      lab: 'lab-7-3-2-visit',
      source: {
        tag: 'supplement',
        page: 1589,
        note: '教材 7.3.2 只给图 7.8 的流程与表 7.1 的组合表，未给算法形式；伪代码与 Python 为本站按图 7.8 的判定顺序整理',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-3-2-visit',
        kind: 'tlb-cache',
        title: '表 7.1 的组合机：先跑第 3 种，再跑第 5 种',
        question: '先预测这次访存属于表 7.1 的第几种组合、要访问几次主存，再逐步展开核对；然后自己把组合改成第 1 种和第 5 种。',
        tasks: [
          '第 2 步：快表里有没有虚拟页号 0x20？TLB 缺失后第 3 步做了什么？',
          '第 4 步：页表项的装入位是 1 还是 0？这决定了是不是缺页。',
          '第 5 步：物理地址是怎么拼出来的？',
          '第 6 步：cache 的组索引与标记分别取物理地址的哪几位？',
          '第 7 步：第 9 组的这一行标记对得上吗？',
          '数一数这次访存一共访问了几次主存，对照表 7.1 的说明。',
          '把快表补上「虚拟页号 0x20 → 物理页号 3」，重跑，看组合变成第几种。',
          '把地址改成 0x00022100（虚拟页号 0x22），看缺页时 cache 有没有被访问。',
          '把页表里虚拟页号 0x20 的装入位改成 0，看缺页异常与非法地址的区别。',
        ],
        params: {
          pageSize: 4096,
          vaBits: 32,
          paBits: 32,
          entries: [
            { vpn: 32, pfn: 3, present: true },
            { vpn: 33, pfn: 12, present: true },
            { vpn: 34, pfn: 20, present: false },
          ],
          tlb: [{ vpn: 33, pfn: 12 }],
          cache: { dataBytes: 512, blockBytes: 32, mapping: 'direct' },
          cacheLines: [{ set: 8, tag: 24 }],
          address: 0x00020100,
          mode: 'pipt',
        },
        notes: [
          '教学机按教材 7.3.2 的三级判定实现：查快表 → 查慢表看装入位 → 按物理地址查 cache；cache 为 512 B 数据区、32 B 块、直接映射，共 16 组，块内地址 5 位、组索引 4 位、标记 23 位。',
          'params.cacheLines 给出 cache 初态（第 9 组有一行标记为 24 的有效行），用来复现表 7.1 第 3 种「TLB 缺失、page 命中、cache 命中」；缺省不写就是冷启动。',
          '本实验不模拟外存与磁盘调页：缺页只报告异常并中止本次访存，不编造物理地址，也不改动页表。',
          'cache 缺失的替换按 LRU，组内只有 1 行时等价于直接替换；写策略不在本实验范围内（见 6.4.4）。',
          '查找方式固定为实索引实标记（PIPT）；7.3.3 的另外三种方式见该节实验。',
        ],
        source: {
          tag: 'supplement',
          page: 1589,
          note: '实验初态（页表、快表、cache 初态、地址）为本站按表 7.1 的组合自拟；教材 7.3.2 只给图 7.8 与表 7.1',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-7-3-2-combo',
      label: '例 7.3.2-1 判出组合序号并数主存访问次数',
      text: '页大小 4KB、虚拟地址与物理地址均为 32 位。快表里只有「虚拟页号 0x21 → 物理页号 0x0C」一项；页表中虚拟页号 0x20 → 物理页号 0x03、装入位 1。cache 为 512 B 数据区、32 B 块、直接映射，第 9 组已有一行标记为 24 的有效行。求访问虚拟地址 0x00020100 的结论与主存访问次数。',
      steps: [
        '虚拟页号 = 0x00020100 >> 12 = 0x20（十进制 32），页内地址 = 0x100（十进制 256）。',
        '快表里没有虚拟页号 0x20 → TLB 缺失，MMU 访问主存中的页表（主存第 1 次）。',
        '页表项装入位 P = 1 → 页面在主存，不是缺页；取出物理页号 0x03，物理地址 PA = 3 × 4096 + 256 = 12544 = 0x00003100。',
        'cache 几何：512 ÷ 32 = 16 行，直接映射 → 16 组；块内地址 5 位、组索引 4 位、标记 = 32 − 5 − 4 = 23 位。',
        '组号 = (0x00003100 >> 5) mod 16 = 392 mod 16 = 8，即第 9 组；标记 = 0x00003100 >> 9 = 24。',
        '第 9 组那一行有效且标记 24 相等 → cache 命中，不需要再访问主存。',
        '组合：TLB 缺失、page 命中、cache 命中 → 表 7.1 第 3 种，主存只访问 1 次。',
        '对照：若把地址换成 0x00022100（虚拟页号 0x22，装入位为 0），则是表 7.1 第 5 种：抛缺页异常、访问外存、至少访问主存 2 次，cache 不会被访问。',
      ],
      marks: [
        'TLB 缺失本身就要访问一次主存（查页表），别把这次访存漏掉。',
        'cache 命中时不访问主存，所以第 3 种组合总共只访问 1 次主存。',
        '缺页时没有物理地址，也就不存在「cache 命中」，这就是表 7.1 第 7、8 种不可能的原因。',
      ],
      source: { tag: 'supplement', page: 1589, note: '本站自拟算例，组合判据依据教材 p1589 表 7.1' },
    },
    {
      kind: 'examFocus',
      title: '真题里怎么考这段访存过程',
      items: [
        '见到「简述某条指令读操作数的访问过程，300 字左右」→ 按图 7.8 的顺序分五段写：算有效地址得到虚拟地址 → 查 TLB（命中取页框号 / 缺失查页表）→ 查页表看存在位判缺页 → 拼物理地址 → 查 cache（命中取数 / 缺失调块、置有效位、填标记）。',
        '见到「何时判断、如何判断 TLB 缺失、缺页和 cache 缺失」→ 逐个写判据：TLB 缺失看虚拟页号在快表里有没有有效项；缺页看页表项存在位（装入位）；cache 缺失看该组有没有标记相等且有效位为 1 的行。',
        '见到「TLB 缺失」→ 后面必须接「访问主存中的页表」，不能直接接「缺页」。',
        '见到「cache 缺失」→ 必须写「从主存取回整个主存块装入 cache，置有效位、填标记」，缺了这一步会丢分。',
        '见到「缺页」→ 写「转入内核由缺页异常处理程序调页，处理完重新执行该指令」。',
      ],
      intermediates: [
        '虚拟页号 = 虚拟地址的高位字段（页大小 4KB 时取高 20 位），页内偏移 = 低 12 位。',
        '物理地址 = 页框号 × 页大小 + 页内偏移；页内偏移在转换前后相同。',
        'cache 组号 = (物理地址 >> 块内地址位数) mod 组数；cache 标记 = 物理地址 >> (块内地址位数 + 组索引位数)。',
        '主存访问次数：TLB 缺失查页表 1 次，cache 缺失取块 1 次，两次都发生就是 2 次。',
      ],
      pitfalls: [
        '把 TLB 缺失与缺页混为一谈。',
        '把 cache 查找写在地址转换之前。',
        'cache 缺失后漏掉「置有效位、填标记」。',
        '漏掉「缺页处理完重新执行该指令」。',
        '只写「取指、译码、执行」，漏掉两次地址转换（取指一次、读操作数一次）。',
      ],
      verify: [
        '把结论代回表 7.1：若判成「页缺失但 cache 命中」，说明中间某一步判错了。',
        '主存访问次数应等于「是否查了页表」加「是否取了主存块」。',
        '物理地址的低位应与虚拟地址的页内偏移完全一致。',
      ],
      refs: [
        'pp-2013ji-Q6-5',
        'pp-2014ji-Q6-3',
        'pp-2015ji-Q9-3',
        'pp-2017ji-Q3-5',
        'pp-2021-Q6-3',
        'pp-2021-Q6-5',
      ],
      source: {
        tag: 'exam',
        note: '这六道小题在试卷数据里都把 u-7-3-2 列为考点（primary 或 secondary），题面均为「说明访存过程 / 判断三种缺失 / 算 cache 组号」',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-7-3-2-x1',
        kind: 'choice',
        level: 1,
        prompt: '实验初态下访问虚拟地址 0x00020100，本次访存属于教材表 7.1 的第几种组合？',
        options: [
          { label: 'A', text: '第 1 种：TLB 命中、page 命中、cache 命中' },
          { label: 'B', text: '第 2 种：TLB 命中、page 命中、cache 缺失' },
          { label: 'C', text: '第 3 种：TLB 缺失、page 命中、cache 命中' },
          { label: 'D', text: '第 5 种：TLB 缺失、page 缺失、cache 缺失' },
        ],
        answer: 'C',
        hints: ['快表里只有虚拟页号 0x21 这一项。', 'params.cacheLines 已经在第 9 组放了一行有效行。'],
        solution: [
          '虚拟页号 = 0x20，不在快表里 → TLB 缺失。',
          '页表项装入位 P = 1 → page 命中，不是缺页。',
          '物理地址 0x00003100 的组号是 8（第 9 组），标记是 24，与该组已有的有效行相等 → cache 命中。',
          '所以是第 3 种组合，选 C。',
        ],
        keyStep: '三种缺失分别判，最后查表 7.1 得序号',
        replay: { labId: 'lab-7-3-2-visit', step: 8 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-7-3-2-x2',
        kind: 'numeric',
        level: 2,
        prompt: '接上一题：这次访存的物理地址是 0x00003100，cache 的标记字段（十进制）是多少？',
        answer: '24',
        accepted: ['24', '0x18'],
        unit: '标记字段（23 位）',
        hints: ['cache 为 512 B 数据区、32 B 块、直接映射 → 16 组，组索引 4 位、块内地址 5 位。', '标记 = 物理地址 >> (5 + 4)。'],
        solution: [
          '块内地址 5 位、组索引 4 位，标记占 32 − 5 − 4 = 23 位。',
          '标记 = 0x00003100 >> 9 = 12544 >> 9 = 24。',
          '与 params.cacheLines 里第 9 组那一行的标记 24 相等，所以 cache 命中。',
        ],
        keyStep: '标记位数 = 地址位宽 − 块内地址位数 − 组索引位数',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-7-3-2-x3',
        kind: 'choice',
        level: 2,
        prompt: '把实验地址改成 0x00022100（虚拟页号 0x22），本次访存会怎样？',
        options: [
          { label: 'A', text: 'TLB 缺失，查页表发现装入位 P = 0 → 缺页异常；需要访问外存，cache 不被访问' },
          { label: 'B', text: 'TLB 缺失，查页表后得到物理页号，cache 命中' },
          { label: 'C', text: 'TLB 命中，cache 缺失并装入' },
          { label: 'D', text: '页表里没有这一页，判为非法地址' },
        ],
        answer: 'A',
        hints: ['页表里虚拟页号 0x22 这一项是存在的，只是装入位为 0。', '缺页时本次访存中止，不会走到查 cache 那一步。'],
        solution: [
          '虚拟页号 0x22 不在快表里 → TLB 缺失，访问主存中的页表。',
          '页表项存在但装入位 P = 0 → 缺页，MMU 抛缺页异常，由操作系统的缺页异常处理程序处理。',
          '本次访存中止：没有物理地址，cache 不会被访问，对应表 7.1 第 5 种组合。',
          '所以选 A。',
        ],
        keyStep: '缺页 → 访存中止，cache 不会被访问',
        replay: { labId: 'lab-7-3-2-visit', step: 5, init: { address: 0x00022100 } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-7-3-2-x4',
        kind: 'choice',
        level: 3,
        prompt: '把快表补上「虚拟页号 0x20 → 物理页号 3」这一项后再访问 0x00020100，结论与主存访问次数变成？',
        options: [
          { label: 'A', text: '表 7.1 第 1 种：TLB 命中、page 命中、cache 命中，不访问主存' },
          { label: 'B', text: '表 7.1 第 3 种：TLB 缺失、page 命中、cache 命中，访问主存 1 次' },
          { label: 'C', text: '表 7.1 第 2 种：TLB 命中、page 命中、cache 缺失，访问主存 1 次' },
          { label: 'D', text: '表 7.1 第 4 种：TLB 缺失、page 命中、cache 缺失，访问主存 2 次' },
        ],
        answer: 'A',
        hints: ['快表命中时 MMU 不再访问主存中的慢表。', 'cache 初态里第 9 组那一行仍然有效，标记仍是 24。'],
        solution: [
          '快表命中，直接取出物理页号 3，不再访问主存中的页表。',
          '物理地址仍是 0x00003100，组号 8、标记 24，与第 9 组的有效行相等 → cache 命中。',
          'TLB 命中、page 命中、cache 命中 → 表 7.1 第 1 种，此时无须访问主存。',
          '所以选 A。这就是「最好的情况」的含义。',
        ],
        keyStep: '快表命中省掉一次主存访问，cache 命中再省一次',
        replay: {
          labId: 'lab-7-3-2-visit',
          step: 8,
          init: {
            tlb: [
              { vpn: 33, pfn: 12 },
              { vpn: 32, pfn: 3 },
            ],
          },
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-7-3-2-c1',
          front: '访存过程中的三种缺失各看什么？',
          back: 'TLB 缺失：要访问的虚拟页对应的页表项不在 TLB 中。cache 缺失：要访问的主存块不在 cache 中。缺页：要访问的虚拟页不在主存中。',
          oneLine: 'TLB 看页表项在不在快表，缺页看页面在不在主存，cache 缺失看主存块在不在 cache。',
          tags: ['7.3.2', '三种缺失'],
          source: { tag: 'textbook', page: 1589 },
        },
        {
          id: 'u-7-3-2-c2',
          front: '表 7.1 里哪三种组合不可能？为什么？',
          back: '第 6、7、8 种不可能：页缺失说明信息不在主存中，TLB 中一定没有该页表项，cache 中也一定没有该信息。',
          oneLine: '页不在主存 → 快表与 cache 里都不可能有它。',
          tags: ['7.3.2', '表 7.1'],
          source: { tag: 'textbook', page: 1589, bookRef: '表 7.1' },
        },
        {
          id: 'u-7-3-2-c3',
          front: '表 7.1 第 1、2、3、4、5 种组合各要访问几次主存？',
          back: '第 1 种无须访问主存；第 2、3 种各访问一次主存；第 4 种访问两次主存；第 5 种抛缺页异常、需访问外存并至少访问主存两次。',
          oneLine: '查页表 1 次 + 取主存块 1 次，缺页还要访问外存。',
          tags: ['7.3.2', '表 7.1'],
          source: { tag: 'textbook', page: 1589, bookRef: '表 7.1' },
        },
        {
          id: 'u-7-3-2-c4',
          front: '三种缺失分别由硬件还是软件处理？',
          back: 'cache 缺失由硬件处理；缺页由软件处理，操作系统通过缺页异常处理程序实现；TLB 缺失根据指令集体系结构设计的不同，可由硬件处理，也可由软件处理。',
          oneLine: 'cache 缺失走硬件，缺页走操作系统，TLB 缺失两者皆可。',
          tags: ['7.3.2', '处理方式'],
          source: { tag: 'textbook', page: 1589 },
        },
      ],
    },
  ],
};

export default content;
