/**
 * 重定位（5.4）：给定符号值 S、加数 A 与重定位位置 P，按类型公式推导写回值。
 *
 * 纯 TypeScript：无 React、无 DOM。写回值一律由公式算出，界面不写死答案。
 *
 * 记号（与教材一致）：
 * - S = ADDR(r_sym)：符号在运行时的存储地址；
 * - A = 加数（教材里叫 init，即需要重定位的那 4 字节的初始值）；
 * - P = 需要重定位处的地址 = 所在节的运行时起始地址 + r_offset；
 * - PC 相对方式下 PC = P − A（教材：ADDR(.text) + r_offset − init）。
 *
 * 四种类型：
 * - R_386_32、R_X86_64_32：绝对地址，V = S + A，必须落在 32 位无符号范围内；
 * - R_386_PC32、R_X86_64_PC32：PC 相对，V = S + A − P，必须落在 32 位补码范围内。
 *
 * 超出范围一律报「重定位溢出」并停在当前步，**不截断**。
 */

export const RELOC_TYPES = ['R_386_32', 'R_386_PC32', 'R_X86_64_32', 'R_X86_64_PC32'] as const;

export type RelocType = (typeof RELOC_TYPES)[number];

export interface RelocEntry {
  type: RelocType;
  /** r_offset：重定位位置相对于所在节的字节偏移 */
  offset: number;
  symbol: string;
  /** 加数 A（可为负，例如 call 指令里的 −4） */
  addend: number;
  /** 可选：直接给出重定位位置的地址 P，覆盖 p + offset */
  p?: number;
}

