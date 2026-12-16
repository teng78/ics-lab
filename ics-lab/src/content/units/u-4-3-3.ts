import type { UnitContent } from '../types';

/**
 * 4.3.3 联合体数据的分配和访问（教材 PDF p862–p865）。
 * 第一个 block 是考点速览；union uarea / float2unsign / union node 三段代码与图 4.22、图 4.23 均取自教材。
 */
const content: UnitContent = {
  unitId: 'u-4-3-3',
  contentVersion: 1,
  opening: 'union uarea 里声明了 char、short、int、long 四个成员，成员大小加起来是 11 字节，为什么 IA-32 上它只占 4 字节？',
  source: { tag: 'textbook', page: 862, bookRef: '4.3.3 联合体数据的分配和访问' },
  requires: ['u-4-3-2'],
  terms: [
    { zh: '联合体', en: 'union', aliases: ['联合', '共用体'] },
    { zh: '共享存储空间', en: 'shared storage' },
    { zh: '最大数据长度成员', en: 'largest member' },
    { zh: '位序列重解释', en: 'reinterpretation of bit pattern', aliases: ['按位模式重新解释'] },
    { zh: '嵌套联合体', en: 'nested union' },
    { zh: '按地址传递参数', en: 'pass by address' },
    { zh: '按值传递参数', en: 'pass by value' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据：见到 union → 各成员共享同一段存储空间，某一时刻联合体的存储空间中仅存有一个成员数据；结构体则是每个成员占用各自的存储空间。',
        '大小按最大数据长度成员所需空间分配：union uarea 的成员大小之和是 1 + 2 + 4 + 4 = 11B，但 IA-32 上 long 与 int 同为 32 位，所以 uarea 只占 4B。',
        '同一段位序列可以被解释成不同类型：写 tmp_union.f 之后读 tmp_union.u，得到的是同一个 32 位位模式的另一种解释，不是类型转换。',
        '机器级代码在很多时候并不区分所处理对象的数据类型，float、int、unsigned 都当成 0/1 序列处理（教材 p863）。',
        '易错：把联合体当结构体算大小（写成 11B），或者把联合体各成员大小相加。',
        '易错：float2unsign 的过程体里没有转换指令，主要指令就是 `movl 8(%ebp), %eax`——把入口参数 f 的位模式直接搬到返回值寄存器 EAX。',
        '易错：union node 的 node1 与 node2 是同一段存储的两种解释，偏移 0 / 4 在两种解释下含义不同；`np->node2.next` 与 `np->node1.ptr` 读的是同一个 4 字节。',
      ],
      source: { tag: 'textbook', page: 863, bookRef: '4.3.3 联合体数据的分配和访问' },
    },
    {
      kind: 'p',
      text: '结构体把成员一个个排开，联合体把成员叠在一起。叠在一起之后，「这段内存里到底是什么」就完全由你写的是哪个成员名决定——机器层面只有位序列，类型是高级语言加上去的解释。下面先看联合体的分配规则，再看它怎么被用来重新解释同一段位序列，最后看一个嵌套联合体的链表。',
      source: { tag: 'supplement', page: 863, note: '本站开场，概念依据教材 p863' },
    },
    {
      kind: 'definition',
      id: 'def-union',
      label: '定义 4.3.3-1 联合体（共用体）',
      text: '联合体（简称联合）也是不同数据类型的集合，但与结构体相比，它在存储空间的使用方式上不同：结构体的每个成员占用各自的存储空间，而联合体的各个成员共享存储空间，在某一时刻联合体的存储空间中仅存有一个成员数据。因此联合体也称为共用体。',
      counterexample: '把 union uarea 写成同成员的结构体，成员大小之和至少 1 + 2 + 4 + 4 = 11B，若再考虑数据对齐则更大；而 union uarea 在 IA-32 上只占 4B。',
      source: { tag: 'textbook', page: 863 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p863 的联合体 uarea',
      lines: [
        'union uarea {',
        '    char  c_data;',
        '    short s_data;',
        '    int   i_data;',
        '    long  l_data;',
        '};',
      ],
      note: '四个成员的类型各不相同，但它们共享同一段存储空间。',
      source: { tag: 'textbook', page: 863 },
    },
    {
      kind: 'definition',
      id: 'def-union-size',
      label: '定义 4.3.3-2 联合体的存储空间按最大成员分配',
      text: '因为联合体的每个成员所占的存储空间大小可能不同，所以分配给它的存储空间总是按最大数据长度成员所需空间大小为目标。在 IA-32 上编译时，因为 long 型长度和 int 型长度一样，都是 32 位，所以数据类型 uarea 所占的存储空间大小为 4B。',
      counterexample: '若按成员大小相加得 11B，那是「与 uarea 有相同成员的结构体」的最小占用（不对齐时），不是联合体的占用。',
      source: { tag: 'textbook', page: 863 },
    },
    {
      kind: 'table',
      caption: '表 4.3.3-1 union uarea 与同成员结构体的对照（IA-32）',
      head: ['成员', '类型', '长度', 'union uarea 中的偏移', 'struct 中的偏移（不对齐时）'],
      rows: [
        ['c_data', 'char', '1B', '0', '0'],
        ['s_data', 'short', '2B', '0', '1'],
        ['i_data', 'int', '4B', '0', '3'],
        ['l_data', 'long', '4B（IA-32 上与 int 同为 32 位）', '0', '7'],
        ['合计', '—', '成员大小之和 11B', '整体 4B', '至少 11B，考虑对齐后更大'],
      ],
      note: '联合体一列的偏移全为 0：四个成员从同一地址开始重叠；结构体一列只给出不对齐时的偏移，仅用于说明「成员大小之和」这个下界。',
      source: { tag: 'textbook', page: 863, note: 'union 与 struct 的偏移对照为本站按教材 p863 的文字整理' },
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '用法一：事先知道某种数据结构中不同字段（成员）的使用时间是互斥的，就可以把这些字段声明为联合体，以减少分配的存储空间。但有时这种做法会得不偿失，它可能只会减少少量的存储空间，却会大大增加处理复杂性。',
        '用法二：实现对相同位序列进行不同数据类型的解释。',
      ],
      source: { tag: 'textbook', page: 863 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p863 的 float2unsign：把 float 重新解释为无符号整数',
      lines: [
        '1  unsigned float2unsign(float f) {',
        '2      union {',
        '3          float    f;',
        '4          unsigned u;',
        '5      } tmp_union;',
        '6      tmp_union.f = f;',
        '7      return tmp_union.u;',
        '8  }',
      ],
      note: '行号沿用教材原图。第 6 行写成员 f，第 7 行读成员 u，两者共享同一个存储空间。',
      source: { tag: 'textbook', page: 863 },
    },
    {
      kind: 'p',
      text: '上述函数的形式参数是 float 型，按值传递参数，因而从调用过程传递过来的实参是一个 float 型数据，该数据被赋值给了一个非静态局部变量 tmp_union 中的成员 f；由于成员 u 和 f 共享同一个存储空间，因此在执行第 7 行的 return 语句后，32 位的浮点数被转换成了 32 位无符号整数。在 IA-32 系统中，函数 float2unsign 的过程体中主要指令是 `movl 8(%ebp), %eax`，它实现了将存放在地址 R[ebp]+8 处的入口参数 f 送到返回值所在寄存器 EAX 的功能。',
      source: { tag: 'textbook', page: 863 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '机器级代码不区分数据类型',
      text: '从上述例子可以看出，机器级代码在很多时候并不区分所处理对象的数据类型，不管高级语言中将其说明成 float 型、int 型还是 unsigned 型，都把它当成一个 0/1 序列来处理。明白这一点非常重要！（教材 p863 原话）',
      source: { tag: 'textbook', page: 863 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p864 的嵌套联合体 node',
      lines: [
        'union node {',
        '    struct {',
        '        int *ptr;',
        '        int  data1;',
        '    } node1;',
        '    struct {',
        '        int        data2;',
        '        union node *next;',
        '    } node2;',
        '};',
      ],
      note: 'node1 与 node2 都是 8 字节（IA-32 上指针 4B、int 4B），它们在 union node 中完全重叠。',
      source: { tag: 'textbook', page: 864 },
    },
    {
      kind: 'p',
      text: '可以看出数据结构 node 是一个如图 4.22 所示的链表，在这个链表中，除最后一个节点采用 node1 结构类型外，前面节点的数据类型都是 node2 结构，其中有一个字段 next 又指向了一个 node 结构。',
      source: { tag: 'textbook', page: 864, bookRef: '图 4.22' },
    },
    {
      kind: 'figure',
      id: 'fig-4-3-3-node-list',
      caption: '图 4.22 node 数据结构示意图（重绘）：前三个节点按 node2 解释，最后一个节点按 node1 解释。',
      viewBox: '0 0 730 105',
      alt: '横向排列的四个节点：前三个节点各由左格 data2 与右格 next 组成，next 用箭头指向下一个节点；第二个与第三个节点之间用省略号表示还有若干同类节点；最后一个节点由左格 ptr 与右格 data1 组成，类型为 node1。',
      svg: `<defs>
  <marker id="arr-node" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M0 0 L10 5 L0 10 z" fill="#2563eb" />
  </marker>
</defs>
<g fill="#eff6ff" stroke="#2563eb" stroke-width="1.4">
  <rect x="10" y="25" width="70" height="44" />
  <rect x="80" y="25" width="60" height="44" />
  <rect x="180" y="25" width="70" height="44" />
  <rect x="250" y="25" width="60" height="44" />
  <rect x="414" y="25" width="70" height="44" />
  <rect x="484" y="25" width="60" height="44" />
</g>
<g fill="#fdf2f8" stroke="#db2777" stroke-width="1.4">
  <rect x="584" y="25" width="70" height="44" />
  <rect x="654" y="25" width="60" height="44" />
</g>
<g font-size="13" text-anchor="middle" fill="#1f2937">
  <text x="45" y="52">data2</text>
  <text x="110" y="52">next</text>
  <text x="215" y="52">data2</text>
  <text x="280" y="52">next</text>
  <text x="449" y="52">data2</text>
  <text x="514" y="52">next</text>
  <text x="619" y="52">ptr</text>
  <text x="684" y="52">data1</text>
</g>
<g stroke="#2563eb" stroke-width="1.6" marker-end="url(#arr-node)">
  <line x1="142" y1="47" x2="176" y2="47" />
  <line x1="312" y1="47" x2="346" y2="47" />
  <line x1="378" y1="47" x2="410" y2="47" />
  <line x1="546" y1="47" x2="580" y2="47" />
</g>
<text x="362" y="52" font-size="18" text-anchor="middle" fill="#2563eb">⋯</text>
<g font-size="12" text-anchor="middle" fill="#6b7280">
  <text x="75" y="92">node2 型节点</text>
  <text x="245" y="92">node2 型节点</text>
  <text x="479" y="92">node2 型节点</text>
  <text x="649" y="92">node1 型节点（链尾）</text>
</g>`,
      source: { tag: 'textbook', page: 864, bookRef: '图 4.22', note: '按原图重绘，节点个数与省略号位置与原图一致' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p864 的过程 node_proc',
      lines: [
        '1  void node_proc(union node *np) {',
        '2      np->node2.next->node1.data1 = *(np->node2.next->node1.ptr) + np->node2.data2;',
        '3  }',
      ],
      note: '第 2 行里 node2 与 node1 交替出现：同一段存储先按 node2 取 next，再按 node1 取 ptr 与 data1。',
      source: { tag: 'textbook', page: 864 },
    },
    {
      kind: 'p',
      text: '过程 node_proc 中形式参数是一个指向 node 联合体的指针，按地址传递参数，因此，在调用过程栈帧的参数区存放的实参是一个地址，这个地址是 node 型数据（链表）首地址。假定处理的链表被分配在某个存储区（通常像链表这种动态生成的数据结构都被分配在动态的堆区），其首地址为 0x0f493000。根据过程 node_proc 中的第 2 行语句可知，所处理的链表共有两个节点，其中第一个节点是 node2 型结构，第二个节点是 node1 型结构，图 4.23 给出了其存放情况示意图。',
      source: { tag: 'textbook', page: 864, bookRef: '图 4.23' },
    },
    {
      kind: 'code',
      lang: 'asm',
      caption: '教材 p864 node_proc 过程体对应的汇编代码',
      lines: [
        '1  movl 8(%ebp), %ecx   # 将实参（链表首址 0x0f493000）送 ECX',
        '2  movl 4(%ecx), %edx   # 将地址 0x0f493004 中的 next 送 EDX',
        '3  movl (%edx), %eax    # 将 next 所指单元的内容 ptr 送 EAX',
        '4  movl (%eax), %eax    # 将 ptr 所指单元的内容送 EAX',
        '5  addl (%ecx), %eax    # 将 EAX 内容与 data2 相加',
        '6  movl %eax, 4(%edx)   # 将相加结果送 data1 所在单元',
      ],
      note: '注释为教材原图所印。第 2 行与第 6 行的位移都是 4，但一个取的是首节点的 next，一个写的是第二个节点的 data1。',
      source: { tag: 'textbook', page: 864 },
    },
    {
      kind: 'p',
      text: '显然，执行完上述第 1、2 两行机器级代码后，ECX 中存放的内容是链表首地址 0x0f493000，EDX 中存放的是指针 next。',
      source: { tag: 'textbook', page: 864 },
    },
    {
      kind: 'figure',
      id: 'fig-4-3-3-node-mem',
      caption: '图 4.23 过程 node_proc 处理的 node 链表存放情况示意图（重绘）。图面只印出 0x0f493000 与 0x0f493004 两个地址；第二个节点（node1 型）的首地址图面未印出。',
      viewBox: '0 0 420 410',
      alt: '一列自上而下的存储单元：最上面是调用过程栈帧中的省略号、实参 0xf0493000、返回地址、EBP 的旧值，EBP 箭头指向 EBP 的旧值下方的分隔线；往下是堆区中的链表，首节点自下而上为 data2（地址 0x0f493000）与 next（地址 0x0f493004），next 的箭头指向第二个节点的 ptr 单元；第二个节点自下而上为 ptr 与 data1；ptr 的箭头指向更靠下的一个存放 int 的单元。',
      svg: `<defs>
  <marker id="arr-mem" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M0 0 L10 5 L0 10 z" fill="#2563eb" />
  </marker>
</defs>
<g fill="#ffffff" stroke="#2563eb" stroke-width="1.2">
  <rect x="130" y="10" width="180" height="30" />
  <rect x="130" y="40" width="180" height="30" />
  <rect x="130" y="70" width="180" height="30" />
  <rect x="130" y="100" width="180" height="30" />
  <rect x="130" y="130" width="180" height="30" />
  <rect x="130" y="160" width="180" height="30" />
  <rect x="130" y="190" width="180" height="30" />
  <rect x="130" y="220" width="180" height="30" />
  <rect x="130" y="250" width="180" height="30" />
  <rect x="130" y="280" width="180" height="30" />
  <rect x="130" y="310" width="180" height="30" />
  <rect x="130" y="340" width="180" height="30" />
  <rect x="130" y="370" width="180" height="30" />
</g>
<g font-size="13" text-anchor="middle" fill="#1f2937">
  <text x="220" y="30">⋮</text>
  <text x="220" y="60">0xf0493000</text>
  <text x="220" y="90">返回地址</text>
  <text x="220" y="120">EBP 的旧值</text>
  <text x="220" y="150">⋮</text>
  <text x="220" y="180">data1</text>
  <text x="220" y="210">ptr</text>
  <text x="220" y="240">⋮</text>
  <text x="220" y="270">（ptr 所指单元）</text>
  <text x="220" y="300">⋮</text>
  <text x="220" y="330">next</text>
  <text x="220" y="360">data2</text>
  <text x="220" y="390">⋮</text>
</g>
<g font-size="12" text-anchor="end" fill="#6b7280">
  <text x="120" y="330">0x0f493004</text>
  <text x="120" y="360">0x0f493000</text>
</g>
<g stroke="#2563eb" stroke-width="1.5" fill="none" marker-end="url(#arr-mem)">
  <path d="M60 130 L124 130" />
  <path d="M310 325 L350 325 L350 205 L316 205" />
  <path d="M130 205 L90 205 L90 265 L124 265" />
</g>
<g font-size="12" fill="#2563eb">
  <text x="20" y="134">EBP</text>
  <text x="330" y="392">堆区（链表）</text>
</g>`,
      source: {
        tag: 'textbook',
        page: 865,
        bookRef: '图 4.23',
        note: '按原图重绘；原图「ptr 所指」那一格为空白，本图按 node_proc 第 4 行 movl (%eax), %eax 标注为 ptr 所指单元。原图最上一格印作 0xf0493000，而正文与汇编注释写作 0x0f493000，疑为排印差异，未核实是否列入勘误表',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-3-3-uarea',
        kind: 'layout-viewer',
        title: '联合体 uarea：四个成员为什么只占 4 字节',
        question: '先预测 uarea 的整体大小、整体对齐与每个成员的偏移，再逐个展开成员核对；然后切换数据模型，看 long 变成 8 字节以后整体大小怎么变。',
        tasks: [
          '逐个展开成员，记录每个成员的占用、对齐与偏移。',
          '核对整体大小、内部填充与尾部填充：为什么成员大小之和是 11 字节，整体却只有 4 字节？',
          '把成员顺序换一换，确认联合体的大小不随顺序改变。',
          '切换数据模型到 amd64，看 long 变成 8 字节后整体大小与整体对齐各是多少。',
        ],
        params: {
          kind: 'union',
          members: [
            { name: 'c_data', type: 'char' },
            { name: 's_data', type: 'short' },
            { name: 'i_data', type: 'int' },
            { name: 'l_data', type: 'long' },
          ],
          model: 'i386',
        },
        notes: [
          '成员定义取自教材 p863 的 union uarea；数据模型按 i386 System V（char 1 字节 / 对齐 1，short 2 / 对齐 2，int 4 / 对齐 4，long 4 / 对齐 4）。',
          '联合体所有成员的偏移都是 0，整体大小取最大成员并按整体对齐补齐；改成员顺序不改变大小，界面会给出提示。',
          '逐字节视图按最大成员标注字节归属，其余成员只在成员表里对照——这是本实验的表达方式，不表示其余成员不占用这几个字节。',
          '切换到 amd64（LP64）时 long 为 8 字节且按 8 字节对齐，uarea 的整体大小随之变为 8 字节；教材 4.3.4 只给出 IA-32 的对齐数据，amd64 侧仅作对照。',
        ],
        source: {
          tag: 'textbook',
          page: 863,
          bookRef: 'union uarea',
          note: '成员定义取自教材 p863；实验参数按 i386 System V 数据模型给出',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-3-3-node-offsets',
      label: '例 4.3.3-1 由 node_proc 的汇编反推 node1 / node2 的成员偏移',
      text: '已知 IA-32 上 int 与指针都是 4 字节，union node 的两个成员 node1 = { int *ptr; int data1; }、node2 = { int data2; union node *next; }。请用教材 p864 的 6 条汇编指令说明：每条指令访问的是哪个节点的哪个成员？',
      steps: [
        '先按结构体规则排成员：node1 中 ptr 在偏移 0、data1 在偏移 4；node2 中 data2 在偏移 0、next 在偏移 4。',
        '第 1 行 `movl 8(%ebp), %ecx`：形参按地址传递，8(%ebp) 处是链表首地址 0x0f493000，故 ECX = 0x0f493000。',
        '第 2 行 `movl 4(%ecx), %edx`：首节点按 node2 解释，偏移 4 正是 next，故 EDX = 第二个节点的地址（教材注明 next 存放在 0x0f493004）。',
        '第 3 行 `movl (%edx), %eax`：第二个节点按 node1 解释，偏移 0 是 ptr，故 EAX = ptr 的值。',
        '第 4 行 `movl (%eax), %eax`：再访存一次，取 ptr 所指单元的 int 内容。',
        '第 5 行 `addl (%ecx), %eax`：首节点按 node2 解释，偏移 0 是 data2，与 EAX 相加。',
        '第 6 行 `movl %eax, 4(%edx)`：第二个节点按 node1 解释，偏移 4 是 data1，把相加结果写回。',
        '结论：同一条 8 字节的 node 存储，前三行按 node2 解释、后三行按 node1 解释；机器级代码只认偏移，解释方式由成员名决定。',
      ],
      marks: [
        '第 2 行的 4(%ecx) 与第 6 行的 4(%edx) 位移相同但指向不同节点：前者读首节点的 next，后者写第二个节点的 data1。',
        'union node 的两个成员大小都是 8 字节，所以联合体大小也是 8 字节；若把 node1 与 node2 写成同一个结构体的两个成员，大小就不是 8 字节了。',
      ],
      source: { tag: 'textbook', page: 864, bookRef: '图 4.23 与 node_proc 汇编' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：联合体的分配与按成员重解释',
      items: [
        '见到「结构里嵌了一个联合体，问整个结构占多少字节」→ 先算联合体自身的大小（最大成员）与其对齐要求，再把它当作一个普通成员参与结构体的对齐排布 → 第一步先列出每个成员的大小与对齐要求。',
        '见到「同一段字节既能当 char 数组又能当 short 数组」→ 联合体成员共享存储，成员名决定解释方式 → 第一步把字节序列按小端拼成目标类型。',
        '见到「把 float 当无符号整数返回」→ 过程体里没有转换指令，只是把同一段位模式搬进返回值寄存器。',
      ],
      intermediates: [
        '联合体大小 = 最大成员的大小；联合体对齐 = 其成员自然对齐的最大值（教材 4.3.4 的对齐规则同样适用于联合体）。',
        '例：成员为 char b[8] 与 short w[4] 的联合体，大小 = max(8, 8) = 8 字节，对齐 = max(1, 2) = 2 字节。',
        '联合体嵌进结构体后，结构体的整体对齐取所有成员（含该联合体）自然对齐的最大值，而不是取联合体的大小。',
      ],
      pitfalls: [
        '把联合体的大小算成各成员大小之和。',
        '把联合体的对齐要求误当成整个结构体的对齐要求，或反过来把结构体的对齐要求套到联合体成员上。',
        '按大端拼 short，把 w[k] 与 b[2k]、b[2k+1] 的对应关系弄反。',
        '以为「同一时刻只有一个成员有效」意味着其余成员不占空间——它们占的是同一段空间。',
      ],
      verify: [
        '用反汇编里的位移操作数交叉核对：各成员的实际偏移应与位移量一致。',
        '把成员大小之和、内部填充、尾部填充相加，应等于整体大小。',
      ],
      refs: ['pp-2021-Q2-2', 'pp-2021-Q2-3'],
      source: { tag: 'exam', note: '题目 id 取自 ics-lab/src/content/papers/data/pp-2021.ts' },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-3-x1',
        kind: 'choice',
        level: 1,
        prompt: '在 IA-32 上，教材 p863 的 union uarea（成员依次为 char c_data、short s_data、int i_data、long l_data）占用的存储空间是？',
        options: [
          { label: 'A', text: '4 字节' },
          { label: 'B', text: '11 字节' },
          { label: 'C', text: '12 字节' },
          { label: 'D', text: '16 字节' },
        ],
        answer: 'A',
        hints: [
          '联合体的存储空间总是按最大数据长度成员所需空间大小为目标。',
          'IA-32 上 long 型长度和 int 型长度一样，都是 32 位。',
        ],
        solution: [
          '四个成员的长度分别是 1B、2B、4B、4B，最大成员是 int / long，各 4 字节。',
          '联合体按最大成员分配空间，所以 uarea 占 4B。',
          '11B 是「与 uarea 有相同成员的结构体」在不对齐时的下界，不是联合体的占用。选 A。',
        ],
        keyStep: '联合体大小取最大成员，不是成员之和',
        replay: { labId: 'lab-4-3-3-uarea', step: 4 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-3-x2',
        kind: 'numeric',
        level: 2,
        prompt: '某联合体定义为 union { char b[8]; short w[4]; }。在 IA-32 上它的 sizeof 是多少字节？',
        answer: '8',
        accepted: ['8', '0x8'],
        unit: '字节',
        hints: [
          '先算每个成员占用的总字节数：数组成员要乘元素个数。',
          '联合体取最大成员，并且整体大小要补齐到整体对齐的整数倍。',
        ],
        solution: [
          'char b[8] 占 1 × 8 = 8 字节，对齐要求 1；short w[4] 占 2 × 4 = 8 字节，对齐要求 2。',
          '最大成员大小 = max(8, 8) = 8 字节。',
          '整体对齐 = max(1, 2) = 2 字节，8 已是 2 的整数倍，无需尾部填充。',
          '所以 sizeof = 8 字节。',
        ],
        keyStep: '联合体大小 = 最大成员大小，再按整体对齐补齐',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-3-x3',
        kind: 'choice',
        level: 2,
        prompt: '教材 p863 的 float2unsign 在 IA-32 上的过程体主要指令是什么？',
        options: [
          { label: 'A', text: '一条把 float 转换成整数的转换指令' },
          { label: 'B', text: '`movl 8(%ebp), %eax`，把入口参数 f 的位模式直接送到 EAX' },
          { label: 'C', text: '先把 f 赋给一个 int 变量，再返回该变量' },
          { label: 'D', text: '分高低 16 位两条指令搬移' },
        ],
        answer: 'B',
        hints: [
          '形参 f 按值传递，位于 R[ebp]+8。',
          '成员 u 和 f 共享同一个存储空间，机器级代码只搬运位模式。',
        ],
        solution: [
          '函数返回值的存放位置是 EAX，入口参数 f 在 R[ebp]+8。',
          '`movl 8(%ebp), %eax` 一次访存就把 32 位位模式搬进 EAX，没有任何转换。',
          '选 B：所谓「float 变成无符号整数」只是同一段位序列被读成了另一种类型。',
        ],
        keyStep: '联合体重解释不需要转换指令',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-3-x4',
        kind: 'numeric',
        level: 3,
        prompt:
          '按教材 p864 的 node_proc 汇编执行。设链表首地址为 0x0f493000，首节点按 node2 存放：data2 = 5，next = 0x0f493008；第二个节点按 node1 存放：ptr = 0x0f493010，data1 初值为 0；地址 0x0f493010 处存放的 int 值为 7。执行完 6 条指令后，地址 0x0f49300c 处的 int 值是多少？（第二个节点的地址与初值为本站自拟）',
        answer: '12',
        accepted: ['12', '0xC', '0xc'],
        unit: '十进制整数（32 位补码）',
        hints: [
          'node1 中 ptr 在偏移 0、data1 在偏移 4，所以 0x0f49300c 正是第二个节点的 data1。',
          '按 6 条指令逐条写出 ECX / EDX / EAX 的变化。',
        ],
        solution: [
          '第 1 行：ECX = 0x0f493000（链表首地址）。',
          '第 2 行：4(%ecx) 是首节点按 node2 解释的 next，故 EDX = 0x0f493008。',
          '第 3 行：(%edx) 是第二个节点按 node1 解释的 ptr，故 EAX = 0x0f493010。',
          '第 4 行：(%eax) 取出 ptr 所指单元的内容，故 EAX = 7。',
          '第 5 行：(%ecx) 是首节点按 node2 解释的 data2 = 5，EAX = 7 + 5 = 12。',
          '第 6 行：4(%edx) 是第二个节点的 data1，其地址为 0x0f493008 + 4 = 0x0f49300c，写入 12。',
          '所以 0x0f49300c 处的值为 12。',
        ],
        keyStep: '同一段存储按 node2 / node1 两种解释取不同成员',
        source: { tag: 'original', note: '汇编取自教材 p864，链表初值为本站自拟' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-3-3-c1',
          front: '联合体和结构体在存储空间的使用方式上有什么区别？',
          back: '结构体的每个成员占用各自的存储空间；联合体的各个成员共享存储空间，在某一时刻联合体的存储空间中仅存有一个成员数据，因此联合体也称共用体。',
          oneLine: '结构体排开，联合体叠在一起。',
          tags: ['4.3.3', '联合体'],
          source: { tag: 'textbook', page: 863 },
        },
        {
          id: 'u-4-3-3-c2',
          front: '联合体的存储空间按什么分配？union uarea 在 IA-32 上占几字节？',
          back: '按最大数据长度成员所需空间大小分配。uarea 的成员是 char / short / int / long，IA-32 上 long 与 int 同为 32 位，最大成员 4 字节，故 uarea 占 4B；同成员的结构体至少占 1 + 2 + 4 + 4 = 11B。',
          oneLine: '大小取最大成员，不是成员之和。',
          tags: ['4.3.3', '大小'],
          source: { tag: 'textbook', page: 863 },
        },
        {
          id: 'u-4-3-3-c3',
          front: 'float2unsign 说明了机器级代码的什么性质？',
          back: '机器级代码在很多时候并不区分所处理对象的数据类型，不管高级语言中将其说明成 float 型、int 型还是 unsigned 型，都把它当成一个 0/1 序列来处理；float2unsign 的主要指令只是 `movl 8(%ebp), %eax`。',
          oneLine: '类型是高级语言的解释，机器层只有位序列。',
          tags: ['4.3.3', '重解释'],
          source: { tag: 'textbook', page: 863 },
        },
        {
          id: 'u-4-3-3-c4',
          front: 'union node 的 node1 与 node2 各成员偏移是多少？',
          back: 'node1 = { int *ptr; int data1; }：ptr 偏移 0，data1 偏移 4。node2 = { int data2; union node *next; }：data2 偏移 0，next 偏移 4。两者在 union node 中完全重叠，整体 8 字节。',
          oneLine: '同一段 8 字节，偏移 0 / 4 在两种解释下含义不同。',
          tags: ['4.3.3', '嵌套联合体'],
          source: { tag: 'textbook', page: 864 },
        },
      ],
    },
  ],
};

export default content;
