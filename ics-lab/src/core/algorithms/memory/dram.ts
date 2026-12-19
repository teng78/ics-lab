/**
 * 6.2 DRAM：行列地址选通 + 位扩展 / 字扩展推导。
 *
 * 纯 TypeScript，无 React / DOM；界面上的每个数字都由本文件算出。
 *
 * 教学模型（参数含义）：
 * - `rows` × `cols` 是**目标存储模块**的存储矩阵：共 rows 行、每行一个存储字，
 *   每个存储字 cols 位。目标容量 = rows × cols ÷ 8 字节。
 * - `chip` 是选用的 DRAM 芯片规格：容量（字节）、字长（位）、片内地址位数。
 *   芯片字数 = 容量 × 8 ÷ 字长；地址引脚按行列复用，行地址与列地址分时送入。
 * - 位扩展倍数 = 目标字长 ÷ 芯片字长；字扩展倍数 = 目标字数 ÷ 芯片字数；
 *   芯片总数 = 位扩展倍数 × 字扩展倍数。
 * - 字节地址 → 模块内字地址 → 片选（哪一组芯片）→ 芯片内字地址 → 行地址 / 列地址。
 *
 * 不合法的组合（不能整除、芯片字数与片内地址位数对不上、地址越界）一律抛
 * LabParamError，由界面显示，不做截断或静默兜底。
 */

export class LabParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LabParamError';
  }
}

export interface DramChip {
  /** 芯片容量（字节） */
  capacityBytes: number;
  /** 芯片字长（位） */
  wordBits: number;
  /** 片内地址位数，沿用已有配置字段名。物理地址引脚数由行列位数推导。 */
  addressPins: number;
}

export interface DramParams {
  /** 目标存储矩阵行数 = 目标模块的存储字个数 */
  rows: number;
  /** 目标存储矩阵列数 = 目标模块每个存储字的位数 */
  cols: number;
  /** 要分解的字节地址 */
  address: number;
  chip: DramChip;
}

export interface DramStep {
  id: string;
  title: string;
  lines: string[];
}

export interface DramDerivation {
  params: DramParams;
  /** 目标模块 */
  targetWords: number;
  targetWordBits: number;
  targetBits: number;
  targetBytes: number;
  bytesPerWord: number;
  /** 芯片 */
  chipBits: number;
  chipWords: number;
  chipRowBits: number;
  chipColBits: number;
  physicalAddressPins: number;
  chipRows: number;
  chipCols: number;
  /** 扩展 */
  bitExpansion: number;
  wordExpansion: number;
  chipCount: number;
  /** 片选位数（字扩展倍数是 2 的幂时才有，否则为 null） */
  bankBits: number | null;
  /** 地址分解 */
  address: number;
  byteOffset: number;
  wordAddr: number;
  bankIndex: number;
  chipWordAddr: number;
  rowIndex: number;
  colIndex: number;
  /** 位扩展组内由该字节落在第几片芯片；芯片字长不是 8 的整数倍时为 null */
  chipInGroup: number | null;
  /** 逐步推导，每一步的文案由算法生成 */
  steps: DramStep[];
}

export interface DramGuess {
  bitExpansion?: number;
  wordExpansion?: number;
  chipCount?: number;
  rowIndex?: number;
  colIndex?: number;
}

export interface DramCheckItem {
  label: string;
  expected: number;
  actual: number | null;
  ok: boolean;
}

