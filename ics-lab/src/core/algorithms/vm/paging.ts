/**
 * 页式虚拟存储地址转换（教材 7.1 / 7.2）。
 *
 * 纯算法层：纯 TypeScript，不依赖 React / DOM，组件只负责界面与反馈。
 *
 * 约定（与教材 7.2.3 / 7.2.4 一致）：
 * - 页大小必须是 2 的幂，虚拟地址 = 虚页号 VPN（高位）| 页内偏移（低位）；
 * - 物理地址 = 物理页号（页框号 PFN）| 页内偏移，页内偏移在转换前后不变；
 * - 装入位 P = 0 时抛缺页异常，**不编造物理地址**（pa 为 null）；
 * - 快表（TLB）命中时不再访问主存中的慢表；TLB 未命中只是要多做一次页表遍历，不等于缺页；
 * - 越界、非法参数一律报错，不截断、不静默兜底。
 *
 * 所有位运算都改成除法 / 取模，保证 2^32 以上的地址也精确。
 */

export const MAX_ADDRESS_BITS = 52;

/* ------------------------------------------------------------------ */
/* 基础工具                                                            */
/* ------------------------------------------------------------------ */

export function isPowerOfTwo(n: unknown): boolean {
  if (typeof n !== 'number' || !Number.isInteger(n) || n <= 0) return false;
  let v = n;
  while (v > 1) {
    if (v % 2 !== 0) return false;
    v /= 2;
  }
  return true;
}

/** n 必须是 2 的幂，返回指数 k（n = 2^k） */
export function log2(n: number): number {
  let k = 0;
  let v = n;
  while (v > 1) {
    v /= 2;
    k += 1;
  }
  return k;
}

/** 按位宽补齐的十六进制，如 formatHex(0x1234, 32) = 0x00001234 */
export function formatHex(value: number, bits = 32): string {
  const digits = Math.max(1, Math.ceil(bits / 4));
  return `0x${value.toString(16).toUpperCase().padStart(digits, '0')}`;
}

export function toBinary(value: number, bits: number): string {
  return value.toString(2).padStart(Math.max(1, bits), '0');
}

export function bitRangeText(high: number, low: number): string {
  return high === low ? `第 ${low} 位` : `第 ${high}–${low} 位`;
}

export interface AddressView {
  value: number;
  hex: string;
  dec: string;
  binary: string;
}

export function describeAddress(value: number, bits: number): AddressView {
  return { value, hex: formatHex(value, bits), dec: String(value), binary: toBinary(value, bits) };
}

export interface VirtualAddressSplit {
  address: AddressView;
  vpn: number;
  vpnHex: string;
  vpnBinary: string;
  offset: number;
  offsetHex: string;
  offsetBinary: string;
  /** 页内偏移字段位数 */
  offsetBits: number;
  /** 虚页号字段位数 */
  vpnBits: number;
}

export function splitVirtualAddress(address: number, pageSize: number, vaBits: number): VirtualAddressSplit {
  const offsetBits = log2(pageSize);
  const vpnBits = vaBits - offsetBits;
  const offset = address % pageSize;
  const vpn = Math.floor(address / pageSize);
  return {
    address: describeAddress(address, vaBits),
    vpn,
    vpnHex: formatHex(vpn, vpnBits),
    vpnBinary: toBinary(vpn, vpnBits),
    offset,
    offsetHex: formatHex(offset, offsetBits),
    offsetBinary: toBinary(offset, offsetBits),
    offsetBits,
    vpnBits,
  };
}

/* ------------------------------------------------------------------ */
/* 参数                                                                */
/* ------------------------------------------------------------------ */

export interface PageTableEntry {
  vpn: number;
  pfn: number;
  /** 装入位 P：页面是否在主存中 */
  present: boolean;
  dirty?: boolean;
  /** 访问权限位：false 表示只读页 */
  writable?: boolean;
}

export interface TlbEntry {
  vpn: number;
  pfn: number;
}

export type AccessKind = 'read' | 'write';

