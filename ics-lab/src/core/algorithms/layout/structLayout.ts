/**
 * 4.3 数组 / 结构体 / 联合体的分配与数据的对齐。
 *
 * 纯函数、无 React / DOM；界面上的每个偏移、填充字节与大小都由本文件按对齐规则算出。
 *
 * 对齐规则（教材 4.3.4，p866）：
 * - 整个结构体的对齐方式与其中对齐方式最严格的成员相同；
 * - 每个成员在满足其对齐方式的前提下取最小可用偏移（内部插空）；
 * - 结构体大小为对齐边界长度的整数倍（尾部插空）。
 *
 * 数据模型：
 * - 默认 `model: 'i386'`（i386 System V）：short 对齐 2；int、float、double、指针对齐 4；
 *   long 为 4 字节；double 为 8 字节但只按 4 字节对齐（教材 p866）。
 * - 可选 `model: 'amd64'`（LP64）：long 与指针为 8 字节且按 8 字节对齐，double 按 8 字节对齐。
 * - 契约外的扩展：`packed`（成员按 1 字节对齐，等价于 __attribute__((packed))）。
 */

export class LabParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LabParamError';
  }
}

export type MemberType = 'char' | 'short' | 'int' | 'long' | 'float' | 'double' | 'ptr';
export type LayoutModel = 'i386' | 'amd64';

export interface LayoutMember {
  name: string;
  type: MemberType;
  /** 数组元素个数；不写表示非数组 */
  array?: number;
}

export interface LayoutParams {
  kind: 'struct' | 'union';
  members: LayoutMember[];
  /** 强制整体对齐（等价于 __attribute__((aligned(n)))）；不写则按自然对齐 */
  align?: number;
  /** 契约外扩展：成员按 1 字节对齐 */
  packed?: boolean;
  /** 契约外扩展：数据模型，默认 i386 */
  model?: LayoutModel;
}

interface TypeInfo {
  size: number;
  align: number;
}

const MODELS: Record<LayoutModel, Record<MemberType, TypeInfo>> = {
  i386: {
    char: { size: 1, align: 1 },
    short: { size: 2, align: 2 },
    int: { size: 4, align: 4 },
    long: { size: 4, align: 4 },
    float: { size: 4, align: 4 },
    double: { size: 8, align: 4 },
    ptr: { size: 4, align: 4 },
  },
  amd64: {
    char: { size: 1, align: 1 },
    short: { size: 2, align: 2 },
    int: { size: 4, align: 4 },
    long: { size: 8, align: 8 },
    float: { size: 4, align: 4 },
    double: { size: 8, align: 8 },
    ptr: { size: 8, align: 8 },
  },
};

export const MEMBER_TYPES: MemberType[] = ['char', 'short', 'int', 'long', 'float', 'double', 'ptr'];

const MAX_TOTAL_BYTES = 4096;
const ALLOWED_ALIGNS = [1, 2, 4, 8, 16, 32];

