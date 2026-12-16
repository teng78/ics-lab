/**
 * 4.4 数组的越界访问：在**隔离的示意内存**上显示越界访问的后果。
 *
 * 纯函数、无 React / DOM；界面上的每个地址、每个被覆盖的字节都由本文件算出。
 *
 * 模型（界面必须写清）：
 * - 示意内存 = [base, base + size)，与真实内存无关，不会真的写任何东西；
 * - 目标对象 = [base + objectOffset, base + objectOffset + objectSize)，初始内容全 0（objectOffset 缺省为 0）；
 * - 相邻数据 = 示意内存里对象以外的字节，初始内容全 0xAA，用来观察被覆盖的后果；
 * - 一次访问 { index, width } 表示「下标为 index、元素大小为 width 字节」的读写，
 *   访问地址 = 对象起始地址 + index × width，访问字节数 = width；
 * - 访问超出示意内存范围时**报错并停在这一步**，不截断、不继续往后算。
 *
 * 本实验只讲风险原理与防御：不构造攻击载荷，不给出利用步骤，写入的是中性的演示值。
 */

export class LabParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LabParamError';
  }
}

export interface BoundsAccess {
  /** 数组下标（可为负，表示向低地址方向越界） */
  index: number;
  /** 元素大小 / 访问位宽（字节） */
  width: number;
  /** 契约外扩展：写入的演示值；不写则每个字节写 0x5A */
  value?: number;
}

export interface BoundsParams {
  base: number;
  size: number;
  objectSize: number;
  accesses: BoundsAccess[];
  /** 契约外扩展：目标对象在示意内存内的起始偏移（字节），默认 0（即从 base 开始） */
  objectOffset?: number;
}

const ALLOWED_WIDTHS = [1, 2, 4, 8];
/** 演示用写入字节（中性值，不构成任何载荷） */
export const DEMO_BYTE = 0x5a;
/** 相邻数据的初始字节 */
export const NEIGHBOR_BYTE = 0xaa;

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

/** 校验并规范化 params；不合法直接抛 LabParamError */
export function parseBoundsParams(raw: Record<string, unknown>): BoundsParams {
  const base = raw.base;
  if (!isNonNegativeInt(base)) {
    throw new LabParamError(`params.base 必须是非负整数（示意内存基址，单位：字节），收到「${String(base)}」`);
  }
  const size = raw.size;
  if (!isNonNegativeInt(size) || size === 0) {
    throw new LabParamError(`params.size 必须是正整数（示意内存字节数），收到「${String(size)}」`);
  }
  const objectSize = raw.objectSize;
  if (!isNonNegativeInt(objectSize) || objectSize === 0) {
    throw new LabParamError(`params.objectSize 必须是正整数（目标对象字节数），收到「${String(objectSize)}」`);
  }
  if (objectSize > size) {
    throw new LabParamError(`params.objectSize（${objectSize} 字节）不能大于 params.size（${size} 字节）`);
  }
  let objectOffset: number | undefined;
  if (raw.objectOffset !== undefined) {
    if (!isNonNegativeInt(raw.objectOffset)) {
      throw new LabParamError(
        `params.objectOffset 必须是非负整数（目标对象在示意内存内的起始偏移，单位：字节），收到「${String(raw.objectOffset)}」`,
      );
    }
    if ((raw.objectOffset as number) + objectSize > size) {
      throw new LabParamError(
        `params.objectOffset（${String(raw.objectOffset)}）+ objectSize（${objectSize}）超出 params.size（${size} 字节）`,
      );
    }
    objectOffset = raw.objectOffset as number;
  }
  const accesses = raw.accesses;
  if (!Array.isArray(accesses) || accesses.length === 0) {
    throw new LabParamError('params.accesses 必须是非空数组（每项写 index 与 width）');
  }
  const parsed: BoundsAccess[] = accesses.map((item, i) => {
    if (item === null || typeof item !== 'object') {
      throw new LabParamError(`params.accesses[${i}] 必须是对象 { index, width }`);
    }
    const a = item as Record<string, unknown>;
    if (!isInt(a.index)) {
      throw new LabParamError(`params.accesses[${i}].index 必须是整数（数组下标），收到「${String(a.index)}」`);
    }
    if (!isInt(a.width) || !ALLOWED_WIDTHS.includes(a.width as number)) {
      throw new LabParamError(
        `params.accesses[${i}].width 必须是 ${ALLOWED_WIDTHS.join(' / ')} 之一（元素字节数），收到「${String(a.width)}」`,
      );
    }
    const width = a.width as number;
    let value: number | undefined;
    if (a.value !== undefined) {
      if (!isNonNegativeInt(a.value)) {
        throw new LabParamError(`params.accesses[${i}].value 必须是非负整数，收到「${String(a.value)}」`);
      }
      const max = width >= 8 ? Number.MAX_SAFE_INTEGER : 2 ** (8 * width) - 1;
      if ((a.value as number) > max) {
        throw new LabParamError(`params.accesses[${i}].value = ${String(a.value)} 放不进 ${width} 字节`);
      }
      value = a.value as number;
    }
    return { index: a.index as number, width, value };
  });

  return { base, size, objectSize, accesses: parsed, objectOffset };
}

