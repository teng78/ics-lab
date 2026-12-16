import type { UnitContent } from '../types';

/**
 * 5.2.4 可执行文件的存储器映像（教材 PDF p997–p998）。
 * 第一个 block 是考点速览；图 5.8 按教材图面重绘为 SVG（不含外层 <svg>）。
 */
const memoryImageSvg = `
<defs>
  <marker id="arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill="#475569"></path>
  </marker>
</defs>
<text x="16" y="14" font-size="11" fill="#334155">可执行文件 main（坐标：文件偏移）</text>
<text x="290" y="14" font-size="11" fill="#334155">虚拟地址空间（坐标：虚拟地址）</text>
<g font-size="10" fill="#0f172a">
  <rect x="16" y="24" width="230" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="22" y="41">ELF 头（0x000000）</text>
  <rect x="16" y="54" width="230" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="22" y="71">程序（段）头表</text>
  <rect x="16" y="84" width="230" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="22" y="101">.init 节</text>
  <rect x="16" y="114" width="230" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="22" y="131">.text 节</text>
  <rect x="16" y="144" width="230" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="22" y="161">.rodata 节</text>
  <rect x="16" y="174" width="230" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="22" y="191">…（文件偏移到 0x004d3）</text>
  <rect x="16" y="204" width="230" height="26" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="22" y="221">.data 节（0x00f0c）</text>
  <rect x="16" y="234" width="230" height="26" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="22" y="251">.bss 节（文件里不占空间）</text>
  <rect x="16" y="264" width="230" height="26" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="22" y="281">.symtab、.debug、.line、.strtab、节头表</text>
  <rect x="290" y="24" width="234" height="26" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="296" y="41">内核虚存区（0xC0000000 起，约 1GB）</text>
  <rect x="290" y="54" width="234" height="26" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="296" y="71">用户栈（%esp 为栈顶，向低地址增长）</text>
  <rect x="290" y="84" width="234" height="26" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="296" y="101">共享库区域</text>
  <rect x="290" y="114" width="234" height="26" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="296" y="131">堆（malloc 动态生成，brk）</text>
  <rect x="290" y="184" width="234" height="26" fill="#dcfce7" stroke="#94a3b8"></rect>
  <text x="296" y="201">可读写数据段（.data、.bss）0x08049000</text>
  <rect x="290" y="214" width="234" height="26" fill="#dbeafe" stroke="#94a3b8"></rect>
  <text x="296" y="231">只读代码段（.init、.text、.rodata）0x08048000</text>
  <rect x="290" y="254" width="234" height="26" fill="#e2e8f0" stroke="#94a3b8"></rect>
  <text x="296" y="271">未使用（虚拟地址 0）</text>
</g>
<rect x="286" y="178" width="242" height="68" fill="none" stroke="#64748b" stroke-dasharray="4 3"></rect>
<line x1="246" y1="142" x2="283" y2="224" stroke="#475569" stroke-width="1.5" marker-end="url(#arw)"></line>
<line x1="246" y1="232" x2="283" y2="197" stroke="#475569" stroke-width="1.5" marker-end="url(#arw)"></line>
<text x="16" y="306" font-size="10" fill="#334155">虚线框内的两个段由加载器根据程序头表从可执行文件装入；其余区域由系统运行时生成。</text>
`;

