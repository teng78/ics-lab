import type { UnitContent } from '../types';

/**
 * 6.2.5 存储器芯片的扩展（教材 PDF p1259–p1261）。
 * 图 6.12（p1260）与图 6.13（p1261）按页图重绘；重复的芯片框、位标号与行缓冲格
 * 由下方的小函数按页图中的左右次序生成，数值逐项对照。
 */
const chipX = (i: number) => 140 + (7 - i) * 48;
const chipY = (i: number) => 180 - (7 - i) * 16;

const FIG_6_12_CHIPS = Array.from({ length: 8 }, (_, i) => {
  const x = chipX(i);
  const y = chipY(i);
  return [
    `<rect x="${x}" y="${y}" width="200" height="115" fill="#ffffff" stroke="#0e7490" stroke-width="1.5"/>`,
    `<text x="${x + 8}" y="${y + 14}" font-size="11" fill="#0f172a">DRAM${i}</text>`,
  ].join('');
}).join('');

const FIG_6_12_ROWCOL = Array.from({ length: 8 }, (_, i) => {
  const x = chipX(i) + 20;
  return `<line x1="${x}" y1="42" x2="${x}" y2="${chipY(i)}" stroke="#0e7490" stroke-width="1.5" marker-end="url(#a612)"/>`;
}).join('');

const FIG_6_12_DATA = Array.from({ length: 8 }, (_, i) => {
  const sx = chipX(i) + 188;
  const sy = chipY(i) + 55;
  const cx = sx + 6;
  const lo = i * 8;
  const hi = lo + 7;
  return [
    `<rect x="${sx}" y="${sy}" width="12" height="12" fill="#dbeafe" stroke="#0e7490" stroke-width="1.2"/>`,
    `<line x1="${cx}" y1="${sy + 12}" x2="${cx}" y2="336" stroke="#0e7490" stroke-width="1.5" marker-end="url(#a612)"/>`,
    `<text x="${cx}" y="318" text-anchor="middle" font-size="9" fill="#0f172a">位</text>`,
    `<text x="${cx}" y="329" text-anchor="middle" font-size="9" fill="#0f172a">${lo}~${hi}</text>`,
  ].join('');
}).join('');

const FIG_6_12_BAR = Array.from({ length: 8 }, (_, k) => {
  const x0 = 180 + k * 56;
  const x1 = x0 + 56;
  const hi = 63 - k * 8;
  const lo = hi - 7;
  return [
    `<line x1="${x0}" y1="356" x2="${x0}" y2="370" stroke="#0e7490" stroke-width="1"/>`,
    `<text x="${x0 + 3}" y="351" font-size="9" fill="#0f172a">${hi}</text>`,
    `<text x="${x1 - 3}" y="351" text-anchor="end" font-size="9" fill="#0f172a">${lo}</text>`,
  ].join('');
}).join('');

const FIG_6_12_SVG = [
  '<defs><marker id="a612" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#0e7490"/></marker></defs>',
  '<text x="18" y="195" font-size="12" fill="#0f172a">地址 A</text>',
  '<line x1="62" y1="190" x2="106" y2="190" stroke="#0e7490" stroke-width="3" marker-end="url(#a612)"/>',
  '<path d="M84 196 L84 375 L136 375" fill="none" stroke="#0e7490" stroke-width="1.2" marker-end="url(#a612)"/>',
  '<rect x="110" y="55" width="580" height="250" fill="#f8fafc" stroke="#0e7490" stroke-width="1.5"/>',
  FIG_6_12_CHIPS,
  '<line x1="150" y1="210" x2="330" y2="210" stroke="#0e7490" stroke-width="1.2" marker-start="url(#a612)" marker-end="url(#a612)"/>',
  '<line x1="165" y1="218" x2="165" y2="288" stroke="#0e7490" stroke-width="1.2" marker-start="url(#a612)" marker-end="url(#a612)"/>',
  '<text x="250" y="243" text-anchor="middle" font-size="12" fill="#0f172a">4096 行</text>',
  '<text x="250" y="259" text-anchor="middle" font-size="12" fill="#0f172a">4096 列</text>',
  '<line x1="120" y1="42" x2="676" y2="42" stroke="#0e7490" stroke-width="1.5"/>',
  '<text x="400" y="34" text-anchor="middle" font-size="12" fill="#0f172a">（行地址 i，列地址 j）</text>',
  FIG_6_12_ROWCOL,
  FIG_6_12_DATA,
  '<rect x="140" y="340" width="550" height="70" fill="#f8fafc" stroke="#0e7490" stroke-width="1.5"/>',
  '<text x="698" y="380" font-size="11" fill="#0f172a">主存控制器</text>',
  '<rect x="180" y="356" width="448" height="14" fill="#dbeafe" stroke="#0e7490" stroke-width="1.2"/>',
  FIG_6_12_BAR,
  '<text x="404" y="392" text-anchor="middle" font-size="11" fill="#0f172a">主存储器地址 A 处的 64 位数据</text>',
  '<line x1="404" y1="412" x2="404" y2="440" stroke="#0e7490" stroke-width="4" marker-end="url(#a612)"/>',
  '<text x="432" y="432" font-size="12" fill="#0f172a">64 位双字</text>',
].join('');

