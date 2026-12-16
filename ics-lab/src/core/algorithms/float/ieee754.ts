/**
 * IEEE 754 浮点数：32 位单精度 / 64 位双精度的拆解与拼装。
 *
 * 纯函数、无 React、无 DOM。位模式一律用 BigInt 保存：
 * - JS 的 `a & mask` 得到的是有符号 int32，必须 `>>> 0` 才回到无符号；
 * - 64 位位模式超过 2^53，用 Number 会丢精度，所以 32 位以上一律走 BigInt。
 *
 * 约定：
 * - 位下标 0 是最低位（LSB），width-1 是最高位（符号位）；
 * - 阶码字段全 1 留给无穷与 NaN，全 0 表示 ±0 或非正规数；
 * - 非正规数的阶码真值按教材约定取 1 - bias；
 * - 精确值用有理数（分子 / 分母）表示，不经过浮点运算，避免舍入误差。
 */

export type FloatWidth = 32 | 64;

export interface FloatFormat {
  width: FloatWidth;
  exponentBits: number;
  fractionBits: number;
  /** 阶码偏置 */
  bias: number;
  /** 阶码字段全 1 时的数值 */
  exponentAllOnes: bigint;
  /** 正规数能取到的最大阶码真值 */
  maxExponent: number;
  /** 正规数能取到的最小阶码真值 */
  minExponent: number;
}

export class Ieee754Error extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'Ieee754Error';
  }
}

export function floatFormat(width: number): FloatFormat {
  if (width !== 32 && width !== 64) {
    throw new Ieee754Error(`不支持的浮点位宽「${String(width)}」，只支持 32 或 64`);
  }
  const exponentBits = width === 32 ? 8 : 11;
  const fractionBits = width === 32 ? 23 : 52;
  const bias = width === 32 ? 127 : 1023;
  const exponentAllOnes = (1n << BigInt(exponentBits)) - 1n;
  return {
    width,
    exponentBits,
    fractionBits,
    bias,
    exponentAllOnes,
    maxExponent: Number(exponentAllOnes) - 1 - bias,
    minExponent: 1 - bias,
  };
}

/** width 位全 1 的掩码（BigInt，无符号） */
export function widthMask(width: number): bigint {
  return (1n << BigInt(width)) - 1n;
}

export function bitsToBinary(bits: bigint, width: FloatWidth): string {
  return bits.toString(2).padStart(width, '0');
}

export function bitsToHex(bits: bigint, width: FloatWidth): string {
  return `0x${bits.toString(16).toUpperCase().padStart(width / 4, '0')}`;
}

/** 解析十六进制位模式；允许带或不带 0x 前缀，超出位宽直接报错而不是截断 */
export function parseHexBits(text: unknown, width: FloatWidth): bigint {
  if (typeof text !== 'string') {
    throw new Ieee754Error('hex 必须是字符串，例如 "0x3F800000"');
  }
  const trimmed = text.trim();
  const body = trimmed.startsWith('0x') || trimmed.startsWith('0X') ? trimmed.slice(2) : trimmed;
  if (body.length === 0) {
    throw new Ieee754Error(`hex「${text}」里没有十六进制数字`);
  }
  if (!/^[0-9a-fA-F]+$/.test(body)) {
    throw new Ieee754Error(`hex「${text}」不是十六进制数（只允许 0-9 与 A-F，不带正负号）`);
  }
  const value = BigInt(`0x${body}`);
  if (value > widthMask(width)) {
    throw new Ieee754Error(`hex「${text}」超出 ${width} 位（最多 ${width / 4} 个十六进制数字）`);
  }
  return value;
}

/**
 * 把十进制数值编码成位模式。
 *
 * 用 DataView 做「舍入到最近可表示值」，这正是 IEEE 754 默认舍入方式；
 * `rounded` 说明输入的 double 不能被目标格式精确表示（界面要提示学生）。
 */
export function encodeDecimal(value: unknown, width: FloatWidth): { bits: bigint; rounded: boolean } {
  if (typeof value !== 'number') {
    throw new Ieee754Error(`decimal 必须是数值，收到 ${JSON.stringify(value)}`);
  }
  const view = new DataView(new ArrayBuffer(8));
  if (width === 32) {
    view.setFloat32(0, value);
    const bits = BigInt(view.getUint32(0));
    const back = view.getFloat32(0);
    return { bits, rounded: !sameNumber(back, value) };
  }
  view.setFloat64(0, value);
  const bits = view.getBigUint64(0);
  const back = view.getFloat64(0);
  return { bits, rounded: !sameNumber(back, value) };
}

