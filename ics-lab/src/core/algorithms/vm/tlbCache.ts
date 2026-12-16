/**
 * TLB + 页表 + cache 联动访存（教材 7.3）。
 *
 * 纯算法层：纯 TypeScript，不依赖 React / DOM。
 *
 * 教材 7.3.3 区分四种 cache 查找方式（按索引字段 / 标记字段取自哪种地址）：
 * - PIPT 实索引实标记：索引、标记都用物理地址；
 * - VIVT 虚索引虚标记：索引、标记都用虚拟地址，cache 命中时不需要地址转换；
 * - VIPT 虚索引实标记：索引用虚拟地址、标记用物理地址；
 * - PIVT 实索引虚标记：索引用物理地址、标记用虚拟地址（契约里写作 `tip`，本实现同时接受 `pivt`）。
 *
 * 关键区分（实验的核心）：
 * - 「TLB 未命中」只是要多做一次页表遍历（page walk），访存继续；
 * - 「缺页」是页表项装入位 P = 0，页面不在主存，本次访存中止，cache 根本不会被访问。
 */

import {
  bitRangeText,
  checkInt,
  describeAddress,
  formatHex,
  isPlainObject,
  isPowerOfTwo,
  log2,
  parseEntries,
  parseTlb,
  splitVirtualAddress,
  toBinary,
  type AddressView,
  type PageTableEntry,
  type ParseResult,
  type TlbEntry,
  type VirtualAddressSplit,
} from './paging';

/* ------------------------------------------------------------------ */
/* 查找方式                                                            */
/* ------------------------------------------------------------------ */

export type LookupMode = 'vivt' | 'vipt' | 'pipt' | 'tip';
/** 参数里允许的写法：`pivt` 是教材写法，等价于契约里的 `tip` */
export type LookupModeInput = LookupMode | 'pivt';

export const LOOKUP_MODES: LookupMode[] = ['pipt', 'vivt', 'vipt', 'tip'];

export interface ModeInfo {
  id: LookupMode;
  /** 教材缩写 */
  short: string;
  /** 教材名称 */
  name: string;
  indexFrom: 'va' | 'pa';
  tagFrom: 'va' | 'pa';
  /** 教材 7.3.3 的要点（转述） */
  textbook: string;
  /** 该方式要额外解决的问题 / 代价 */
  issues: string[];
}

export const MODE_INFO: Record<LookupMode, ModeInfo> = {
  pipt: {
    id: 'pipt',
    short: 'PIPT',
    name: '实索引实标记（PIPT）',
    indexFrom: 'pa',
    tagFrom: 'pa',
    textbook: '索引和标记都使用物理地址。容易实现，但每次访问前都要先由 MMU 完成地址转换；若 TLB 缺失，还要等页表项装入 TLB。',
    issues: ['通常 L2 cache 和 L3 cache 采用 PIPT 方式'],
  },
  vivt: {
    id: 'vivt',
    short: 'VIVT',
    name: '虚索引虚标记（VIVT）',
    indexFrom: 'va',
    tagFrom: 'va',
    textbook: '索引和标记都使用虚拟地址。查找速度快，无须经 MMU 地址转换即可访问 cache，只有 cache 缺失时才需要地址转换。',
    issues: ['别名（alias）问题：两个虚拟地址映射到同一物理地址时，要维护两个 cache 行的一致性', '同名（homonyms）问题：仅靠虚拟地址无法区分 cache 行属于哪个进程', '页表项更新问题：映射关系更新时还要写回相应的 cache 行'],
  },
  vipt: {
    id: 'vipt',
    short: 'VIPT',
    name: '虚索引实标记（VIPT）',
    indexFrom: 'va',
    tagFrom: 'pa',
    textbook: '索引使用虚拟地址、标记使用物理地址。可在进行地址转换的同时用虚拟地址索引查找 cache 行或组，但仍需等地址转换得出物理地址后才能比较标记。',
    issues: ['通常让索引字段完全落在页内地址字段中（转换前后一致），从而完全避免 VIVT 的别名、同名、页表项更新问题', '该特征限制 cache 大小：索引字段 + 块内地址字段的总长不能超过页内偏移位数，即一路 cache 行的总大小不能超过页大小', '通常只在 L1 cache 采用 VIPT，更大的 L2 / L3 一般用 PIPT'],
  },
  tip: {
    id: 'tip',
    short: 'PIVT',
    name: '实索引虚标记（PIVT，契约里写作 tip）',
    indexFrom: 'pa',
    tagFrom: 'va',
    textbook: '索引使用物理地址、标记使用虚拟地址。无明显优点，却同时包含 PIPT 和 VIVT 的缺点，实际中很少使用。',
    issues: ['既要等地址转换（为了取索引），又要处理虚拟标记带来的别名 / 同名问题'],
  },
};

function normalizeMode(raw: unknown): ParseResult<LookupMode> {
  if (typeof raw !== 'string') {
    return { ok: false, error: `params.mode 必须是字符串（支持 ${LOOKUP_MODES.join(' / ')} / pivt），当前为 ${JSON.stringify(raw)}` };
  }
  const key = raw.trim().toLowerCase();
  if (key === 'pivt' || key === 'tip') return { ok: true, value: 'tip' };
  if (key === 'vivt' || key === 'vipt' || key === 'pipt') return { ok: true, value: key };
  return {
    ok: false,
    error: `params.mode = ${JSON.stringify(raw)} 不受支持：只支持 vivt / vipt / pipt / tip（教材写作 pivt）`,
  };
}

