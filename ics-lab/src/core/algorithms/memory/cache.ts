/**
 * 6.4 Cache 模拟：地址分解（标记 / 组号 / 块内偏移）、映射、替换与写策略。
 *
 * 纯 TypeScript，无 React / DOM；界面上的每个判定都由本文件算出。
 *
 * 教学模型：
 * - 数据容量 dataBytes、块大小 blockBytes；行数 = dataBytes ÷ blockBytes。
 * - 直接映射：每组 1 行；组相联：ways 行一组；全相联：全部行一组。
 * - 地址按 32 位字节地址分解：块内偏移 = log2(blockBytes) 位，
 *   组号 = log2(组数) 位，标记 = 其余高位；全相联时组号为 0 位。
 * - 缺失分类：冷缺失（该块此前从未被访问过）、冲突缺失（该块此前访问过，
 *   且在同容量的全相联 LRU cache 里本次会命中）、容量缺失（其余）。
 * - 写策略：写直达每次写都同时写主存；写回只在替换脏块时写回主存。
 *   写缺失一律先调入块（写分配），教材未给「写不分配」选项时按写分配处理。
 * - 非法输入（不是 2 的幂、不能整除、地址越界等）一律抛 LabParamError。
 */

export class LabParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LabParamError';
  }
}

export type CacheMapping = 'direct' | 'set' | 'full';
export type ReplacePolicy = 'lru' | 'fifo';
export type WritePolicy = 'write-through' | 'write-back';
export type CacheOp = 'read' | 'write';
export type MissKind = 'compulsory' | 'conflict' | 'capacity';

export interface CacheAccess {
  op: CacheOp;
  /** 字节地址 */
  addr: number;
}

export interface CacheParams {
  /** 数据容量（字节） */
  dataBytes: number;
  /** 块大小（字节） */
  blockBytes: number;
  mapping: CacheMapping;
  /** 组相联的路数；直接映射 / 全相联时不需要给 */
  ways?: number;
  /** 替换策略，默认 'lru' */
  replace?: ReplacePolicy;
  /** 写策略，默认 'write-through' */
  write?: WritePolicy;
  trace: CacheAccess[];
}

export interface NormalizedCacheParams {
  dataBytes: number;
  blockBytes: number;
  mapping: CacheMapping;
  ways: number;
  replace: ReplacePolicy;
  write: WritePolicy;
  trace: CacheAccess[];
}

export interface CacheGeometry {
  lines: number;
  sets: number;
  ways: number;
  offsetBits: number;
  indexBits: number;
  tagBits: number;
  /** 假定地址宽度 32 位 */
  addressBits: number;
}

export interface CacheLine {
  valid: boolean;
  tag: number;
  blockAddr: number;
  dirty: boolean;
  /** 装入时的访问序号 */
  loadedAt: number;
  /** 最近一次使用（含命中）的访问序号 */
  lastUsed: number;
}

export interface CacheStep {
  /** 0 基序号 */
  index: number;
  op: CacheOp;
  addr: number;
  tag: number;
  setIndex: number;
  offset: number;
  blockAddr: number;
  hit: boolean;
  missKind: MissKind | null;
  /** 本次访问最终落在的行号（命中或缺失装入后的行） */
  lineIndex: number;
  /** 缺失时选中的行号（全相联 / 组相联 / 直接映射统一给全局行号） */
  victimLine: number | null;
  /** 被替换出去的块；未替换任何有效块时为 null */
  evicted: { blockAddr: number; dirty: boolean } | null;
  /** 本步是否发生「写回主存」 */
  writeBack: boolean;
  /** 本步写主存的次数 */
  memoryWrites: number;
  notes: string[];
  linesAfter: CacheLine[];
  /** 截至本步的累计命中数 */
  hits: number;
  /** 截至本步的累计缺失数 */
  misses: number;
}

export interface CacheRun {
  params: NormalizedCacheParams;
  geometry: CacheGeometry;
  steps: CacheStep[];
  hits: number;
  misses: number;
  hitRate: number;
  compulsoryMisses: number;
  conflictMisses: number;
  capacityMisses: number;
  /** 读主存次数（每次缺失调入一块） */
  memoryReads: number;
  /** 写主存次数 */
  memoryWrites: number;
  /** 写回策略下因替换脏块而写回主存的次数 */
  writeBacks: number;
}

