import type { UnitContent } from '../types';

/**
 * 5.2.1 ELF 目标文件格式（教材 PDF p987–p988，首个正文副本）。
 * 图 5.3 按 p988 页图重绘；节表 / 段表 / 符号取值是本站自拟的示例数据。
 */

const LINK_VIEW_ROWS: [string, number][] = [
  ['ELF 头', 28],
  ['程序头表（可选）', 28],
  ['节 1', 28],
  ['…', 28],
  ['节 n', 28],
  ['…', 28],
  ['…', 28],
  ['节头表', 28],
];

const EXEC_VIEW_ROWS: [string, number][] = [
  ['ELF 头', 28],
  ['程序头表', 28],
  ['段 1', 68],
  ['段 2', 44],
  ['…', 28],
  ['节头表（可选）', 28],
];

/** 画一列方框：每一格的高度按图 5.3 的相对比例给定 */
function drawViewColumn(x: number, rows: [string, number][]): string {
  let y = 18;
  const parts = rows.map(([label, h]) => {
    const box =
      `<rect x="${x}" y="${y}" width="200" height="${h}" fill="#f0f7fb" stroke="#2c6e91" />` +
      `<text x="${x + 100}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="13" fill="#12303f">${label}</text>`;
    y += h;
    return box;
  });
  return parts.join('');
}

const FIG_5_3_SVG = [
  drawViewColumn(20, LINK_VIEW_ROWS),
  drawViewColumn(300, EXEC_VIEW_ROWS),
  '<text x="120" y="268" text-anchor="middle" font-size="14" fill="#12303f">a）链接视图</text>',
  '<text x="400" y="268" text-anchor="middle" font-size="14" fill="#12303f">b）执行视图</text>',
].join('');