/* ------------------------------------------------------------------ */
/* cache 几何                                                          */
/* ------------------------------------------------------------------ */

export type CacheMapping = 'direct' | 'set' | 'full';

export interface CacheSpec {
  dataBytes: number;
  blockBytes: number;
  mapping: CacheMapping;
  ways?: number;
}

export interface CacheGeometry {
  dataBytes: number;
  blockBytes: number;
  mapping: CacheMapping;
  /** 每组行数 */
  ways: number;
  /** 组数 */
  sets: number;
  /** 总行数 */
  lines: number;
  /** 块内地址位数 */
  blockOffsetBits: number;
  /** 索引字段位数（全相联时为 0） */
  indexBits: number;
}

export function deriveCacheGeometry(raw: unknown): ParseResult<CacheGeometry> {
  if (!isPlainObject(raw)) return { ok: false, error: 'params.cache 必须是对象 { dataBytes, blockBytes, mapping, ways? }' };
  const dataBytes = raw.dataBytes;
  const blockBytes = raw.blockBytes;
  const dataErr = checkInt(dataBytes, 'params.cache.dataBytes', 1, 2 ** 40);
  if (dataErr) return { ok: false, error: dataErr };
  const blockErr = checkInt(blockBytes, 'params.cache.blockBytes', 1, 2 ** 40);
  if (blockErr) return { ok: false, error: blockErr };
  const dBytes = dataBytes as number;
  const bBytes = blockBytes as number;
  if (!isPowerOfTwo(bBytes)) {
    return { ok: false, error: `params.cache.blockBytes = ${bBytes} 不是 2 的幂，块内地址字段无法用整位数表示` };
  }
  if (dBytes % bBytes !== 0) {
    return { ok: false, error: `params.cache.dataBytes = ${dBytes} 不是 blockBytes = ${bBytes} 的整数倍，无法划分 cache 行` };
  }
  const lines = dBytes / bBytes;
  const mapping = raw.mapping;
  if (mapping !== 'direct' && mapping !== 'set' && mapping !== 'full') {
    return { ok: false, error: `params.cache.mapping 只能是 'direct' / 'set' / 'full'（当前为 ${JSON.stringify(mapping)}）` };
  }

  let ways: number;
  if (mapping === 'direct') {
    if (raw.ways !== undefined && raw.ways !== 1) {
      return { ok: false, error: `直接映射每组只有 1 行，params.cache.ways 只能是 1 或省略（当前为 ${JSON.stringify(raw.ways)}）` };
    }
    ways = 1;
  } else if (mapping === 'full') {
    if (raw.ways !== undefined && raw.ways !== lines) {
      return {
        ok: false,
        error: `全相联只有 1 组、每组 ${lines} 行，params.cache.ways 只能是 ${lines} 或省略（当前为 ${JSON.stringify(raw.ways)}）`,
      };
    }
    ways = lines;
  } else {
    if (raw.ways === undefined) {
      return { ok: false, error: "组相联（mapping: 'set'）必须给出 params.cache.ways（每组行数）" };
    }
    const waysErr = checkInt(raw.ways, 'params.cache.ways', 2, lines);
    if (waysErr) return { ok: false, error: waysErr };
    ways = raw.ways as number;
    if (lines % ways !== 0) {
      return { ok: false, error: `cache 行数 ${lines} 不是每组行数 ${ways} 的整数倍，无法划分组` };
    }
  }

  const sets = lines / ways;
  if (!isPowerOfTwo(sets)) {
    return { ok: false, error: `cache 组数 ${sets} 不是 2 的幂，索引字段无法用整位数表示` };
  }

  return {
    ok: true,
    value: {
      dataBytes: dBytes,
      blockBytes: bBytes,
      mapping,
      ways,
      sets,
      lines,
      blockOffsetBits: log2(bBytes),
      indexBits: log2(sets),
    },
  };
}

export interface CacheLineInit {
  /** 组号（0 基）；全相联时只能是 0 或省略 */
  set?: number;
  /** 组内行号（0 基）；省略时取该组第一个空闲行 */
  way?: number;
  /** 标记字段的值，按当前 mode 的标记来源地址解释 */
  tag: number;
  /** 是否有效，缺省 true */
  valid?: boolean;
}

export interface CacheLine {
  set: number;
  way: number;
  valid: boolean;
  tag: number;
  /** 最近使用次序，越大越新；淘汰时取最小的有效行（LRU） */
  stamp: number;
}