export interface CachePredictionCheck {
  correct: boolean;
  expected: 'hit' | 'miss';
  actual: 'hit' | 'miss' | null;
}

const MAX_ADDRESS = 0xffffffff;

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

function log2(n: number): number {
  return Math.log2(n);
}

function hex(value: number): string {
  return `0x${value.toString(16).toUpperCase()}`;
}

function emptyLine(): CacheLine {
  return { valid: false, tag: 0, blockAddr: 0, dirty: false, loadedAt: -1, lastUsed: -1 };
}

/** 校验并规范化 params；不合法直接抛 LabParamError */
export function parseCacheParams(raw: Record<string, unknown>): NormalizedCacheParams {
  const dataBytes = raw.dataBytes;
  const blockBytes = raw.blockBytes;
  const mapping = raw.mapping;
  const ways = raw.ways;
  const replace = raw.replace;
  const write = raw.write;
  const trace = raw.trace;

  if (!isPositiveInt(dataBytes)) {
    throw new LabParamError(`params.dataBytes 必须是正整数（数据容量，单位：字节），收到「${String(dataBytes)}」`);
  }
  if (!isPositiveInt(blockBytes)) {
    throw new LabParamError(`params.blockBytes 必须是正整数（块大小，单位：字节），收到「${String(blockBytes)}」`);
  }
  if (!isPowerOfTwo(blockBytes)) {
    throw new LabParamError(`params.blockBytes = ${blockBytes} 必须是 2 的幂：块内偏移要按位分解地址`);
  }
  if (blockBytes > dataBytes) {
    throw new LabParamError(`块大小 ${blockBytes} B 不能大于数据容量 ${dataBytes} B`);
  }
  if (dataBytes % blockBytes !== 0) {
    throw new LabParamError(`数据容量 ${dataBytes} B 不能被块大小 ${blockBytes} B 整除`);
  }
  const lines = dataBytes / blockBytes;

  if (mapping !== 'direct' && mapping !== 'set' && mapping !== 'full') {
    throw new LabParamError(`params.mapping 只能是 'direct' | 'set' | 'full'，收到「${String(mapping)}」`);
  }

  let resolvedWays: number;
  if (mapping === 'direct') {
    if (ways !== undefined && ways !== 1) {
      throw new LabParamError(`直接映射每组只有 1 行，params.ways 只能是 1，收到「${String(ways)}」`);
    }
    resolvedWays = 1;
  } else if (mapping === 'full') {
    if (ways !== undefined && ways !== lines) {
      throw new LabParamError(`全相联只有一组、共 ${lines} 行，params.ways 只能是 ${lines}，收到「${String(ways)}」`);
    }
    resolvedWays = lines;
  } else {
    if (!isPositiveInt(ways)) {
      throw new LabParamError(`组相联必须给出正整数 params.ways（每组行数），收到「${String(ways)}」`);
    }
    if (ways < 2) {
      throw new LabParamError(`组相联的 params.ways 至少为 2（否则退化成直接映射），收到 ${ways}`);
    }
    if (lines % ways !== 0) {
      throw new LabParamError(`行数 ${lines} 不能被路数 ${ways} 整除，无法分组`);
    }
    if (!isPowerOfTwo(lines / ways)) {
      throw new LabParamError(`组数 ${lines / ways} 必须是 2 的幂：组号要按位分解地址`);
    }
    resolvedWays = ways;
  }

  if (mapping !== 'full' && !isPowerOfTwo(lines)) {
    throw new LabParamError(`行数 ${lines} 必须是 2 的幂：${mapping === 'direct' ? '行号' : '组号'}要按位分解地址`);
  }

  if (replace !== undefined && replace !== 'lru' && replace !== 'fifo') {
    throw new LabParamError(`params.replace 只能是 'lru' | 'fifo'，收到「${String(replace)}」`);
  }
  if (write !== undefined && write !== 'write-through' && write !== 'write-back') {
    throw new LabParamError(`params.write 只能是 'write-through' | 'write-back'，收到「${String(write)}」`);
  }

  if (!Array.isArray(trace) || trace.length === 0) {
    throw new LabParamError('params.trace 必须是非空数组（访问序列：{ op, addr }）');
  }
  const parsedTrace: CacheAccess[] = trace.map((item, i) => {
    if (!item || typeof item !== 'object') {
      throw new LabParamError(`params.trace[${i}] 必须是 { op: 'read' | 'write', addr: number }`);
    }
    const op = (item as CacheAccess).op;
    const addr = (item as CacheAccess).addr;
    if (op !== 'read' && op !== 'write') {
      throw new LabParamError(`params.trace[${i}].op 只能是 'read' | 'write'，收到「${String(op)}」`);
    }
    if (typeof addr !== 'number' || !Number.isInteger(addr) || addr < 0) {
      throw new LabParamError(`params.trace[${i}].addr = ${String(addr)} 不是非负整数字节地址`);
    }
    if (addr > MAX_ADDRESS) {
      throw new LabParamError(`params.trace[${i}].addr = ${hex(addr)} 超出 32 位地址范围 0x0–0xFFFFFFFF`);
    }
    return { op, addr };
  });

  return {
    dataBytes,
    blockBytes,
    mapping,
    ways: resolvedWays,
    replace: (replace as ReplacePolicy | undefined) ?? 'lru',
    write: (write as WritePolicy | undefined) ?? 'write-through',
    trace: parsedTrace,
  };
}