export interface DramCheck {
  correct: boolean;
  items: DramCheckItem[];
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function hex(value: number): string {
  return `0x${value.toString(16).toUpperCase()}`;
}

function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

/** 校验并规范化 params；不合法直接抛 LabParamError */
export function parseDramParams(raw: Record<string, unknown>): DramParams {
  const rows = raw.rows;
  const cols = raw.cols;
  const address = raw.address;
  const chip = raw.chip as Partial<DramChip> | undefined;

  if (!isPositiveInt(rows)) {
    throw new LabParamError(`params.rows 必须是正整数（目标存储矩阵行数 = 存储字个数），收到「${String(rows)}」`);
  }
  if (!isPositiveInt(cols)) {
    throw new LabParamError(`params.cols 必须是正整数（目标存储矩阵列数 = 每个存储字的位数），收到「${String(cols)}」`);
  }
  if (cols % 8 !== 0) {
    throw new LabParamError(`params.cols = ${cols} 必须是 8 的整数倍：模块按字节编址，字长不足整字节无法定位字节`);
  }
  if (typeof address !== 'number' || !Number.isInteger(address) || address < 0) {
    throw new LabParamError(`params.address 必须是非负整数（字节地址），收到「${String(address)}」`);
  }
  if (!chip || typeof chip !== 'object') {
    throw new LabParamError('params.chip 必须给出芯片规格 { capacityBytes, wordBits, addressPins }');
  }
  if (!isPositiveInt(chip.capacityBytes)) {
    throw new LabParamError(`params.chip.capacityBytes 必须是正整数（芯片容量，单位：字节），收到「${String(chip.capacityBytes)}」`);
  }
  if (!isPositiveInt(chip.wordBits)) {
    throw new LabParamError(`params.chip.wordBits 必须是正整数（芯片字长，单位：位），收到「${String(chip.wordBits)}」`);
  }
  if (!isPositiveInt(chip.addressPins)) {
    throw new LabParamError(`params.chip.addressPins 必须是正整数（片内地址位数），收到「${String(chip.addressPins)}」`);
  }

  const chipBits = chip.capacityBytes * 8;
  if (chipBits % chip.wordBits !== 0) {
    throw new LabParamError(
      `芯片容量 ${chip.capacityBytes} B = ${chipBits} 位，不能被字长 ${chip.wordBits} 位整除，芯片字数无法确定`,
    );
  }
  const chipWords = chipBits / chip.wordBits;
  if (chipWords !== 2 ** chip.addressPins) {
    throw new LabParamError(
      `芯片字数 ${chipWords}（${chip.capacityBytes} B × 8 ÷ ${chip.wordBits} 位）与片内地址位数 ${chip.addressPins} 不一致：` +
        `2^${chip.addressPins} = ${2 ** chip.addressPins}`,
    );
  }
  if (cols % chip.wordBits !== 0) {
    throw new LabParamError(
      `位扩展要求目标字长 ${cols} 位是芯片字长 ${chip.wordBits} 位的整数倍，当前无法整除`,
    );
  }
  if (rows % chipWords !== 0) {
    throw new LabParamError(
      `字扩展要求目标字数 ${rows} 是芯片字数 ${chipWords} 的整数倍，当前无法整除`,
    );
  }
  const targetBytes = (rows * cols) / 8;
  if (address >= targetBytes) {
    throw new LabParamError(
      `地址 ${hex(address)}（十进制 ${address}）越出目标模块范围 0x0–${hex(targetBytes - 1)}（共 ${targetBytes} 字节）`,
    );
  }

  return {
    rows,
    cols,
    address,
    chip: { capacityBytes: chip.capacityBytes, wordBits: chip.wordBits, addressPins: chip.addressPins },
  };
}

/** 完整推导：目标模块规模 → 芯片规格 → 位扩展 / 字扩展 → 地址分解 → 行列选通 */
export function analyzeDram(params: DramParams): DramDerivation {
  const { rows, cols, address, chip } = params;
  const targetBits = rows * cols;
  const targetBytes = targetBits / 8;
  const bytesPerWord = cols / 8;

  const chipBits = chip.capacityBytes * 8;
  const chipWords = chipBits / chip.wordBits;
  const chipRowBits = Math.ceil(chip.addressPins / 2);
  const chipColBits = chip.addressPins - chipRowBits;
  const physicalAddressPins = Math.max(chipRowBits, chipColBits);
  const chipRows = 2 ** chipRowBits;
  const chipCols = 2 ** chipColBits;

  const bitExpansion = cols / chip.wordBits;
  const wordExpansion = rows / chipWords;
  const chipCount = bitExpansion * wordExpansion;
  const bankBits = isPowerOfTwo(wordExpansion) ? Math.log2(wordExpansion) : null;

  const byteOffset = address % bytesPerWord;
  const wordAddr = Math.floor(address / bytesPerWord);
  const bankIndex = Math.floor(wordAddr / chipWords);
  const chipWordAddr = wordAddr % chipWords;
  const rowIndex = Math.floor(chipWordAddr / chipCols);
  const colIndex = chipWordAddr % chipCols;
  const chipInGroup = chip.wordBits % 8 === 0 ? Math.floor(byteOffset / (chip.wordBits / 8)) : null;

  const steps: DramStep[] = [
    {
      id: 'target',
      title: '目标存储模块的规模',
      lines: [
        `存储矩阵：${rows} 行 × ${cols} 列，每行一个存储字，每个字 ${cols} 位。`,
        `目标模块字数：${rows}；字长：${cols} 位 = ${bytesPerWord} 字节。`,
        `目标容量：${rows} × ${cols} = ${targetBits} 位 = ${targetBytes} 字节（${hex(targetBytes)}）。`,
      ],
    },
    {
      id: 'chip',
      title: '芯片规格',
      lines: [
        `芯片容量：${chip.capacityBytes} 字节 = ${chipBits} 位。`,
        `芯片字长：${chip.wordBits} 位；芯片字数：${chipBits} ÷ ${chip.wordBits} = ${chipWords}。`,
        `片内地址 ${chip.addressPins} 位，行地址 ${chipRowBits} 位（${chipRows} 行），列地址 ${chipColBits} 位（${chipCols} 列）。行、列分时传送，复用后需要 ${physicalAddressPins} 根地址引脚。`,
      ],
    },
    {
      id: 'bit',
      title: '位扩展：凑够字长',
      lines: [
        `目标字长 ${cols} 位 ÷ 芯片字长 ${chip.wordBits} 位 = ${bitExpansion}。`,
        `需要 ${bitExpansion} 片芯片并联成一组，各片同时选中、同时读写，数据总线各位分别接各片的字。`,
      ],
    },
    {
      id: 'word',
      title: '字扩展：凑够字数',
      lines: [
        `目标字数 ${rows} ÷ 芯片字数 ${chipWords} = ${wordExpansion}。`,
        `需要 ${wordExpansion} 组芯片，每组由 ${bitExpansion} 片并联而成，用片选信号区分。`,
        bankBits === null
          ? `字扩展倍数 ${wordExpansion} 不是 2 的幂，片选不能直接由地址位译码得到，需要额外译码逻辑。`
          : `片选信号可由高 ${bankBits} 位地址译码得到（共 ${wordExpansion} 组）。`,
      ],
    },
    {
      id: 'count',
      title: '芯片总数与容量核对',
      lines: [
        `芯片总数：${bitExpansion}（位扩展）× ${wordExpansion}（字扩展）= ${chipCount} 片。`,
        `容量核对：${chipCount} × ${chip.capacityBytes} 字节 = ${chipCount * chip.capacityBytes} 字节，目标 ${targetBytes} 字节。`,
      ],
    },
    {
      id: 'addr',
      title: '字节地址 → 模块内字地址',
      lines: [
        `字节地址 ${hex(address)}（十进制 ${address}）。`,
        `模块字长 ${bytesPerWord} 字节：字地址 = ${address} ÷ ${bytesPerWord} = ${wordAddr}；字节内偏移 = ${address} mod ${bytesPerWord} = ${byteOffset}。`,
      ],
    },
    {
      id: 'bank',
      title: '片选：哪一组芯片',
      lines: [
        `芯片字数 ${chipWords}：组号 = ${wordAddr} ÷ ${chipWords} = ${bankIndex}（共 ${wordExpansion} 组）。`,
        `芯片内字地址 = ${wordAddr} mod ${chipWords} = ${chipWordAddr}。`,
        chipInGroup === null
          ? `芯片字长 ${chip.wordBits} 位不是 8 的整数倍，字节内偏移不能直接换算成组内第几片，位位置由数据总线位序决定。`
          : `字节内偏移 ${byteOffset} 落在组内第 ${chipInGroup} 片（每片承担 ${chip.wordBits / 8} 个字节）。`,
      ],
    },
    {
      id: 'rowcol',
      title: '行列选通：芯片内字地址 → 行地址 / 列地址',
      lines: [
        `芯片内部矩阵 ${chipRows} 行 × ${chipCols} 列。`,
        `行地址 = ${chipWordAddr} ÷ ${chipCols} = ${rowIndex}（${chipRowBits} 位，RAS 有效时送入行地址锁存器）。`,
        `列地址 = ${chipWordAddr} mod ${chipCols} = ${colIndex}（${chipColBits} 位，CAS 有效时送入列地址锁存器）。`,
      ],
    },
  ];

  return {
    params,
    targetWords: rows,
    targetWordBits: cols,
    targetBits,
    targetBytes,
    bytesPerWord,
    chipBits,
    chipWords,
    chipRowBits,
    chipColBits,
    physicalAddressPins,
    chipRows,
    chipCols,
    bitExpansion,
    wordExpansion,
    chipCount,
    bankBits,
    address,
    byteOffset,
    wordAddr,
    bankIndex,
    chipWordAddr,
    rowIndex,
    colIndex,
    chipInGroup,
    steps,
  };
}

/** 学生预测的校验：期望值全部来自 analyzeDram */
export function checkDramPrediction(derivation: DramDerivation, guess: DramGuess): DramCheck {
  const fields: { key: keyof DramGuess; label: string; expected: number }[] = [
    { key: 'bitExpansion', label: '位扩展倍数', expected: derivation.bitExpansion },
    { key: 'wordExpansion', label: '字扩展倍数', expected: derivation.wordExpansion },
    { key: 'chipCount', label: '芯片总数', expected: derivation.chipCount },
    { key: 'rowIndex', label: '行地址', expected: derivation.rowIndex },
    { key: 'colIndex', label: '列地址', expected: derivation.colIndex },
  ];
  const items: DramCheckItem[] = [];
  for (const f of fields) {
    const actual = guess[f.key];
    if (typeof actual !== 'number' || Number.isNaN(actual)) continue;
    items.push({ label: f.label, expected: f.expected, actual, ok: actual === f.expected });
  }
  return { correct: items.length > 0 && items.every((i) => i.ok), items };
}