function parseCacheLines(raw: unknown, geo: CacheGeometry, tagBitsMax: number): ParseResult<CacheLineInit[]> {
  if (!Array.isArray(raw)) return { ok: false, error: 'params.cacheLines 必须是数组 { set?, way?, tag, valid? }[]' };
  const out: CacheLineInit[] = [];
  const used = new Set<string>();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    const path = `params.cacheLines[${i}]`;
    if (!isPlainObject(item)) return { ok: false, error: `${path} 必须是对象` };
    const tagErr = checkInt(item.tag, `${path}.tag`, 0, 2 ** tagBitsMax - 1);
    if (tagErr) return { ok: false, error: `${tagErr}（当前标记字段最多 ${tagBitsMax} 位）` };
    if (item.valid !== undefined && typeof item.valid !== 'boolean') {
      return { ok: false, error: `${path}.valid 必须是布尔值（当前为 ${JSON.stringify(item.valid)}）` };
    }
    let set = 0;
    if (geo.sets === 1) {
      if (item.set !== undefined) {
        const setErr = checkInt(item.set, `${path}.set`, 0, 0);
        if (setErr) return { ok: false, error: `${setErr}（全相联只有第 0 组）` };
      }
    } else {
      if (item.set === undefined) {
        return { ok: false, error: `${path}.set 缺省：本 cache 有 ${geo.sets} 组，必须指明行属于哪一组` };
      }
      const setErr = checkInt(item.set, `${path}.set`, 0, geo.sets - 1);
      if (setErr) return { ok: false, error: setErr };
      set = item.set as number;
    }
    let way: number;
    if (item.way === undefined) {
      let found = -1;
      for (let w = 0; w < geo.ways; w += 1) {
        if (!used.has(`${set}:${w}`)) {
          found = w;
          break;
        }
      }
      if (found < 0) return { ok: false, error: `${path}：第 ${set + 1} 组的 ${geo.ways} 行都已被前面的 cacheLines 占满` };
      way = found;
    } else {
      const wayErr = checkInt(item.way, `${path}.way`, 0, geo.ways - 1);
      if (wayErr) return { ok: false, error: wayErr };
      way = item.way as number;
    }
    const key = `${set}:${way}`;
    if (used.has(key)) {
      return { ok: false, error: `${path}：第 ${set + 1} 组第 ${way + 1} 行被重复指定` };
    }
    used.add(key);
    const line: CacheLineInit = { set, way, tag: item.tag as number };
    if (item.valid !== undefined) line.valid = item.valid as boolean;
    out.push(line);
  }
  return { ok: true, value: out };
}

/* ------------------------------------------------------------------ */
/* 参数与状态                                                          */
/* ------------------------------------------------------------------ */

export interface TlbCacheParams {
  pageSize: number;
  entries: PageTableEntry[];
  tlb: TlbEntry[];
  cache: CacheSpec;
  address: number;
  mode: LookupMode;
  vaBits?: number;
  paBits?: number;
  /** cache 初始内容；缺省为空（冷启动，所有行无效） */
  cacheLines?: CacheLineInit[];
}

export interface TlbCacheState {
  address: number;
  mode: LookupMode;
  tlb: TlbEntry[];
  lines: CacheLine[];
  /** 访问计数，用于 LRU 次序 */
  clock: number;
}