function sameNumber(a: number, b: number): boolean {
  if (Number.isNaN(a) && Number.isNaN(b)) return true;
  return a === b;
}

/** 把第 index 位（0 为最低位）置 0 或 1；下标越界报错而不是忽略 */
export function setBit(bits: bigint, width: FloatWidth, index: number, value: 0 | 1): bigint {
  if (!Number.isInteger(index) || index < 0 || index >= width) {
    throw new Ieee754Error(`位下标 ${String(index)} 越界（有效范围 0–${width - 1}，0 为最低位）`);
  }
  if (value !== 0 && value !== 1) {
    throw new Ieee754Error(`位值只能是 0 或 1，收到 ${String(value)}`);
  }
  const mask = widthMask(width);
  const bit = 1n << BigInt(index);
  return value === 1 ? (bits | bit) & mask : bits & (mask ^ bit);
}

export function getBit(bits: bigint, width: FloatWidth, index: number): 0 | 1 {
  if (!Number.isInteger(index) || index < 0 || index >= width) {
    throw new Ieee754Error(`位下标 ${String(index)} 越界（有效范围 0–${width - 1}，0 为最低位）`);
  }
  return Number((bits >> BigInt(index)) & 1n) as 0 | 1;
}

export function toggleBit(bits: bigint, width: FloatWidth, index: number): bigint {
  return setBit(bits, width, index, getBit(bits, width, index) === 1 ? 0 : 1);
}

export type FloatField = 'sign' | 'exponent' | 'fraction';

/** 第 index 位（0 为最低位）属于哪个字段 */
export function fieldOfBit(index: number, format: FloatFormat): FloatField {
  if (!Number.isInteger(index) || index < 0 || index >= format.width) {
    throw new Ieee754Error(`位下标 ${String(index)} 越界（有效范围 0–${format.width - 1}）`);
  }
  if (index === format.width - 1) return 'sign';
  if (index >= format.fractionBits) return 'exponent';
  return 'fraction';
}

export type FloatCategory = 'zero' | 'subnormal' | 'normal' | 'infinity' | 'nan';

export const CATEGORY_LABEL: Record<FloatCategory, string> = {
  zero: '零（±0）',
  subnormal: '非正规数',
  normal: '正规数',
  infinity: '无穷（±∞）',
  nan: 'NaN',
};

