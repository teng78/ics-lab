/**
 * 位串观察器（教材 2.1 / 2.2 / 2.4）。
 *
 * 纯函数：所有视图（二进制、十六进制、无符号、补码）与逐位表格
 * 都由位串本身算出，组件只负责渲染与翻转交互。
 */

export type BitWidth = 8 | 16 | 32;

export interface BitInspectorSpec {
  width: BitWidth;
  value: number;
  /** 位标签，按从高位到低位（界面从左到右）给出，长度不超过 width */
  labels?: string[];
}

export class BitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BitError';
  }
}

export function maxUnsigned(width: BitWidth): number {
  return 2 ** width - 1;
}

export function readBitParams(params: Record<string, unknown>): { spec: BitInspectorSpec } | { error: string } {
  try {
    return { spec: buildBitSpec(params) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

export function buildBitSpec(params: Record<string, unknown>): BitInspectorSpec {
  const width = params.width;
  if (width !== 8 && width !== 16 && width !== 32) {
    throw new BitError('params.width 只能是 8、16 或 32');
  }
  const value = params.value;
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new BitError('params.value 必须是整数');
  }
  if (value < 0 || value > maxUnsigned(width)) {
    throw new BitError(`params.value 必须是 0–${maxUnsigned(width)} 的整数（${width} 位无符号），收到 ${value}`);
  }
  let labels: string[] | undefined;
  if (params.labels !== undefined) {
    if (!Array.isArray(params.labels) || params.labels.some((l) => typeof l !== 'string' || l.trim() === '')) {
      throw new BitError('params.labels 必须是非空字符串数组');
    }
    if (params.labels.length > width) {
      throw new BitError(`params.labels 最多 ${width} 个（收到 ${params.labels.length} 个）`);
    }
    labels = params.labels.slice();
  }
  return { width, value, labels };
}

/** 校验并返回无符号值；越界一律报错，不截断 */
export function normalizeValue(value: unknown, width: BitWidth): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new BitError(`位串值必须是整数，收到「${String(value)}」`);
  }
  if (value < 0 || value > maxUnsigned(width)) {
    throw new BitError(`位串值必须在 0–${maxUnsigned(width)} 之间（${width} 位无符号），收到 ${value}`);
  }
  return value;
}

/** 位序号：0 是最低位（LSB） */
export function bitAt(value: number, width: BitWidth, index: number): 0 | 1 {
  assertBitIndex(index, width);
  return (Math.floor(value / 2 ** index) % 2) as 0 | 1;
}

function assertBitIndex(index: number, width: BitWidth): void {
  if (!Number.isInteger(index) || index < 0 || index >= width) {
    throw new BitError(`位序号 ${index} 越界（${width} 位位串的位序号是 0–${width - 1}，0 为最低位）`);
  }
}

export function bitWeight(index: number): number {
  return 2 ** index;
}

/** 翻转第 index 位，返回新的无符号值 */
export function flipBit(value: number, width: BitWidth, index: number): number {
  return setBit(value, width, index, bitAt(value, width, index) === 1 ? 0 : 1);
}

export function setBit(value: number, width: BitWidth, index: number, bit: 0 | 1): number {
  assertBitIndex(index, width);
  const weight = bitWeight(index);
  const current = bitAt(value, width, index);
  if (current === bit) return value;
  return bit === 1 ? value + weight : value - weight;
}

/** 按顺序应用一串翻转；序号非法时抛错，不做部分应用 */
export function applyFlips(value: number, width: BitWidth, flips: number[]): number {
  let out = value;
  for (const index of flips) {
    if (!Number.isInteger(index) || index < 0 || index >= width) {
      throw new BitError(`位序号 ${index} 越界（${width} 位位串的位序号是 0–${width - 1}，0 为最低位）`);
    }
    out = flipBit(out, width, index);
  }
  return out;
}

/** 从高位到低位给出各位（界面从左到右） */
export function toBits(value: number, width: BitWidth): (0 | 1)[] {
  const out: (0 | 1)[] = [];
  for (let i = width - 1; i >= 0; i -= 1) out.push(bitAt(value, width, i));
  return out;
}

export function toBinary(value: number, width: BitWidth): string {
  const bits = toBits(value, width).join('');
  const groups: string[] = [];
  for (let i = 0; i < bits.length; i += 4) groups.push(bits.slice(i, i + 4));
  return groups.join(' ');
}

export function toHex(value: number, width: BitWidth): string {
  const digits = width / 4;
  return `0x${value.toString(16).toUpperCase().padStart(digits, '0')}`;
}

export function unsignedValue(value: number, width: BitWidth): number {
  return normalizeValue(value, width);
}

/** 按补码解释 */
export function signedValue(value: number, width: BitWidth): number {
  const signBit = 2 ** (width - 1);
  return value >= signBit ? value - 2 ** width : value;
}

export interface BitRow {
  /** 位序号，0 为最低位 */
  index: number;
  weight: number;
  bit: 0 | 1;
  /** 标签（若 params.labels 提供） */
  label?: string;
  /** 该位所在的十六进制数字（从高到低，0 基） */
  hexDigitIndex: number;
  /** 该位是否是所在十六进制数字的最高位 */
  isGroupHead: boolean;
}

export interface Nibble {
  index: number;
  bits: string;
  hex: string;
  value: number;
}

export interface BitInspection {
  width: BitWidth;
  value: number;
  bits: string;
  hex: string;
  unsigned: number;
  signed: number;
  signBit: 0 | 1;
  isNegative: boolean;
  rows: BitRow[];
  nibbles: Nibble[];
}

/** 逐位表格：从高位到低位排列，与界面顺序一致 */
export function bitTable(value: number, width: BitWidth, labels?: string[]): BitRow[] {
  const rows: BitRow[] = [];
  for (let i = width - 1; i >= 0; i -= 1) {
    const position = width - 1 - i;
    const label = labels && position < labels.length ? labels[position] : undefined;
    rows.push({
      index: i,
      weight: bitWeight(i),
      bit: bitAt(value, width, i),
      label,
      hexDigitIndex: Math.floor(position / 4),
      isGroupHead: position % 4 === 0,
    });
  }
  return rows;
}

export function nibbles(value: number, width: BitWidth): Nibble[] {
  const out: Nibble[] = [];
  const digits = width / 4;
  for (let d = 0; d < digits; d += 1) {
    const shift = (digits - 1 - d) * 4;
    const v = Math.floor(value / 2 ** shift) % 16;
    out.push({ index: d, bits: v.toString(2).padStart(4, '0'), hex: v.toString(16).toUpperCase(), value: v });
  }
  return out;
}

export function inspect(value: number, width: BitWidth, labels?: string[]): BitInspection {
  const v = normalizeValue(value, width);
  const signBit = bitAt(v, width, width - 1);
  return {
    width,
    value: v,
    bits: toBinary(v, width),
    hex: toHex(v, width),
    unsigned: unsignedValue(v, width),
    signed: signedValue(v, width),
    signBit,
    isNegative: signBit === 1,
    rows: bitTable(v, width, labels),
    nibbles: nibbles(v, width),
  };
}

/** 位宽对应的单位说明，界面上必须写清 */
export function widthLabel(width: BitWidth): string {
  return `${width} 位（${width / 8} 字节）`;
}