export interface PagingParams {
  pageSize: number;
  entries: PageTableEntry[];
  /** 虚拟地址 */
  address: number;
  /** 快表；缺省表示本实验不查快表 */
  tlb?: TlbEntry[];
  /** 虚拟地址位宽，缺省 32 */
  vaBits?: number;
  /** 物理地址位宽，缺省 32 */
  paBits?: number;
  /** 本次访存是读还是写，缺省 read */
  access?: AccessKind;
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

export function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function checkInt(v: unknown, path: string, min: number, max: number): string | null {
  if (typeof v !== 'number' || !Number.isInteger(v)) return `${path} 必须是整数（当前为 ${JSON.stringify(v)}）`;
  if (v < min || v > max) return `${path} = ${v} 越界（允许范围 ${min}–${max}）`;
  return null;
}

function checkOptionalBool(v: unknown, path: string): string | null {
  if (v === undefined) return null;
  if (typeof v !== 'boolean') return `${path} 必须是布尔值（当前为 ${JSON.stringify(v)}）`;
  return null;
}

export function parseEntries(raw: unknown, vpnMax: number, pfnMax: number): ParseResult<PageTableEntry[]> {
  if (!Array.isArray(raw)) return fail('params.entries 必须是页表项数组 { vpn, pfn, present, dirty?, writable? }[]');
  const out: PageTableEntry[] = [];
  const seen = new Set<number>();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    const path = `params.entries[${i}]`;
    if (!isPlainObject(item)) return fail(`${path} 必须是对象`);
    const vpnErr = checkInt(item.vpn, `${path}.vpn`, 0, vpnMax);
    if (vpnErr) return fail(vpnErr);
    const pfnErr = checkInt(item.pfn, `${path}.pfn`, 0, pfnMax);
    if (pfnErr) return fail(pfnErr);
    if (typeof item.present !== 'boolean') {
      return fail(`${path}.present（装入位 P）必须是布尔值（当前为 ${JSON.stringify(item.present)}）`);
    }
    const dirtyErr = checkOptionalBool(item.dirty, `${path}.dirty`);
    if (dirtyErr) return fail(dirtyErr);
    const writableErr = checkOptionalBool(item.writable, `${path}.writable`);
    if (writableErr) return fail(writableErr);
    const vpn = item.vpn as number;
    if (seen.has(vpn)) return fail(`${path}.vpn = ${vpn} 重复：一个虚页只能有一个页表项`);
    seen.add(vpn);
    const entry: PageTableEntry = { vpn, pfn: item.pfn as number, present: item.present };
    if (item.dirty !== undefined) entry.dirty = item.dirty as boolean;
    if (item.writable !== undefined) entry.writable = item.writable as boolean;
    out.push(entry);
  }
  return { ok: true, value: out };
}

export function parseTlb(raw: unknown, vpnMax: number, pfnMax: number): ParseResult<TlbEntry[]> {
  if (!Array.isArray(raw)) return fail('params.tlb 必须是快表项数组 { vpn, pfn }[]');
  const out: TlbEntry[] = [];
  const seen = new Set<number>();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    const path = `params.tlb[${i}]`;
    if (!isPlainObject(item)) return fail(`${path} 必须是对象`);
    const vpnErr = checkInt(item.vpn, `${path}.vpn`, 0, vpnMax);
    if (vpnErr) return fail(vpnErr);
    const pfnErr = checkInt(item.pfn, `${path}.pfn`, 0, pfnMax);
    if (pfnErr) return fail(pfnErr);
    const vpn = item.vpn as number;
    if (seen.has(vpn)) return fail(`${path}.vpn = ${vpn} 重复：快表里一个虚页只能有一项`);
    seen.add(vpn);
    out.push({ vpn, pfn: item.pfn as number });
  }
  return { ok: true, value: out };
}