export type BoundsDirection = 'low' | 'high' | 'both' | null;

export interface TouchedByte {
  addr: number;
  before: number;
  after: number;
  region: 'object' | 'neighbor';
}

export interface BoundsStep {
  /** 访问序号（0 基） */
  index: number;
  /** 参数里的数组下标 */
  elementIndex: number;
  width: number;
  /** index × width（相对对象起始地址的字节偏移） */
  offset: number;
  addr: number;
  inBounds: boolean;
  direction: BoundsDirection;
  /** 落在对象内 / 落在对象外的字节数 */
  insideBytes: number;
  outsideBytes: number;
  /** 实际改动的字节 */
  touched: TouchedByte[];
  /** 被覆盖的相邻数据字节地址（升序） */
  clobbered: number[];
  /** 本步之后的示意内存快照 */
  memory: number[];
  /** 越出示意内存时的错误；出现即停止 */
  error: string | null;
}

export interface DefenseTip {
  title: string;
  detail: string;
}

export interface BoundsReport {
  params: BoundsParams;
  memoryStart: number;
  memoryEnd: number;
  objectStart: number;
  objectEnd: number;
  steps: BoundsStep[];
  /** 初始示意内存（任何访问之前） */
  initialMemory: number[];
  /** 因越出示意内存而停止 */
  stopped: boolean;
  error: string | null;
  finalMemory: number[];
  /** 已执行的访问里越界的次数 */
  outOfBounds: number;
  defenses: DefenseTip[];
  notes: string[];
}

/** 防御要点：只讲原理与做法，不涉及任何攻击步骤 */
export const BOUNDS_DEFENSES: DefenseTip[] = [
  {
    title: '访问前做下标边界检查',
    detail: 'C 语言不检查数组下标，越界访问属于未定义行为；访问前先判断 0 ≤ i < 元素个数是最直接的防线。',
  },
  {
    title: '长度用 sizeof 算，不写常数',
    detail: '数组长度写成 sizeof(a) / sizeof(a[0])，改数组大小时不会漏改。',
  },
  {
    title: '使用带长度限制的库函数',
    detail: '用 strncpy、snprintf 等带长度参数的函数；gets、strcpy 等不检查长度的函数不要用。',
  },
  {
    title: '编译器与运行时防护',
    detail: '栈保护（如 -fstack-protector）、地址空间随机化（ASLR）等机制能提高攻击难度，但不能替代边界检查。',
  },
  {
    title: '静态分析与带越界用例的测试',
    detail: '用静态分析工具和专门的边界用例（含下标等于元素个数的用例）尽早发现越界访问。',
  },
];

function hex(value: number, digits = 8): string {
  return `0x${(value >>> 0).toString(16).toUpperCase().padStart(digits, '0')}`;
}