export function typeInfo(type: MemberType, model: LayoutModel): TypeInfo {
  return MODELS[model][type];
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

/** 校验并规范化 params；不合法直接抛 LabParamError */
export function parseLayoutParams(raw: Record<string, unknown>): LayoutParams {
  const kind = raw.kind;
  if (kind !== 'struct' && kind !== 'union') {
    throw new LabParamError(`params.kind 必须是 'struct' 或 'union'，收到「${String(kind)}」`);
  }
  const members = raw.members;
  if (!Array.isArray(members) || members.length === 0) {
    throw new LabParamError('params.members 必须是非空数组（每个成员写 name 与 type）');
  }
  const parsed: LayoutMember[] = [];
  const seen = new Set<string>();
  members.forEach((item, i) => {
    if (item === null || typeof item !== 'object') {
      throw new LabParamError(`params.members[${i}] 必须是对象 { name, type, array? }`);
    }
    const m = item as Record<string, unknown>;
    const name = m.name;
    if (typeof name !== 'string' || name.trim() === '') {
      throw new LabParamError(`params.members[${i}].name 必须是非空字符串`);
    }
    if (seen.has(name)) throw new LabParamError(`成员名「${name}」重复（同一结构体内成员名不能重复）`);
    seen.add(name);
    const type = m.type;
    if (typeof type !== 'string' || !MEMBER_TYPES.includes(type as MemberType)) {
      throw new LabParamError(
        `params.members[${i}].type 必须是 ${MEMBER_TYPES.join(' / ')} 之一，收到「${String(type)}」`,
      );
    }
    let array: number | undefined;
    if (m.array !== undefined) {
      if (!isPositiveInt(m.array)) {
        throw new LabParamError(`params.members[${i}].array 必须是正整数（元素个数），收到「${String(m.array)}」`);
      }
      array = m.array;
    }
    parsed.push({ name, type: type as MemberType, array });
  });

  let align: number | undefined;
  if (raw.align !== undefined) {
    if (!ALLOWED_ALIGNS.includes(raw.align as number)) {
      throw new LabParamError(
        `params.align 必须是 ${ALLOWED_ALIGNS.join(' / ')} 之一（强制对齐字节数），收到「${String(raw.align)}」`,
      );
    }
    align = raw.align as number;
  }

  let packed: boolean | undefined;
  if (raw.packed !== undefined) {
    if (typeof raw.packed !== 'boolean') {
      throw new LabParamError(`params.packed 必须是布尔值，收到「${String(raw.packed)}」`);
    }
    packed = raw.packed;
  }

  let model: LayoutModel | undefined;
  if (raw.model !== undefined) {
    if (raw.model !== 'i386' && raw.model !== 'amd64') {
      throw new LabParamError(`params.model 必须是 'i386' 或 'amd64'，收到「${String(raw.model)}」`);
    }
    model = raw.model;
  }

  return { kind, members: parsed, align, packed, model };
}

export interface LayoutMemberResult {
  index: number;
  name: string;
  type: MemberType;
  /** 数组元素个数；非数组为 1 */
  elementCount: number;
  elementSize: number;
  /** 成员占用的总字节数 */
  size: number;
  /** 实际使用的对齐（packed 时为 1） */
  align: number;
  naturalAlign: number;
  offset: number;
  /** 与上一个成员之间的填充字节数 */
  paddingBefore: number;
  /** 该成员在整体中的字节范围 [offset, offset + size) */
  byteRange: [number, number];
}

export interface ByteCell {
  offset: number;
  kind: 'member' | 'padding';
  memberIndex: number | null;
  memberName: string | null;
  /** 在成员内的第几个字节；填充字节为 null */
  byteInMember: number | null;
}

export interface LayoutResult {
  kind: 'struct' | 'union';
  model: LayoutModel;
  packed: boolean;
  forcedAlign: number | null;
  members: LayoutMemberResult[];
  /** 整体大小（字节） */
  size: number;
  /** 整体对齐（字节） */
  align: number;
  naturalAlign: number;
  internalPadding: number;
  tailPadding: number;
  paddingBytes: number;
  bytes: ByteCell[];
  notes: string[];
}

function alignUp(value: number, align: number): number {
  return align <= 1 ? value : Math.ceil(value / align) * align;
}

export function computeLayout(params: LayoutParams): LayoutResult {
  const model = params.model ?? 'i386';
  const packed = params.packed === true;
  const forcedAlign = params.align ?? null;

  const members: LayoutMemberResult[] = [];
  let offset = 0;
  let internalPadding = 0;
  let naturalAlign = 1;
  let maxSize = 0;

  params.members.forEach((m, index) => {
    const info = typeInfo(m.type, model);
    const elementCount = m.array ?? 1;
    const size = info.size * elementCount;
    const align = packed ? 1 : info.align;
    const paddingBefore = params.kind === 'struct' ? alignUp(offset, align) - offset : 0;
    if (params.kind === 'struct') {
      offset += paddingBefore;
      internalPadding += paddingBefore;
    }
    const memberOffset = params.kind === 'struct' ? offset : 0;
    members.push({
      index,
      name: m.name,
      type: m.type,
      elementCount,
      elementSize: info.size,
      size,
      align,
      naturalAlign: info.align,
      offset: memberOffset,
      paddingBefore,
      byteRange: [memberOffset, memberOffset + size],
    });
    naturalAlign = Math.max(naturalAlign, info.align);
    maxSize = Math.max(maxSize, size);
    if (params.kind === 'struct') offset += size;
  });

  const used = params.kind === 'struct' ? offset : maxSize;
  const align = packed ? 1 : Math.max(naturalAlign, forcedAlign ?? 1);
  const size = alignUp(used, align);
  const tailPadding = size - used;

  if (size > MAX_TOTAL_BYTES) {
    throw new LabParamError(`整体大小 ${size} 字节超过本实验支持的上限 ${MAX_TOTAL_BYTES} 字节`);
  }

  const bytes: ByteCell[] = [];
  for (let i = 0; i < size; i += 1) {
    bytes.push({ offset: i, kind: 'padding', memberIndex: null, memberName: null, byteInMember: null });
  }
  for (const m of members) {
    for (let i = m.offset; i < m.offset + m.size; i += 1) {
      bytes[i] = {
        offset: i,
        kind: 'member',
        memberIndex: m.index,
        memberName: m.name,
        byteInMember: i - m.offset,
      };
    }
  }
  if (params.kind === 'union') {
    // 联合体所有成员都从偏移 0 开始重叠，逐字节视图按「最大成员」标注，其余成员在成员表里对照
    const largest = members.reduce((a, b) => (b.size > a.size ? b : a), members[0]);
    for (let i = 0; i < size; i += 1) {
      bytes[i] =
        i < largest.size
          ? { offset: i, kind: 'member', memberIndex: largest.index, memberName: largest.name, byteInMember: i }
          : { offset: i, kind: 'padding', memberIndex: null, memberName: null, byteInMember: null };
    }
  }

  const notes: string[] = [];
  notes.push(
    `数据模型：${model === 'i386' ? 'i386 System V（IA-32）' : 'LP64（x86-64）'}；` +
      `整体自然对齐 = 所有成员自然对齐的最大值 = ${naturalAlign} 字节`,
  );
  if (packed) notes.push('已按 packed 处理：每个成员按 1 字节对齐，整体对齐也是 1 字节');
  if (forcedAlign !== null && !packed) {
    notes.push(`强制对齐 ${forcedAlign} 字节：整体对齐取 max(自然对齐 ${naturalAlign}, ${forcedAlign}) = ${align} 字节`);
  }
  for (const m of members) {
    if (m.paddingBefore > 0) {
      notes.push(`成员 ${m.name} 之前插入 ${m.paddingBefore} 字节填充，使它落在 ${m.align} 字节边界上（偏移 ${m.offset}）`);
    }
  }
  if (tailPadding > 0) {
    notes.push(`尾部插入 ${tailPadding} 字节填充，使整体大小 ${size} 是对齐边界 ${align} 的整数倍`);
  }
  if (params.kind === 'union') {
    notes.push(`联合体所有成员偏移都是 0，大小取最大成员 ${maxSize} 字节并按整体对齐补齐`);
  }

  return {
    kind: params.kind,
    model,
    packed,
    forcedAlign,
    members,
    size,
    align,
    naturalAlign,
    internalPadding,
    tailPadding,
    paddingBytes: internalPadding + tailPadding,
    bytes,
    notes,
  };
}

/** 按给定顺序重排成员；order 必须是 0…n−1 的一个排列 */
export function reorderMembers(members: LayoutMember[], order: number[]): LayoutMember[] {
  if (order.length !== members.length) {
    throw new LabParamError(`重排顺序的长度 ${order.length} 与成员个数 ${members.length} 不一致`);
  }
  const sorted = [...order].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i += 1) {
    if (sorted[i] !== i) throw new LabParamError('重排顺序必须是 0…n−1 的一个排列');
  }
  return order.map((i) => members[i]);
}