/** 校验并规范化 params；任何不合法都返回可读的中文错误，不做兜底 */
export function parsePagingParams(raw: unknown): ParseResult<PagingParams> {
  if (!isPlainObject(raw)) return fail('params 必须是对象');

  const pageSize = raw.pageSize;
  if (typeof pageSize !== 'number' || !Number.isInteger(pageSize) || pageSize < 1) {
    return fail(`params.pageSize 必须是正整数（字节），当前为 ${JSON.stringify(pageSize)}`);
  }
  if (!isPowerOfTwo(pageSize)) {
    return fail(`params.pageSize = ${pageSize} 不是 2 的幂，无法按「高位页号 + 低位页内偏移」拆分地址`);
  }

  const vaBits = raw.vaBits === undefined ? 32 : raw.vaBits;
  const paBits = raw.paBits === undefined ? 32 : raw.paBits;
  const vaErr = checkInt(vaBits, 'params.vaBits', 1, MAX_ADDRESS_BITS);
  if (vaErr) return fail(vaErr);
  const paErr = checkInt(paBits, 'params.paBits', 1, MAX_ADDRESS_BITS);
  if (paErr) return fail(paErr);

  const offsetBits = log2(pageSize);
  const vBits = vaBits as number;
  const pBits = paBits as number;
  if (offsetBits >= vBits) {
    return fail(`页大小 2^${offsetBits} B 不小于虚拟地址空间 2^${vBits} B：虚页号字段为 0 位，无法转换`);
  }
  if (offsetBits >= pBits) {
    return fail(`页大小 2^${offsetBits} B 不小于物理地址空间 2^${pBits} B：物理页号字段为 0 位，无法转换`);
  }
  const vpnBits = vBits - offsetBits;
  const pfnBits = pBits - offsetBits;
  const vpnMax = 2 ** vpnBits - 1;
  const pfnMax = 2 ** pfnBits - 1;
  const addrMax = 2 ** vBits - 1;

  const entriesParsed = parseEntries(raw.entries, vpnMax, pfnMax);
  if (!entriesParsed.ok) return entriesParsed;

  const addrErr = checkInt(raw.address, 'params.address', 0, addrMax);
  if (addrErr) {
    return fail(
      `${addrErr}（${vBits} 位虚拟地址空间为 ${formatHex(0, vBits)}–${formatHex(addrMax, vBits)}，越界不截断）`,
    );
  }

  let tlb: TlbEntry[] | undefined;
  if (raw.tlb !== undefined) {
    const tlbParsed = parseTlb(raw.tlb, vpnMax, pfnMax);
    if (!tlbParsed.ok) return tlbParsed;
    tlb = tlbParsed.value;
  }

  let access: AccessKind = 'read';
  if (raw.access !== undefined) {
    if (raw.access !== 'read' && raw.access !== 'write') {
      return fail(`params.access 只能是 'read' 或 'write'（当前为 ${JSON.stringify(raw.access)}）`);
    }
    access = raw.access;
  }

  const value: PagingParams = {
    pageSize,
    entries: entriesParsed.value,
    address: raw.address as number,
    vaBits: vBits,
    paBits: pBits,
    access,
  };
  if (tlb !== undefined) value.tlb = tlb;
  return { ok: true, value };
}

export function clonePagingParams(p: PagingParams): PagingParams {  const out: PagingParams = {
    pageSize: p.pageSize,
    address: p.address,
    entries: p.entries.map((e) => ({ ...e })),
    vaBits: p.vaBits,
    paBits: p.paBits,
    access: p.access,
  };
  if (p.tlb !== undefined) out.tlb = p.tlb.map((e) => ({ ...e }));
  return out;
}

const PATCH_KEYS = ['address', 'access', 'entries', 'tlb'] as const;

/**
 * 在已校验的 params 上打补丁（用于交互控件与 replay.init）。
 * 补丁只能改地址 / 访存方式 / 页表 / 快表；几何参数（页大小、位宽）不允许被悄悄改掉。
 * 合并后重新整体校验，不合法就报错并保持原状态。
 */
export function applyPagingPatch(base: PagingParams, patch: unknown): ParseResult<PagingParams> {
  if (patch === undefined || patch === null) return { ok: true, value: clonePagingParams(base) };
  if (!isPlainObject(patch)) {
    return fail(`replay.init / 交互补丁必须是对象（支持 ${PATCH_KEYS.join(' / ')}），当前为 ${JSON.stringify(patch)}`);
  }
  const unknownKeys = Object.keys(patch).filter((k) => !(PATCH_KEYS as readonly string[]).includes(k));
  if (unknownKeys.length > 0) {
    return fail(`补丁含不支持的字段「${unknownKeys.join('、')}」（只支持 ${PATCH_KEYS.join(' / ')}）`);
  }
  const merged: Record<string, unknown> = { ...clonePagingParams(base), ...patch };
  return parsePagingParams(merged);
}

/* ------------------------------------------------------------------ */
/* 地址转换                                                            */
/* ------------------------------------------------------------------ */

export type PagingOutcome = 'tlb-hit' | 'page-walk' | 'page-fault' | 'invalid-vpn' | 'protection-fault';