/** 在隔离示意内存上依次执行访问；越出示意内存时报错并停在该步 */
export function simulateBounds(params: BoundsParams): BoundsReport {
  const memoryStart = params.base;
  const memoryEnd = params.base + params.size;
  const objectStart = params.base + (params.objectOffset ?? 0);
  const objectEnd = objectStart + params.objectSize;

  const memory = new Array<number>(params.size).fill(NEIGHBOR_BYTE);
  for (let a = objectStart; a < objectEnd; a += 1) memory[a - memoryStart] = 0x00;
  const initialMemory = [...memory];

  const steps: BoundsStep[] = [];
  let stopped = false;
  let error: string | null = null;
  let outOfBounds = 0;

  params.accesses.forEach((access, index) => {
    if (stopped) return;
    const offset = access.index * access.width;
    const addr = objectStart + offset;
    const end = addr + access.width;

    if (addr < memoryStart || end > memoryEnd) {
      stopped = true;
      error =
        `第 ${index + 1} 次访问（下标 ${access.index}，${access.width} 字节）落在 ${hex(addr)}–${hex(end - 1)}，` +
        `越出示意内存范围 ${hex(memoryStart)}–${hex(memoryEnd - 1)}，已停在这一步`;
      steps.push({
        index,
        elementIndex: access.index,
        width: access.width,
        offset,
        addr,
        inBounds: false,
        direction: null,
        insideBytes: 0,
        outsideBytes: access.width,
        touched: [],
        clobbered: [],
        memory: [...memory],
        error,
      });
      return;
    }

    const insideBytes = Math.max(0, Math.min(end, objectEnd) - Math.max(addr, objectStart));
    const outsideBytes = access.width - insideBytes;
    const inBounds = outsideBytes === 0;
    let direction: BoundsDirection = null;
    if (!inBounds) {
      const low = addr < objectStart;
      const high = end > objectEnd;
      direction = low && high ? 'both' : low ? 'low' : 'high';
      outOfBounds += 1;
    }

    const bytes: number[] = [];
    for (let k = 0; k < access.width; k += 1) {
      if (access.value === undefined) bytes.push(DEMO_BYTE);
      else bytes.push(Math.floor(access.value / 2 ** (8 * k)) & 0xff);
    }

    const touched: TouchedByte[] = [];
    const clobbered: number[] = [];
    for (let k = 0; k < access.width; k += 1) {
      const a = addr + k;
      const pos = a - memoryStart;
      const before = memory[pos];
      const after = bytes[k];
      const region: TouchedByte['region'] = a >= objectStart && a < objectEnd ? 'object' : 'neighbor';
      if (before !== after) touched.push({ addr: a, before, after, region });
      if (region === 'neighbor' && before !== after) clobbered.push(a);
      memory[pos] = after;
    }

    steps.push({
      index,
      elementIndex: access.index,
      width: access.width,
      offset,
      addr,
      inBounds,
      direction,
      insideBytes,
      outsideBytes,
      touched,
      clobbered,
      memory: [...memory],
      error: null,
    });
  });

  const notes: string[] = [
    `示意内存 ${hex(memoryStart)}–${hex(memoryEnd - 1)}（${params.size} 字节）由本实验独立模拟，不会真的读写任何内存`,
    `目标对象占 ${hex(objectStart)}–${hex(objectEnd - 1)}（${params.objectSize} 字节），其余 ${params.size - params.objectSize} 字节是「相邻数据」（初始值 0xAA）`,
    `下标 index 是元素下标，元素大小 = width 字节，访问地址 = 对象起始地址 ${hex(objectStart)} + index × width`,
    `每次访问写入演示值${params.accesses.some((a) => a.value !== undefined) ? '（部分访问自带 value）' : ` ${hex(DEMO_BYTE, 2)}`}，不构成任何攻击载荷`,
  ];

  return {
    params,
    memoryStart,
    memoryEnd,
    objectStart,
    objectEnd,
    steps,
    initialMemory,
    stopped,
    error,
    finalMemory: [...memory],
    outOfBounds,
    defenses: BOUNDS_DEFENSES,
    notes,
  };
}

/** 已执行 n 次访问之后的示意内存；n 为 0 时是初始内存，越界时取最后一步 */
export function memoryAtStep(report: BoundsReport, executed: number): number[] {
  if (!Number.isInteger(executed) || executed <= 0) return [...report.initialMemory];
  const clamped = Math.min(executed, report.steps.length);
  return [...report.steps[clamped - 1].memory];
}