const content: UnitContent = {
  unitId: 'u-5-2-1',
  contentVersion: 1,
  opening:
    '同一个目标文件，教材却画了两张图：图 5.3a 按「节」排，图 5.3b 按「段」排。main.o 和 test 这两个文件到底该看哪一张？链接器和装入程序各自认哪一张？',
  source: { tag: 'textbook', page: 987, bookRef: '5.2.1 ELF 目标文件格式' },
  requires: ['u-5-1-2'],
  terms: [
    { zh: '目标代码', en: 'object code' },
    { zh: '目标文件', en: 'object file' },
    { zh: '可重定位目标文件', en: 'relocatable object file' },
    { zh: '可执行目标文件', en: 'executable object file' },
    { zh: '共享库目标文件', en: 'shared object file', aliases: ['共享库文件'] },
    { zh: '可执行可链接格式', en: 'ELF（Executable and Linkable Format）' },
    { zh: '通用目标文件格式', en: 'COFF（Common Object File Format）' },
    { zh: '可移植可执行', en: 'PE（Portable Executable）' },
    { zh: 'COM 文件格式', en: 'DOS COM' },
    { zh: '链接视图', en: 'link view' },
    { zh: '执行视图', en: 'execution view' },
    { zh: '节', en: 'section' },
    { zh: '段', en: 'segment' },
    { zh: '节头表', en: 'section header table' },
    { zh: '程序头表', en: 'program header table' },
    { zh: '代码节', en: '.text' },
    { zh: '只读数据节', en: '.rodata' },
    { zh: '已初始化全局数据节', en: '.data' },
    { zh: '未初始化全局数据节', en: '.bss' },
    { zh: '可读写数据段', en: 'read-write data segment' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据：目标文件有三类——可重定位目标文件、可执行目标文件、共享库目标文件；其中**共享库目标文件是特殊的可重定位目标文件**，能在装入或运行时被加载到内存并自动被链接。',
        '两种视图：链接视图由**节**组成，执行视图由**段**组成；可重定位文件对应链接视图，可执行文件对应执行视图（教材 p988）。',
        '节：ELF 文件中具有相同特征的**最小可处理信息单位**；典型节是 .text（代码）、.rodata（只读数据）、.data（已初始化全局数据）、.bss（未初始化全局数据）。',
        '段：描述节如何映射到存储空间，**多个节可以合并后映射到同一个段**——教材的例子是合并 .data 与 .bss 映射到一个可读写数据段。',
        '节头表：每个节一项，指定节名、节大小等；**用于链接的可重定位文件中须有节头表**。',
        '程序头表：指示系统如何创建进程的存储器映像；**用于创建进程存储器映像的可执行文件和共享库文件中须有程序头表**。',
        '易错：目标文件里不只有机器代码与数据，还有重定位信息和调试信息，但**唯一与运行时相关的要素是机器代码及其使用的数据**。',
        '易错：格式名别混——COFF 是通用目标文件格式（System V UNIX 早期版本），PE 是 Windows 用的 COFF 变种，ELF 是现代 UNIX（Linux、BSD UNIX）用的，本章采用 ELF。',
      ],
      source: { tag: 'textbook', page: 987, bookRef: '5.2.1 ELF 目标文件格式' },
    },
    {
      kind: 'p',
      text: '5.2 节开头先把两个词定死：目标代码（object code）是指编译器或汇编器处理源代码后所生成的机器语言目标代码；目标文件（object file）是指存放目标代码的文件。5.2.1 接着说明 ELF 目标文件里装了什么、它有哪两种视图。',
      source: { tag: 'textbook', page: 987 },
    },
    {
      kind: 'definition',
      id: 'def-5-2-1-object-file-kinds',
      label: '定义 5.2.1-1 目标代码、目标文件与三类目标文件',
      text: '目标代码（object code）是指编译器或汇编器处理源代码后所生成的机器语言目标代码。目标文件（object file）是指存放目标代码的文件。通常目标文件有 3 类：可重定位目标文件、可执行目标文件和共享库目标文件。共享库目标文件是特殊的可重定位目标文件，能在装入或运行时被加载到内存并自动被链接，也称为共享库文件。目标文件中包含可直接被 CPU 执行的机器代码以及代码在运行时使用的数据，还包含重定位信息和调试信息等，不过，目标文件中唯一与运行时相关的要素是机器代码及其使用的数据，例如，用于嵌入式系统的目标文件可能仅仅含有机器代码及其使用数据。',
      counterexample:
        '把「目标文件」等同于「机器代码」——一般目标文件里还带着重定位信息和调试信息；反过来，也不能因为文件里有调试信息就说它运行时用得到调试信息，教材明确说唯一与运行时相关的要素是机器代码及其使用的数据。',
      source: { tag: 'textbook', page: 987 },
    },
    {
      kind: 'table',
      caption: '表 5.2.1-1 目标文件格式的演进',
      head: ['格式', '全称 / 含义', '谁在用', '特点'],
      rows: [
        ['COM', 'DOS 操作系统的 COM 文件格式', 'DOS', '最简单，仅由代码和数据组成，而且始终被加载到某个固定位置'],
        ['COFF', '通用目标文件格式（Common Object File Format）', 'System V UNIX 的早期版本', '由一组严格定义的数据结构序列组成，格式规范说明书一般有许多页'],
        ['PE', '可移植可执行（Portable Executable）', 'Windows', 'COFF 的一个变种'],
        ['ELF', '可执行可链接格式（Executable and Linkable Format）', '现代 UNIX，如 Linux、BSD UNIX', '本章采用的二进制文件格式标准'],
      ],
      note: '教材 p987：早期计算机都拥有自身独特的格式，随着 UNIX 和其他可移植操作系统的问世，人们才定义了一些标准目标文件格式。',
      source: { tag: 'textbook', page: 987 },
    },
    {
      kind: 'p',
      text: '教材 p987 末句点题：目标文件既可用于程序的链接，又可用于程序的执行。图 5.3 说明的就是 ELF 目标文件格式的基本框架——同一个格式，按用途画成两张图。',
      source: { tag: 'textbook', page: 987, bookRef: '图 5.3' },
    },
    {
      kind: 'definition',
      id: 'def-5-2-1-section',
      label: '定义 5.2.1-2 节（section）：链接视图的最小可处理信息单位',
      text: '图 5.3a 是链接视图，主要由不同的节（section）组成。节是 ELF 文件中具有相同特征的最小可处理信息单位，不同的节描述了目标文件中不同类型的信息及其特征，例如代码节（.text）、只读数据节（.rodata）、已初始化全局数据节（.data）、未初始化全局数据节（.bss）等。',
      counterexample:
        '把「节」当成「函数」或「一行代码」——节是按特征划分的单位，一个节在文件里占一段连续的文件偏移区间，.text 里可以放很多个函数；也不是「文件头」，ELF 头是独立于节之外的另一部分。',
      source: { tag: 'textbook', page: 987 },
    },
    {
      kind: 'definition',
      id: 'def-5-2-1-segment',
      label: '定义 5.2.1-3 段（segment）：执行视图的单位',
      text: '图 5.3b 是执行视图，主要由不同的段（segment）组成，描述了目标文件中的节如何映射到存储空间的段中，可以将多个节合并后映射到同一个段，例如，可以合并节 .data 和节 .bss 的内容，并把该内容映射到一个可读写数据段中。',
      counterexample:
        '认为「一个节恰好对应一个段」——节与段是多对一：.data 和 .bss 可以合并映射到同一个可读写数据段，.text 与 .rodata 同样可以合并映射到同一个只读代码段（见本单元实验）。',
      source: { tag: 'textbook', page: 987 },
    },
    {
      kind: 'example',
      id: 'ex-5-2-1-two-views',
      label: '例 5.2.1-1 由图 5.3 判断两类文件各看哪张图、哪张表是必需的',
      text: '图 5.3a（链接视图）自上而下依次是 ELF 头、程序头表（可选）、节 1 … 节 n … … 、节头表；图 5.3b（执行视图）自上而下依次是 ELF 头、程序头表、段 1、段 2 … 、节头表（可选）。问：可重定位文件 main.o 与可执行文件 test 分别该按哪张视图看？各自哪张表是「须有」的？',
      steps: [
        'a) 链接视图的单位是节：顶部是 ELF 头，紧跟的是程序头表（可选），主体是节 1 … 节 n，末尾是节头表。',
        'b) 执行视图的单位是段：顶部是 ELF 头，紧跟的是程序头表，主体是段 1、段 2 …，末尾的节头表标为（可选）。',
        '教材 p988 给出对应关系：通过预处理、编译和汇编三个步骤生成的可重定位文件对应链接视图；多个关联的可重定位文件经链接后生成的可执行文件对应执行视图。',
        '所以 main.o 按 a) 看，它须有的是节头表——教材原话是「用于链接的可重定位文件中须有节头表」。',
        'test 按 b) 看，它须有的是程序头表——教材原话是「用于创建进程存储器映像的可执行文件和共享库文件中须有程序头表」。',
        '两句「须有」是对称的：链接视图里程序头表标（可选），执行视图里节头表标（可选）；真正必需的那张表，取决于这份文件是拿去链接还是拿去创建进程存储器映像。',
      ],
      marks: [
        '「可选」是图 5.3 在视图框架上的标注，不等于「这份文件一定没有那张表」——判断某份具体文件里有没有，要用 readelf 之类的工具去读（5.2.2 会给出一份 main.o 的读数）。',
        '别把两张表的名字记反：节头表说明的是**节**（链接视图），程序头表说明的是**段**（执行视图）。',
      ],
      figure: {
        id: 'u-5-2-1-fig-5-3',
        caption: '图 5.3 重绘：ELF 目标文件格式的基本框架——a）链接视图由节组成，b）执行视图由段组成',
        viewBox: '0 0 520 290',
        alt: '左右两列方框。左列标注 a）链接视图，自上而下为 ELF 头、程序头表（可选）、节 1、…、节 n、…、…、节头表；右列标注 b）执行视图，自上而下为 ELF 头、程序头表、段 1、段 2、…、节头表（可选）。',
        svg: FIG_5_3_SVG,
        source: { tag: 'textbook', page: 988, bookRef: '图 5.3', note: '按 p988 页图重绘，方框顺序与文字与图一致' },
      },
      source: { tag: 'textbook', page: 988, bookRef: '图 5.3 ELF 目标文件格式的基本框架' },
    },
    {
      kind: 'table',
      caption: '表 5.2.1-2 节与段对照',
      head: ['对比项', '节（section）', '段（segment）'],
      rows: [
        ['属于哪个视图', '链接视图', '执行视图'],
        ['回答什么问题', '文件里有哪些信息、各自的特征是什么', '这些节如何映射到存储空间'],
        ['单位怎么界定', 'ELF 文件中具有相同特征的最小可处理信息单位', '由一个或多个节合并后映射而成'],
        ['典型例子', '.text、.rodata、.data、.bss', '只读代码段、可读写数据段'],
        ['由哪张表说明', '节头表', '程序头表'],
        ['对应哪类文件', '可重定位文件', '可执行文件、共享库文件'],
      ],
      note: '教材 p987–p988；节头表包含各节的说明信息，程序头表指示系统如何创建进程的存储器映像。',
      source: { tag: 'textbook', page: 987 },
    },
    {
      kind: 'definition',
      id: 'def-5-2-1-shdr-phdr',
      label: '定义 5.2.1-4 节头表与程序头表',
      text: '节头表包含文件中各节的说明信息，每个节在该表中都有一个与之对应的项，每一项都指定了节名和节大小等信息，用于链接的可重定位文件中须有节头表。程序头表用来指示系统如何创建进程的存储器映像，用于创建进程存储器映像的可执行文件和共享库文件中须有程序头表。',
      counterexample:
        '把「节头表」和「程序头表」按「表在文件开头」理解——两张表名字里的「头」指的是表项所描述的对象（节头 / 程序头），不是文件头部的位置；ELF 头才是位于文件起始位置的那一部分。',
      source: { tag: 'textbook', page: 988 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '「唯一与运行时相关的要素」这一句怎么用',
      text: '教材 p987：目标文件中包含可直接被 CPU 执行的机器代码以及代码在运行时使用的数据，还包含重定位信息和调试信息等，不过唯一与运行时相关的要素是机器代码及其使用的数据。所以判断「装入内存后哪些内容真正影响程序行为」时，先问两件事：它是不是机器代码？它是不是这些代码运行时要用到的数据？重定位信息在链接时被用掉，调试信息是给调试器看的。',
      source: { tag: 'textbook', page: 987 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-2-1-two-views',
        kind: 'elf-viewer',
        title: '同一个对象的两个视图：节（链接视图）↔ 段（执行视图）',
        question:
          '先预测：符号 arr 的虚拟地址 0x0804a01c 落在哪个节、哪个段？它的内容来自文件，还是由装入程序在存储器里分配并置 0？再用「两个坐标轴互查」验算文件偏移 0xe4 与虚拟地址 0x0804a010 的对应关系。',
        tasks: [
          '看文件视图：7 个节按文件偏移从低到高排开；注意 .bss 的类型是 NOBITS，.symtab / .strtab / .shstrtab 的标志为空。',
          '看内存视图：只有 2 个段——只读代码段与可读写数据段；.text 与 .rodata 被合并进只读代码段，.data 与 .bss 被合并进可读写数据段。',
          '在节头表里核对「所在段」这一列：.text、.rodata 属于只读代码段；.data、.bss 属于可读写数据段；.symtab / .strtab / .shstrtab 显示「不属于任何段」。',
          '在程序头表里核对可读写数据段：filesz = 0x0c、memsz = 0x1c，零填充区为 0x0804a01c–0x0804a02c（16 字节）。',
          '依次点符号 main、add、sum、fmt、val、arr，读「所在节 / 所在段 / 所在区域 / 文件偏移 / 虚拟地址」这几行。',
          '点 val：确认文件偏移 0x000000E4、虚拟地址 0x0804A010，且所在区域是「可写数据区，落在段的来自文件部分」。',
          '点 arr：确认文件偏移显示为「—」（NOBITS 节不占文件空间），虚拟地址是 0x0804A01C，且「落在段的零填充部分」。',
          '在「两个坐标轴互查」里输入虚拟地址 0x0804a01c 查文件偏移，确认它报错而不是给出一个偏移。',
          '再输入文件偏移 0x74 查虚拟地址，确认它落在 .text 节、对应 0x08048074。',
        ],
        params: {
          symbolValueIs: 'address',
          sections: [
            { name: '.text', type: 'PROGBITS', offset: 0x74, size: 0x60, addr: 0x08048074, flags: 'AX' },
            { name: '.rodata', type: 'PROGBITS', offset: 0xd4, size: 0x10, addr: 0x080480d4, flags: 'A' },
            { name: '.data', type: 'PROGBITS', offset: 0xe4, size: 0x0c, addr: 0x0804a010, flags: 'WA' },
            { name: '.bss', type: 'NOBITS', offset: 0xf0, size: 0x10, addr: 0x0804a01c, flags: 'WA' },
            { name: '.symtab', type: 'SYMTAB', offset: 0xf0, size: 0x40, addr: 0, flags: '' },
            { name: '.strtab', type: 'STRTAB', offset: 0x130, size: 0x20, addr: 0, flags: '' },
            { name: '.shstrtab', type: 'STRTAB', offset: 0x150, size: 0x20, addr: 0, flags: '' },
          ],
          symbols: [
            { name: 'main', value: 0x08048074, section: '.text', binding: 'GLOBAL' },
            { name: 'add', value: 0x08048094, section: '.text', binding: 'GLOBAL' },
            { name: 'sum', value: 0x080480b4, section: '.text', binding: 'GLOBAL' },
            { name: 'fmt', value: 0x080480d4, section: '.rodata', binding: 'LOCAL' },
            { name: 'val', value: 0x0804a010, section: '.data', binding: 'GLOBAL' },
            { name: 'arr', value: 0x0804a01c, section: '.bss', binding: 'GLOBAL' },
          ],
          segments: [
            { name: '只读代码段', offset: 0, filesz: 0xe4, memsz: 0xe4, vaddr: 0x08048000, flags: 'R E' },
            { name: '可读写数据段', offset: 0xe4, filesz: 0x0c, memsz: 0x1c, vaddr: 0x0804a010, flags: 'RW' },
          ],
        },
        notes: [
          '本实验对应教材图 5.3 的两种视图；节与段的对应关系、符号落在哪个区域全部由算法层按 params 计算，界面不预设答案。',
          '节表、段表与符号取值均为本站自拟的示例数据，不对应任何真实二进制文件；教学意图是演示「多个节合并映射到同一个段」以及「段里比文件内容多出来的那一截」。',
          '段标志按 readelf 的写法给出：只读代码段写作 R E，可读写数据段写作 RW。',
          'symbolValueIs 取 address：本实验模拟的是已链接完成的对象，节的 addr ≠ 0，符号值按运行时虚拟地址解释；5.2.2 的可重定位文件恰好相反。',
          'ELF 头与程序头表本身没有作为节列入 params——它们不属于任何节，只读代码段在文件里的 0–0xe4 这一截包含了它们。',
          '.symtab / .strtab / .shstrtab 的标志为空表示不装入内存：它们只存在于文件里，运行时没有对应地址，实验里查它们的地址会明确报错。',
          'filesz / memsz 是程序头表里的字段；教材 5.2.1 只讲了「多个节可以合并后映射到同一个段」，本实验用这两个字段把「哪一截来自文件、哪一截在存储器里分配并置 0」显式化，属本站补充。',
        ],
        source: {
          tag: 'supplement',
          page: 987,
          note: '两种视图与节 / 段的关系取自教材 p987–p988 的图 5.3；节表、段表、符号取值与 filesz / memsz 的用法为本站补充',
        },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-1-x1',
        kind: 'choice',
        level: 1,
        prompt: '按教材图 5.3，可重定位文件 main.o 对应哪一种视图？该视图主要由什么单位组成？',
        options: [
          { label: 'A', text: '链接视图，主要由段组成' },
          { label: 'B', text: '链接视图，主要由节组成' },
          { label: 'C', text: '执行视图，主要由段组成' },
          { label: 'D', text: '执行视图，主要由节组成' },
        ],
        answer: 'B',
        hints: [
          '教材 p988：可重定位文件对应链接视图，而可执行文件对应执行视图。',
          '链接视图主要由不同的节组成，执行视图主要由不同的段组成。',
        ],
        solution: [
          '教材 p988 原文：「这两类目标文件对应的 ELF 视图不同，显然，可重定位文件对应链接视图，而可执行文件对应执行视图。」',
          '教材 p987：图 5.3a 是链接视图，主要由不同的节组成；图 5.3b 是执行视图，主要由不同的段组成。',
          '所以 main.o 对应链接视图、由节组成，选 B。',
        ],
        keyStep: '可重定位文件 ↔ 链接视图 ↔ 节；可执行文件 ↔ 执行视图 ↔ 段',
        replay: { labId: 'lab-5-2-1-two-views', step: 1 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-1-x2',
        kind: 'choice',
        level: 2,
        prompt: '关于节头表与程序头表，下列说法正确的是？',
        options: [
          { label: 'A', text: '可重定位文件中须有程序头表，可执行文件中须有节头表' },
          { label: 'B', text: '可重定位文件中须有节头表；可执行文件和共享库文件中须有程序头表' },
          { label: 'C', text: '两张表在任何 ELF 目标文件里都必须有' },
          { label: 'D', text: '两张表都只在链接时使用，创建进程存储器映像时用不到' },
        ],
        answer: 'B',
        hints: [
          '教材 p988：「用于链接的可重定位文件中须有节头表。」',
          '同一段接着说：「用于创建进程存储器映像的可执行文件和共享库文件中须有程序头表。」',
        ],
        solution: [
          '节头表包含文件中各节的说明信息，每个节都有一个对应项，用于链接的可重定位文件中须有它。',
          '程序头表用来指示系统如何创建进程的存储器映像，用于创建进程存储器映像的可执行文件和共享库文件中须有它。',
          '所以选 B。A 把两张表的归属对调了；C 忽略了图 5.3 里两处「（可选）」；D 错在程序头表正是给创建存储器映像用的。',
        ],
        keyStep: '节头表 → 链接 → 可重定位文件；程序头表 → 创建存储器映像 → 可执行文件与共享库文件',
        replay: { labId: 'lab-5-2-1-two-views', step: 2 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-1-x3',
        kind: 'numeric',
        level: 2,
        prompt: '在本单元实验的对象里，符号 val 的虚拟地址是 0x0804a010。它对应的文件偏移是多少字节？',
        unit: '字节（文件偏移）',
        answer: '228',
        accepted: ['228', '0xe4'],
        hints: [
          'val 定义在 .data 节；实验里 .data 的文件偏移是 0xe4、虚拟地址是 0x0804a010。',
          '节内偏移 = 符号虚拟地址 − 节的 addr；文件偏移 = 节的 offset + 节内偏移。',
        ],
        solution: [
          '查实验的节头表：.data 的 offset = 0x000000E4、size = 0x0000000C、addr = 0x0804A010。',
          'val 的 value = 0x0804A010，节内偏移 = 0x0804A010 − 0x0804A010 = 0。',
          '文件偏移 = 0xe4 + 0 = 0xe4 = 228 字节。',
          '验算：在实验的「两个坐标轴互查」里输入虚拟地址 0x0804a010 查文件偏移，应得到 .data 节的 0x000000E4。',
        ],
        keyStep: '文件偏移 = 节的 offset +（符号虚拟地址 − 节的 addr）',
        replay: { labId: 'lab-5-2-1-two-views', step: 5, init: { symbol: 'val' } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-1-x4',
        kind: 'choice',
        level: 3,
        prompt: '在实验里点符号 arr，读到的是「所在节 .bss、所在段 可读写数据段、文件偏移 —、虚拟地址 0x0804A01C、落在段的零填充部分」。下列解释正确的是？',
        options: [
          { label: 'A', text: 'arr 的内容存放在文件偏移 0xf0 处，装入时原样复制到内存' },
          {
            label: 'B',
            text: '.bss 是 NOBITS 类型，不占文件空间；可读写数据段的 filesz = 0x0c 只覆盖来自文件的 .data，memsz = 0x1c 多出的 16 字节（0x0804a01c–0x0804a02c）在存储器中分配并置 0',
          },
          { label: 'C', text: '.bss 不属于任何段，所以 arr 在运行时没有地址' },
          { label: 'D', text: '.data 与 .bss 各占一个段，arr 落在另一个段里' },
        ],
        answer: 'B',
        hints: [
          '节头表里 .bss 的类型是 NOBITS，标志是 WA（装入内存、可写）；实验里它 16 字节。',
          '可读写数据段：offset 0xe4、filesz 0x0c、memsz 0x1c、vaddr 0x0804a010；零填充区 = [vaddr + filesz, vaddr + memsz)。',
          '教材 p991：.bss 在目标文件中不占据实际的磁盘空间，只是一个占位符，运行时在存储器中再分配空间并设定初始值为 0。',
        ],
        solution: [
          '.data 占文件 0xe4–0xf0（12 字节），虚拟地址 0x0804a010–0x0804a01c，这部分内容来自文件。',
          '.bss 是 NOBITS 类型：文件里没有对应内容，只有节头表记着它 16 字节的长度；它被映射到可读写数据段里 0x0804a01c 之后的那一截。',
          '可读写数据段的 filesz = 0x0c 只覆盖来自文件的 .data；memsz = 0x1c 比 filesz 多 0x10 = 16 字节，这一截就是零填充区 0x0804a01c–0x0804a02c，运行时在存储器中分配并置 0。',
          '所以 arr 的虚拟地址 0x0804a01c 落在零填充部分，文件偏移为「—」。选 B。',
          'A 错在 .bss 不占文件空间，文件偏移 0xf0 处是 .symtab 的内容；C 错在 .bss 标记为装入内存且被可读写数据段覆盖；D 错在 .data 与 .bss 合并映射到同一个可读写数据段——这正是教材 p987 给的例子。',
        ],
        keyStep: 'NOBITS 节不占文件空间；段里 memsz − filesz 那一截在存储器中分配并置 0',
        replay: { labId: 'lab-5-2-1-two-views', step: 6, init: { symbol: 'arr' } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'examFocus',
      title: '真题回链：节与段、.text 与 .rodata 的分工',
      items: [
        '见到「某地址处存放的是何信息 / 属于 .text 还是 .rodata」→ 先分清**指令地址**与**被指令引用的操作数地址** → 第一步写「该地址是操作数地址，不是指令地址」。',
        '见到「这些符号分别在哪个段中定义」→ 按「函数进代码段、全局变量进数据段、字符串常量与浮点常数进只读数据」归段 → 第一步先判这个符号是函数、全局变量还是常量。',
        '见到「格式符（如 "%d"）在哪个段中定义」→ 格式符是字符串常量，落在只读数据节 .rodata，链接后与代码一起在只读代码段里 → 第一步写「"%d" 是字符串常量，不是 scanf / printf 的代码」。',
        '见到「某个符号在哪个节（section）中定义」→ 用四条判据：函数 → .text；只读且有初值 → .rodata；可写且有非 0 初值 → .data；未初始化或初值为 0 → .bss → 第一步先看有没有初值、是不是 const。',
      ],
      intermediates: [
        '节 → 段的合并：.text 与 .rodata 可合并映射到只读代码段；.data 与 .bss 可合并映射到可读写数据段（教材 p987 给的例子是 .data 与 .bss 合并）。',
        '.rodata 存什么：printf 格式串、浮点常数、switch~case 跳转表（教材 p991）。',
        '.bss 的含义：未初始化或者初始化为 0 的全局变量和静态变量，在目标文件中不占据实际的磁盘空间，只是一个占位符，运行时在存储器中再分配空间并设定初始值为 0（教材 p991）。',
      ],
      pitfalls: [
        '把被指令引用的数据地址当成指令地址，顺手答成 .text。',
        '把字符串常量、浮点常数答成 .data——它们只读，在 .rodata。',
        '把没有初值的全局数组答成 .data——应在 .bss。',
        '认为 .bss 不属于任何段，或认为 .bss 在文件里占空间。',
        '把「节」和「段」混用：问「哪个节」就答 .text / .rodata / .data / .bss，问「哪个段」就答只读代码段 / 可读写数据段。',
      ],
      verify: [
        '落笔前先确认题目问的是「节」还是「段」，两套名字不要混着写。',
        '反查一遍：机器指令在 .text；只读常量在 .rodata；可写且有非 0 初值在 .data；未初始化或初值为 0 在 .bss。',
        '答段名时，附带写清它由哪些节合并而来，能自证节与段的多对一关系。',
      ],
      refs: ['pp-2015ji-Q7-3', 'pp-2015ji-Q7-4', 'pp-2018ji-Q1-2', 'pp-2018ji-Q1-1', 'pp-2017ji-Q7-2'],
      source: {
        tag: 'exam',
        note: 'refs 均为试卷数据中真实存在的 subId；这五个小问在试卷数据里的随卷参考答案与 commonErrors 可直接对照',
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-5-2-1-c1',
          front: 'ELF 目标文件有哪两种视图？各由什么单位组成？',
          back: '链接视图由节（section）组成，执行视图由段（segment）组成。节是 ELF 文件中具有相同特征的最小可处理信息单位；段描述节如何映射到存储空间，可以把多个节合并后映射到同一个段。',
          oneLine: '链接视图看节，执行视图看段。',
          tags: ['5.2.1', 'ELF 视图'],
          source: { tag: 'textbook', page: 987 },
        },
        {
          id: 'u-5-2-1-c2',
          front: '目标文件有哪三类？共享库目标文件特殊在哪？',
          back: '可重定位目标文件、可执行目标文件、共享库目标文件。共享库目标文件是特殊的可重定位目标文件，能在装入或运行时被加载到内存并自动被链接，也称为共享库文件。',
          oneLine: '三类；共享库目标文件是特殊的可重定位目标文件。',
          tags: ['5.2.1', '目标文件'],
          source: { tag: 'textbook', page: 987 },
        },
        {
          id: 'u-5-2-1-c3',
          front: '节头表与程序头表各在哪类文件里是必需的？',
          back: '节头表包含文件中各节的说明信息（节名、节大小等），用于链接的可重定位文件中须有节头表；程序头表用来指示系统如何创建进程的存储器映像，用于创建进程存储器映像的可执行文件和共享库文件中须有程序头表。',
          oneLine: '可重定位文件须有节头表；可执行文件与共享库文件须有程序头表。',
          tags: ['5.2.1', '节头表', '程序头表'],
          source: { tag: 'textbook', page: 988 },
        },
        {
          id: 'u-5-2-1-c4',
          front: '目标文件里哪些内容与运行时相关？',
          back: '目标文件中包含可直接被 CPU 执行的机器代码以及代码在运行时使用的数据，还包含重定位信息和调试信息等；唯一与运行时相关的要素是机器代码及其使用的数据（用于嵌入式系统的目标文件可能仅仅含有这两样）。',
          oneLine: '只有机器代码及其使用的数据与运行时相关。',
          tags: ['5.2.1', '目标文件内容'],
          source: { tag: 'textbook', page: 987 },
        },
      ],
    },
  ],
};

export default content;