export type PagingStepId = 'split' | 'tlb' | 'walk' | 'present' | 'permission' | 'pa';

export interface PagingStep {
  /** 1 基序号 */
  index: number;
  id: PagingStepId;
  title: string;
  lines: string[];
  status: 'ok' | 'miss' | 'fault' | 'skipped';
}

export interface PagingResult {
  pageSize: number;
  vaBits: number;
  paBits: number;
  offsetBits: number;
  vpnBits: number;
  pfnBits: number;
  access: AccessKind;
  va: VirtualAddressSplit;
  tlbSearched: boolean;
  tlbHit: boolean;
  tlbEntry: TlbEntry | null;
  /** 命中的快表项下标（0 基） */
  tlbIndex: number | null;
  pte: PageTableEntry | null;
  /** 页表项在 entries 中的下标（0 基） */
  pteIndex: number | null;
  pfn: number | null;
  pa: number | null;
  paHex: string | null;
  paBinary: string | null;
  outcome: PagingOutcome;
  outcomeLabel: string;
  /** 快表项与慢表不一致（教材 7.2.4 提到的一致性问题） */
  tlbInconsistent: boolean;
  summary: string;
  steps: PagingStep[];
}

export class PagingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PagingError';
  }
}

const OUTCOME_LABEL: Record<PagingOutcome, string> = {
  'tlb-hit': '快表命中',
  'page-walk': '查慢表后转换成功',
  'page-fault': '缺页异常',
  'invalid-vpn': '非法地址（未分配页）',
  'protection-fault': '访问越权（页故障异常）',
};