function bad(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

export function parseTlbCacheParams(raw: unknown): ParseResult<TlbCacheParams> {
  if (!isPlainObject(raw)) return bad('params 必须是对象');

  const pageSize = raw.pageSize;
  if (typeof pageSize !== 'number' || !Number.isInteger(pageSize) || pageSize < 1) {
    return bad(`params.pageSize 必须是正整数（字节），当前为 ${JSON.stringify(pageSize)}`);
  }
  if (!isPowerOfTwo(pageSize)) {
    return bad(`params.pageSize = ${pageSize} 不是 2 的幂，无法按「高位页号 + 低位页内偏移」拆分地址`);
  }

  const vaBits = raw.vaBits === undefined ? 32 : raw.vaBits;
  const paBits = raw.paBits === undefined ? 32 : raw.paBits;
  const vaErr = checkInt(vaBits, 'params.vaBits', 1, 52);
  if (vaErr) return bad(vaErr);
  const paErr = checkInt(paBits, 'params.paBits', 1, 52);
  if (paErr) return bad(paErr);
  const vBits = vaBits as number;
  const pBits = paBits as number;

  const pageOffsetBits = log2(pageSize);
  if (pageOffsetBits >= vBits) {
    return bad(`页大小 2^${pageOffsetBits} B 不小于虚拟地址空间 2^${vBits} B：虚页号字段为 0 位，无法转换`);
  }
  if (pageOffsetBits >= pBits) {
    return bad(`页大小 2^${pageOffsetBits} B 不小于物理地址空间 2^${pBits} B：物理页号字段为 0 位，无法转换`);
  }
  const vpnBits = vBits - pageOffsetBits;
  const pfnBits = pBits - pageOffsetBits;
  const vpnMax = 2 ** vpnBits - 1;
  const pfnMax = 2 ** pfnBits - 1;
  const addrMax = 2 ** vBits - 1;

  const entriesParsed = parseEntries(raw.entries, vpnMax, pfnMax);
  if (!entriesParsed.ok) return entriesParsed;

  if (raw.tlb === undefined) return bad('params.tlb 必须是快表项数组 { vpn, pfn }[]（本实验必须给出快表，哪怕为空数组）');
  const tlbParsed = parseTlb(raw.tlb, vpnMax, pfnMax);
  if (!tlbParsed.ok) return tlbParsed;

  const geoParsed = deriveCacheGeometry(raw.cache);
  if (!geoParsed.ok) return geoParsed;
  const geo = geoParsed.value;

  const addrErr = checkInt(raw.address, 'params.address', 0, addrMax);
  if (addrErr) {
    return bad(`${addrErr}（${vBits} 位虚拟地址空间为 ${formatHex(0, vBits)}–${formatHex(addrMax, vBits)}，越界不截断）`);
  }

  const modeParsed = normalizeMode(raw.mode);
  if (!modeParsed.ok) return modeParsed;

  const tagBitsMax = Math.max(vBits, pBits) - geo.blockOffsetBits - geo.indexBits;
  if (tagBitsMax < 1) {
    return bad(
      `cache 的索引字段 + 块内地址字段共 ${geo.indexBits + geo.blockOffsetBits} 位，已不小于地址位宽，标记字段为 0 位`,
    );
  }

  const value: TlbCacheParams = {
    pageSize,
    entries: entriesParsed.value,
    tlb: tlbParsed.value,
    cache: {
      dataBytes: geo.dataBytes,
      blockBytes: geo.blockBytes,
      mapping: geo.mapping,
      ways: geo.ways,
    },
    address: raw.address as number,
    mode: modeParsed.value,
    vaBits: vBits,
    paBits: pBits,
  };

  if (raw.cacheLines !== undefined) {
    const linesParsed = parseCacheLines(raw.cacheLines, geo, tagBitsMax);
    if (!linesParsed.ok) return linesParsed;
    value.cacheLines = linesParsed.value;
  }
  return { ok: true, value };
}

export function cloneTlbCacheParams(p: TlbCacheParams): TlbCacheParams {
  const out: TlbCacheParams = {
    pageSize: p.pageSize,
    address: p.address,
    mode: p.mode,
    entries: p.entries.map((e) => ({ ...e })),
    tlb: p.tlb.map((e) => ({ ...e })),
    cache: { ...p.cache },
    vaBits: p.vaBits,
    paBits: p.paBits,
  };
  if (p.cacheLines !== undefined) out.cacheLines = p.cacheLines.map((l) => ({ ...l }));
  return out;
}

/** 按 params 生成初始状态：cache 行来自 params.cacheLines（缺省全无效），快表来自 params.tlb */
export function createTlbCacheState(params: TlbCacheParams): TlbCacheState {
  const geoParsed = deriveCacheGeometry(params.cache);
  if (!geoParsed.ok) throw new TlbCacheError(geoParsed.error);
  const geo = geoParsed.value;
  const lines: CacheLine[] = [];
  for (let s = 0; s < geo.sets; s += 1) {
    for (let w = 0; w < geo.ways; w += 1) {
      lines.push({ set: s, way: w, valid: false, tag: 0, stamp: 0 });
    }
  }
  let stamp = 0;
  for (const init of params.cacheLines ?? []) {
    const line = lines[(init.set ?? 0) * geo.ways + (init.way ?? 0)];
    if (!line) continue;
    line.valid = init.valid ?? true;
    line.tag = init.tag;
    line.stamp = stamp;
    stamp += 1;
  }
  return {
    address: params.address,
    mode: params.mode,
    tlb: params.tlb.map((e) => ({ ...e })),
    lines,
    clock: stamp,
  };
}

const PATCH_KEYS = ['address', 'mode', 'tlb', 'entries', 'cacheLines'] as const;

/**
 * 在当前参数与状态上打补丁（交互控件与 replay.init 都走这里）。
 * - 改地址 / 快表 / 页表：保留已经建立的 cache 行，便于观察再次访问是否命中；
 * - 改查找方式或显式给出 cacheLines：cache 里已有的标记字段含义变了，按参数重新初始化；
 * - 任何不合法都报错并保持原状态，不截断、不兜底。
 */
export function applyTlbCachePatch(
  base: TlbCacheParams,
  prev: TlbCacheState,
  patch: unknown,
): { ok: true; params: TlbCacheParams; state: TlbCacheState; modeChanged: boolean } | { ok: false; error: string } {
  if (patch === undefined || patch === null) {
    const fresh = cloneTlbCacheParams(base);
    return { ok: true, params: fresh, state: createTlbCacheState(fresh), modeChanged: false };
  }
  if (!isPlainObject(patch)) {
    return bad(`replay.init / 交互补丁必须是对象（支持 ${PATCH_KEYS.join(' / ')}），当前为 ${JSON.stringify(patch)}`);
  }
  const unknownKeys = Object.keys(patch).filter((k) => !(PATCH_KEYS as readonly string[]).includes(k));
  if (unknownKeys.length > 0) {
    return bad(`补丁含不支持的字段「${unknownKeys.join('、')}」（只支持 ${PATCH_KEYS.join(' / ')}）`);
  }
  const merged: Record<string, unknown> = { ...cloneTlbCacheParams(base), ...patch };
  const parsed = parseTlbCacheParams(merged);
  if (!parsed.ok) return parsed;
  const next = parsed.value;
  const modeChanged = next.mode !== prev.mode;
  const resetLines = modeChanged || Object.prototype.hasOwnProperty.call(patch, 'cacheLines');
  const tlbFromPatch = Object.prototype.hasOwnProperty.call(patch, 'tlb');
  const tlb = tlbFromPatch ? next.tlb.map((e) => ({ ...e })) : prev.tlb.map((e) => ({ ...e }));
  const fresh = createTlbCacheState(next);
  return {
    ok: true,
    params: next,
    modeChanged,
    state: resetLines
      ? { address: next.address, mode: next.mode, tlb, lines: fresh.lines, clock: fresh.clock }
      : { address: next.address, mode: next.mode, tlb, lines: prev.lines.map((l) => ({ ...l })), clock: prev.clock },
  };
}

/* ------------------------------------------------------------------ */
/* 一次访存                                                            */
/* ------------------------------------------------------------------ */

export type TlbCacheStepId =
  | 'split'
  | 'cache-early'
  | 'tlb'
  | 'walk'
  | 'present'
  | 'pa'
  | 'fields'
  | 'cache'
  | 'load'
  | 'result';

export interface TlbCacheStep {
  index: number;
  id: TlbCacheStepId;
  title: string;
  lines: string[];
  status: 'ok' | 'miss' | 'fault' | 'skipped';
}

export type TlbCacheOutcome =
  | 'tlb-hit-cache-hit'
  | 'tlb-hit-cache-miss'
  | 'tlb-miss-cache-hit'
  | 'tlb-miss-cache-miss'
  | 'no-translation-cache-hit'
  | 'page-fault'
  | 'invalid-vpn';

export interface TlbCacheResult {
  mode: LookupMode;
  modeInfo: ModeInfo;
  pageSize: number;
  vaBits: number;
  paBits: number;
  pageOffsetBits: number;
  vpnBits: number;
  pfnBits: number;
  va: VirtualAddressSplit;
  geometry: CacheGeometry;
  /** 取索引字段用的地址 */
  indexAddress: AddressView;
  /** 取标记字段用的地址 */
  tagAddress: AddressView;
  index: number;
  tag: number;
  tagBits: number;
  tlbQueried: boolean;
  tlbHit: boolean;
  tlbEntry: TlbEntry | null;
  tlbIndex: number | null;
  pte: PageTableEntry | null;
  pteIndex: number | null;
  pfn: number | null;
  pa: number | null;
  paHex: string | null;
  paBinary: string | null;
  pageFault: boolean;
  invalidAddress: boolean;
  cacheQueried: boolean;
  cacheHit: boolean;
  hitLine: { set: number; way: number; tag: number } | null;
  loadedLine: { set: number; way: number; tag: number } | null;
  evicted: { set: number; way: number; tag: number } | null;
  /** 索引字段 + 块内地址字段是否完全落在页内偏移字段内（VIPT 避免别名问题的前提） */
  indexInsidePageOffset: boolean;
  /** 快表项与慢表不一致 */
  tlbInconsistent: boolean;
  outcome: TlbCacheOutcome;
  outcomeLabel: string;
  tlbStatusLabel: string;
  cacheStatusLabel: string;
  faultLabel: string;
  summary: string;
  steps: TlbCacheStep[];
  /** 本次访问之后的状态：快表可能装入新项，cache 可能装入 / 替换某一行 */
  nextState: TlbCacheState;
}

export class TlbCacheError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TlbCacheError';
  }
}