const content: UnitContent = {
  unitId: 'u-5-2-4',
  contentVersion: 1,
  opening: '同一个可执行文件 main，为什么每次运行起来只读代码段都从 0x8048000 开始？堆和用户栈之间的那块空地是留给谁的？加载时到底有没有真的把代码从硬盘读进主存？',
  source: { tag: 'textbook', page: 997, bookRef: '5.2.4 可执行文件的存储器映像' },
  requires: ['u-5-2-3'],
  terms: [
    { zh: '存储器映像', en: 'memory image' },
    { zh: '虚拟地址空间', en: 'virtual address space' },
    { zh: 'ABI', en: 'Application Binary Interface', aliases: ['应用二进制接口', 'i386 System V ABI'] },
    { zh: '运行时堆', en: 'run-time heap' },
    { zh: '用户栈', en: 'user stack' },
    { zh: '加载器', en: 'loader' },
    { zh: '内核虚存区', en: 'kernel virtual memory area' },
    { zh: '共享库区域', en: 'shared library area' },
    { zh: '缺页异常', en: 'page fault' },
    { zh: '页表项', en: 'page table entry' },
    { zh: '页大小', en: 'page size' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '见到「只读代码段总是映射到哪个地址」→ 答 0x8048000。IA-32+Linux 的 i386 System V ABI 规定：只读代码段总是映射到从虚拟地址 0x8048000 开始的一段区域。',
        '见到「可读写数据段映射到哪里」→ 映射到只读代码段后面按 4KB 对齐的高地址上，其中 .bss 所在的存储区在运行时被初始化为 0。',
        '见到「运行时堆在哪里」→ 在可读写数据段后面 4KB 对齐的高地址处，通过调用 malloc 动态向高地址分配；见到「用户栈」→ 从用户空间的最大地址向低地址方向增长。',
        '见到「堆区和栈区中间那块空间」→ 保留给共享库的目标代码；见到「用户栈区以上的高地址区」→ 是操作系统内核的虚拟存储区。',
        '见到「启动可执行文件时谁来做映射」→ 加载器。Linux 通过 execve 系统调用启动加载器；加载器根据程序头表把可执行文件内容与虚拟地址空间中的只读代码段、可读写数据段建立映射，然后启动并执行第一条指令。',
        '见到「加载时是否真的从硬盘读代码和数据」→ 没有。加载过程中实际上并没有真正从硬盘加载代码和数据到主存，而仅仅创建了只读代码段和可读写数据段对应的页表项；只有执行中发生缺页异常才真正从硬盘加载。',
        '易错：把「可读写数据段从 0x8049f0c 开始」和「从 0x8049000 开始」当成两个矛盾的答案。0x8049f0c 是图 5.7 程序头表里该段的 p_vaddr；按 4KB 对齐向下取整后就是教材图 5.8 标的 0x08049000。',
        '易错：把 .bss 的存储区说成「运行时没人管」——.bss 所在的存储区在运行时被初始化为 0，这部分空间只出现在段的 p_memsz 里，不出现在 p_filesz 里。',
      ],
      source: {
        tag: 'textbook',
        page: 997,
        note: '第 1–5、7–8 条出自 p997；第 6 条（加载时并未真正从硬盘加载代码和数据、只创建页表项、缺页异常时才真正加载）出自 p998',
      },
    },
    {
      kind: 'p',
      text: '在特定系统中，每个可执行文件都采用统一的存储器映像，映射到一个统一的虚拟地址空间。存储器映像由 ABI（Application Binary Interface）规范定义。',
      source: { tag: 'textbook', page: 997 },
    },
    {
      kind: 'figure',
      id: 'fig-5-8',
      caption: '图 5.8 Linux 下可执行文件运行时的存储器映像（按教材图面重绘；文件栏只列出教材标出的刻度 0x000000、0x004d3、0x00f0c，图 5.8 标在 .symtab 一行的 0x01014 因与 .debug、.line、.strtab、节头表合并成一格而未单独标出）',
      viewBox: '0 0 540 320',
      svg: memoryImageSvg,
      alt: '左栏为可执行文件 main 的内容，自上而下是 ELF 头、程序（段）头表、.init 节、.text 节、.rodata 节、.data 节、.bss 节以及 .symtab、.debug、.line、.strtab 和节头表；右栏为虚拟地址空间，自上而下是内核虚存区（0xC0000000 起，约 1GB）、用户栈（%esp 为栈顶，向低地址增长）、共享库区域、堆（malloc 动态生成，brk）、可读写数据段（0x08049000，含 .data 与 .bss）、只读代码段（0x08048000，含 .init、.text、.rodata）以及未使用的虚拟地址 0。右侧大括号标出可读写数据段与只读代码段是从可执行文件装入的。',
      source: { tag: 'textbook', page: 997, bookRef: '图 5.8' },
    },
    {
      kind: 'table',
      caption: '表 5.2.4-1 图 5.8 右侧虚拟地址空间自高向低各区域',
      head: ['虚拟地址 / 位置', '区域', '增长方向与生成方式'],
      rows: [
        ['0xC0000000 及以上', '操作系统内核的虚拟存储区', '约 1GB，用户进程不可直接访问'],
        ['用户空间最大地址向下', '用户栈（user stack）', '从用户空间的最大地址向低地址方向增长；动态生成，%esp 指向栈顶'],
        ['栈与堆之间', '共享库区域', '保留给共享库的目标代码'],
        ['数据段之后', '运行时堆（run-time heap）', '由 malloc 动态向高地址分配；brk 记录堆顶'],
        ['0x08049000', '可读写数据段（.data 节、.bss 节）', '由加载器从可执行文件装入；.bss 所在存储区运行时被初始化为 0'],
        ['0x08048000', '只读代码段（.init 节、.text 节、.rodata 节）', '由加载器从可执行文件装入'],
        ['0', '未使用', '虚拟地址 0 处不使用'],
      ],
      note: '教材图 5.8 用一个大括号标出「从可执行文件装入」，覆盖可读写数据段与只读代码段两行；其余区域都是运行时由系统生成的。图 5.8 卷面把内核虚存区的地址印成 0xC00000000（比常规写法多一位），本站按同图的「1GB」标注与 IA-32 的常规写法记作 0xC0000000。',
      source: { tag: 'textbook', page: 997, bookRef: '图 5.8' },
    },
    {
      kind: 'definition',
      id: 'def-unified-image',
      label: '定义 5.2.4-1 统一的存储器映像',
      text: '在特定系统中，每个可执行文件都采用统一的存储器映像，映射到一个统一的虚拟地址空间。IA-32+Linux 的 i386 System V ABI 规定：只读代码段总是映射到从虚拟地址 0x8048000 开始的一段区域；可读写数据段映射到只读代码段后面按 4KB 对齐的高地址上，其中 .bss 所在的存储区在运行时被初始化为 0；运行时堆在可读写数据段后面 4KB 对齐的高地址处，通过调用 malloc 动态向高地址分配；用户栈从用户空间的最大地址向低地址方向增长；堆区和栈区中间有一块空间保留给共享库的目标代码；用户栈区以上的高地址区是操作系统内核的虚拟存储区。',
      counterexample: '「每个进程有自己的虚拟地址空间」不等于「每个可执行文件的映像布局可以随便定」。映像布局由 ABI 规范统一定义，所以同一个系统上的可执行文件，只读代码段的起始虚拟地址都相同；把 0x8048000 说成「由链接器随意选的」是错的。',
      source: { tag: 'textbook', page: 997 },
    },
    {
      kind: 'p',
      text: '对于图 5.7 中给出的可执行文件 main，文件最开始长度为 0x004d4 的可装入段映射到从 0x8048000 开始的只读代码段；文件中 0x00f0c 到 0x01013 之间为 .data 节和 .bss 节的内容（实际上都是 .data 节的信息，因为 .bss 节不占磁盘空间），映射到从虚拟地址 0x8049000 开始的可读写数据段。其中 .data 节从 0x8049f0c 开始共 0x00108 = 264 字节，随后 8 字节分配给 .bss 节中定义的变量，初值为 0。',
      source: { tag: 'textbook', page: 997 },
    },
    {
      kind: 'definition',
      id: 'def-loader',
      label: '定义 5.2.4-2 加载器',
      text: '启动可执行文件时首先调出常驻内存的加载器（loader）。在 Linux 中，通过 execve 系统调用启动加载器。加载器根据程序头表把可执行文件内容与虚拟地址空间中的只读代码段、可读写数据段建立映射，然后启动并执行第一条指令。',
      counterexample: '加载器不是「把整个文件从硬盘搬进内存」。教材明确指出：程序加载过程中实际上并没有真正从硬盘加载代码和数据到主存，而仅仅创建了只读代码段和可读写数据段对应的页表项；只有执行中发生缺页异常才真正从硬盘加载。',
      source: {
        tag: 'textbook',
        page: 997,
        note: '定义正文（加载器 / execve / 按程序头表建立映射 / 启动第一条指令）在 p997 末段；反例里「加载过程中并没有真正从硬盘加载代码和数据到主存……只有发生缺页异常才真正从硬盘加载」在 p998',
      },
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '统一虚拟地址空间使链接器重定位时可按统一的虚拟存储空间确定每个符号的地址，而不必管数据和代码将来放在主存还是磁盘，从而简化了链接器的设计和实现。',
        '统一虚拟地址空间同样简化了程序的加载过程：因为每个可执行文件的只读代码段都映射到从 0x8048000 开始的连续区域，可读写数据段也映射到虚拟地址空间中的一块连续区域，所以加载器很容易对这些连续区域进行分页并初始化页表项。',
        'IA-32 的页大小通常是 4KB，因此可装入段都按 2^12 = 4KB 对齐。',
      ],
      source: { tag: 'textbook', page: 998 },
    },
    {
      kind: 'p',
      text: '虚拟存储管理、虚拟地址空间、页表和页表项、缺页异常等内容见教材第 7 章。',
      source: { tag: 'textbook', page: 998 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-2-4-memory-image',
        kind: 'elf-viewer',
        title: '由节推出段：由段推出存储器映像里的位置',
        question: '教材图 5.8 的映像布局全靠两个数字：只读代码段从 0x08048000 开始，可读写数据段从 0x08049000 开始。先只看节头表，自己推算这两个段各覆盖哪些节、段从哪里开始；再打开程序头表核对，并检验 .bss 在两个视图里的表现。',
        tasks: [
          '只读节头表（先别看程序头表）：哪些节的标志带 A？按 addr 从低到高把它们排好，.init、.text、.rodata 的地址连续吗？.data、.bss 的地址相对它们跳了多少？',
          '.data 的 addr 是 0x080493d0。把这个地址按 4KB（0x1000）向下对齐，得到可读写数据段的起始地址是多少？',
          '打开程序头表核对：两个 LOAD 段的 p_vaddr 分别是什么？与上一步按 4KB 对齐算出的地址一致吗？',
          '点符号 main 与 sort：两者都在 .text，但虚拟地址不同。算出 sort 相对 .text 起始的节内偏移，再算出它的文件偏移。',
          '点符号 rec_num（.rodata）：它落在哪个段？所在区域是什么？',
          '点符号 inval（.data）：它落在哪个段？该段的 filesz 与 memsz 是否相等？',
          '点符号 rec_idx（.bss）：它的「文件偏移」一栏显示什么？「所在区域」写的是什么？用「虚拟地址 → 文件偏移」查它的地址，界面报什么错？',
          '查文件偏移 0x000270 的虚拟地址，再查虚拟地址 0x08048270 的文件偏移，两个结果是否互逆？',
          '对比 .data 与 .bss 的 addr 之差与两个节 size 之和：可读写数据段的 memsz 是否等于 .data 与 .bss 的 size 之和？',
        ],
        params: {
          sections: [
            { name: '.init', type: 'PROGBITS', offset: 0x0c0, size: 0x10, addr: 0x080480c0, flags: 'AX' },
            { name: '.text', type: 'PROGBITS', offset: 0x0d0, size: 0x1a0, addr: 0x080480d0, flags: 'AX' },
            { name: '.rodata', type: 'PROGBITS', offset: 0x270, size: 0x50, addr: 0x08048270, flags: 'A' },
            { name: '.data', type: 'PROGBITS', offset: 0x3d0, size: 0x40, addr: 0x080493d0, flags: 'WA' },
            { name: '.bss', type: 'NOBITS', offset: 0x410, size: 0x0c, addr: 0x08049410, flags: 'WA' },
            { name: '.symtab', type: 'SYMTAB', offset: 0x500, size: 0x50, addr: 0, flags: '' },
          ],
          segments: [
            { name: 'LOAD（只读代码段）', offset: 0x0, filesz: 0x2c0, memsz: 0x2c0, vaddr: 0x08048000, flags: 'R E' },
            { name: 'LOAD（可读写数据段）', offset: 0x3d0, filesz: 0x40, memsz: 0x4c, vaddr: 0x080493d0, flags: 'RW' },
          ],
          symbols: [
            { name: 'main', value: 0x080480d0, section: '.text', binding: 'GLOBAL' },
            { name: 'sort', value: 0x08048100, section: '.text', binding: 'GLOBAL' },
            { name: 'rec_num', value: 0x08048270, section: '.rodata', binding: 'LOCAL' },
            { name: 'inval', value: 0x080493d0, section: '.data', binding: 'GLOBAL' },
            { name: 'rec_idx', value: 0x08049410, section: '.bss', binding: 'GLOBAL' },
          ],
          symbolValueIs: 'auto',
        },
        notes: [
          '本实验的数值是本站自拟的小可执行文件，不是教材图 5.7 的 main；目的只有一个：让「只读代码段从 0x08048000 起、可读写数据段按 4KB 对齐到 0x08049000」这两条 ABI 规定可以被亲手验证。节的排布规则与 4KB 对齐规则依据教材 p997–p998 与图 5.8。',
          '只读代码段的 p_vaddr 直接取 0x08048000；可读写数据段的 p_vaddr 取 .data 的 addr 0x080493d0，把 0x080493d0 向下对齐到 0x1000 边界就得到图 5.8 标的 0x08049000，这两个数不矛盾。',
          '可读写数据段的 memsz（0x4c）= .data 的 size（0x40）+ .bss 的 size（0x0c），filesz（0x40）只算 .data；差出来的 0x0c 字节就是零填充区。',
          '.bss 的 offset 记在 .data 末尾（0x000410，与 readelf 的 sh_offset 惯例一致），但它是 NOBITS 类型、不占文件空间。因此两个方向的结果不同：查虚拟地址 0x08049410 的文件偏移会明确报错，查文件偏移 0x000410 则会被归到 .bss 并给出地址。',
          '本实验只画到可读写数据段为止，堆、共享库区域、用户栈与内核虚存区都不在实验对象里；这些区域的生成方式见教材图 5.8 与本单元的表格。',
        ],
        source: {
          tag: 'supplement',
          page: 997,
          note: '本站自拟的小可执行文件；节/段排布与 4KB 对齐规则依据教材 p997–p998 与图 5.8',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-5-2-4-align',
      label: '例 5.2.4-1 由符号地址反推两个段的起始地址',
      text: '已知某可执行文件中有三个地址：只读数据区的一个符号在 0x08048448，可读写数据区的一个符号在 0x080496dc，另一个可读写数据区符号在 0x080496f0。问只读代码段和可读写数据段的起始地址分别是多少？（这是本节真题的标准问法。）',
      steps: [
        '先判符号落在哪一类区域：0x08048448 落在只读代码段的地址范围内（指令与只读数据的地址集中在 0x08048xxx），0x080496dc 与 0x080496f0 落在可读写数据段的地址范围内。',
        '只读代码段的起始地址不是算出来的，而是 ABI 直接规定的：i386 System V ABI 规定只读代码段总是映射到从 0x08048000 开始的一段区域。',
        '可读写数据段映射到只读代码段后面按 4KB 对齐的高地址上，所以要把可读写数据区里最低的那个地址 0x080496dc 向下对齐到 0x1000 的整数倍：0x080496dc 向下取整 = 0x08049000。',
        '核对：0x080496dc − 0x08049000 = 0x6dc，0x080496f0 − 0x08049000 = 0x6f0，两者都在 4KB 之内，说明它们确实落在同一个 4KB 对齐的数据段里。',
        '所以只读代码段起始地址 = 0x08048000，可读写数据段起始地址 = 0x08049000。',
      ],
      marks: [
        '只读代码段的起始地址靠记（0x08048000），可读写数据段的起始地址靠算（把段内最低地址按 4KB 向下对齐）。',
        '对齐用的是 0x1000 = 4KB，向下取整，不是四舍五入。',
        '如果题目给的两个数据符号地址跨过了 4KB 边界，说明它们可能分属不同的段或中间有填充，要重新检查。',
      ],
      source: { tag: 'supplement', page: 997, note: '数值取自 pp-2013ji-Q7-1 的题面数据；推理步骤按教材 p997 的 ABI 规定整理' },
    },
    {
      kind: 'examFocus',
      title: '真题回链：存储器映像怎么考',
      items: [
        '见到「画出进程的虚拟地址空间 / 给出只读代码段与可读写数据段的起始地址」→ 只读代码段写 0x08048000；可读写数据段把题给的最低数据地址按 4KB 向下对齐（pp-2013ji-Q7-1、pp-2015ji-Q7-1、pp-2017ji-Q7-3）。',
        '见到「符号 a、val、sum 分别定义在哪个段内」→ 先判它是代码/只读数据还是可读写数据：函数名与字符串常量在只读代码段，已初始化或未初始化的全局变量在可读写数据段（pp-2013ji-Q7-2、pp-2015ji-Q7-3、pp-2017ji-Q7-5）。',
        '见到「某个符号的首地址是多少 / 另一个符号的地址是多少」→ 用段的起始地址加上该符号在段内的偏移；跨段时要先判它在哪个段（pp-2017ji-Q7-1）。',
        '见到「变量的运行时存储空间位于哪个段」→ 全局变量/静态变量在数据段，非静态局部变量在用户栈段；栈段不属于从可执行文件装入的两个段（pp-2021-Q4-1）。',
        '见到「改了结构体字段类型后运行时出错」→ 按存储器映像判断两个模块看到的是不是同一块内存、同一组地址，再看越界写会冲掉谁（pp-2023a-Q3-2）。',
      ],
      intermediates: [
        '只读代码段起始地址 = 0x08048000（i386 System V ABI 直接规定）。',
        '可读写数据段起始地址 = 段内最低符号地址按 0x1000 向下对齐。',
        '段内偏移 = 符号地址 − 段起始地址。',
        '段的零填充区 = [p_vaddr + p_filesz, p_vaddr + p_memsz)，运行时初始化为 0。',
      ],
      pitfalls: [
        '把可读写数据段的起始地址直接写成某个符号的地址（忘了按 4KB 向下对齐）。',
        '把非静态局部变量说成在数据段；它在用户栈段，由运行时的指令动态生成。',
        '把 .bss 说成运行时不需要空间；.bss 的空间要分配，只是初值为 0。',
        '把堆说成从低地址向高地址增长是不完整的：堆在可读写数据段后面 4KB 对齐的高地址处，通过 malloc 动态向高地址分配；栈从用户空间最大地址向低地址增长。',
        '把共享库区域说成在栈之上；教材的顺序是（自高向低）内核虚存区、用户栈、共享库区域、堆、可读写数据段、只读代码段。',
      ],
      verify: [
        '算完段起始地址后，用段内所有符号地址减去按 4KB 对齐的段起始地址，差值应当落在 0 到 4KB（0x1000）之间；减去程序头表里的 p_vaddr 得到的段内偏移，才应当落在 0 到段的 memsz 之间。',
        '把「段的 memsz」与「段内所有节的 size 之和」对照，不相等说明有填充或漏算。',
        '用实验的「两个坐标轴互查」把一个段内地址正反查一遍，结果应当互逆。',
      ],
      refs: [
        'pp-2021-Q4-1',
        'pp-2013ji-Q7-1',
        'pp-2013ji-Q7-2',
        'pp-2015ji-Q7-1',
        'pp-2015ji-Q7-3',
        'pp-2017ji-Q7-1',
        'pp-2017ji-Q7-3',
        'pp-2017ji-Q7-5',
        'pp-2023a-Q3-2',
      ],
      source: { tag: 'exam', note: 'refs 均取自各卷数据文件中 points 里真实出现的 unitId = u-5-2-4 的小问' },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-4-x1',
        kind: 'choice',
        level: 1,
        prompt: 'IA-32+Linux 的 i386 System V ABI 规定，只读代码段总是映射到从哪个虚拟地址开始的一段区域？',
        options: [
          { label: 'A', text: '0x00000000' },
          { label: 'B', text: '0x08048000' },
          { label: 'C', text: '0x08049000' },
          { label: 'D', text: '0xC0000000' },
        ],
        answer: 'B',
        hints: ['0x08049000 是可读写数据段的起始地址，0xC0000000 是内核虚存区的起点。', '只读代码段的起始地址是 ABI 直接规定的，不需要算。'],
        solution: [
          '教材 p997：i386 System V ABI 规定只读代码段总是映射到从虚拟地址 0x8048000 开始的一段区域。',
          '可读写数据段映射到只读代码段后面按 4KB 对齐的高地址上（对应 0x08049000）。',
          '0xC0000000 是操作系统内核虚拟存储区的起点，虚拟地址 0 处未使用。',
          '所以选 B。',
        ],
        keyStep: '只读代码段起始地址 = 0x08048000',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-4-x2',
        kind: 'choice',
        level: 2,
        prompt: '关于运行时堆与用户栈在虚拟地址空间中的位置和增长方向，下列哪一项符合教材？',
        options: [
          { label: 'A', text: '堆从用户空间的最大地址向低地址增长，用户栈从数据段后面向高地址增长' },
          { label: 'B', text: '堆在可读写数据段后面 4KB 对齐的高地址处，通过调用 malloc 动态向高地址分配；用户栈从用户空间的最大地址向低地址方向增长' },
          { label: 'C', text: '堆和用户栈都从可读写数据段后面向高地址增长，栈在堆的上面' },
          { label: 'D', text: '堆区和栈区紧挨着，中间没有任何保留区域' },
        ],
        answer: 'B',
        hints: ['堆由 malloc 动态分配，栈顶用 %esp 指示。', '堆区和栈区中间有一块空间保留给共享库的目标代码。'],
        solution: [
          '教材 p997：运行时堆在可读写数据段后面 4KB 对齐的高地址处，通过调用 malloc 动态向高地址分配。',
          '用户栈从用户空间的最大地址向低地址方向增长。',
          '堆区和栈区中间有一块空间保留给共享库的目标代码，所以 D 错；A、C 把增长方向写反。',
          '所以选 B。',
        ],
        keyStep: '堆向高地址、栈向低地址，中间留共享库区域',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-4-x3',
        kind: 'numeric',
        level: 2,
        prompt: '本单元实验里，.data 节的起始虚拟地址是 0x080493d0，.bss 节的起始虚拟地址是 0x08049410。按 i386 System V ABI 的规定，这个可读写数据段的起始虚拟地址是多少？（十六进制）',
        answer: '0x08049000',
        accepted: ['0x08049000', '0x8049000', '134516736'],
        unit: '虚拟地址（字节地址）',
        hints: ['可读写数据段映射到只读代码段后面按 4KB 对齐的高地址上。', '把段内最低的地址 0x080493d0 按 0x1000 向下取整。'],
        solution: [
          '段内最低的地址是 .data 的 0x080493d0。',
          '按 4KB = 0x1000 向下对齐：0x080493d0 去掉低 12 位得到 0x08049000。',
          '校验：0x080493d0 − 0x08049000 = 0x3d0，0x08049410 − 0x08049000 = 0x410，两者都在 4KB 之内；段内偏移要按程序头表的 p_vaddr 0x080493d0 算，.data 占 0x40、.bss 占 0x0c，合计 0x4c 正好等于该段的 memsz。',
          '所以可读写数据段的起始地址是 0x08049000。',
        ],
        keyStep: '数据段起始地址 = 段内最低地址按 0x1000 向下对齐',
        replay: { labId: 'lab-5-2-4-memory-image', step: 4 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-4-x4',
        kind: 'choice',
        level: 3,
        prompt: '在本单元实验里点选符号 rec_idx（它定义在 .bss 节），界面上「文件偏移」一栏和「所在区域」一栏分别显示什么？',
        options: [
          { label: 'A', text: '文件偏移 0x000410；所在区域是数据区（.data）' },
          { label: 'B', text: '文件偏移显示为「—」；所在区域显示为「零初始化数据区」，并注明落在段的零填充部分' },
          { label: 'C', text: '文件偏移显示为「—」；所在区域显示为「不装入内存（只存在于文件里）」' },
          { label: 'D', text: '报错说该地址不落在任何节里' },
        ],
        answer: 'B',
        hints: ['.bss 的类型是 NOBITS，不占文件空间。', '.bss 的标志带 A 和 W，所以它装入内存且可写。'],
        solution: [
          '.bss 的类型是 NOBITS，算法层对 NOBITS 节不给出文件偏移，界面在「文件偏移」一栏显示「—」并写明原因。',
          '.bss 的标志是 WA：带 A 所以装入内存，带 W 所以可写；它不是 NOBITS 之外的未映射区，所以 C 错。',
          '它的虚拟地址 0x08049410 落在可读写数据段的零填充区 [0x08049410, 0x0804941c) 内，因此「所在区域」显示为「零初始化数据区」并注明是零填充部分。',
          '所以选 B。',
        ],
        keyStep: 'NOBITS 节有虚拟地址、无文件偏移，落在段的零填充区',
        replay: { labId: 'lab-5-2-4-memory-image', step: 5, init: { symbol: 'rec_idx' } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-5-2-4-x5',
        kind: 'choice',
        level: 2,
        prompt: '启动可执行文件时，加载器实际上做了什么？',
        options: [
          { label: 'A', text: '把整个可执行文件从硬盘读进主存，然后跳到 main' },
          { label: 'B', text: '根据程序头表把可执行文件内容与虚拟地址空间中的只读代码段、可读写数据段建立映射，然后启动并执行第一条指令；加载时并没有真正从硬盘加载代码和数据到主存，仅仅创建了对应的页表项，只有执行中发生缺页异常才真正从硬盘加载' },
          { label: 'C', text: '根据节头表把每个节分别映射到内存，然后执行 _init' },
          { label: 'D', text: '把 .text 节读进主存，其余内容等到程序结束时再处理' },
        ],
        answer: 'B',
        hints: ['加载器依据的是程序头表，不是节头表。', '教材明确说加载过程中并没有真正从硬盘加载代码和数据到主存。'],
        solution: [
          'Linux 通过 execve 系统调用启动常驻内存的加载器。',
          '加载器根据程序头表把可执行文件内容与虚拟地址空间中的只读代码段、可读写数据段建立映射，然后启动并执行第一条指令。',
          '加载过程中实际上并没有真正从硬盘加载代码和数据到主存，而仅仅创建了只读代码段和可读写数据段对应的页表项；只有执行中发生缺页异常才真正从硬盘加载。',
          'C 错在依据节头表；A、D 错在认为加载时真的把内容读进了主存。所以选 B。',
        ],
        keyStep: '加载器按程序头表建映射，只创建页表项，缺页时才真正读盘',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-5-2-4-c1',
          front: 'i386 System V ABI 规定的映像布局自高向低是什么？',
          back: '内核虚拟存储区（用户栈区以上的高地址区，图 5.8 标 0xC0000000 起约 1GB）→ 用户栈（从用户空间最大地址向低地址增长）→ 共享库区域（堆区和栈区中间保留）→ 运行时堆（在可读写数据段后面 4KB 对齐的高地址处，malloc 向高地址分配）→ 可读写数据段（.data、.bss，0x08049000）→ 只读代码段（.init、.text、.rodata，0x08048000）→ 虚拟地址 0 处未使用。',
          oneLine: '内核区、栈、共享库、堆、数据段、代码段、0 处未使用。',
          tags: ['5.2.4', '存储器映像'],
          source: { tag: 'textbook', page: 997, bookRef: '图 5.8' },
        },
        {
          id: 'u-5-2-4-c2',
          front: '只读代码段与可读写数据段的起始虚拟地址怎么定？',
          back: '只读代码段总是映射到从虚拟地址 0x8048000 开始的一段区域（ABI 直接规定）；可读写数据段映射到只读代码段后面按 4KB 对齐的高地址上，实践中把段内最低地址按 0x1000 向下取整。',
          oneLine: '代码段 0x08048000 靠记，数据段按 4KB 向下对齐靠算。',
          tags: ['5.2.4', 'ABI'],
          source: { tag: 'textbook', page: 997 },
        },
        {
          id: 'u-5-2-4-c3',
          front: '统一虚拟地址空间给链接器和加载器各带来什么好处？',
          back: '对链接器：重定位时可按统一的虚拟存储空间确定每个符号的地址，不必管数据和代码将来放在主存还是磁盘，简化了链接器的设计和实现。对加载器：每个可执行文件的只读代码段都映射到从 0x8048000 开始的连续区域，可读写数据段也映射到一块连续区域，加载器容易对这些连续区域分页并初始化页表项。',
          oneLine: '链接器不用管存储层次，加载器容易分页并初始化页表项。',
          tags: ['5.2.4', '统一虚拟地址空间'],
          source: { tag: 'textbook', page: 998 },
        },
        {
          id: 'u-5-2-4-c4',
          front: '加载可执行文件时真的把代码和数据从硬盘读进主存了吗？',
          back: '没有。加载过程中实际上并没有真正从硬盘加载代码和数据到主存，而仅仅创建了只读代码段和可读写数据段对应的页表项；只有执行中发生缺页异常才真正从硬盘加载。',
          oneLine: '加载只建页表项，缺页异常时才真正读盘。',
          tags: ['5.2.4', '易错'],
          source: { tag: 'textbook', page: 998 },
        },
      ],
    },
  ],
};

export default content;