export function translate(rawParams: PagingParams): PagingResult {
  const parsed = parsePagingParams(rawParams);
  if (!parsed.ok) throw new PagingError(parsed.error);
  const params = parsed.value;
  const pageSize = params.pageSize;
  const vaBits = params.vaBits ?? 32;
  const paBits = params.paBits ?? 32;
  const access = params.access ?? 'read';
  const offsetBits = log2(pageSize);
  const vpnBits = vaBits - offsetBits;
  const pfnBits = paBits - offsetBits;
  const va = splitVirtualAddress(params.address, pageSize, vaBits);

  const steps: PagingStep[] = [];
  const push = (id: PagingStepId, title: string, status: PagingStep['status'], lines: string[]) => {
    steps.push({ index: steps.length + 1, id, title, status, lines });
  };

  /* 第 1 步：拆分虚拟地址 */
  push('split', '拆分虚拟地址', 'ok', [
    `虚拟地址 VA = ${va.address.hex}（十进制 ${va.address.dec}）`,
    `页大小 ${pageSize} B = 2^${offsetBits} B：页内偏移占 ${bitRangeText(offsetBits - 1, 0)}，虚页号占 ${bitRangeText(vaBits - 1, offsetBits)}`,
    `虚页号 VPN = VA ÷ 2^${offsetBits} = ${va.vpnHex}（十进制 ${va.vpn}）`,
    `页内偏移 = VA mod 2^${offsetBits} = ${va.offsetHex}（十进制 ${va.offset}）`,
  ]);

  /* 第 2 步：查快表 */
  const tlb = params.tlb;
  const tlbSearched = tlb !== undefined;
  let tlbHit = false;
  let tlbEntry: TlbEntry | null = null;
  let tlbIndex: number | null = null;
  if (tlb === undefined) {
    push('tlb', '查快表（TLB）', 'skipped', ['params.tlb 缺省：本实验不查快表，直接访问主存中的慢表']);
  } else if (tlb.length === 0) {
    push('tlb', '查快表（TLB）', 'miss', [
      '快表为空：TLB 未命中',
      'TLB 未命中 ≠ 缺页：只是要多做一次页表遍历（page walk）去查慢表',
    ]);
  } else {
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
        `快表共 ${tlb.length} 项，其中没有 VPN ${va.vpnHex}：TLB 未命中`,
        'TLB 未命中 ≠ 缺页：只是要多做一次页表遍历（page walk）去查慢表',
      ]);
    }
  }

  /* 第 3 步：查慢表 */
  const pteIndex = params.entries.findIndex((e) => e.vpn === va.vpn);
  const pte = pteIndex >= 0 ? params.entries[pteIndex] : null;
  let tlbInconsistent = false;

  if (tlbHit && tlbEntry) {
    if (pte && (!pte.present || pte.pfn !== tlbEntry.pfn)) {
      tlbInconsistent = true;
    }
    const lines = ['快表已命中，MMU 不再访问主存中的慢表，省一次访存'];
    if (tlbInconsistent && pte) {
      lines.push(
        `注意：慢表中 VPN ${va.vpnHex} 的页表项为 PFN ${formatHex(pte.pfn, pfnBits)}、装入位 P = ${pte.present ? 1 : 0}，与快表项不一致`,
        '这属于教材 7.2.4 提到的快表 / 慢表一致性问题：页表项更新后必须同步快表，否则会转换到错误的物理地址',
      );
    }
    push('walk', '查慢表（页表遍历）', 'skipped', lines);
  } else if (!pte) {
    push('walk', '查慢表（页表遍历）', 'fault', [
      `页表中没有 VPN ${va.vpnHex}（十进制 ${va.vpn}）的页表项`,
      '该虚拟页未分配（教材 7.2.2：不属于任何 vm_area_struct 区间的是未分配页），MMU 判定为非法地址',
      '地址转换中止，不产生物理地址',
    ]);
  } else {
    push('walk', '查慢表（页表遍历）', 'ok', [
      `页表基址 + VPN ${va.vpnHex} × 页表项大小 → 第 ${pteIndex + 1} 个页表项（页表共 ${params.entries.length} 项）`,
      `页表项内容：VPN ${formatHex(pte.vpn, vpnBits)}，PFN ${formatHex(pte.pfn, pfnBits)}（十进制 ${pte.pfn}），装入位 P = ${pte.present ? 1 : 0}`,
    ]);
  }

  /* 判定结果 */
  let outcome: PagingOutcome;
  let pfn: number | null = null;
  if (tlbHit && tlbEntry) {
    outcome = 'tlb-hit';
    pfn = tlbEntry.pfn;
  } else if (!pte) {
    outcome = 'invalid-vpn';
  } else if (!pte.present) {
    outcome = 'page-fault';
  } else if (access === 'write' && pte.writable === false) {
    outcome = 'protection-fault';
  } else {
    outcome = 'page-walk';
    pfn = pte.pfn;
  }

  /* 第 4 步：判装入位 */
  if (tlbHit && tlbEntry) {
    push('present', '判装入位 P', 'skipped', [
      '快表项本身有效（快表只缓存已装入主存的映射），不再检查慢表的装入位',
      ...(tlbInconsistent ? ['但慢表与快表不一致，见上一步的说明'] : []),
    ]);
  } else if (!pte) {
    push('present', '判装入位 P', 'skipped', ['上一步已判定为非法地址，没有页表项可检查']);
  } else if (pte.present) {
    push('present', '判装入位 P', 'ok', [
      `装入位 P = 1：VPN ${va.vpnHex} 对应的页面已在主存中`,
      '注意：装入位为 1 说明页面在内存，因此「TLB 未命中」并不等于「缺页」',
    ]);
  } else {
    push('present', '判装入位 P', 'fault', [
      `装入位 P = 0：VPN ${va.vpnHex} 对应的页面不在主存中`,
      'MMU 抛出缺页异常，由操作系统把外存中的页面调入主存页框并修改页表项',
      '本次转换中止：缺页时没有物理地址，本实验不编造',
    ]);
  }

  /* 第 5 步：判访问权限 */
  if (outcome === 'invalid-vpn' || outcome === 'page-fault') {
    push('permission', '判访问权限', 'skipped', ['前一步已中止，不再做权限检查']);
  } else if (tlbHit) {
    push('permission', '判访问权限', 'skipped', [
      'params.tlb 的快表项只给出页框号，没有权限位；快表命中时本实验不做权限检查',
    ]);
  } else if (pte && pte.writable === false) {
    if (access === 'write') {
      push('permission', '判访问权限', 'fault', [
        `本次是写操作，但页表项的访问权限位指出 VPN ${va.vpnHex} 是只读页`,
        '发生访问越权，MMU 抛出页故障异常（教材 7.2.3）',
      ]);
    } else {
      push('permission', '判访问权限', 'ok', [
        `本次是读操作，VPN ${va.vpnHex} 为只读页，读权限检查通过`,
      ]);
    }
  } else {
    push('permission', '判访问权限', 'ok', [
      pte && pte.writable === true
        ? `本次是${access === 'write' ? '写' : '读'}操作，页表项标明该页可写，权限检查通过`
        : `页表项未给出写权限位（writable 缺省），按可读写处理，本次${access === 'write' ? '写' : '读'}操作通过`,
    ]);
  }

  /* 第 6 步：拼接物理地址 */
  let pa: number | null = null;
  let paHex: string | null = null;
  let paBinary: string | null = null;
  if (pfn === null) {
    push('pa', '拼接物理地址', 'fault', [
      outcome === 'page-fault'
        ? '缺页异常：页面不在主存，本次访存没有物理地址'
        : outcome === 'invalid-vpn'
          ? '非法地址：没有对应的页表项，本次访存没有物理地址'
          : '访问越权：本次访存没有物理地址',
      `页内偏移 ${va.offsetHex} 在转换前后不变，但没有页框号就无法拼出物理地址`,
    ]);
  } else {
    pa = pfn * pageSize + va.offset;
    paHex = formatHex(pa, paBits);
    paBinary = toBinary(pa, paBits);
    push('pa', '拼接物理地址', 'ok', [
      `物理地址 PA = PFN × ${pageSize} + 页内偏移 = ${pfn} × ${pageSize} + ${va.offset} = ${pa}（十进制）`,
      `PA = ${paHex}，即 PFN ${formatHex(pfn, pfnBits)} | 页内偏移 ${va.offsetHex}`,
      `页内偏移 ${va.offsetHex}（十进制 ${va.offset}）在地址转换前后保持不变`,
    ]);
  }

  let summary: string;
  if (outcome === 'tlb-hit') {
    summary = `快表命中：VPN ${va.vpnHex} → PFN ${formatHex(pfn as number, pfnBits)}，物理地址 PA = ${paHex}（十进制 ${pa}）`;
  } else if (outcome === 'page-walk') {
    const prefix = tlbSearched ? '快表未命中，查慢表后' : '未提供快表，查慢表后';
    summary = `${prefix}得到 PFN ${formatHex(pfn as number, pfnBits)}，物理地址 PA = ${paHex}（十进制 ${pa}）`;
  } else if (outcome === 'page-fault') {
    summary = `缺页异常：VPN ${va.vpnHex} 的装入位 P = 0，页面不在主存，需要操作系统调页；本次不产生物理地址`;
  } else if (outcome === 'invalid-vpn') {
    summary = `非法地址：页表中没有 VPN ${va.vpnHex} 的页表项，该虚拟页未分配；本次不产生物理地址`;
  } else {
    summary = `访问越权：VPN ${va.vpnHex} 是只读页而本次是写操作，MMU 抛出页故障异常；本次不产生物理地址`;
  }

  return {
    pageSize,
    vaBits,
    paBits,
    offsetBits,
    vpnBits,
    pfnBits,
    access,
    va,
    tlbSearched,
    tlbHit,
    tlbEntry,
    tlbIndex,
    pte,
    pteIndex,
    pfn,
    pa,
    paHex,
    paBinary,
    outcome,
    outcomeLabel: OUTCOME_LABEL[outcome],
    tlbInconsistent,
    summary,
    steps,
  };
}

/** 步骤总数（用于校验 replay.step / 跳转输入是否越界） */
export function pagingStepCount(result: PagingResult): number {
  return result.steps.length;
}

/**
 * 解析界面上输入的地址文本：0x 开头按十六进制，否则按十进制。
 * 不合法直接报错，不做「猜一个数」的兜底。
 */
export function parseAddressText(text: string): ParseResult<number> {
  const raw = text.trim();
  if (raw.length === 0) return { ok: false, error: '地址不能为空' };
  const isHex = /^0[xX][0-9a-fA-F]+$/.test(raw);
  const isDec = /^[0-9]+$/.test(raw);
  if (!isHex && !isDec) {
    return {
      ok: false,
      error: `「${text}」不是合法地址：只接受十进制（如 4660）或 0x 开头的十六进制（如 0x1234）`,
    };
  }
  const value = Number.parseInt(isHex ? raw.slice(2) : raw, isHex ? 16 : 10);
  if (!Number.isSafeInteger(value)) {
    return { ok: false, error: `「${text}」超出可精确表示的整数范围` };
  }
  return { ok: true, value };
}