export interface OrderVariant {
  order: number[];
  names: string[];
  size: number;
  paddingBytes: number;
}

/**
 * 找出让整体最小的成员顺序。
 * 成员数 ≤ limit 时穷举全部排列（结果可靠）；超过时按对齐从大到小排（启发式，界面会标注）。
 */
export function bestOrder(params: LayoutParams, limit = 7): { exhaustive: boolean; best: OrderVariant | null } {
  const n = params.members.length;
  if (params.kind === 'union' || n === 0) return { exhaustive: true, best: null };

  const evaluate = (order: number[]): OrderVariant => {
    const result = computeLayout({ ...params, members: reorderMembers(params.members, order) });
    return {
      order,
      names: order.map((i) => params.members[i].name),
      size: result.size,
      paddingBytes: result.paddingBytes,
    };
  };

  if (n > limit) {
    const model = params.model ?? 'i386';
    const order = params.members
      .map((_, i) => i)
      .sort((a, b) => {
        const ia = typeInfo(params.members[a].type, model);
        const ib = typeInfo(params.members[b].type, model);
        return ib.align - ia.align || ia.size - ib.size || a - b;
      });
    return { exhaustive: false, best: evaluate(order) };
  }

  let best: OrderVariant | null = null;
  const order = params.members.map((_, i) => i);
  const permute = (k: number): void => {
    if (k === n) {
      const variant = evaluate([...order]);
      if (
        best === null ||
        variant.size < best.size ||
        (variant.size === best.size && variant.paddingBytes < best.paddingBytes)
      ) {
        best = variant;
      }
      return;
    }
    for (let i = k; i < n; i += 1) {
      [order[k], order[i]] = [order[i], order[k]];
      permute(k + 1);
      [order[k], order[i]] = [order[i], order[k]];
    }
  };
  permute(0);
  return { exhaustive: true, best };
}

export function describeType(type: MemberType, model: LayoutModel): string {
  const info = typeInfo(type, model);
  return `${type}（${info.size} 字节，对齐 ${info.align}）`;
}