/** 由参数推出行数 / 组数 / 各字段位数 */
export function cacheGeometry(params: NormalizedCacheParams): CacheGeometry {
  const lines = params.dataBytes / params.blockBytes;
  const sets = lines / params.ways;
  const offsetBits = log2(params.blockBytes);
  const indexBits = params.mapping === 'full' ? 0 : log2(sets);
  return {
    lines,
    sets,
    ways: params.ways,
    offsetBits,
    indexBits,
    tagBits: 32 - indexBits - offsetBits,
    addressBits: 32,
  };
}

/** 选牺牲行：先填空行，否则按 LRU / FIFO */
export function chooseVictim(candidates: CacheLine[], policy: ReplacePolicy): number {
  const empty = candidates.findIndex((l) => !l.valid);
  if (empty !== -1) return empty;
  let best = 0;
  for (let i = 1; i < candidates.length; i += 1) {
    const key = policy === 'lru' ? candidates[i].lastUsed : candidates[i].loadedAt;
    const bestKey = policy === 'lru' ? candidates[best].lastUsed : candidates[best].loadedAt;
    if (key < bestKey) best = i;
  }
  return best;
}

/** 同容量的全相联 LRU 参考模型：用来区分冲突缺失与容量缺失 */
function fullyAssociativeLruHits(trace: CacheAccess[], blockBytes: number, lines: number): boolean[] {
  const slots: { blockAddr: number; lastUsed: number }[] = [];
  return trace.map((access, index) => {
    const blockAddr = Math.floor(access.addr / blockBytes);
    const found = slots.findIndex((s) => s.blockAddr === blockAddr);
    if (found !== -1) {
      slots[found].lastUsed = index;
      return true;
    }
    if (slots.length < lines) {
      slots.push({ blockAddr, lastUsed: index });
    } else {
      let victim = 0;
      for (let i = 1; i < slots.length; i += 1) {
        if (slots[i].lastUsed < slots[victim].lastUsed) victim = i;
      }
      slots[victim] = { blockAddr, lastUsed: index };
    }
    return false;
  });
}

function cloneLines(lines: CacheLine[]): CacheLine[] {
  return lines.map((l) => ({ ...l }));
}