export interface RelocSpec {
  entries: RelocEntry[];
  symbolValues: Record<string, number>;
  /** 所在节在运行时的起始地址 ADDR(.text) */
  p: number;
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export interface RelocRule {
  type: RelocType;
  /** 是否 PC 相对 */
  relative: boolean;
  /** 写回值允许的范围 */
  range: 'u32' | 's32';
  /** 公式 */
  formula: string;
  /** 教材里的说法 */
  textbook: string;
}

export const RELOC_RULES: Record<RelocType, RelocRule> = {
  R_386_32: {
    type: 'R_386_32',
    relative: false,
    range: 'u32',
    formula: 'V = S + A',
    textbook: '绝对地址方式：重定位值 = 初始值 + 所引用符号地址',
  },
  R_386_PC32: {
    type: 'R_386_PC32',
    relative: true,
    range: 's32',
    formula: 'V = S + A − P',
    textbook: 'PC 相对方式：重定位值 = 跳转目标地址 − PC，PC = P − A',
  },
  R_X86_64_32: {
    type: 'R_X86_64_32',
    relative: false,
    range: 'u32',
    formula: 'V = S + A',
    textbook: 'x86-64 绝对地址（零扩展到 64 位），值必须能放进 32 位无符号',
  },
  R_X86_64_PC32: {
    type: 'R_X86_64_PC32',
    relative: true,
    range: 's32',
    formula: 'V = S + A − P',
    textbook: 'x86-64 PC 相对，值必须能放进 32 位补码',
  },
};

/** 需要重定位的字段宽度（字节）：四种类型都是 4 字节 */
export const FIELD_BYTES = 4;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isNonNegInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function formatHex(value: number, digits = 8): string {
  if (!Number.isFinite(value)) return '—';
  const v = Math.trunc(value);
  const body = Math.abs(v).toString(16).toUpperCase().padStart(digits, '0');
  return v < 0 ? `-0x${body}` : `0x${body}`;
}

/** 按 32 位补码解释 */
export function toSigned32(value: number): number {
  const v = ((Math.trunc(value) % 4294967296) + 4294967296) % 4294967296;
  return v >= 2147483648 ? v - 4294967296 : v;
}

/* ------------------------------------------------------------------ */
/* 参数校验                                                            */
/* ------------------------------------------------------------------ */

export function parseRelocSpec(params: Record<string, unknown>): ParseResult<RelocSpec> {
  if (!isRecord(params)) return { ok: false, errors: ['params 必须是对象'] };
  const errors: string[] = [];

  const rawEntries = params.entries;
  const entries: RelocEntry[] = [];
  if (!Array.isArray(rawEntries) || rawEntries.length === 0) {
    errors.push('params.entries 必须是非空数组（每项是一条重定位表项）');
  } else {
    rawEntries.forEach((item, i) => {
      const label = `params.entries[${i}]`;
      if (!isRecord(item)) {
        errors.push(`${label} 必须是对象`);
        return;
      }
      const { type, offset, symbol, addend, p } = item;
      let ok = true;
      if (typeof type !== 'string' || !RELOC_TYPES.includes(type as RelocType)) {
        errors.push(`${label}.type 只能是 ${RELOC_TYPES.join(' / ')}，收到「${String(type)}」`);
        ok = false;
      }
      if (!isNonNegInt(offset)) {
        errors.push(`${label}.offset 必须是非负整数（r_offset，单位字节）`);
        ok = false;
      }
      if (!isNonEmptyString(symbol)) {
        errors.push(`${label}.symbol 必须是非空字符串（所引用的符号名）`);
        ok = false;
      }
      if (typeof addend !== 'number' || !Number.isInteger(addend)) {
        errors.push(`${label}.addend 必须是整数（加数 A，可为负）`);
        ok = false;
      }
      if (p !== undefined && !isNonNegInt(p)) {
        errors.push(`${label}.p 若给出必须是非负整数（重定位位置的地址）`);
        ok = false;
      }
      if (!ok) return;
      const entry: RelocEntry = {
        type: type as RelocType,
        offset: offset as number,
        symbol: (symbol as string).trim(),
        addend: addend as number,
      };
      if (p !== undefined) entry.p = p as number;
      entries.push(entry);
    });
  }

  const rawValues = params.symbolValues;
  const symbolValues: Record<string, number> = {};
  if (!isRecord(rawValues)) {
    errors.push('params.symbolValues 必须是对象（符号名 → 运行时地址）');
  } else {
    for (const [name, value] of Object.entries(rawValues)) {
      if (typeof value !== 'number' || !Number.isInteger(value)) {
        errors.push(`params.symbolValues["${name}"] 必须是整数（符号在运行时的地址）`);
        continue;
      }
      symbolValues[name] = value;
    }
  }

  if (!isNonNegInt(params.p)) {
    errors.push('params.p 必须是非负整数（所在节在运行时的起始地址）');
  }

  const missing = new Set<string>();
  for (const entry of entries) {
    if (!Object.prototype.hasOwnProperty.call(symbolValues, entry.symbol)) missing.add(entry.symbol);
  }
  if (missing.size > 0) {
    errors.push(`params.symbolValues 缺少这些符号的值：${[...missing].join('、')}`);
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { entries, symbolValues, p: params.p as number } };
}

/* ------------------------------------------------------------------ */
/* 逐步推导                                                            */
/* ------------------------------------------------------------------ */

export interface RelocDerivation {
  title: string;
  /** 代入前的公式 */
  expr: string;
  /** 代入数字后的算式 */
  substituted: string;
  /** 该步得到的数值；不适用时为 null */
  value: number | null;
  note?: string;
  /** 这一步是否就是出错的那一步 */
  isError?: boolean;
}

export interface RelocComputation {
  index: number;
  entry: RelocEntry;
  rule: RelocRule;
  /** S：符号值 */
  symbolValue: number;
  /** A：加数 */
  addend: number;
  /** 所在节运行时起始地址 */
  sectionBase: number;
  /** P：需要重定位处的地址 */
  place: number;
  /** PC 相对方式下的 PC 值；绝对方式为 null */
  pc: number | null;
  /** 未做范围检查的数学结果 */
  raw: number;
  /** 写回的 32 位无符号值；溢出时为 null（不截断） */
  value: number | null;
  /** 写回值按 32 位补码解释 */
  signed: number | null;
  /** 写回的 4 个字节（小端）；溢出时为 null */
  bytes: number[] | null;
  overflow: boolean;
  error?: string;
  derivation: RelocDerivation[];
}

const U32_MAX = 4294967295;
const S32_MIN = -2147483648;
const S32_MAX = 2147483647;

function bytesLE(value: number): number[] {
  const u = ((Math.trunc(value) % 4294967296) + 4294967296) % 4294967296;
  return [u & 0xff, (u >>> 8) & 0xff, (u >>> 16) & 0xff, (u >>> 24) & 0xff];
}

function rangeText(rule: RelocRule): string {
  return rule.range === 'u32'
    ? `0 – ${formatHex(U32_MAX)}（32 位无符号）`
    : `${S32_MIN} – ${S32_MAX}（32 位补码）`;
}

/** 推导第 index 条重定位表项；结果里带完整的逐步过程 */
export function computeRelocation(spec: RelocSpec, index: number): RelocComputation {
  const entry = spec.entries[index];
  if (!entry) {
    throw new RangeError(`重定位表项下标 ${index} 越界（共 ${spec.entries.length} 条）`);
  }
  const rule = RELOC_RULES[entry.type];
  const symbolValue = spec.symbolValues[entry.symbol];
  const sectionBase = spec.p;
  const place = entry.p !== undefined ? entry.p : sectionBase + entry.offset;
  const addend = entry.addend;
  const pc = rule.relative ? place - addend : null;
  const raw = rule.relative ? symbolValue + addend - place : symbolValue + addend;

  const derivation: RelocDerivation[] = [];
  derivation.push({
    title: `取符号值 S = ADDR(${entry.symbol})`,
    expr: 'S',
    substituted: `S = ${formatHex(symbolValue)}`,
    value: symbolValue,
  });
  derivation.push({
    title: '取加数 A（教材里的 init）',
    expr: 'A',
    substituted: `A = ${addend}`,
    value: addend,
  });
  derivation.push({
    title: '算重定位位置的地址 P',
    expr: entry.p !== undefined ? 'P = 表项给出的地址' : 'P = 所在节起始地址 + r_offset',
    substituted:
      entry.p !== undefined
        ? `P = ${formatHex(place)}`
        : `P = ${formatHex(sectionBase)} + ${formatHex(entry.offset, 2)} = ${formatHex(place)}`,
    value: place,
  });

  let overflow = false;
  let error: string | undefined;
  let value: number | null = null;
  let signed: number | null = null;
  let bytes: number[] | null = null;

  if (rule.relative) {
    derivation.push({
      title: '算 PC（下一条指令的地址）',
      expr: 'PC = P − A',
      substituted: `PC = ${formatHex(place)} − (${addend}) = ${formatHex(pc as number)}`,
      value: pc,
      note: '教材：PC = ADDR(.text) + r_offset − init；call 指令的 init = −4，所以 PC 比 P 大 4',
    });
    derivation.push({
      title: '按 PC 相对公式算重定位值',
      expr: 'V = S − PC = S + A − P',
      substituted: `V = ${formatHex(symbolValue)} − ${formatHex(pc as number)} = ${raw}`,
      value: raw,
    });
  } else {
    derivation.push({
      title: '按绝对地址公式算重定位值',
      expr: 'V = S + A',
      substituted: `V = ${formatHex(symbolValue)} + (${addend}) = ${raw}`,
      value: raw,
    });
  }

  if (rule.range === 'u32') {
    if (raw < 0 || raw > U32_MAX) {
      overflow = true;
      error = `重定位溢出：${entry.type} 的写回值 ${raw} 不在 ${rangeText(rule)} 内`;
    }
  } else if (raw < S32_MIN || raw > S32_MAX) {
    overflow = true;
    error = `重定位溢出：${entry.type} 的写回值 ${raw} 不在 ${rangeText(rule)} 内`;
  }

  if (overflow) {
    derivation.push({
      title: '检查写回值是否落在该类型允许的范围内',
      expr: `允许范围：${rangeText(rule)}`,
      substituted: `V = ${raw}`,
      value: raw,
      note: error,
      isError: true,
    });
  } else {
    value = ((raw % 4294967296) + 4294967296) % 4294967296;
    signed = toSigned32(raw);
    bytes = bytesLE(raw);
    derivation.push({
      title: '检查写回值是否落在该类型允许的范围内',
      expr: `允许范围：${rangeText(rule)}`,
      substituted: `V = ${raw}，在范围内`,
      value: raw,
    });
    derivation.push({
      title: '把结果按小端写回 4 个字节',
      expr: 'M[P .. P+3] ← V（小端）',
      substituted: `写入 ${bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ')}`,
      value,
      note: `写回值 ${formatHex(value)}（十进制 ${value}；按 32 位补码解释为 ${signed}）`,
    });
  }

  const computation: RelocComputation = {
    index,
    entry,
    rule,
    symbolValue,
    addend,
    sectionBase,
    place,
    pc,
    raw,
    value,
    signed,
    bytes,
    overflow,
    derivation,
  };
  if (error) computation.error = error;
  return computation;
}

export function computeAllRelocations(spec: RelocSpec): RelocComputation[] {
  return spec.entries.map((_, i) => computeRelocation(spec, i));
}

/** 逐步推导时一共有多少步（所有表项的推导步之和） */
export function totalDerivationSteps(spec: RelocSpec): number {
  return spec.entries.reduce(
    (sum, _, i) => sum + computeRelocation(spec, i).derivation.length,
    0,
  );
}