const OUTCOME_LABEL: Record<TlbCacheOutcome, string> = {
  'tlb-hit-cache-hit': '快表命中 · cache 命中',
  'tlb-hit-cache-miss': '快表命中 · cache 缺失',
  'tlb-miss-cache-hit': '快表未命中 · cache 命中',
  'tlb-miss-cache-miss': '快表未命中 · cache 缺失',
  'no-translation-cache-hit': '未做地址转换 · cache 命中',
  'page-fault': '缺页异常',
  'invalid-vpn': '非法地址（未分配页）',
};

function cacheFields(addr: number, geo: CacheGeometry): { index: number; tag: number } {
  const index = Math.floor(addr / geo.blockBytes) % geo.sets;
  const tag = Math.floor(addr / (geo.blockBytes * geo.sets));
  return { index, tag };
}

export function simulateAccess(rawParams: TlbCacheParams, rawState: TlbCacheState): TlbCacheResult {
  const parsed = parseTlbCacheParams(rawParams);
  if (!parsed.ok) throw new TlbCacheError(parsed.error);
  const params = parsed.value;
  const geoParsed = deriveCacheGeometry(params.cache);
  if (!geoParsed.ok) throw new TlbCacheError(geoParsed.error);
  const geo = geoParsed.value;

  const vaBits = params.vaBits ?? 32;
  const paBits = params.paBits ?? 32;
  const pageSize = params.pageSize;
  const pageOffsetBits = log2(pageSize);
  const vpnBits = vaBits - pageOffsetBits;
  const pfnBits = paBits - pageOffsetBits;

  const address = rawState.address;
  if (!Number.isInteger(address) || address < 0 || address > 2 ** vaBits - 1) {
    throw new TlbCacheError(`状态里的地址 ${address} 超出 ${vaBits} 位虚拟地址空间（越界不截断）`);
  }
  const mode = rawState.mode;
  const modeInfo = MODE_INFO[mode];
  if (!modeInfo) throw new TlbCacheError(`状态里的查找方式 ${JSON.stringify(mode)} 不受支持`);

  const va = splitVirtualAddress(address, pageSize, vaBits);
  const steps: TlbCacheStep[] = [];
  const push = (id: TlbCacheStepId, title: string, status: TlbCacheStep['status'], lines: string[]) => {
    steps.push({ index: steps.length + 1, id, title, status, lines });
  };

  const nextLines = rawState.lines.map((l) => ({ ...l }));
  const nextTlb = rawState.tlb.map((e) => ({ ...e }));
  let clock = rawState.clock;

  /* 第 1 步：拆分虚拟地址 */
  push('split', '拆分虚拟地址', 'ok', [
    `虚拟地址 VA = ${va.address.hex}（十进制 ${va.address.dec}）`,
    `页大小 ${pageSize} B = 2^${pageOffsetBits} B：页内偏移占 ${bitRangeText(pageOffsetBits - 1, 0)}，虚页号占 ${bitRangeText(vaBits - 1, pageOffsetBits)}`,
    `虚页号 VPN = ${va.vpnHex}（十进制 ${va.vpn}），页内偏移 = ${va.offsetHex}（十进制 ${va.offset}）`,
    `查找方式：${modeInfo.name}；索引字段取自${modeInfo.indexFrom === 'va' ? '虚拟地址' : '物理地址'}，标记字段取自${modeInfo.tagFrom === 'va' ? '虚拟地址' : '物理地址'}`,
  ]);

  let tlbQueried = false;
  let tlbHit = false;
  let tlbEntry: TlbEntry | null = null;
  let tlbIndex: number | null = null;
  let pte: PageTableEntry | null = null;
  let pteIndex: number | null = null;
  let pfn: number | null = null;
  let pa: number | null = null;
  let paHex: string | null = null;
  let paBinary: string | null = null;
  let pageFault = false;
  let invalidAddress = false;
  let tlbInconsistent = false;
  let cacheQueried = false;
  let cacheHit = false;
  let hitLine: TlbCacheResult['hitLine'] = null;
  let loadedLine: TlbCacheResult['loadedLine'] = null;
  let evicted: TlbCacheResult['evicted'] = null;
  let index = 0;
  let tag = 0;
  let indexAddress: AddressView = describeAddress(address, vaBits);
  let tagAddress: AddressView = describeAddress(address, vaBits);

  const lookupLine = (set: number, lineTag: number) =>
    nextLines.find((l) => l.set === set && l.valid && l.tag === lineTag) ?? null;

  const fillLine = (set: number, lineTag: number) => {
    const inSet = nextLines.filter((l) => l.set === set);
    let victim = inSet.find((l) => !l.valid) ?? null;
    let evictedInfo: { set: number; way: number; tag: number } | null = null;
    if (!victim) {
      victim = inSet.reduce((a, b) => (a.stamp <= b.stamp ? a : b));
      evictedInfo = { set: victim.set, way: victim.way, tag: victim.tag };
    }
    victim.valid = true;
    victim.tag = lineTag;
    clock += 1;
    victim.stamp = clock;
    return { loaded: { set: victim.set, way: victim.way, tag: lineTag }, evictedInfo };
  };

  const describeFields = (addr: AddressView, source: 'va' | 'pa', kind: 'index' | 'tag', value: number): string => {
    const bits = source === 'va' ? vaBits : paBits;
    const label = source === 'va' ? '虚拟地址 VA' : '物理地址 PA';
    if (kind === 'index') {
      if (geo.indexBits === 0) return `全相联：没有索引字段，组号固定为 0`;
      return `索引字段取自${label} ${addr.hex} 的 ${bitRangeText(geo.blockOffsetBits + geo.indexBits - 1, geo.blockOffsetBits)} → 组号 ${value}（十进制）`;
    }
    const high = bits - 1;
    const low = geo.blockOffsetBits + geo.indexBits;
    return `标记字段取自${label} ${addr.hex} 的 ${bitRangeText(high, low)} → ${formatHex(value, bits - low)}（十进制 ${value}）`;
  };

  /* ---------------- VIVT：先用虚拟地址查 cache ---------------- */
  let earlyCacheHit = false;
  if (mode === 'vivt') {
    cacheQueried = true;
    const fields = cacheFields(address, geo);
    index = fields.index;
    tag = fields.tag;
    const found = lookupLine(index, tag);
    const tagBits = vaBits - geo.blockOffsetBits - geo.indexBits;
    const stepLines = [
      describeFields(indexAddress, 'va', 'index', index),
      describeFields(tagAddress, 'va', 'tag', tag),
      `块内地址占 ${bitRangeText(geo.blockOffsetBits - 1, 0)}（块大小 ${geo.blockBytes} B），标记字段 ${tagBits} 位`,
      found
        ? `第 ${index + 1} 组第 ${found.way + 1} 行有效且标记相等 → cache 命中`
        : `第 ${index + 1} 组中没有标记为 ${formatHex(tag, tagBits)} 的有效行 → cache 缺失`,
      'VIVT 无须经 MMU 地址转换即可访问 cache；只有 cache 缺失时才需要地址转换',
    ];
    earlyCacheHit = found !== null;
    push('cache-early', '用虚拟地址查 cache（VIVT）', found ? 'ok' : 'miss', stepLines);
    if (found) {
      cacheHit = true;
      clock += 1;
      found.stamp = clock;
      hitLine = { set: found.set, way: found.way, tag: found.tag };
    }
  }

  /* ---------------- 地址转换（VIVT 命中 cache 时整段跳过） ---------------- */
  const needTranslation = !(mode === 'vivt' && earlyCacheHit);

  if (needTranslation) {
    tlbQueried = true;
    const tlb = nextTlb;
    const idx = tlb.findIndex((e) => e.vpn === va.vpn);
    if (idx >= 0) {
      tlbHit = true;
      tlbIndex = idx;
      tlbEntry = tlb[idx];
      push('tlb', '查快表（TLB）', 'ok', [
        `快表共 ${tlb.length} 项；第 ${idx + 1} 项为 VPN ${formatHex(tlbEntry.vpn, vpnBits)} → PFN ${formatHex(tlbEntry.pfn, pfnBits)}（十进制 ${tlbEntry.pfn}）`,
        'TLB 命中：直接取出页框号，不再访问主存中的慢表',
      ]);
    } else {
      push('tlb', '查快表（TLB）', 'miss', [
        tlb.length === 0 ? '快表为空：TLB 未命中' : `快表共 ${tlb.length} 项，其中没有 VPN ${va.vpnHex}：TLB 未命中`,
        'TLB 未命中 ≠ 缺页：只是要多做一次页表遍历（page walk）去查慢表，访存继续',
      ]);
    }

    pteIndex = params.entries.findIndex((e) => e.vpn === va.vpn);
    pte = pteIndex >= 0 ? params.entries[pteIndex] : null;

    if (tlbHit && tlbEntry) {
      if (pte && (!pte.present || pte.pfn !== tlbEntry.pfn)) tlbInconsistent = true;
      const walkLines = ['快表已命中，MMU 不再访问主存中的慢表，省一次访存'];
      if (tlbInconsistent && pte) {
        walkLines.push(
          `注意：慢表中 VPN ${va.vpnHex} 的页表项为 PFN ${formatHex(pte.pfn, pfnBits)}、装入位 P = ${pte.present ? 1 : 0}，与快表项不一致`,
          '这属于快表 / 慢表一致性问题：页表项更新后必须同步快表',
        );
      }
      push('walk', '查慢表（页表遍历）', 'skipped', walkLines);
      pfn = tlbEntry.pfn;
    } else if (!pte) {
      invalidAddress = true;
      push('walk', '查慢表（页表遍历）', 'fault', [
        `页表中没有 VPN ${va.vpnHex}（十进制 ${va.vpn}）的页表项`,
        '该虚拟页未分配，MMU 判定为非法地址，访存中止',
      ]);
    } else {
      push('walk', '查慢表（页表遍历）', 'ok', [
        `页表基址 + VPN ${va.vpnHex} × 页表项大小 → 第 ${pteIndex + 1} 个页表项（页表共 ${params.entries.length} 项）`,
        `页表项内容：VPN ${formatHex(pte.vpn, vpnBits)}，PFN ${formatHex(pte.pfn, pfnBits)}（十进制 ${pte.pfn}），装入位 P = ${pte.present ? 1 : 0}`,
      ]);
    }

    if (!invalidAddress && pte && !tlbHit) {
      if (pte.present) {
        push('present', '判装入位 P', 'ok', [
          `装入位 P = 1：VPN ${va.vpnHex} 对应的页面已在主存中`,
          '所以这次虽然 TLB 未命中，却不是缺页：页表遍历后就能拿到页框号',
        ]);
        pfn = pte.pfn;
        nextTlb.push({ vpn: pte.vpn, pfn: pte.pfn });
      } else {
        pageFault = true;
        push('present', '判装入位 P', 'fault', [
          `装入位 P = 0：VPN ${va.vpnHex} 对应的页面不在主存中`,
          'MMU 抛出缺页异常，由操作系统把外存中的页面调入主存页框并修改页表项',
          mode === 'vivt'
            ? '本次访存中止：不产生物理地址；VIVT 虽然已经用虚拟地址查过 cache（缺失），但 cache 不会被装入'
            : '本次访存中止：不产生物理地址，cache 也不会被访问；本实验不编造物理地址',
        ]);
      }
    } else if (!invalidAddress && tlbHit) {
      push('present', '判装入位 P', 'skipped', [
        '快表项本身有效（快表只缓存已装入主存的映射），不再检查慢表的装入位',
        ...(tlbInconsistent ? ['但慢表与快表不一致，见上一步的说明'] : []),
      ]);
    } else {
      push('present', '判装入位 P', 'skipped', ['上一步已判定为非法地址，没有页表项可检查']);
    }

    if (pfn !== null) {
      pa = pfn * pageSize + va.offset;
      paHex = formatHex(pa, paBits);
      paBinary = toBinary(pa, paBits);
      push('pa', '得到物理地址', 'ok', [
        `物理地址 PA = PFN × ${pageSize} + 页内偏移 = ${pfn} × ${pageSize} + ${va.offset} = ${pa}（十进制）`,
        `PA = ${paHex}，即 PFN ${formatHex(pfn, pfnBits)} | 页内偏移 ${va.offsetHex}`,
      ]);
    }
  }

  /* ---------------- 查 cache（非 VIVT，或 VIVT 缺失后） ---------------- */
  if (needTranslation && pa !== null) {
    const fields = cacheFields(modeInfo.indexFrom === 'va' ? address : pa, geo);
    index = fields.index;
    tag = modeInfo.tagFrom === 'va' ? cacheFields(address, geo).tag : cacheFields(pa, geo).tag;
    indexAddress = describeAddress(modeInfo.indexFrom === 'va' ? address : pa, modeInfo.indexFrom === 'va' ? vaBits : paBits);
    tagAddress = describeAddress(modeInfo.tagFrom === 'va' ? address : pa, modeInfo.tagFrom === 'va' ? vaBits : paBits);
    const tagBits = (modeInfo.tagFrom === 'va' ? vaBits : paBits) - geo.blockOffsetBits - geo.indexBits;
    const indexInsidePageOffset = geo.indexBits + geo.blockOffsetBits <= pageOffsetBits;

    const fieldLines = [
      describeFields(indexAddress, modeInfo.indexFrom, 'index', index),
      describeFields(tagAddress, modeInfo.tagFrom, 'tag', tag),
      `块内地址占 ${bitRangeText(geo.blockOffsetBits - 1, 0)}（块大小 ${geo.blockBytes} B），索引字段 ${geo.indexBits} 位，标记字段 ${tagBits} 位`,
      mode === 'vipt'
        ? indexInsidePageOffset
          ? `索引字段 + 块内地址字段共 ${geo.indexBits + geo.blockOffsetBits} 位，不超过页内偏移的 ${pageOffsetBits} 位：索引在地址转换前后一致，可与地址转换并行，也能避免别名问题`
          : `索引字段 + 块内地址字段共 ${geo.indexBits + geo.blockOffsetBits} 位，超过页内偏移的 ${pageOffsetBits} 位：索引在地址转换前后可能不同，VIPT 的别名问题无法完全避免`
        : mode === 'pipt'
          ? 'PIPT 必须等地址转换完成才能索引与比较标记'
          : mode === 'tip'
            ? '实索引虚标记（PIVT）：索引要等物理地址，标记却用虚拟地址，兼具 PIPT 与 VIVT 的缺点'
            : 'VIVT：索引与标记都用虚拟地址',
    ];
    push('fields', '按查找方式取索引字段与标记字段', 'ok', fieldLines);

    cacheQueried = true;
    const found = lookupLine(index, tag);
    if (found) {
      cacheHit = true;
      clock += 1;
      found.stamp = clock;
      hitLine = { set: found.set, way: found.way, tag: found.tag };
      push('cache', '查 cache', 'ok', [
        `第 ${index + 1} 组第 ${found.way + 1} 行有效且标记 ${formatHex(tag, tagBits)} 相等 → cache 命中`,
        '命中时不需要访问主存',
      ]);
    } else {
      push('cache', '查 cache', 'miss', [
        `第 ${index + 1} 组（共 ${geo.ways} 行）中没有标记为 ${formatHex(tag, tagBits)} 的有效行 → cache 缺失`,
        '缺失时要从主存把该块装入 cache',
      ]);
      const filled = fillLine(index, tag);
      loadedLine = filled.loaded;
      evicted = filled.evictedInfo;
      push('load', '从主存装入 cache', 'ok', [
        `把主存块（地址 ${formatHex(Math.floor(pa / geo.blockBytes) * geo.blockBytes, paBits)} 起 ${geo.blockBytes} B）装入第 ${index + 1} 组第 ${filled.loaded.way + 1} 行，标记 ${formatHex(tag, tagBits)}`,
        filled.evictedInfo
          ? `该组已满，按 LRU 淘汰了第 ${filled.evictedInfo.way + 1} 行（其原标记为 ${formatHex(filled.evictedInfo.tag, tagBits)}）`
          : '该组还有空闲行，直接填入，不需要淘汰',
      ]);
    }
  }

  /* ---------------- 结论 ---------------- */
  let outcome: TlbCacheOutcome;
  if (pageFault) outcome = 'page-fault';
  else if (invalidAddress) outcome = 'invalid-vpn';
  else if (!tlbQueried) outcome = 'no-translation-cache-hit';
  else if (tlbHit && cacheHit) outcome = 'tlb-hit-cache-hit';
  else if (tlbHit && !cacheHit) outcome = 'tlb-hit-cache-miss';
  else if (!tlbHit && cacheHit) outcome = 'tlb-miss-cache-hit';
  else outcome = 'tlb-miss-cache-miss';

  const tagBitsFinal = (modeInfo.tagFrom === 'va' ? vaBits : paBits) - geo.blockOffsetBits - geo.indexBits;
  const tlbStatusLabel = !tlbQueried ? '未查快表' : tlbHit ? '快表命中' : '快表未命中';
  const cacheStatusLabel = !cacheQueried ? '未查 cache' : cacheHit ? 'cache 命中' : 'cache 缺失';
  const faultLabel = pageFault ? '缺页异常' : invalidAddress ? '非法地址' : '无异常';

  let summary: string;
  if (pageFault) {
    summary =
      mode === 'vivt'
        ? `缺页异常：VPN ${va.vpnHex} 的装入位 P = 0，页面不在主存，本次访存中止（VIVT 已先用虚拟地址查过 cache 且缺失，但无法装入）。注意「快表未命中」只是要多查一次慢表，与缺页不是一回事`
        : `缺页异常：VPN ${va.vpnHex} 的装入位 P = 0，页面不在主存，本次访存中止（cache 未被访问）。注意「快表未命中」只是要多查一次慢表，与缺页不是一回事`;
  } else if (invalidAddress) {
    summary = `非法地址：页表中没有 VPN ${va.vpnHex} 的页表项，该虚拟页未分配，本次访存中止`;
  } else if (!tlbQueried) {
    summary = `VIVT 下用虚拟地址查 cache 命中：既没有查快表，也没有访问慢表；本次不需要地址转换`;
  } else {
    summary = `${tlbStatusLabel}（${tlbHit ? '未查慢表' : '做了页表遍历'}），${cacheStatusLabel}；物理地址 PA = ${paHex}（十进制 ${pa}）`;
  }

  push('result', '结论', pageFault || invalidAddress ? 'fault' : cacheHit ? 'ok' : 'miss', [
    `查找方式：${modeInfo.name}`,
    `快表：${tlbStatusLabel}；cache：${cacheStatusLabel}；异常：${faultLabel}`,
    summary,
  ]);

  const indexInsidePageOffsetFinal = geo.indexBits + geo.blockOffsetBits <= pageOffsetBits;

  return {
    mode,
    modeInfo,
    pageSize,
    vaBits,
    paBits,
    pageOffsetBits,
    vpnBits,
    pfnBits,
    va,
    geometry: geo,
    indexAddress,
    tagAddress,
    index,
    tag,
    tagBits: tagBitsFinal,
    tlbQueried,
    tlbHit,
    tlbEntry,
    tlbIndex,
    pte,
    pteIndex,
    pfn,
    pa,
    paHex,
    paBinary,
    pageFault,
    invalidAddress,
    cacheQueried,
    cacheHit,
    hitLine,
    loadedLine,
    evicted,
    indexInsidePageOffset: indexInsidePageOffsetFinal,
    tlbInconsistent,
    outcome,
    outcomeLabel: OUTCOME_LABEL[outcome],
    tlbStatusLabel,
    cacheStatusLabel,
    faultLabel,
    summary,
    steps,
    nextState: {
      address,
      mode,
      tlb: nextTlb,
      lines: nextLines,
      clock,
    },
  };
}
