import type { UnitContent } from '../types';

/**
 * 4.3.4 数据的对齐（教材 PDF p865–p868）。
 * 第一个 block 是考点速览；struct SD / SDT、图 4.24 / 图 4.25 与例 4.11 均取自教材。
 */
const content: UnitContent = {
  unitId: 'u-4-3-4',
  contentVersion: 1,
  opening: 'struct SD 的四个成员大小加起来只有 4 + 2 + 1 + 8 = 15 字节，为什么编译器给它分配 16 字节？多出来的那 1 字节放在哪里？',
  source: { tag: 'textbook', page: 865, bookRef: '4.3.4 数据的对齐' },
  requires: ['u-4-3-2', 'u-4-3-3'],
  terms: [
    { zh: '按字节编址', en: 'byte addressing' },
    { zh: '8 字节宽存储机制', en: '8-byte-wide memory access' },
    { zh: '对齐', en: 'alignment', aliases: ['边界对齐'] },
    { zh: '4 字节边界对齐', en: '4-byte boundary alignment', aliases: ['4 字节对齐'] },
    { zh: '内部插空', en: 'internal padding' },
    { zh: '尾部插空', en: 'tail padding' },
    { zh: '对齐规则', en: 'alignment rules' },
    { zh: 'ABI', en: 'Application Binary Interface', aliases: ['应用二进制接口'] },
    { zh: 'i386 System V ABI', en: 'i386 System V ABI' },
    { zh: 'AMD64 System V ABI', en: 'AMD64 System V ABI' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据：数据不在地址为 8i ～ 8i+7 的存储单元内就要多次访存；例如访问第 6～9 字节这 4 字节需访存两次（教材 p865）。',
        '机器级代码能按任意地址访存，对不对齐都能正确工作，只是对齐方式下执行效率更高；操作系统按对齐方式分配管理内存，编译器按对齐方式转换代码。',
        '三条对齐规则：①整个结构体变量的对齐方式与其中对齐方式最严格的成员相同；②每个成员在满足其对齐方式的前提下取最小的可用位置作为偏移量（内部插空）；③结构体大小应为对齐边界长度的整数倍（尾部插空）。',
        'Windows 与 Linux 不同：Windows 要求各基本类型按其长度对齐（double 按 8）；i386 System V ABI 只要求 short 按 2，其余 int、float、double 和指针都按 4，double 因此可能需要两次访存。',
        '易错：把成员大小直接相加（SD 得 15B）就当作 sizeof；正确结果是 16B，多出的 1 字节插在字段 c 之后，使 d 的偏移从 8 开始。',
        '易错：只补内部填充、忘记尾部填充——SDT 只做内部插空是 17B，补齐后 sizeof(SDT) = 20B，否则 sa[1] 的首地址就不是 4 的倍数。',
        '易错：以为 ABI 规定了变量的分配顺序。ABI 规范只定义了变量的对齐方式，编译器可以自由决定使用何种顺序来分配变量（教材 p866）。',
      ],
      source: { tag: 'textbook', page: 866, bookRef: '4.3.4 数据的对齐' },
    },
    {
      kind: 'p',
      text: '多出来的字节不是浪费，而是为了让一次访存就能把数据取完。要判断「多出来的字节该放在哪」，先要有一套对齐规则；这套规则由 ABI 规定，Windows 和 Linux 还不一样。下面按「为什么对齐 → 各基本类型怎么对齐 → 结构体怎么对齐 → 数组为什么要尾部插空」四步走。',
      source: { tag: 'supplement', page: 865, note: '本站开场，概念依据教材 p865–p867' },
    },
    {
      kind: 'definition',
      id: 'def-byte-addressing',
      label: '定义 4.3.4-1 按字节编址与 8 字节宽存储机制',
      text: '可以把存储器看作由连续的位构成，每 8 位为一个字节，每个字节有一个地址编号，这种方式称为按字节编址。假定每次访存最多只能读写 64 位，即 8B，那么，第 0～7 字节可同时读写，第 8～15 字节可同时读写，以此类推，这称为 8 字节宽存储机制。若指令访问的数据不在地址为 8i ～ 8i+7（i = 0，1，2，…）之间的存储单元内，则需多次访存，因而会延长指令执行时间。',
      counterexample: '访问第 6～9 字节这 4 字节需要访存两次：第 6、7 字节在第 0～7 字节这一组，第 8、9 字节在第 8～15 字节那一组。',
      source: { tag: 'textbook', page: 865 },
    },
    {
      kind: 'p',
      text: '对于机器级代码来说，它应该能支持按任意地址访存，因此，无论数据是否对齐都能正确工作，只是在对齐方式下程序执行效率更高。为此，操作系统通常按对齐方式分配管理内存，编译器也按对齐方式转换代码。',
      source: { tag: 'textbook', page: 865 },
    },
    {
      kind: 'definition',
      id: 'def-align-strategy',
      label: '定义 4.3.4-2 两种基本类型对齐策略',
      text: '最简单的对齐策略是要求各基本类型数据按照其长度对齐：int 型数据长度是 4B，规定 int 型数据地址是 4 的倍数，称为 4 字节边界对齐（简称 4 字节对齐）；同理 short 型数据地址是 2 的倍数，double 和 long long 型数据地址是 8 的倍数，float 型数据地址是 4 的倍数，char 型数据则无须对齐。Windows 采用的就是这种对齐策略。Linux 使用的对齐策略更为宽松：i386 System V ABI 规定 short 数据地址是 2 的倍数，其他如 int、float、double 和指针等类型数据的地址都是 4 的倍数。',
      counterexample: '在 i386 System V 下 double 只按 4 字节对齐，于是对于 8 字节宽存储机制来说 double 型数据就可能需要两次访存；而在 Windows 的按长度对齐策略下，所有基本类型数据都仅需访存一次。',
      source: { tag: 'textbook', page: 866 },
    },
    {
      kind: 'table',
      caption: '表 4.3.4-1 各基本类型的对齐要求（地址必须是该数的倍数）',
      head: ['类型', 'Windows（按数据长度对齐）', 'i386 System V ABI', 'x86-64'],
      rows: [
        ['char', '无须对齐（1）', '1', '1'],
        ['short', '2', '2', '2'],
        ['int', '4', '4', '4'],
        ['float', '4', '4', '4'],
        ['double', '8', '4（可能需两次访存）', '8'],
        ['long long', '8', '未核实', '8'],
        ['long', '未核实', '4（IA-32 上与 int 同为 32 位）', '8'],
        ['指针', '未核实', '4', '8'],
        ['long double', '未核实', '长度按 ABI 定义为 12B（IA-32 实际为 80 位即 10B）', '16'],
      ],
      note: 'Windows 一列只写教材 p866 明确给出的类型；x86-64 一列按教材 p868「任何 K 字节宽的基本数据类型和指针类型数据的起始地址一定是 K 的倍数」推出。',
      source: { tag: 'textbook', page: 866, note: 'i386 的 long 取自教材 p863「long 型长度和 int 型长度一样，都是 32 位」' },
    },
    {
      kind: 'p',
      text: '对于扩展精度浮点数，IA-32 中规定长度是 80 位，即 10B；为了使随后的相同类型数据能够落在 4 字节地址边界上，i386 System V ABI 规范定义 long double 型数据长度为 12B，因而 GCC 遵循该定义，为其分配 12B 的空间。',
      source: { tag: 'textbook', page: 866 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p866 的对齐观察程序',
      lines: [
        '#include <stdio.h>',
        'int main() {',
        '    int a;',
        '    char b;',
        '    int c;',
        '    printf("0x%08x\\n", &a);',
        '    printf("0x%08x\\n", &b);',
        '    printf("0x%08x\\n", &c);',
        '    return 0;',
        '}',
      ],
      note: '三个局部变量类型不同，用来观察编译器给出的地址是否满足各自的对齐要求。',
      source: { tag: 'textbook', page: 866 },
    },
    {
      kind: 'p',
      text: '在 IA-32 + Windows 系统中，VS 编译器下的运行结果为 0x0012ff7c、0x0012ff7b 和 0x0012ff80；Dev-C++ 编译器下的运行结果为 0x0022ff7c、0x0022ff7b 和 0x0022ff74。可以看出，这两种编译器下，变量 a 和 c 的地址都是 4 的倍数，而变量 b 没有对齐。VS 编译器下，调整了变量的分配顺序，并没有按照 a、b、c 的顺序按小地址→大地址（或大地址→小地址）进行分配，而是为无须对齐的变量 b 先分配一个字节，然后再依次分配 a 和 c 的空间。',
      source: { tag: 'textbook', page: 866 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'ABI 只规定对齐方式，不规定分配顺序',
      text: '需要注意的是，ABI 规范只定义了变量的对齐方式，并没有定义变量的分配顺序，因此编译器可以自由决定使用何种顺序来分配变量。所以不要从「a、b、c 谁在高地址」反推对齐规则。',
      source: { tag: 'textbook', page: 866 },
    },
    {
      kind: 'definition',
      id: 'def-struct-align-rules',
      label: '定义 4.3.4-3 结构体的三条对齐规则（i386 System V ABI）',
      text: '对于由基本数据类型构成的结构体数据，为了保证其中每个字段都满足对齐要求，Linux 采用的 i386 System V ABI 对结构体数据有如下几条对齐规则：①整个结构体变量的对齐方式与其中对齐方式最严格的成员相同；②每个成员在满足其对齐方式的前提下，取最小的可用位置作为成员在结构体中的偏移量，这可能导致内部插空；③结构体大小应为对齐边界长度的整数倍，这可能会导致尾部插空。前两条规则是为了保证结构体中的任意成员都能以对齐的方式访问。',
      counterexample: '只做规则②而不做规则③：SDT 总长 17B，sa[0] 的每个成员都对齐了，但 sa[1] 的首地址不是 4 的倍数，于是 sa[1] 里各成员都不能满足对齐要求。',
      source: { tag: 'textbook', page: 866 },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p866 的结构体 SD',
      lines: [
        'struct SD {',
        '    int    i;',
        '    short  si;',
        '    char   c;',
        '    double d;',
        '};',
      ],
      source: { tag: 'textbook', page: 866 },
    },
    {
      kind: 'p',
      text: '如果不按对齐方式分配空间，那么，SD 所占的存储空间大小为 4 + 2 + 1 + 8 = 15B，每个成员的首地址偏移如图 4.24a 所示，成员 i、si、c 和 d 的偏移地址分别是 0、4、6 和 7，因此，即使 SD 的首地址按 4 字节边界对齐，成员 d 也不满足 4 字节或 8 字节的对齐要求。如果设定为按对齐方式分配空间，则根据上述第②条规则，需要在字段 c 后插入一个空字节，使成员 d 的偏移从 8 开始，此时每个成员的首地址偏移如图 4.24b 所示；根据上述第①条规则，应保证 SD 首地址按 4 字节边界对齐，这样所有成员都能按要求对齐。而且，因为 SD 所占空间大小为 16B，因此，当定义一个数据元素为 SD 类型的结构体数组时，其中每个数组元素也都能在 4 字节边界上对齐。',
      source: { tag: 'textbook', page: 866, bookRef: '图 4.24' },
    },
    {
      kind: 'figure',
      id: 'fig-4-3-4-sd',
      caption: '图 4.24 结构体 SD 的存储分配情况（重绘）：a）不对齐，d 的偏移是 7；b）按规则②在 c 后插入 1 个空字节，d 的偏移变成 8。',
      viewBox: '0 0 450 200',
      alt: '上下两条横向存储条，每格 1 字节。上条 a 标出偏移 0、4、6、7、14：i 占 0 到 3，si 占 4 到 5，c 占 6，d 占 7 到 14，共 15 字节。下条 b 标出偏移 0、4、6、8、15：i 占 0 到 3，si 占 4 到 5，c 占 6，偏移 7 是一格阴影填充，d 占 8 到 15，共 16 字节。',
      svg: `<g font-size="12" fill="#6b7280" text-anchor="middle">
  <text x="30" y="22">0</text>
  <text x="126" y="22">4</text>
  <text x="174" y="22">6</text>
  <text x="198" y="22">7</text>
  <text x="390" y="22">14</text>
</g>
<g fill="#eff6ff" stroke="#2563eb" stroke-width="1.2">
  <rect x="30" y="30" width="96" height="40" />
  <rect x="126" y="30" width="48" height="40" />
  <rect x="174" y="30" width="24" height="40" />
  <rect x="198" y="30" width="192" height="40" />
</g>
<g font-size="13" fill="#1f2937" text-anchor="middle">
  <text x="78" y="55">i</text>
  <text x="150" y="55">si</text>
  <text x="186" y="55">c</text>
  <text x="294" y="55">d</text>
</g>
<text x="210" y="92" font-size="13" fill="#6b7280" text-anchor="middle">a）不对齐的情况：共 15 字节</text>
<g font-size="12" fill="#6b7280" text-anchor="middle">
  <text x="30" y="112">0</text>
  <text x="126" y="112">4</text>
  <text x="174" y="112">6</text>
  <text x="222" y="112">8</text>
  <text x="414" y="112">15</text>
</g>
<g fill="#eff6ff" stroke="#2563eb" stroke-width="1.2">
  <rect x="30" y="120" width="96" height="40" />
  <rect x="126" y="120" width="48" height="40" />
  <rect x="174" y="120" width="24" height="40" />
  <rect x="222" y="120" width="192" height="40" />
</g>
<rect x="198" y="120" width="24" height="40" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.2" />
<g font-size="13" fill="#1f2937" text-anchor="middle">
  <text x="78" y="145">i</text>
  <text x="150" y="145">si</text>
  <text x="186" y="145">c</text>
  <text x="318" y="145">d</text>
</g>
<text x="222" y="182" font-size="13" fill="#6b7280" text-anchor="middle">b）对齐的情况：共 16 字节，c 后插入 1 字节填充</text>`,
      source: { tag: 'textbook', page: 867, bookRef: '图 4.24', note: '按原图重绘；每格 1 字节，阴影格为对齐填充' },
    },
    {
      kind: 'code',
      lang: 'c',
      caption: '教材 p867 的结构体数组 SDT',
      lines: [
        'struct SDT {',
        '    int    i;',
        '    short  si;',
        '    double d;',
        '    char   c;',
        '} sa[10];',
      ],
      source: { tag: 'textbook', page: 867 },
    },
    {
      kind: 'p',
      text: '如果按照图 4.25a 的方式在字段中插空，那么对于第一个元素 sa[0] 来说，能够保证每个成员的对齐要求，但是，因为 SDT 所占总长度为 17B，所以，对于 sa[1] 来说，其首地址就不是按 4 字节方式对齐，因而导致 sa[1] 中各成员不能满足对齐要求。若编译器遵循上述第③条规则，则在 SDT 结构体中最后一个成员的后面插入 3 字节空间，如图 4.25b 所示。此时，SDT 总长度变为 20B，即 sizeof(SDT) = 20，从而保证结构体数组中所有元素的首地址都是 4 的倍数。',
      source: { tag: 'textbook', page: 867, bookRef: '图 4.25' },
    },
    {
      kind: 'figure',
      id: 'fig-4-3-4-sdt',
      caption: '图 4.25 结构体 SDT 的存储分配情况（重绘）：a）最末不插空，总长 17B；b）按规则③在最后一个成员后插入 3 字节，总长 20B。',
      viewBox: '0 0 540 200',
      alt: '上下两条横向存储条。上条 a 标出偏移 0、4、6、8、16：i 占 0 到 3，si 占 4 到 5，偏移 6 到 7 是阴影填充，d 占 8 到 15，c 占 16，共 17 字节。下条 b 的前 17 字节与上条相同，之后还有 3 格阴影填充（偏移 17 到 19），共 20 字节。',
      svg: `<g font-size="12" fill="#6b7280" text-anchor="middle">
  <text x="30" y="22">0</text>
  <text x="126" y="22">4</text>
  <text x="174" y="22">6</text>
  <text x="222" y="22">8</text>
  <text x="414" y="22">16</text>
</g>
<g fill="#eff6ff" stroke="#2563eb" stroke-width="1.2">
  <rect x="30" y="30" width="96" height="40" />
  <rect x="126" y="30" width="48" height="40" />
  <rect x="222" y="30" width="192" height="40" />
  <rect x="414" y="30" width="24" height="40" />
</g>
<rect x="174" y="30" width="48" height="40" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.2" />
<g font-size="13" fill="#1f2937" text-anchor="middle">
  <text x="78" y="55">i</text>
  <text x="150" y="55">si</text>
  <text x="318" y="55">d</text>
  <text x="426" y="55">c</text>
</g>
<text x="234" y="92" font-size="13" fill="#6b7280" text-anchor="middle">a）最末不插空的情况：共 17 字节</text>
<g font-size="12" fill="#6b7280" text-anchor="middle">
  <text x="30" y="112">0</text>
  <text x="126" y="112">4</text>
  <text x="174" y="112">6</text>
  <text x="222" y="112">8</text>
  <text x="414" y="112">16</text>
</g>
<g fill="#eff6ff" stroke="#2563eb" stroke-width="1.2">
  <rect x="30" y="120" width="96" height="40" />
  <rect x="126" y="120" width="48" height="40" />
  <rect x="222" y="120" width="192" height="40" />
  <rect x="414" y="120" width="24" height="40" />
</g>
<rect x="174" y="120" width="48" height="40" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.2" />
<rect x="438" y="120" width="72" height="40" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.2" />
<g font-size="13" fill="#1f2937" text-anchor="middle">
  <text x="78" y="145">i</text>
  <text x="150" y="145">si</text>
  <text x="318" y="145">d</text>
  <text x="426" y="145">c</text>
</g>
<text x="270" y="182" font-size="13" fill="#6b7280" text-anchor="middle">b）最末插空的情况：共 20 字节，尾部插入 3 字节填充</text>`,
      source: { tag: 'textbook', page: 867, bookRef: '图 4.25', note: '按原图重绘；每格 1 字节，阴影格为对齐填充' },
    },
    {
      kind: 'algorithm',
      id: 'algo-struct-layout',
      label: '算法 4.3.4-1 按对齐规则计算结构体各成员偏移与总大小',
      input: '按声明顺序给出的成员列表（每个成员的类型与元素个数）、数据模型（i386 / amd64）、是否 packed、是否强制整体对齐。',
      output: '每个成员的偏移与前置填充字节数，以及整体大小、整体对齐、内部填充与尾部填充。',
      preconditions: [
        '成员名互不相同',
        '每个成员的大小与自然对齐由数据模型确定（i386：short 对齐 2，int / float / double / 指针对齐 4；amd64：long / double / 指针对齐 8）',
        '整体大小不超过实验支持的上限 4096 字节',
      ],
      invariant: '已排布成员的偏移都满足其对齐要求；offset 始终等于最后一个已排布成员的结束位置。',
      pseudocode: [
        '1  offset ← 0；internal ← 0；naturalAlign ← 1',
        '2  for 每个成员 m（按声明顺序）:',
        '3      size ← 模型给出的大小 × 元素个数',
        '4      align ← packed ? 1 : 模型给出的自然对齐',
        '5      pad ← alignUp(offset, align) − offset      // 规则②：内部插空',
        '6      offset ← offset + pad；internal ← internal + pad',
        '7      m.offset ← offset',
        '8      offset ← offset + size',
        '9      naturalAlign ← max(naturalAlign, 模型给出的自然对齐)',
        '10 align ← packed ? 1 : max(naturalAlign, 强制对齐)',
        '11 size ← alignUp(offset, align)                   // 规则③：尾部插空',
        '12 tail ← size − offset',
      ],
      correctness:
        '规则①让结构体首地址按最严格的成员对齐；规则②让每个成员落在满足其对齐要求的最小可用偏移上，于是任意成员都能按对齐方式访问；规则③把总长补齐到整体对齐的整数倍，于是结构体数组中每个元素的首地址都满足整体对齐，成员的对齐也就跟着成立。三条合起来正好覆盖「成员对齐」与「数组元素对齐」两件事。',
      complexity: 'O(n)，n 为成员个数；求最省空间顺序时，n ≤ 7 穷举全部 n! 个排列，n > 7 改用「按对齐降序」的启发式。',
      storage: 'O(n)，保存每个成员的偏移与前置填充。',
      python: [
        'def align_up(value, align):',
        '    return value if align <= 1 else -(-value // align) * align',
        '',
        'def struct_layout(members, packed=False):',
        '    # members: [(name, size, natural_align), ...]',
        '    offset = 0',
        '    internal = 0',
        '    natural = 1',
        '    placed = []',
        '    for name, size, natural_align in members:',
        '        align = 1 if packed else natural_align',
        '        pad = align_up(offset, align) - offset',
        '        offset += pad',
        '        internal += pad',
        '        placed.append((name, offset, pad))',
        '        offset += size',
        '        natural = max(natural, natural_align)',
        '    overall = 1 if packed else natural',
        '    total = align_up(offset, overall)',
        '    return placed, total, overall, internal, total - offset',
      ],
      lab: 'lab-4-3-4-sd',
      source: {
        tag: 'supplement',
        page: 866,
        note: '伪代码与 Python 为本站按教材 p866 的三条对齐规则整理，原书未给算法形式',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-3-4-sd',
        kind: 'layout-viewer',
        title: '结构体 SD：15 字节怎么变成 16 字节',
        question: '先预测 SD 的整体大小、整体对齐与四个成员的偏移，再逐个展开成员核对；重点看那 1 字节填充插在哪里、为什么不是插在末尾。',
        tasks: [
          '逐个展开成员，记录 i、si、c、d 的偏移与前置填充。',
          '核对整体大小 16、整体对齐 4、内部填充 1、尾部填充 0。',
          '切换到 packed（成员按 1 字节对齐），看整体大小变成多少、与图 4.24a 的 15 字节是否一致。',
          '把 d 移到 c 前面，看整体大小与填充怎么变；再点「采用最省空间的顺序」。',
        ],
        params: {
          kind: 'struct',
          members: [
            { name: 'i', type: 'int' },
            { name: 'si', type: 'short' },
            { name: 'c', type: 'char' },
            { name: 'd', type: 'double' },
          ],
          model: 'i386',
        },
        notes: [
          '成员定义取自教材 p866 的 struct SD；数据模型为 i386 System V：double 占 8 字节但只按 4 字节对齐。',
          '默认对齐下的结果是偏移 0 / 4 / 6 / 8、整体大小 16、整体对齐 4、内部填充 1、尾部填充 0，与教材图 4.24b 一致。',
          'packed 是契约外的扩展（等价于 __attribute__((packed))），把所有成员的对齐压成 1 字节；教材 4.3.4 没有讲 packed，这里只用来对照「不对齐」的情形。',
          '切换到 amd64 模型时 double 改为按 8 字节对齐，SD 的整体对齐与大小都会变；教材 p868 只给出 x86-64 的对齐原则，amd64 侧仅作对照。',
        ],
        source: {
          tag: 'textbook',
          page: 866,
          bookRef: 'struct SD 与图 4.24',
          note: '成员定义取自教材 p866；实验参数按 i386 System V 数据模型给出',
        },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-4-3-4-sdt',
        kind: 'layout-viewer',
        title: '结构体 SDT：尾部插空与 packed 的区别',
        question: '本实验的初始参数是 packed。请先读出整体大小，再取消 packed，看大小与尾部填充怎么变；并说明这两个数分别对应教材图 4.25 的哪一张。',
        tasks: [
          '在 packed 下记录 i、si、d、c 的偏移与整体大小。',
          '点「取消 packed」，记录整体大小、内部填充与尾部填充。',
          '对照教材：图 4.25a 的 17 字节与本实验 packed 下的数值相同吗？为什么？',
          '把 sa[10] 换算成数组总字节数，验证「每个元素首地址都是 4 的倍数」。',
        ],
        params: {
          kind: 'struct',
          members: [
            { name: 'i', type: 'int' },
            { name: 'si', type: 'short' },
            { name: 'd', type: 'double' },
            { name: 'c', type: 'char' },
          ],
          model: 'i386',
          packed: true,
        },
        notes: [
          '成员定义取自教材 p867 的 struct SDT；初始参数带 packed，用来与默认对齐直接对比。',
          '取消 packed 后得到的是教材图 4.25b 的结果：整体大小 20、内部填充 2、尾部填充 3。',
          '教材图 4.25a 的 17 字节是「按规则②内部插空、但不做规则③尾部插空」的假想情况；packed 是「所有成员按 1 字节对齐」，两者不是一回事，数值也不相同。',
          '本实验只算单个结构体的布局，数组 sa[10] 的总字节数需要自己用 sizeof(SDT) × 10 换算。',
        ],
        source: {
          tag: 'textbook',
          page: 867,
          bookRef: 'struct SDT 与图 4.25',
          note: '成员定义取自教材 p867；packed 为契约外扩展，仅用于对照',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-4-3-4-record',
      label: '例 4.11 结构体数组 record 的空间与成员偏移（教材 p867）',
      text: '假定 C 语言程序中定义了以下结构体数组。在对齐方式下该结构体数组 record 占用的存储空间为多少字节？每个成员的偏移量为多少？如何调整成员变量的顺序使 record 占用的空间最少？',
      steps: [
        '声明为 struct { char a; int b; char c; short d; } record[100];（教材 p867 原题）。',
        '逐成员排布：a 是 char，偏移 0，占 1 字节；下一个可用偏移是 1，而 b 要求 4 字节对齐，所以补 3 字节填充，b 放在偏移 4～7。',
        'c 是 char，偏移 8，占 1 字节；下一个可用偏移是 9，而 d 要求 2 字节对齐，所以补 1 字节填充，d 放在偏移 10～11。',
        '已用长度 12，整体对齐取成员自然对齐的最大值 max(1, 4, 1, 2) = 4，12 已是 4 的倍数，尾部不插空，所以 sizeof = 12B。',
        '数组共 100 个元素，record 共占用 100 × 12 = 1200B；为保证每个数组元素都能对齐存放，该数组的起始地址一定是 4 的倍数。',
        '成员 a、b、c、d 的偏移量分别为 0、4、8、10（教材 p867 给出的结论）。',
        '为了使 record 占用的空间最少，可以按照数据类型宽度从短到长（或从长到短）调整成员变量的声明顺序；教材给出的从短到长声明是 struct { char a; char c; short d; int b; } record[100];。',
        '调整后 a 在 0、c 在 1、d 在 2、b 在 4，已用长度 8，8 是 4 的倍数，每个数组元素占 8B，数组共占 800B，比原来节省 400B。',
      ],
      marks: [
        '偏移 10 之后没有尾部填充：12 已经是 4 的倍数，这一点与 SDT 的 17 → 20 不同。',
        '「从短到长」不是唯一答案，从长到短同样可以；关键是让宽度相近的成员相邻，减少中间插空。',
      ],
      source: { tag: 'textbook', page: 867, bookRef: '例 4.11' },
    },
    {
      kind: 'p',
      text: '与 IA-32 一样，x86-64 中各种类型数据也应遵循一定的对齐规则，而且对齐要求更加严格。因为 x86-64 中存储器的访问接口被设计成以 8B 或 16B 为单位进行存取，其对齐规则是，任何 K 字节宽的基本数据类型和指针类型数据的起始地址一定是 K 的倍数，所以 long 型、double 型数据和指针型变量都必须按 8 字节边界对齐，long double 型数据必须按 16 字节边界对齐。例如，在例 4.5 对应的 x86-64 汇编代码中，第 24 行中的汇编指示符“.align 8”用来指示 double 型常量 10 对应的只读存储区起始地址为 8 的倍数。具体的对齐规则可以参考 AMD64 System V ABI 手册。',
      source: { tag: 'textbook', page: 868 },
    },
    {
      kind: 'examFocus',
      title: '真题回链：结构体对齐与 sizeof',
      items: [
        '见到「sizeof(结构体)」或「画出各成员布局」→ 先列出每个成员的大小与对齐要求，再按三条规则排布 → 第一步写每个成员的（大小，对齐）。',
        '见到「结构体数组」→ 别漏规则③：总长要补齐到整体对齐的整数倍，否则从第二个元素起就全部不对齐。',
        '见到「反汇编里的比例因子或位移」→ 比例因子是 sizeof(元素类型)，位移量是成员偏移，用它们反推布局再核对自己算的结果。',
      ],
      intermediates: [
        '内部插空：把当前偏移向上取整到该成员的对齐要求，差值就是前置填充。',
        '尾部插空：把已用长度向上取整到整体对齐（= 各成员自然对齐的最大值），差值就是尾部填充。',
        '例：struct T { char c; int n; short s; float f; } → c 在 0、n 在 4～7、s 在 8～9、f 在 12～15，总长 16。',
      ],
      pitfalls: [
        '把成员大小直接相加当作 sizeof。',
        '只补内部填充，忘记尾部填充。',
        '把 i386 System V 下的 double 当成按 8 字节对齐（实际按 4 字节对齐）。',
        '把填充字节放到结构体末尾，而实际上需要补在两个成员之间。',
        '把「联合体成员的最大对齐」误当成整个结构体的对齐要求。',
      ],
      verify: [
        '成员大小之和 + 内部填充 + 尾部填充 = 整体大小。',
        '每个成员的偏移都应是其对齐要求的整数倍；整体大小应是整体对齐的整数倍。',
        '用反汇编里的位移操作数交叉核对成员偏移。',
      ],
      refs: ['pp-2017ji-Q4-2', 'pp-2021-Q2-2', 'pp-2023a-Q6-3'],
      source: {
        tag: 'exam',
        note: '题目 id 取自 ics-lab/src/content/papers/data/ 下的 pp-2017ji.ts、pp-2021.ts、pp-2023a.ts',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-4-x1',
        kind: 'choice',
        level: 1,
        prompt: '在 i386 System V 下，教材 p866 的 struct SD { int i; short si; char c; double d; } 的 sizeof 与成员 d 的偏移分别是？',
        options: [
          { label: 'A', text: '15 字节，d 的偏移是 7' },
          { label: 'B', text: '16 字节，d 的偏移是 8' },
          { label: 'C', text: '16 字节，d 的偏移是 7' },
          { label: 'D', text: '20 字节，d 的偏移是 8' },
        ],
        answer: 'B',
        hints: [
          'i386 System V 下 double 占 8 字节但只按 4 字节对齐。',
          '规则②：在字段 c 后插入一个空字节，使成员 d 的偏移从 8 开始。',
        ],
        solution: [
          'i 在偏移 0～3，si 在偏移 4～5，c 在偏移 6；下一个可用偏移是 7，而 d 要求 4 字节对齐，所以补 1 字节填充，d 放在偏移 8～15。',
          '已用长度 16，整体对齐 = max(4, 2, 1, 4) = 4，16 已是 4 的倍数，尾部不插空。',
          '所以 sizeof(SD) = 16，d 的偏移是 8。选 B。',
        ],
        keyStep: '内部插空使 d 落在偏移 8，整体大小 16',
        replay: { labId: 'lab-4-3-4-sd', step: 4 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-4-x2',
        kind: 'numeric',
        level: 2,
        prompt: '教材 p867 的 struct SDT { int i; short si; double d; char c; } 在对齐方式下的 sizeof 是多少字节？',
        answer: '20',
        accepted: ['20', '0x14'],
        unit: '字节',
        hints: [
          '先按规则②排 i、si、d、c，得到已用长度。',
          '再按规则③把总长补齐到整体对齐的整数倍。',
        ],
        solution: [
          'i 在偏移 0～3，si 在偏移 4～5；下一个可用偏移是 6，d 要求 4 字节对齐，补 2 字节填充，d 放在偏移 8～15。',
          'c 是 char，放在偏移 16，占 1 字节；已用长度 17。',
          '整体对齐 = max(4, 2, 4, 1) = 4，17 向上补齐到 20，尾部插入 3 字节。',
          '所以 sizeof(SDT) = 20 字节；这样 sa[10] 中每个元素的首地址都是 4 的倍数。',
        ],
        keyStep: '尾部插空把 17 补齐到 20',
        replay: { labId: 'lab-4-3-4-sdt', step: 4, init: { packed: false } },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-4-x3',
        kind: 'numeric',
        level: 2,
        prompt: '教材例 4.11 的 struct { char a; int b; char c; short d; } record[100]; 在对齐方式下，数组 record 共占用多少字节？',
        answer: '1200',
        accepted: ['1200'],
        unit: '字节',
        hints: [
          '先算单个元素的大小：a 在 0、b 在 4、c 在 8、d 在 10。',
          '再判断已用长度是否已经是整体对齐的整数倍，最后乘以元素个数 100。',
        ],
        solution: [
          'a 偏移 0 占 1 字节；b 要求 4 字节对齐，补 3 字节后放在偏移 4～7。',
          'c 偏移 8 占 1 字节；d 要求 2 字节对齐，补 1 字节后放在偏移 10～11。',
          '已用长度 12，整体对齐 4，12 已是 4 的倍数，尾部不插空，单个元素 12 字节。',
          'record 共 100 个元素，1200 字节。',
        ],
        keyStep: '单个元素 12 字节 × 100 = 1200 字节',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-4-3-4-x4',
        kind: 'choice',
        level: 3,
        prompt: '把例 4.11 的成员按数据类型宽度从短到长重新声明为 struct { char a; char c; short d; int b; } record[100]; 之后，每个数组元素与整个数组占用的字节数分别是？',
        options: [
          { label: 'A', text: '8 字节与 800 字节' },
          { label: 'B', text: '8 字节与 1200 字节' },
          { label: 'C', text: '11 字节与 1100 字节' },
          { label: 'D', text: '12 字节与 1200 字节' },
        ],
        answer: 'A',
        hints: [
          '重排后 a、c、d、b 依次占 1、1、2、4 字节。',
          '注意 d 要求 2 字节对齐，b 要求 4 字节对齐。',
        ],
        solution: [
          'a 在偏移 0，c 在偏移 1；下一个可用偏移 2 正好满足 d 的 2 字节对齐，d 在偏移 2～3。',
          '下一个可用偏移 4 正好满足 b 的 4 字节对齐，b 在偏移 4～7；已用长度 8。',
          '整体对齐 4，8 已是 4 的倍数，尾部不插空，单个元素 8 字节。',
          '数组共 100 个元素，800 字节，比原来的 1200 字节节省 400 字节。选 A。',
        ],
        keyStep: '从短到长重排后单个元素 8 字节',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-4-3-4-c1',
          front: 'i386 System V ABI 对结构体的三条对齐规则是什么？',
          back: '①整个结构体变量的对齐方式与其中对齐方式最严格的成员相同；②每个成员在满足其对齐方式的前提下取最小的可用位置作为偏移量（可能内部插空）；③结构体大小应为对齐边界长度的整数倍（可能尾部插空）。前两条保证任意成员都能按对齐方式访问，第三条保证结构体数组中每个元素都能对齐。',
          oneLine: '整体对齐取最严格成员，成员取最小可用偏移，总长补齐到整体对齐。',
          tags: ['4.3.4', '对齐规则'],
          source: { tag: 'textbook', page: 866 },
        },
        {
          id: 'u-4-3-4-c2',
          front: 'Windows 与 i386 System V ABI 的基本类型对齐策略有什么差别？',
          back: 'Windows 要求各基本类型按其长度对齐：int 4、short 2、double 与 long long 8、float 4、char 无须对齐，此时所有基本类型都只需访存一次。i386 System V ABI 更宽松：short 按 2，int、float、double 和指针都按 4，于是 double 可能需要两次访存。',
          oneLine: 'Windows 按长度对齐；i386 System V 里 double 只按 4 字节对齐。',
          tags: ['4.3.4', 'ABI'],
          source: { tag: 'textbook', page: 866 },
        },
        {
          id: 'u-4-3-4-c3',
          front: 'struct SD { int i; short si; char c; double d; } 在对齐方式下各成员偏移与整体大小是多少？',
          back: 'i 在 0、si 在 4、c 在 6、d 在 8，整体大小 16 字节、整体对齐 4 字节、内部填充 1 字节。不对齐时是 15 字节、d 的偏移是 7，d 就不满足对齐要求。',
          oneLine: 'c 之后补 1 字节让 d 落到偏移 8，总长 16。',
          tags: ['4.3.4', '例题'],
          source: { tag: 'textbook', page: 866 },
        },
        {
          id: 'u-4-3-4-c4',
          front: '为什么需要尾部插空（规则③）？',
          back: '若只做内部插空，SDT 总长是 17B，sa[0] 的成员虽然都对齐，但 sa[1] 的首地址就不是 4 的倍数，sa[1] 中各成员都不能满足对齐要求。在最后一个成员后插入 3 字节使 sizeof(SDT) = 20，才能保证结构体数组中所有元素的首地址都是 4 的倍数。',
          oneLine: '尾部插空是为了让结构体数组的每个元素都能对齐。',
          tags: ['4.3.4', '尾部插空'],
          source: { tag: 'textbook', page: 867 },
        },
      ],
    },
  ],
};

export default content;