const FIG_6_13_SVG = [
  '<defs><marker id="a613" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#0e7490"/></marker></defs>',
  '<rect x="20" y="110" width="90" height="80" fill="#ffffff" stroke="#0e7490" stroke-width="1.5"/>',
  '<text x="65" y="155" text-anchor="middle" font-size="13" fill="#0f172a">CPU</text>',
  '<line x1="114" y1="150" x2="176" y2="150" stroke="#0e7490" stroke-width="2" marker-start="url(#a613)" marker-end="url(#a613)"/>',
  '<rect x="180" y="60" width="110" height="180" fill="#ffffff" stroke="#0e7490" stroke-width="1.5"/>',
  '<text x="235" y="155" text-anchor="middle" font-size="13" fill="#0f172a">主存控制器</text>',
  '<line x1="292" y1="110" x2="378" y2="110" stroke="#0e7490" stroke-width="2" marker-end="url(#a613)"/>',
  '<line x1="336" y1="104" x2="336" y2="116" stroke="#0e7490" stroke-width="1.5"/>',
  '<text x="330" y="100" text-anchor="middle" font-size="12" fill="#0f172a">2</text>',
  '<text x="330" y="130" text-anchor="middle" font-size="12" fill="#0f172a">地址</text>',
  '<line x1="292" y1="215" x2="378" y2="215" stroke="#0e7490" stroke-width="2" marker-start="url(#a613)" marker-end="url(#a613)"/>',
  '<line x1="336" y1="209" x2="336" y2="221" stroke="#0e7490" stroke-width="1.5"/>',
  '<text x="330" y="205" text-anchor="middle" font-size="12" fill="#0f172a">8</text>',
  '<text x="330" y="235" text-anchor="middle" font-size="12" fill="#0f172a">数据</text>',
  '<rect x="385" y="30" width="300" height="320" fill="#f8fafc" stroke="#0e7490" stroke-width="1.2" stroke-dasharray="4 3"/>',
  '<text x="390" y="22" font-size="13" fill="#0f172a">16×8 位 DRAM 芯片</text>',
  '<text x="560" y="50" text-anchor="middle" font-size="12" fill="#0f172a">列</text>',
  '<text x="425" y="175" text-anchor="middle" font-size="12" fill="#0f172a">行</text>',
  '<rect x="460" y="70" width="200" height="200" fill="#ffffff" stroke="#0e7490" stroke-width="1.5"/>',
  '<rect x="510" y="170" width="50" height="50" fill="#dbeafe" stroke="#0e7490" stroke-width="1"/>',
  '<line x1="510" y1="70" x2="510" y2="270" stroke="#0e7490" stroke-width="1"/>',
  '<line x1="560" y1="70" x2="560" y2="270" stroke="#0e7490" stroke-width="1"/>',
  '<line x1="610" y1="70" x2="610" y2="270" stroke="#0e7490" stroke-width="1"/>',
  '<line x1="460" y1="120" x2="660" y2="120" stroke="#0e7490" stroke-width="1"/>',
  '<line x1="460" y1="170" x2="660" y2="170" stroke="#0e7490" stroke-width="1"/>',
  '<line x1="460" y1="220" x2="660" y2="220" stroke="#0e7490" stroke-width="1"/>',
  '<text x="485" y="62" text-anchor="middle" font-size="12" fill="#0f172a">0</text>',
  '<text x="535" y="62" text-anchor="middle" font-size="12" fill="#0f172a">1</text>',
  '<text x="585" y="62" text-anchor="middle" font-size="12" fill="#0f172a">2</text>',
  '<text x="635" y="62" text-anchor="middle" font-size="12" fill="#0f172a">3</text>',
  '<text x="448" y="99" text-anchor="middle" font-size="12" fill="#0f172a">0</text>',
  '<text x="448" y="149" text-anchor="middle" font-size="12" fill="#0f172a">1</text>',
  '<text x="448" y="199" text-anchor="middle" font-size="12" fill="#0f172a">2</text>',
  '<text x="448" y="249" text-anchor="middle" font-size="12" fill="#0f172a">3</text>',
  '<line x1="700" y1="195" x2="565" y2="195" stroke="#0e7490" stroke-width="1.5" marker-end="url(#a613)"/>',
  '<text x="706" y="199" font-size="13" fill="#0f172a">(2, 1)</text>',
  '<rect x="460" y="288" width="200" height="28" fill="#ffffff" stroke="#0e7490" stroke-width="1.5"/>',
  '<line x1="510" y1="288" x2="510" y2="316" stroke="#0e7490" stroke-width="1"/>',
  '<line x1="560" y1="288" x2="560" y2="316" stroke="#0e7490" stroke-width="1"/>',
  '<line x1="610" y1="288" x2="610" y2="316" stroke="#0e7490" stroke-width="1"/>',
  '<text x="560" y="336" text-anchor="middle" font-size="12" fill="#0f172a">行缓冲</text>',
].join('');