export interface DecodedFloat {
  width: FloatWidth;
  format: FloatFormat;
  /** 位模式（无符号） */
  bits: bigint;
  hex: string;
  /** 二进制串，最高位在左 */
  binary: string;
  signBit: 0 | 1;
  exponentField: bigint;
  fractionField: bigint;
  category: FloatCategory;
  /** 阶码真值 E − bias；±0 / 无穷 / NaN 为 null */
  exponentValue: number | null;
  /** 隐含位：正规数 1，非正规数与零 0，无穷 / NaN 为 null */
  implicitBit: 0 | 1 | null;
  /** 有效数的二进制串，如 1.01000000000000000000000 */
  significandBinary: string;
  /** 精确值（已约分的分子 / 分母）；无穷与 NaN 为 null */
  exact: { numerator: bigint; denominator: bigint } | null;
  /** 精确十进制串；无穷写 ±∞，NaN 写 NaN */
  exactDecimal: string;
  /** 用 JS number 读出来的近似值（界面同时给精确值） */
  approx: number;
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

/**
 * 把分子 / 分母写成精确十进制串。
 *
 * 分母只可能是 2 的幂（浮点数的精确值一定如此），所以乘上 5^k 就能化成整数 / 10^k。
 */
export function exactDecimalString(numerator: bigint, denominator: bigint): string {
  if (denominator <= 0n) {
    throw new Ieee754Error('分母必须是正整数');
  }
  if (numerator === 0n) return '0';
  const sign = numerator < 0n ? '-' : '';
  const g = gcd(numerator, denominator);
  let n = (numerator < 0n ? -numerator : numerator) / g;
  const d = denominator / g;
  if (d === 1n) return `${sign}${n.toString()}`;
  if ((d & (d - 1n)) !== 0n) {
    throw new Ieee754Error('浮点精确值的分母必须是 2 的幂');
  }
  let k = 0n;
  let rest = d;
  while (rest > 1n) {
    rest >>= 1n;
    k += 1n;
  }
  const digits = (n * 5n ** k).toString().padStart(Number(k) + 1, '0');
  const cut = digits.length - Number(k);
  return `${sign}${digits.slice(0, cut)}.${digits.slice(cut)}`;
}

function approxOf(bits: bigint, width: FloatWidth): number {
  const view = new DataView(new ArrayBuffer(8));
  if (width === 32) {
    view.setUint32(0, Number(bits));
    return view.getFloat32(0);
  }
  view.setBigUint64(0, bits);
  return view.getFloat64(0);
}

export function decodeFloat(bits: bigint, width: FloatWidth): DecodedFloat {
  const format = floatFormat(width);
  if (typeof bits !== 'bigint') {
    throw new Ieee754Error('位模式必须是 BigInt');
  }
  if (bits < 0n || bits > widthMask(width)) {
    throw new Ieee754Error(`位模式超出 ${width} 位`);
  }
  const { exponentBits, fractionBits, bias } = format;
  const signBit = Number((bits >> BigInt(width - 1)) & 1n) as 0 | 1;
  const exponentField = (bits >> BigInt(fractionBits)) & ((1n << BigInt(exponentBits)) - 1n);
  const fractionField = bits & ((1n << BigInt(fractionBits)) - 1n);
  const fractionBinary = fractionField.toString(2).padStart(fractionBits, '0');

  let category: FloatCategory;
  let implicitBit: 0 | 1 | null;
  let exponentValue: number | null;
  let mantissa: bigint;
  let scale: number;

  if (exponentField === format.exponentAllOnes) {
    category = fractionField === 0n ? 'infinity' : 'nan';
    implicitBit = null;
    exponentValue = null;
    mantissa = 0n;
    scale = 0;
  } else if (exponentField === 0n) {
    if (fractionField === 0n) {
      category = 'zero';
      implicitBit = 0;
      exponentValue = null;
      mantissa = 0n;
      scale = 0;
    } else {
      category = 'subnormal';
      implicitBit = 0;
      exponentValue = 1 - bias;
      mantissa = fractionField;
      scale = 1 - bias - fractionBits;
    }
  } else {
    category = 'normal';
    implicitBit = 1;
    exponentValue = Number(exponentField) - bias;
    mantissa = (1n << BigInt(fractionBits)) + fractionField;
    scale = Number(exponentField) - bias - fractionBits;
  }

  const significandBinary =
    implicitBit === null ? `（保留）${fractionBinary}` : `${implicitBit}.${fractionBinary}`;

  let exact: { numerator: bigint; denominator: bigint } | null = null;
  if (category === 'normal' || category === 'subnormal' || category === 'zero') {
    const signed = signBit === 1 ? -mantissa : mantissa;
    const raw =
      scale >= 0
        ? { numerator: signed << BigInt(scale), denominator: 1n }
        : { numerator: signed, denominator: 1n << BigInt(-scale) };
    if (raw.numerator === 0n) {
      exact = { numerator: 0n, denominator: 1n };
    } else {
      const g = gcd(raw.numerator, raw.denominator);
      exact = { numerator: raw.numerator / g, denominator: raw.denominator / g };
    }
  }

  let exactDecimal: string;
  if (category === 'infinity') exactDecimal = signBit === 1 ? '-∞' : '+∞';
  else if (category === 'nan') exactDecimal = 'NaN';
  else if (category === 'zero') exactDecimal = signBit === 1 ? '-0' : '0';
  else exactDecimal = exactDecimalString(exact!.numerator, exact!.denominator);

  return {
    width,
    format,
    bits,
    hex: bitsToHex(bits, width),
    binary: bitsToBinary(bits, width),
    signBit,
    exponentField,
    fractionField,
    category,
    exponentValue,
    implicitBit,
    significandBinary,
    exact,
    exactDecimal,
    approx: approxOf(bits, width),
  };
}

export interface FloatStep {
  /** 0 基的步骤序号 */
  index: number;
  key: 'sign' | 'exponent' | 'fraction' | 'category' | 'value';
  title: string;
  lines: string[];
}

function fieldHex(value: bigint, bits: number): string {
  return `0x${value.toString(16).toUpperCase().padStart(Math.ceil(bits / 4), '0')}`;
}

/** 逐步推导：符号 → 阶码 → 尾数 → 类别 → 数值。每一行的数字都由上面算出来 */
export function floatSteps(d: DecodedFloat): FloatStep[] {
  const { format } = d;
  const { exponentBits, fractionBits, bias } = format;
  const steps: FloatStep[] = [];

  steps.push({
    index: 0,
    key: 'sign',
    title: `第 1 步：取符号位（第 ${d.width - 1} 位，最高 1 位）`,
    lines: [
      `符号位 = ${d.signBit}，所以 (−1)^${d.signBit} = ${d.signBit === 1 ? '−1' : '+1'}，表示${d.signBit === 1 ? '负数' : '正数'}。`,
      `位模式 ${d.hex} 的二进制为 ${d.binary}。`,
    ],
  });

  const exponentBinary = d.exponentField.toString(2).padStart(exponentBits, '0');
  const exponentLines = [
    `阶码字段占 ${exponentBits} 位（第 ${fractionBits}–${d.width - 2} 位）= ${exponentBinary}₂ = ${fieldHex(
      d.exponentField,
      exponentBits,
    )} = ${d.exponentField.toString()}（十进制）。`,
  ];
  if (d.category === 'normal') {
    exponentLines.push(
      `偏置 bias = ${bias}，阶码真值 E − bias = ${d.exponentField.toString()} − ${bias} = ${String(
        d.exponentValue,
      )}，即要乘 2^${String(d.exponentValue)}。`,
    );
  } else if (d.category === 'subnormal') {
    exponentLines.push(
      `阶码字段全 0：非正规数没有隐含的 1，阶码真值按约定取 1 − bias = 1 − ${bias} = ${String(
        d.exponentValue,
      )}，即要乘 2^${String(d.exponentValue)}。`,
    );
  } else if (d.category === 'zero') {
    exponentLines.push('阶码字段全 0 且尾数字段全 0：表示 ±0。');
  } else {
    exponentLines.push('阶码字段全 1：这个值留给无穷与 NaN，不参与 (−1)^s × 1.f × 2^(E−bias) 的计算。');
  }
  steps.push({
    index: 1,
    key: 'exponent',
    title: `第 2 步：取阶码字段（${exponentBits} 位）`,
    lines: exponentLines,
  });

  const fractionBinary = d.fractionField.toString(2).padStart(fractionBits, '0');
  const fractionLines = [
    `尾数字段占 ${fractionBits} 位（第 0–${fractionBits - 1} 位）= ${fieldHex(
      d.fractionField,
      fractionBits,
    )} = ${d.fractionField.toString()}（十进制）。`,
  ];
  if (d.category === 'normal') {
    fractionLines.push(`正规数有隐含位 1，有效数 = 1.${fractionBinary}₂。`);
  } else if (d.category === 'subnormal') {
    fractionLines.push(`非正规数隐含位为 0，有效数 = 0.${fractionBinary}₂。`);
  } else if (d.category === 'zero') {
    fractionLines.push('尾数字段全 0，有效数为 0。');
  } else if (d.category === 'infinity') {
    fractionLines.push('尾数字段全 0 → 无穷。');
  } else {
    fractionLines.push('尾数字段非 0 → NaN（不是数）。');
  }
  steps.push({
    index: 2,
    key: 'fraction',
    title: `第 3 步：取尾数字段（${fractionBits} 位）`,
    lines: fractionLines,
  });

  const categoryLines = [
    `阶码字段 = ${d.exponentField.toString()}，尾数字段 = ${d.fractionField.toString()} → ${CATEGORY_LABEL[d.category]}。`,
  ];
  if (d.category === 'normal') {
    categoryLines.push(`判据：阶码字段既不全 0 也不全 1（本题 ${exponentBits} 位全 1 等于 ${format.exponentAllOnes.toString()}）。`);
  } else if (d.category === 'subnormal') {
    categoryLines.push('判据：阶码字段全 0 但尾数字段非 0。');
  } else if (d.category === 'zero') {
    categoryLines.push('判据：阶码字段全 0 且尾数字段全 0；符号位决定是 +0 还是 −0。');
  } else if (d.category === 'infinity') {
    categoryLines.push('判据：阶码字段全 1 且尾数字段全 0；符号位决定是 +∞ 还是 −∞。');
  } else {
    categoryLines.push('判据：阶码字段全 1 且尾数字段非 0。');
  }
  steps.push({
    index: 3,
    key: 'category',
    title: '第 4 步：判定类别',
    lines: categoryLines,
  });

  const valueLines: string[] = [];
  if (d.category === 'normal' || d.category === 'subnormal') {
    const implicit = d.implicitBit === 1 ? '1' : '0';
    valueLines.push(
      `代入 (−1)^s × ${implicit}.f × 2^(E−bias)：(−1)^${d.signBit} × ${d.significandBinary}₂ × 2^${String(
        d.exponentValue,
      )}。`,
    );
    valueLines.push(`精确值 = ${d.exactDecimal}`);
    valueLines.push(`用 JS number 读出的近似值 = ${String(d.approx)}`);
  } else if (d.category === 'zero') {
    valueLines.push(`符号位 ${d.signBit} → ${d.signBit === 1 ? '−0' : '+0'}（数值上等于 0）。`);
  } else if (d.category === 'infinity') {
    valueLines.push(`符号位 ${d.signBit} → ${d.signBit === 1 ? '−∞' : '+∞'}。`);
  } else {
    valueLines.push('NaN 与任何值比较都得到「不等」，参与算术后结果仍是 NaN。');
  }
  steps.push({
    index: 4,
    key: 'value',
    title: '第 5 步：算出数值',
    lines: valueLines,
  });

  return steps;
}

export interface Ieee754Config {
  width: FloatWidth;
  bits: bigint;
  /** 初态来自 hex 还是 decimal */
  origin: 'hex' | 'decimal';
  /** 初态原文，界面用来显示「从哪来」 */
  sourceText: string;
  /** 十进制初值被舍入到最近可表示值 */
  rounded: boolean;
}

function readWidth(source: Record<string, unknown>): { ok: true; width: FloatWidth } | { ok: false; error: string } {
  const raw = source.width;
  if (raw === undefined || raw === null) {
    return { ok: false, error: '缺少 params.width（只支持 32 或 64）' };
  }
  if (raw !== 32 && raw !== 64) {
    return { ok: false, error: `params.width 必须是 32 或 64，收到 ${JSON.stringify(raw)}` };
  }
  return { ok: true, width: raw };
}

/**
 * 读取 params（以及可选的 replay.init 覆盖）。
 *
 * 规则：
 * - width 取 replay.init.width（若给了），否则取 params.width；
 * - hex 与 decimal 描述同一个初态，同一处只能给一个；
 * - replay.init 给了 hex 或 decimal，就用 init 的那个并忽略 params 里的另一个；
 * - 两个都没给 → 报错，不静默用默认值。
 */
export function parseIeee754Params(
  params: unknown,
  init?: unknown,
): { ok: true; config: Ieee754Config } | { ok: false; error: string } {
  if (params === null || typeof params !== 'object' || Array.isArray(params)) {
    return { ok: false, error: 'params 必须是对象' };
  }
  const base = params as Record<string, unknown>;
  const initObj =
    init !== null && typeof init === 'object' && !Array.isArray(init)
      ? (init as Record<string, unknown>)
      : null;

  const widthRead = readWidth(initObj && initObj.width !== undefined ? initObj : base);
  if (!widthRead.ok) return widthRead;
  const width = widthRead.width;

  const initHasHex = initObj !== null && initObj.hex !== undefined && initObj.hex !== null;
  const initHasDecimal = initObj !== null && initObj.decimal !== undefined && initObj.decimal !== null;
  if (initHasHex && initHasDecimal) {
    return { ok: false, error: 'replay.init 里 hex 与 decimal 只能给一个（它们表示同一个初态）' };
  }
  const source = initHasHex || initHasDecimal ? (initObj as Record<string, unknown>) : base;
  const hasHex = source.hex !== undefined && source.hex !== null;
  const hasDecimal = source.decimal !== undefined && source.decimal !== null;
  if (hasHex && hasDecimal) {
    return { ok: false, error: 'params.hex 与 params.decimal 只能给一个（它们表示同一个初态）' };
  }
  if (!hasHex && !hasDecimal) {
    return { ok: false, error: 'params 需要 hex（十六进制位模式）或 decimal（十进制数值）之一' };
  }

  try {
    if (hasHex) {
      const bits = parseHexBits(source.hex, width);
      return {
        ok: true,
        config: { width, bits, origin: 'hex', sourceText: String(source.hex), rounded: false },
      };
    }
    const encoded = encodeDecimal(source.decimal, width);
    return {
      ok: true,
      config: {
        width,
        bits: encoded.bits,
        origin: 'decimal',
        sourceText: String(source.decimal),
        rounded: encoded.rounded,
      },
    };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

export interface CategoryCheck {
  correct: boolean;
  actual: FloatCategory;
  predicted: FloatCategory;
}

/** 类别预测判定：答案由 decodeFloat 给出，界面不写死 */
export function checkCategoryPrediction(decoded: DecodedFloat, predicted: FloatCategory): CategoryCheck {
  return { correct: decoded.category === predicted, actual: decoded.category, predicted };
}