/** 跑完整个访问序列，逐步保留快照 */
export function simulateCache(params: NormalizedCacheParams): CacheRun {
  const geometry = cacheGeometry(params);
  const lines: CacheLine[] = Array.from({ length: geometry.lines }, emptyLine);
  const reference = fullyAssociativeLruHits(params.trace, params.blockBytes, geometry.lines);
  const seenBlocks = new Set<number>();
  const steps: CacheStep[] = [];

  let hits = 0;
  let misses = 0;
  let compulsoryMisses = 0;
  let conflictMisses = 0;
  let capacityMisses = 0;
  let memoryReads = 0;
  let memoryWrites = 0;
  let writeBacks = 0;

  params.trace.forEach((access, index) => {
    const addr = access.addr;
    const blockAddr = Math.floor(addr / params.blockBytes);
    const offset = addr % params.blockBytes;
    const setIndex = geometry.indexBits === 0 ? 0 : blockAddr % geometry.sets;
    const tag = geometry.indexBits === 0 ? blockAddr : Math.floor(blockAddr / geometry.sets);
    const first = setIndex * geometry.ways;
    const candidates = lines.slice(first, first + geometry.ways);
    const hitPos = candidates.findIndex((l) => l.valid && l.tag === tag);

    const notes: string[] = [];
    notes.push(
      `地址 ${hex(addr)}（十进制 ${addr}）：块地址 ${blockAddr}，块内偏移 ${offset}（${geometry.offsetBits} 位），` +
        `组号 ${setIndex}（${geometry.indexBits} 位），标记 ${tag}（${geometry.tagBits} 位）。`,
    );

    let hit = hitPos !== -1;
    let missKind: MissKind | null = null;
    let victimLine: number | null = null;
    let lineIndex = hit ? first + hitPos : -1;
    let evicted: { blockAddr: number; dirty: boolean } | null = null;
    let writeBack = false;
    let stepMemoryWrites = 0;

    if (hit) {
      const line = candidates[hitPos];
      line.lastUsed = index;
      hits += 1;
      notes.push(`组 ${setIndex} 内找到标记 ${tag} 的有效行 → 命中。`);
    } else {
      misses += 1;
      memoryReads += 1;
      const victimPos = chooseVictim(candidates, params.replace);
      victimLine = first + victimPos;
      lineIndex = victimLine;
      const victim = candidates[victimPos];
      if (victim.valid) {
        evicted = { blockAddr: victim.blockAddr, dirty: victim.dirty };
        notes.push(
          `组 ${setIndex} 内没有标记 ${tag} → 缺失；按 ${params.replace === 'lru' ? 'LRU（最近最少使用）' : 'FIFO（先进先出）'} ` +
            `选中第 ${victimLine} 行，替换掉块 ${victim.blockAddr}。`,
        );
        if (victim.dirty && params.write === 'write-back') {
          writeBack = true;
          stepMemoryWrites += 1;
          writeBacks += 1;
          notes.push(`被替换的行是脏行：写回策略下先把块 ${victim.blockAddr} 写回主存。`);
        }
      } else {
        notes.push(`组 ${setIndex} 内没有标记 ${tag} → 缺失；第 ${victimLine} 行为空，直接装入。`);
      }
      if (!seenBlocks.has(blockAddr)) {
        missKind = 'compulsory';
        compulsoryMisses += 1;
        notes.push('该块此前从未被访问过 → 冷缺失（强制缺失）。');
      } else if (reference[index]) {
        missKind = 'conflict';
        conflictMisses += 1;
        notes.push('同容量的全相联 LRU cache 本次会命中 → 冲突缺失。');
      } else {
        missKind = 'capacity';
        capacityMisses += 1;
        notes.push('同容量的全相联 LRU cache 本次也缺失 → 容量缺失。');
      }
      lines[victimLine] = {
        valid: true,
        tag,
        blockAddr,
        dirty: false,
        loadedAt: index,
        lastUsed: index,
      };
      notes.push(`从主存调入块 ${blockAddr}（读主存 1 次），写入第 ${victimLine} 行。`);
    }

    if (access.op === 'write') {
      const target = hit ? candidates[hitPos] : lines[victimLine as number];
      if (params.write === 'write-through') {
        stepMemoryWrites += 1;
        target.dirty = false;
        notes.push('写直达：同时写 cache 与主存（写主存 1 次），该行不留脏位。');
      } else {
        target.dirty = true;
        notes.push('写回：只写 cache 并把该行标成脏位，主存暂时不更新。');
      }
    }

    memoryWrites += stepMemoryWrites;
    seenBlocks.add(blockAddr);

    steps.push({
      index,
      op: access.op,
      addr,
      tag,
      setIndex,
      offset,
      blockAddr,
      hit,
      missKind,
      lineIndex,
      victimLine,
      evicted,
      writeBack,
      memoryWrites: stepMemoryWrites,
      notes,
      linesAfter: cloneLines(lines),
      hits,
      misses,
    });
  });

  const total = params.trace.length;
  return {
    params,
    geometry,
    steps,
    hits,
    misses,
    hitRate: total > 0 ? hits / total : 0,
    compulsoryMisses,
    conflictMisses,
    capacityMisses,
    memoryReads,
    memoryWrites,
    writeBacks,
  };
}

/** 学生对「下一次访问命中还是缺失」的预测校验 */
export function checkCachePrediction(step: CacheStep, guess: 'hit' | 'miss' | null): CachePredictionCheck {
  const expected: 'hit' | 'miss' = step.hit ? 'hit' : 'miss';
  return { correct: guess !== null && guess === expected, expected, actual: guess };
}