const content: UnitContent = {
  unitId: 'u-6-2-5',
  contentVersion: 1,
  opening: '用 16K × 4 位芯片组成 64K × 8 位存储器，扩展位宽和扩展字数各需要几片？地址线怎样分配？',
  source: { tag: 'textbook', page: 1259, bookRef: '6.2.5 存储器芯片的扩展' },
  requires: ['u-6-2-2', 'u-6-2-4'],
  terms: [
    { zh: '位扩展', en: 'bit expansion', aliases: ['位方向扩展'] },
    { zh: '字扩展', en: 'word expansion', aliases: ['字方向扩展', '容量扩充'] },
    { zh: '字、位同时扩展', en: 'word and bit expansion' },
    { zh: '地址译码器', en: 'address decoder' },
    { zh: '片选信号', en: 'chip select', aliases: ['片选', 'CS'] },
    { zh: '存储阵列', en: 'memory array', aliases: ['存储矩阵'] },
    { zh: '位平面', en: 'bit plane' },
    { zh: '行地址', en: 'row address', aliases: ['行地址选通信号', 'RAS'] },
    { zh: '列地址', en: 'column address', aliases: ['列地址选通信号', 'CAS'] },
    { zh: '行缓冲', en: 'row buffer' },
    { zh: '地址引脚复用', en: 'address pin multiplexing', aliases: ['行列地址复用'] },
    { zh: '突发传输', en: 'burst transfer' },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '判据先比字长：目标字长 ÷ 芯片字长 = 位扩展倍数（字长不够才做位扩展）。再比字数：目标字数 ÷ 芯片字数 = 字扩展倍数（容量不够才做字扩展）。芯片总数 = 两个倍数相乘。',
        '位扩展：用若干片字长较短的芯片构成给定字长的存储器。8 片 4096×1 位 → 4K×8 位，位方向扩 8 倍、字方向不扩；存储器总线上的地址线及读写控制线连接到各存储器芯片。',
        '字扩展：容量的扩充，字长不变。16K×8 位芯片字方向扩 4 倍 → 64K×8 位；地址分两部分，高位经地址译码器生成片选信号，低位连同读写控制线和数据线经存储器总线连到各芯片。',
        '字、位同时扩展：容量和字长都不满足时。16K×4 位芯片字方向扩 4 倍、位方向扩 2 倍 → 64K×8 位。',
        '图 6.12：8 个 16M×8 位 DRAM 芯片构成 128 MB 内存条；每片有 4096×4096×8 位存储阵列，行、列地址各 12 位，8 个位平面；8 片同时读出 64 位（位 0~7 到 56~63）。',
        '易错：位扩展不需要片选（各片同时选中、同时读写），片选是字扩展才需要的。',
        '易错：数据不对齐会降低性能。int 型数据起始地址为 6 时，4 个字节落在第 6、7、8、9 四个主存单元，后两个单元的列地址比前两个大 1，主存控制器要分两次访问芯片；起始地址是 4 的倍数时只需一次。',
        '芯片内部：$2^n \\times b$ 位芯片的存储阵列是 r 行 × c 列，$2^n = r \\times c$，芯片内地址位数 n，行地址位数 $\\log_2 r$、列地址位数 $\\log_2 c$，n 位地址中高位是行地址、低位是列地址。',
        '易错：8K×8 位芯片的存储阵列是 $2^6$ 行 × $2^7$ 列（r ≤ c 且 |r−c| 最小），所以 13 位地址 A12…A0 中行地址是 A12…A7（高 6 位），列地址是 A6…A0（低 7 位）。',
      ],
      source: { tag: 'textbook', page: 1259, bookRef: '6.2.5 存储器芯片的扩展' },
    },
    {
      kind: 'p',
      text: '若干个存储器芯片构成一个容量更大的存储器时，需要在字方向和位方向上进行扩展。判断顺序固定：先看字长够不够（位扩展），再看字数够不够（字扩展），两者都不够就同时扩展。',
      source: { tag: 'textbook', page: 1259 },
    },
    {
      kind: 'definition',
      id: 'def-bit-expansion',
      label: '定义 6.2.5-1 位扩展',
      text: '用若干片字长较短的存储器芯片构成给定字长的存储器时，需要进行位扩展。例如，用 8 片 4096×1 位的芯片构成 4K×8 位的存储器，需要在位方向上扩展 8 倍，而字方向上无须扩展。进行位扩展时，存储器总线上的地址线及读写控制线连接到各存储器芯片。',
      counterexample: '位扩展不改变字数：8 片 4096×1 位拼出的仍是 4K 个存储字，只是每个字从 1 位变成 8 位。若题目问「4K×8 位再扩成 16K×8 位」，那是字扩展，不是位扩展。',
      source: { tag: 'textbook', page: 1259 },
    },
    {
      kind: 'definition',
      id: 'def-word-expansion',
      label: '定义 6.2.5-2 字扩展',
      text: '字扩展是容量的扩充，字长不变。例如，用 16K×8 位的存储器芯片在字方向上扩展 4 倍，可构成一个 64K×8 位的存储器。进行字扩展时，地址需要分两部分处理，高位部分用于通过地址译码器生成存储芯片的片选信号，低位部分则连同读写控制线和数据线通过存储器总线连接到各存储器芯片。',
      counterexample: '字扩展不改变字长：16K×8 位芯片字方向扩 4 倍得到的是 64K×8 位，不是 64K×32 位。若字长也要变，就变成字、位同时扩展。',
      source: { tag: 'textbook', page: 1260 },
    },
    {
      kind: 'p',
      text: '当芯片在容量和字长都不满足存储器要求的情况下，需要对字和位同时扩展。例如，用 16K×4 位的存储器芯片在字方向上扩展 4 倍、位方向上扩展 2 倍，可构成一个 64K×8 位的存储器。',
      source: { tag: 'textbook', page: 1260 },
    },
    {
      kind: 'table',
      caption: '表 6.2.5-1 三种扩展方式对照',
      head: ['扩展方式', '教材例子', '地址线怎么处理', '读写控制线与数据线', '要不要片选'],
      rows: [
        [
          '位扩展',
          '8 片 4096×1 位 → 4K×8 位（位方向 8 倍，字方向不扩）',
          '存储器总线上的地址线直接连到各存储器芯片',
          '读写控制线连到各芯片；数据线各位分别接各片的字',
          '不需要（各片同时选中、同时读写）',
        ],
        [
          '字扩展',
          '16K×8 位芯片字方向扩 4 倍 → 64K×8 位',
          '高位经地址译码器生成片选信号，低位连到各芯片',
          '低位地址连同读写控制线和数据线经存储器总线连到各芯片',
          '需要（由地址高位译码）',
        ],
        [
          '字、位同时扩展',
          '16K×4 位芯片字方向扩 4 倍、位方向扩 2 倍 → 64K×8 位',
          '同字扩展：高位译码片选，低位连各芯片',
          '同字扩展',
          '需要',
        ],
      ],
      note: '「要不要片选」一列由教材两句接线说明归纳：位扩展时地址线及读写控制线直接连到各芯片，字扩展时高位要经地址译码器生成片选信号。',
      source: { tag: 'textbook', page: 1259, note: '三种扩展的定义与例子取自教材 p1259–p1260' },
    },
    {
      kind: 'algorithm',
      id: 'algo-expansion-plan',
      label: '算法 6.2.5-1 由目标规格与芯片规格求扩展方案与地址分解',
      input: '目标模块的存储字个数 W、每个存储字的位数 b；芯片的容量（字节）、字长 b′（位）、片内地址位数 n；待分解的字节地址 A。',
      output: '位扩展倍数、字扩展倍数、芯片总数、片选位数；A 对应的组号、芯片内字地址、行地址与列地址。',
      preconditions: [
        'b 是 8 的整数倍（模块按字节编址，字长不足整字节时无法定位字节）',
        'b 是 b′ 的整数倍（否则位扩展不成整倍数）',
        '芯片字数 = 芯片容量 × 8 ÷ b′ 恰好等于 2 的 n 次幂',
        'W 是芯片字数的整数倍（否则字扩展不成整倍数）',
        'A 落在 0 到 W × b ÷ 8 − 1 之间',
      ],
      invariant: '芯片总数 × 芯片容量（字节）恒等于目标容量 W × b ÷ 8；芯片内字地址始终落在 [0, 芯片字数) 内。',
      pseudocode: [
        '1  bitExpansion  ← b ÷ b′',
        '2  chipWords     ← 芯片容量 × 8 ÷ b′',
        '3  wordExpansion ← W ÷ chipWords',
        '4  chipCount     ← bitExpansion × wordExpansion',
        '5  if wordExpansion 是 2 的幂:',
        '6      bankBits ← log2(wordExpansion)',
        '7  else:',
        '8      bankBits ← 无（片选不能直接由地址位译码得到，需额外译码逻辑）',
        '9  bytesPerWord  ← b ÷ 8',
        '10 wordAddr      ← A ÷ bytesPerWord',
        '11 byteOffset    ← A mod bytesPerWord',
        '12 bankIndex     ← wordAddr ÷ chipWords',
        '13 chipWordAddr  ← wordAddr mod chipWords',
        '14 rowBits       ← ⌈n ÷ 2⌉',
        '15 colBits       ← n − rowBits',
        '16 rowIndex      ← chipWordAddr ÷ 2^colBits',
        '17 colIndex      ← chipWordAddr mod 2^colBits',
      ],
      correctness:
        '第 1–4 行就是教材 p1259–p1260 三种扩展的定义；第 9–13 行把字节地址先换成模块内字地址，再按芯片字数切成「组号 + 芯片内字地址」，对应字扩展时「高位经地址译码器生成片选、低位连到各芯片」；第 14–17 行对应教材 p1260「n 位地址中高位部分为行地址，低位部分为列地址」。',
      complexity: 'O(1)：只有常数次整除与取模。',
      storage: 'O(1)：不需要额外存储。',
      python: [
        'def expansion(target_words, target_bits, chip_bytes, chip_bits, pins, addr):',
        '    assert target_bits % chip_bits == 0',
        '    chip_words = chip_bytes * 8 // chip_bits',
        '    assert chip_words == 2 ** pins',
        '    assert target_words % chip_words == 0',
        '    bit_exp = target_bits // chip_bits',
        '    word_exp = target_words // chip_words',
        '    bytes_per_word = target_bits // 8',
        '    word_addr = addr // bytes_per_word',
        '    byte_offset = addr % bytes_per_word',
        '    bank = word_addr // chip_words',
        '    chip_word = word_addr % chip_words',
        '    row_bits = -(-pins // 2)',
        '    col_bits = pins - row_bits',
        '    return {',
        '        "bitExpansion": bit_exp,',
        '        "wordExpansion": word_exp,',
        '        "chipCount": bit_exp * word_exp,',
        '        "bank": bank,',
        '        "chipWordAddr": chip_word,',
        '        "row": chip_word // 2 ** col_bits,',
        '        "col": chip_word % 2 ** col_bits,',
        '        "byteOffset": byte_offset,',
        '    }',
      ],
      lab: 'lab-6-2-5-expansion',
      source: {
        tag: 'supplement',
        page: 1259,
        note: '伪代码与 Python 为本站按教材 p1259–p1261 的三种扩展定义与行列地址划分整理，原书未给算法形式',
      },
    },
    {
      kind: 'figure',
      id: 'fig-6-12',
      caption:
        '图 6.12 8 个 16M×8 位 DRAM 芯片构成的 128 MB 内存条（按教材 p1260 页图重绘）：8 片芯片自左下（DRAM7）向右上（DRAM0）叠放，每片有一个小方块引出数据；上方一条标「（行地址 i，列地址 j）」的横线向每片各发一条向下箭头；8 片的数据线向下进入主存控制器，从左到右依次标位 56~63、48~55、40~47、32~39、24~31、16~23、8~15、0~7；主存控制器里是一条标 63 56 55 48 47 40 39 32 31 24 23 16 15 8 7 0 的 64 位数据条，下方标「主存储器地址 A 处的 64 位数据」，再向下输出一个 64 位双字。最左侧的「地址 A」既进入内存条，也沿外侧折线进入主存控制器。',
      svg: FIG_6_12_SVG,
      viewBox: '0 0 760 450',
      alt: '左侧有文字「地址 A」和一个向右的粗箭头，指向一个大矩形（内存条）。大矩形内是八个互相错开叠放的芯片矩形，最前面左下角的一片标 DRAM7、最后面右上角的一片标 DRAM0；DRAM7 内部画着一条水平双向箭头和一条竖直双向箭头，中间写着「4096 行」「4096 列」。大矩形上方有一条横线，线上标「（行地址 i，列地址 j）」，横线向下发出八条箭头分别落到每片芯片的上边缘。每片芯片右侧有一个涂色小方块，各引出一条竖直向下的箭头穿出大矩形，自左向右在箭头旁标「位 56~63」「位 48~55」「位 40~47」「位 32~39」「位 24~31」「位 16~23」「位 8~15」「位 0~7」，八个箭头一起落进下方的「主存控制器」矩形。主存控制器矩形内有一条被分成八段的横条，每段两端标着 63 56、55 48、47 40、39 32、31 24、23 16、15 8、7 0，横条下方写着「主存储器地址 A 处的 64 位数据」。主存控制器矩形下方有一个向下的粗箭头，旁标「64 位双字」。地址 A 的箭头另有一条折线沿大矩形外侧向下再向右接进主存控制器矩形。',
      source: { tag: 'textbook', page: 1260, bookRef: '图 6.12' },
    },
    {
      kind: 'p',
      text: '内存条通过存储器总线连接到主存控制器，CPU 通过主存控制器对内存条中的 DRAM 芯片进行读写。CPU 读写的存储单元地址通过系统总线送到主存控制器，然后由主存控制器将存储单元地址转换为 DRAM 芯片的行地址 i 和列地址 j，分别在行地址选通信号和列地址选通信号的控制下，通过 DRAM 芯片的地址引脚，分时送到 DRAM 芯片内部的行地址译码器和列地址译码器，以选择坐标（i，j）处的 8 位数据同时读写，8 个芯片可同时读取 64 位，通过存储器总线将 64 位数据返回给主存控制器，再由主存控制器通过系统总线将该数据返回给 CPU。',
      source: { tag: 'textbook', page: 1260 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '不对齐访问为什么会变慢',
      text: '在图 6.12 所示的存储器结构中，同时读出的 64 位数据在所有存储器芯片中具有相同的行地址和列地址。因此，若程序访问的数据不对齐，则会降低 CPU 访问存储器的性能。例如，假设程序访问的一个 int 型数据起始地址为 6，则 4 个字节分别在第 6、第 7、第 8、第 9 这 4 个主存单元中：若系统总线或主存控制器不支持不对齐访问，则 CPU 需要分两次访问存储器；即使系统总线和主存控制器都支持不对齐访问，但由于后两个存储单元的列地址比前两个存储单元的列地址大 1，因此主存控制器也需要分两次访问存储器芯片。若 int 型数据地址对齐，即起始地址是 4 的倍数，则 CPU 只要访问一次主存控制器，主存控制器也只要访问一次存储器芯片。',
      source: { tag: 'textbook', page: 1260 },
    },
    {
      kind: 'p',
      text: '若一个 $2^n \\times b$ 位 DRAM 芯片的存储阵列是 r 行 × c 列，则该芯片容量为 $2^n \\times b$ 位且 $2^n = r \\times c$，芯片内的地址位数为 n，其中行地址位数为 $\\log_2 r$，列地址位数为 $\\log_2 c$，n 位地址中高位部分为行地址，低位部分为列地址。为提高 DRAM 芯片的性价比，通常设置 r 和 c 满足 r ≤ c 且 |r−c| 最小。例如，对于 8K×8 位 DRAM 芯片，其存储阵列设置为 $2^6$ 行 × $2^7$ 列，因此行地址和列地址的位数分别为 6 位和 7 位，13 位芯片内地址 A12 A11 … A1 A0 中，行地址为 A12 A11 … A7，列地址为 A6 … A1 A0。',
      source: { tag: 'textbook', page: 1260 },
    },
    {
      kind: 'formula',
      tex: '2^n = r \\times c,\\quad \\text{行地址位数} = \\log_2 r,\\quad \\text{列地址位数} = \\log_2 c',
      label: '芯片存储阵列与行列地址位数',
      source: { tag: 'textbook', page: 1260 },
    },
    {
      kind: 'definition',
      id: 'def-row-buffer',
      label: '定义 6.2.5-3 DRAM 芯片内部结构与行缓冲',
      text: '图 6.13 是 DRAM 芯片内部结构示意图。假定芯片容量为 16×8 位，按字节编址，则存储阵列为 4 行 × 4 列，芯片地址引脚采用复用方式，故仅需 2 根地址引脚，在 RAS 和 CAS 的控制下分时传送 2 位行地址和 2 位列地址。每个地址中有 8 位数据同时读写，故需 8 根数据引脚。每个芯片内部有一个行缓冲（row buffer），用来缓存当前选中行中每一列数据。',
      counterexample: '16×8 位芯片按字节编址有 16 个地址，但地址引脚不是 4 根：行列复用后只要 2 根，RAS 有效时送 2 位行地址、CAS 有效时送 2 位列地址。数据引脚则是 8 根，不是 1 根——一个地址里的 8 位是同时读写的。',
      figure: {
        id: 'fig-6-13',
        caption:
          '图 6.13 DRAM 芯片内部结构示意图（按教材 p1261 页图重绘）：CPU 与主存控制器之间是双向箭头；主存控制器向芯片送 2 位地址（单向箭头，标「2 地址」），与芯片之间有 8 位数据双向箭头（标「8 数据」）；虚线框「16×8 位 DRAM 芯片」内是一个 4 行 × 4 列的存储阵列（列号 0–3 在上、行号 0–3 在左），坐标（2，1）那一格涂色并有箭头指入；阵列下方是一条被分成四格的行缓冲。',
        svg: FIG_6_13_SVG,
        viewBox: '0 0 760 360',
        alt: '最左边是标「CPU」的方框，一条左右双向箭头连到标「主存控制器」的竖长方框。主存控制器右上有一条向右的单向箭头，箭头上方标「2」、下方标「地址」，中间有一个短竖线；右下有一条左右双向箭头，上方标「8」、下方标「数据」，中间也有一个短竖线。右边是一个虚线框，框左上角写着「16×8 位 DRAM 芯片」。框内上方是「列」字，下面一行数字 0、1、2、3；左侧是「行」字，下面一列数字 0、1、2、3；中间是一个四行四列的方格阵列，第 2 行第 1 列那一格涂成浅色。阵列下方有一条被竖线分成四格的长条，长条下面写着「行缓冲」。方格阵列右侧有一条从右向左的箭头指向涂色那一格，箭头右端标「(2, 1)」。',
      },
      source: { tag: 'textbook', page: 1261, bookRef: '图 6.13' },
    },
    {
      kind: 'p',
      text: '在如图 6.13 所示的 DRAM 芯片中，读取芯片内地址为 9（1001B）处数据的过程如下：首先，主存控制器根据 CPU 送来的主存地址生成片选信号，以选中该芯片；其次，在行选通信号 RAS 有效时，将行地址 2（10B）送到行译码器，以选中第 2 行，此时，第 2 行数据被送到芯片内的行缓冲中；最后，主存控制器在列选通信号 CAS 有效时，将列地址 1（01B）送到列译码器以选中第 1 列，此时，将行缓冲中第 1 列的 8 位数据送到数据线，再由主存控制器将这 8 位数据继续向 CPU 传送。',
      source: { tag: 'textbook', page: 1261 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-2-5-expansion',
        kind: 'dram',
        title: '用 16K×4 位芯片凑出 64K×8 位：位扩展、字扩展与地址分解',
        question:
          '目标模块是 64K 字 × 8 位（64 KB），芯片是 16K×4 位。先自己预测：位扩展几倍、字扩展几倍、一共几片？字节地址 0xC3A5 落在第几组？行地址、列地址各是多少？再逐步展开推导并提交预测。',
        tasks: [
          '第 1 步：目标模块 64K 字 × 8 位，容量是多少字节？',
          '第 2 步：芯片 16K×4 位，芯片字数是多少？14 位片内地址分成行、列后各占几位？复用后需要几根地址引脚？',
          '第 3 步：位扩展倍数 = 8 ÷ 4 = 2，这两片之间要不要片选？',
          '第 4 步：字扩展倍数 = 65536 ÷ 16384 = 4，片选由高几位地址译码得到？',
          '第 5 步：芯片总数 = 2 × 4 = 8 片，容量核对是否等于 64 KB？',
          '第 6 步：模块字长 8 位 = 1 字节，字节地址 0xC3A5 的字地址和字节内偏移各是多少？',
          '第 7 步：组号 = 50085 ÷ 16384，芯片内字地址 = 50085 mod 16384；为什么这里算不出「组内第几片」？',
          '第 8 步：芯片内字地址 933 拆成行地址 7、列地址 37。',
          '把地址改成 0x3A5（组 0）再跑一遍，对比组号与芯片内字地址。',
        ],
        params: {
          rows: 65536,
          cols: 8,
          address: 50085,
          chip: { capacityBytes: 8192, wordBits: 4, addressPins: 14 },
        },
        notes: [
          '目标模块按「64K 个存储字、每个字 8 位」建模：rows = 存储字个数，cols = 每个存储字的位数，容量 = rows × cols ÷ 8 = 64 KB（0x10000）。',
          '芯片 16K×4 位：容量 8192 字节、字长 4 位、片内地址 14 位，复用后需要 7 根地址引脚；芯片字数 = 8192 × 8 ÷ 4 = 16384 = 2^14，地址引脚行列复用，行地址 7 位（128 行）、列地址 7 位（128 列）。',
          '位扩展 2 倍、字扩展 4 倍，芯片总数 8 片；片选由高 2 位地址译码得到（共 4 组），低位 14 位连同读写控制线、数据线接到各芯片。',
          '芯片字长 4 位不是 8 的整数倍，所以界面会明确提示「字节内偏移不能直接换算成组内第几片」——这正是位扩展后 8 位由同一组的两片各出 4 位拼成的情形，位序由数据总线接线决定。',
          '只做扩展倍数与地址分解推导，不模拟 RAS / CAS 时序波形，不做刷新。',
          '地址越界会报错并保持原地址，不截断；合法范围 0x0–0xFFFF。',
        ],
        source: {
          tag: 'supplement',
          page: 1260,
          note: '「16K×4 位芯片字方向扩 4 倍、位方向扩 2 倍构成 64K×8 位」是教材 p1260 的原例；地址 0xC3A5 为本站自拟',
        },
      },
    },
    {
      kind: 'example',
      id: 'ex-6-2-5-expand',
      label: '例 6.2.5-1 用 16K×4 位芯片构成 64K×8 位存储器并分解地址',
      text: '用 16K×4 位的存储器芯片在字方向上扩展 4 倍、位方向上扩展 2 倍，构成一个 64K×8 位的存储器。求芯片总数、片选由哪几位地址译码，以及字节地址 0xC3A5 落在第几组、芯片内字地址、行地址和列地址。',
      steps: [
        '位扩展倍数 = 目标字长 8 位 ÷ 芯片字长 4 位 = 2；字扩展倍数 = 目标字数 65536 ÷ 芯片字数 16384 = 4；芯片总数 = 2 × 4 = 8 片。',
        '字扩展 4 倍 → 片选信号由地址高 2 位（A15 A14）译码得到，共 4 组；低位 14 位连同读写控制线和数据线通过存储器总线接到各芯片。',
        '目标模块 64K 字 × 8 位，按字节编址，字长 8 位 = 1 字节，所以字地址 = 字节地址 = 0xC3A5 = 50085，字节内偏移 = 0。',
        '组号 = 50085 ÷ 16384 = 3（0xC3A5 的最高两位 A15 A14 = 11B）；芯片内字地址 = 50085 mod 16384 = 933 = 0x3A5。',
        '芯片规格：16K×4 位 → 芯片字数 2^14，片内地址 14 位，行列复用后需要 7 根地址引脚 → 行地址 7 位（128 行）、列地址 7 位（128 列）。',
        '行地址 = 933 ÷ 128 = 7；列地址 = 933 mod 128 = 37。',
        '芯片字长 4 位不是 8 的整数倍，「这个字节落在组内第几片」没有答案：这 8 位由第 3 组的两片各出 4 位拼成，位序由数据总线接线决定。',
        '验算：第 3 组的字地址范围是 49152–65535，50085 落在其中；芯片内字地址 933 < 16384；8 片 × 8192 字节 = 65536 字节 = 目标容量。',
      ],
      marks: [
        '位扩展不需要片选（各片同时选中），片选是字扩展才需要的。',
        '芯片字长不是 8 的整数倍时不能按字节内偏移算「组内第几片」，要按位算。',
      ],
      source: { tag: 'supplement', page: 1260, note: '扩展方案取自教材 p1260 原例，地址分解为本站按教材 p1260–p1261 的行列划分规则手算' },
    },
    {
      kind: 'examFocus',
      title: '解题套路：芯片扩展与地址分解',
      items: [
        '见到「用若干片 X×Y 位芯片构成 M×N 位存储器」→ 先算位扩展倍数 = N ÷ Y，再算字扩展倍数 = M ÷ X，芯片总数 = 两者相乘。',
        '见到「片选 / 地址译码器」→ 只有字扩展需要，片选由地址高位译码；位扩展时地址线和读写控制线直接连到各芯片。',
        '见到「芯片地址引脚数 / 行列地址位数」→ 芯片内地址位数 n = log2 r + log2 c，地址引脚按行列复用，引脚数取行、列位数中较大的那个（教材取 r ≤ c 且 |r−c| 最小）。',
        '见到「8K×8 位芯片」→ 13 位地址，2^6 行 × 2^7 列，行地址是 A12…A7，列地址是 A6…A0。',
        '见到「数据不对齐 / 访问次数」→ 看后两个字节的列地址是否比前两个大 1；大 1 就要分两次访问存储器芯片。',
        '第一步永远是把「目标字数、目标字长、芯片字数、芯片字长」四个数写出来。',
      ],
      intermediates: [
        '位扩展倍数 = 目标字长 ÷ 芯片字长；字扩展倍数 = 目标字数 ÷ 芯片字数；芯片总数 = 位扩展倍数 × 字扩展倍数。',
        '芯片字数 = 芯片容量（字节）× 8 ÷ 芯片字长（位）；芯片内地址位数 = log2 芯片字数。',
        '组号 = 模块字地址 ÷ 芯片字数；芯片内字地址 = 模块字地址 mod 芯片字数。',
      ],
      pitfalls: [
        '把 16M×4 位理解成 16M 个 4 字节单元：4 是位数，不是字节数。',
        '忘记行列地址复用，按芯片内地址位数直接答地址引脚数。',
        '把位扩展和字扩展搞反：位扩展凑字长、字扩展凑容量。',
        '以为位扩展也要片选。',
        '算不对齐访问时只数「跨了几个单元」，忘了列地址相差 1 才导致主存控制器分两次访问芯片。',
      ],
      verify: [
        '芯片总数 × 芯片容量（字节）应等于目标容量（字节）。',
        '组号 × 芯片字数 + 芯片内字地址 应等于模块字地址。',
        '行地址 × 每行字数 + 列地址 应等于芯片内字地址。',
      ],
      refs: ['pp-2023a-Q6-5'],
      source: {
        tag: 'exam',
        note: 'pp-2023a-Q6-5（16M×4 位 DRAM 芯片的地址引脚数与数据引脚数）在试卷数据里把考点记在 u-6-2-2；6.2.5 给出的是同一件事的一般关系（芯片内地址位数 n = log2 r + log2 c、地址引脚行列复用），所以这里作为同源考点回链，不表示该题属于 6.2.5',
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-2-5-x1',
        kind: 'choice',
        level: 1,
        prompt: '用 8 片 4096×1 位的芯片构成 4K×8 位的存储器，这属于哪种扩展？位方向和字方向各扩了几倍？地址线与读写控制线怎么接？',
        options: [
          { label: 'A', text: '字扩展：字方向 8 倍，地址线经地址译码器生成片选信号' },
          { label: 'B', text: '位扩展：位方向 8 倍、字方向不扩，存储器总线上的地址线及读写控制线连接到各存储器芯片' },
          { label: 'C', text: '字、位同时扩展：字方向 4 倍、位方向 2 倍' },
          { label: 'D', text: '位扩展：位方向 1 倍、字方向 8 倍，地址线经译码器生成片选信号' },
        ],
        answer: 'B',
        hints: ['目标字长 8 位，芯片字长 1 位；目标字数 4K，芯片字数 4096。', '字长不够而字数够了，是位扩展。'],
        solution: [
          '位扩展倍数 = 8 ÷ 1 = 8，字扩展倍数 = 4096 ÷ 4096 = 1。',
          '教材 p1259：进行位扩展时，存储器总线上的地址线及读写控制线连接到各存储器芯片，各片同时选中、同时读写，不需要片选。',
          '所以选 B。',
        ],
        keyStep: '先比字长、再比字数；位扩展不需要片选',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-2-5-x2',
        kind: 'numeric',
        level: 2,
        prompt: '用 16K×8 位的存储器芯片在字方向上扩展 4 倍，构成一个 64K×8 位的存储器。需要多少片芯片？',
        answer: '4',
        accepted: ['4', '4片', '四片'],
        unit: '片',
        hints: ['字扩展不改变字长，所以位扩展倍数是 1。', '字扩展倍数 = 目标字数 64K ÷ 芯片字数 16K。'],
        solution: [
          '位扩展倍数 = 8 ÷ 8 = 1；字扩展倍数 = 65536 ÷ 16384 = 4。',
          '芯片总数 = 1 × 4 = 4 片。',
          '答案：4。片选信号由地址高 2 位译码得到。',
        ],
        keyStep: '芯片总数 = 位扩展倍数 × 字扩展倍数',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-2-5-x3',
        kind: 'numeric',
        level: 3,
        prompt:
          '64K×8 位的存储器由 16K×4 位芯片在字方向扩 4 倍、位方向扩 2 倍构成。字节地址 0xC3A5 落在第几组（片选）？（组号从 0 起）',
        answer: '3',
        accepted: ['3', '第3组', '组3'],
        unit: '组（从 0 起）',
        hints: ['模块字长 8 位 = 1 字节，所以字地址 = 字节地址。', '组号 = 字地址 ÷ 芯片字数 16384；也可以直接看地址最高 2 位。'],
        solution: [
          '字地址 = 0xC3A5 = 50085；芯片字数 = 16384。',
          '组号 = 50085 ÷ 16384 = 3，芯片内字地址 = 50085 mod 16384 = 933。',
          '等价做法：片选由高 2 位地址译码，0xC3A5 的 A15 A14 = 11B = 3。',
          '答案：3。',
        ],
        keyStep: '组号 = 模块字地址 ÷ 芯片字数',
        replay: { labId: 'lab-6-2-5-expansion', step: 8 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-2-5-x4',
        kind: 'numeric',
        level: 2,
        prompt:
          '在图 6.12 那种「同时读出的 64 位在所有芯片中具有相同行地址和列地址」的结构里，程序访问的一个 int 型数据起始地址为 6。主存控制器需要访问几次存储器芯片？',
        answer: '2',
        accepted: ['2', '两次', '2次'],
        unit: '次',
        hints: ['4 个字节分别在第 6、7、8、9 这 4 个主存单元中。', '后两个存储单元的列地址比前两个存储单元的列地址大 1。'],
        solution: [
          '教材 p1260：即使系统总线和主存控制器都支持不对齐访问，由于后两个存储单元的列地址比前两个存储单元的列地址大 1，主存控制器也需要分两次访问存储器芯片。',
          '若起始地址是 4 的倍数（对齐），CPU 只要访问一次主存控制器，主存控制器也只要访问一次存储器芯片。',
          '答案：2 次。',
        ],
        keyStep: '列地址是否相差 1 决定主存控制器访问芯片的次数',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'u-6-2-5-x5',
        kind: 'choice',
        level: 2,
        prompt: '8K×8 位 DRAM 芯片的存储阵列设置为 $2^6$ 行 × $2^7$ 列。13 位芯片内地址 A12 A11 … A1 A0 中，行地址是哪几位？',
        options: [
          { label: 'A', text: 'A12 A11 … A7（高 6 位）' },
          { label: 'B', text: 'A6 … A1 A0（低 7 位）' },
          { label: 'C', text: 'A12 A11 … A6（高 7 位）' },
          { label: 'D', text: 'A11 … A6（中间 6 位）' },
        ],
        answer: 'A',
        hints: ['行地址位数 = log2 r = log2 2^6 = 6；列地址位数 = log2 c = 7。', 'n 位地址中高位部分是行地址，低位部分是列地址。'],
        solution: [
          '行地址位数 = log2 2^6 = 6，列地址位数 = log2 2^7 = 7，合计 13 位 = 芯片内地址位数。',
          '高位部分是行地址：13 位地址 A12…A0 的高 6 位是 A12 A11 … A7；低 7 位 A6…A0 是列地址。',
          '所以选 A。',
        ],
        keyStep: '高位是行地址，低位是列地址',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'u-6-2-5-c1',
          front: '位扩展和字扩展怎么区分？各自怎么接线？',
          back: '位扩展凑字长：目标字长 ÷ 芯片字长 = 倍数，地址线和读写控制线直接连到各芯片，各片同时选中。字扩展凑容量：目标字数 ÷ 芯片字数 = 倍数，地址高位经地址译码器生成片选信号，低位连同读写控制线和数据线连到各芯片。',
          oneLine: '位扩展凑字长、无片选；字扩展凑容量、要片选。',
          tags: ['6.2.5', '芯片扩展'],
          source: { tag: 'textbook', page: 1259 },
        },
        {
          id: 'u-6-2-5-c2',
          front: '$2^n \\times b$ 位芯片的存储阵列是 r 行 × c 列时，行列地址位数怎么分？',
          back: '$2^n = r \\times c$；行地址位数 = $\\log_2 r$，列地址位数 = $\\log_2 c$；n 位芯片内地址中高位部分是行地址，低位部分是列地址。通常取 r ≤ c 且 |r−c| 最小。8K×8 位芯片取 2^6 行 × 2^7 列，行地址是 A12…A7、列地址是 A6…A0。',
          oneLine: '高位行、低位列；r ≤ c 且 |r−c| 最小。',
          tags: ['6.2.5', '行列地址'],
          source: { tag: 'textbook', page: 1260 },
        },
        {
          id: 'u-6-2-5-c3',
          front: '为什么数据不对齐会降低访存性能？',
          back: '图 6.12 结构里同时读出的 64 位在所有芯片中具有相同的行地址和列地址。int 型数据起始地址为 6 时，4 个字节落在第 6–9 四个主存单元，后两个单元的列地址比前两个大 1，主存控制器要分两次访问存储器芯片；起始地址是 4 的倍数时只需一次。',
          oneLine: '跨列边界 → 列地址差 1 → 分两次访问芯片。',
          tags: ['6.2.5', '对齐'],
          source: { tag: 'textbook', page: 1260 },
        },
        {
          id: 'u-6-2-5-c4',
          front: '16×8 位 DRAM 芯片（图 6.13）要几根地址引脚、几根数据引脚？行缓冲缓存什么？',
          back: '存储阵列 4 行 × 4 列，地址引脚采用复用方式只需 2 根，在 RAS 和 CAS 控制下分时传送 2 位行地址和 2 位列地址；每个地址 8 位数据同时读写，故需 8 根数据引脚。行缓冲缓存当前选中行中每一列数据。',
          oneLine: '地址引脚 2 根（行列复用），数据引脚 8 根；行缓冲缓存当前行的各列数据。',
          tags: ['6.2.5', 'DRAM 内部结构'],
          source: { tag: 'textbook', page: 1261 },
        },
      ],
    },
  ],
};

export default content;
