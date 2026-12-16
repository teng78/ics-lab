import { describe, expect, it } from 'vitest';
import {
  TlbCacheError,
  applyTlbCachePatch,
  createTlbCacheState,
  deriveCacheGeometry,
  parseTlbCacheParams,
  simulateAccess,
  type TlbCacheParams,
} from '../src/core/algorithms/vm/tlbCache';

/**
 * 4 KiB 页、VA 0x1234 → VPN 1 → PFN 5 → PA 0x5234。
 * cache：数据 64 B、块 16 B、直接映射 → 4 行、4 组、块内 4 位、索引 2 位。
 */
const BASE: TlbCacheParams = {
  pageSize: 4096,
  entries: [
    { vpn: 1, pfn: 5, present: true },
    { vpn: 2, pfn: 9, present: true },
    { vpn: 3, pfn: 2, present: false },
  ],
  tlb: [],
  cache: { dataBytes: 64, blockBytes: 16, mapping: 'direct' },
  address: 0x1234,
  mode: 'pipt',
};

function run(params: TlbCacheParams) {
  return simulateAccess(params, createTlbCacheState(params));
}

describe('7.3 TLB + 页表 + cache 联动', () => {
  it('cache 几何由参数推导：64 B / 16 B 直接映射 = 4 组 × 1 行', () => {
    const geo = deriveCacheGeometry(BASE.cache);
    expect(geo.ok).toBe(true);
    if (geo.ok) {
      expect(geo.value.lines).toBe(4);
      expect(geo.value.sets).toBe(4);
      expect(geo.value.ways).toBe(1);
      expect(geo.value.blockOffsetBits).toBe(4);
      expect(geo.value.indexBits).toBe(2);
    }
  });

  it('PIPT 首次访存：快表未命中（不是缺页）→ 查慢表 → cache 缺失，PA = 0x5234', () => {
    const r = run(BASE);
    expect(r.va.vpn).toBe(1);
    expect(r.pa).toBe(0x5234);
    expect(r.paHex).toBe('0x00005234');
    expect(r.tlbQueried).toBe(true);
    expect(r.tlbHit).toBe(false);
    expect(r.pageFault).toBe(false);
    expect(r.cacheQueried).toBe(true);
    expect(r.cacheHit).toBe(false);
    expect(r.outcome).toBe('tlb-miss-cache-miss');
    expect(r.tlbStatusLabel).toBe('快表未命中');
    expect(r.cacheStatusLabel).toBe('cache 缺失');
    expect(r.faultLabel).toBe('无异常');
    expect(r.steps.map((s) => s.id)).toEqual([
      'split',
      'tlb',
      'walk',
      'present',
      'pa',
      'fields',
      'cache',
      'load',
      'result',
    ]);
  });

  it('访存后快表装入映射、cache 装入该块；再访问同一地址 → 快表命中 + cache 命中', () => {
    const first = run(BASE);
    expect(first.nextState.tlb).toEqual([{ vpn: 1, pfn: 5 }]);
    const filled = first.nextState.lines.find((l) => l.set === first.index && l.valid);
    expect(filled?.tag).toBe(first.tag);

    const second = simulateAccess(BASE, first.nextState);
    expect(second.tlbHit).toBe(true);
    expect(second.cacheHit).toBe(true);
    expect(second.outcome).toBe('tlb-hit-cache-hit');
    expect(second.loadedLine).toBeNull();
  });

  it('快表已命中时不再查慢表', () => {
    const r = run({ ...BASE, tlb: [{ vpn: 1, pfn: 5 }] });
    expect(r.tlbHit).toBe(true);
    expect(r.steps.find((s) => s.id === 'walk')?.status).toBe('skipped');
    expect(r.pa).toBe(0x5234);
  });
});

describe('教材 7.3.3 的四种 cache 查找方式', () => {
  it('PIPT：索引与标记都取自物理地址', () => {
    const r = run(BASE);
    expect(r.modeInfo.indexFrom).toBe('pa');
    expect(r.modeInfo.tagFrom).toBe('pa');
    expect(r.indexAddress.value).toBe(0x5234);
    expect(r.tagAddress.value).toBe(0x5234);
    expect(r.index).toBe(3);
    expect(r.tag).toBe(328);
  });

  it('VIVT：索引与标记都取自虚拟地址', () => {
    const r = run({ ...BASE, mode: 'vivt' });
    expect(r.modeInfo.indexFrom).toBe('va');
    expect(r.modeInfo.tagFrom).toBe('va');
    expect(r.indexAddress.value).toBe(0x1234);
    expect(r.index).toBe(3);
    expect(r.tag).toBe(72);
  });

  it('VIPT：索引用虚拟地址、标记用物理地址', () => {
    const r = run({ ...BASE, mode: 'vipt' });
    expect(r.modeInfo.indexFrom).toBe('va');
    expect(r.modeInfo.tagFrom).toBe('pa');
    expect(r.index).toBe(3);
    expect(r.tag).toBe(328);
    expect(r.indexInsidePageOffset).toBe(true);
  });

  it('tip（教材写作 PIVT）：索引用物理地址、标记用虚拟地址；pivt 是同一模式', () => {
    const r = run({ ...BASE, mode: 'tip' });
    expect(r.modeInfo.short).toBe('PIVT');
    expect(r.modeInfo.indexFrom).toBe('pa');
    expect(r.modeInfo.tagFrom).toBe('va');
    expect(r.index).toBe(3);
    expect(r.tag).toBe(72);

    const parsed = parseTlbCacheParams({ ...BASE, mode: 'pivt' });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.mode).toBe('tip');
  });

  it('VIVT 下 cache 命中时完全不做地址转换（不查快表、不查慢表）', () => {
    const r = run({ ...BASE, mode: 'vivt', cacheLines: [{ set: 3, tag: 72 }] });
    expect(r.cacheHit).toBe(true);
    expect(r.tlbQueried).toBe(false);
    expect(r.pa).toBeNull();
    expect(r.outcome).toBe('no-translation-cache-hit');
    expect(r.steps.map((s) => s.id)).toEqual(['split', 'cache-early', 'result']);
    expect(r.tlbStatusLabel).toBe('未查快表');
  });

  it('同样的行在 PIPT 下因为标记是物理地址而不命中', () => {
    const r = run({ ...BASE, mode: 'pipt', cacheLines: [{ set: 3, tag: 72 }] });
    expect(r.cacheHit).toBe(false);
    expect(r.outcome).toBe('tlb-miss-cache-miss');
  });

  it('VIPT 索引字段超出页内偏移时会给出提示', () => {
    const r = run({
      ...BASE,
      mode: 'vipt',
      cache: { dataBytes: 8192, blockBytes: 16, mapping: 'direct' },
    });
    expect(r.indexInsidePageOffset).toBe(false);
    expect(r.steps.find((s) => s.id === 'fields')?.lines.join('')).toContain('别名');
  });
});

describe('「快表未命中」与「缺页」必须区分', () => {
  it('快表未命中但装入位为 1：访存继续，cache 被访问', () => {
    const r = run(BASE);
    expect(r.tlbHit).toBe(false);
    expect(r.pageFault).toBe(false);
    expect(r.cacheQueried).toBe(true);
    expect(r.steps.find((s) => s.id === 'present')?.status).toBe('ok');
  });

  it('装入位为 0 → 缺页：访存中止，没有物理地址，cache 不被访问', () => {
    const r = run({ ...BASE, address: 3 * 4096 + 0x10 });
    expect(r.va.vpn).toBe(3);
    expect(r.pageFault).toBe(true);
    expect(r.pa).toBeNull();
    expect(r.paHex).toBeNull();
    expect(r.cacheQueried).toBe(false);
    expect(r.outcome).toBe('page-fault');
    expect(r.tlbStatusLabel).toBe('快表未命中');
    expect(r.faultLabel).toBe('缺页异常');
    expect(r.nextState.tlb).toEqual([]);
  });

  it('VIVT 下缺页：cache 已用虚拟地址查过（缺失），但不会被装入', () => {
    const r = run({ ...BASE, mode: 'vivt', address: 3 * 4096 + 0x10 });
    expect(r.pageFault).toBe(true);
    expect(r.cacheQueried).toBe(true);
    expect(r.cacheHit).toBe(false);
    expect(r.loadedLine).toBeNull();
    expect(r.outcome).toBe('page-fault');
  });

  it('页表里没有该 VPN → 非法地址', () => {
    const r = run({ ...BASE, address: 7 * 4096 });
    expect(r.invalidAddress).toBe(true);
    expect(r.pa).toBeNull();
    expect(r.outcome).toBe('invalid-vpn');
  });
});

describe('替换与初始 cache 内容', () => {
  it('组相联组满时按 LRU 淘汰', () => {
    const params: TlbCacheParams = {
      ...BASE,
      cache: { dataBytes: 64, blockBytes: 16, mapping: 'set', ways: 2 },
      cacheLines: [
        { set: 1, way: 0, tag: 100 },
        { set: 1, way: 1, tag: 200 },
      ],
    };
    const r = run(params);
    expect(r.geometry.sets).toBe(2);
    expect(r.geometry.ways).toBe(2);
    expect(r.index).toBe(1);
    expect(r.tag).toBe(657);
    expect(r.cacheHit).toBe(false);
    expect(r.evicted).toEqual({ set: 1, way: 0, tag: 100 });
    expect(r.loadedLine).toEqual({ set: 1, way: 0, tag: 657 });
  });

  it('命中已有行时不装入、不淘汰', () => {
    const r = run({ ...BASE, mode: 'pipt', cacheLines: [{ set: 3, tag: 328 }] });
    expect(r.cacheHit).toBe(true);
    expect(r.hitLine).toEqual({ set: 3, way: 0, tag: 328 });
    expect(r.loadedLine).toBeNull();
    expect(r.evicted).toBeNull();
  });
});

describe('参数校验（不合法就报错，不截断、不兜底）', () => {
  it('查找方式非法', () => {
    const r = parseTlbCacheParams({ ...BASE, mode: 'pvvt' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain('mode');
  });

  it('快表必须给出', () => {
    const noTlb = {
      pageSize: BASE.pageSize,
      entries: BASE.entries,
      cache: BASE.cache,
      address: BASE.address,
      mode: BASE.mode,
    };
    expect(parseTlbCacheParams(noTlb).ok).toBe(false);
  });

  it('cache 几何非法', () => {
    expect(parseTlbCacheParams({ ...BASE, cache: { dataBytes: 64, blockBytes: 24, mapping: 'direct' } }).ok).toBe(false);
    expect(parseTlbCacheParams({ ...BASE, cache: { dataBytes: 64, blockBytes: 16, mapping: 'set' } }).ok).toBe(false);
    expect(parseTlbCacheParams({ ...BASE, cache: { dataBytes: 48, blockBytes: 16, mapping: 'direct' } }).ok).toBe(false);
    expect(parseTlbCacheParams({ ...BASE, cache: { dataBytes: 64, blockBytes: 16, mapping: 'direct', ways: 2 } }).ok).toBe(false);
    expect(parseTlbCacheParams({ ...BASE, cache: { dataBytes: 64, blockBytes: 16, mapping: 'full', ways: 2 } }).ok).toBe(false);
  });

  it('地址越界报错', () => {
    const r = parseTlbCacheParams({ ...BASE, address: 2 ** 32 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain('越界');
  });

  it('cacheLines 非法', () => {
    expect(parseTlbCacheParams({ ...BASE, cacheLines: [{ tag: 328 }] }).ok).toBe(false);
    expect(parseTlbCacheParams({ ...BASE, cacheLines: [{ set: 9, tag: 328 }] }).ok).toBe(false);
    expect(parseTlbCacheParams({ ...BASE, cacheLines: [{ set: 3, way: 5, tag: 328 }] }).ok).toBe(false);
  });

  it('simulateAccess 对非法参数抛 TlbCacheError', () => {
    expect(() => simulateAccess({ ...BASE, mode: 'pipt', pageSize: 4000 }, createTlbCacheState(BASE))).toThrow(
      TlbCacheError,
    );
  });
});

describe('交互补丁与 replay.init', () => {
  it('切换查找方式会重置 cache 行（标记字段含义变了）', () => {
    const params = { ...BASE, mode: 'pipt' as const };
    const first = run(params);
    const patched = applyTlbCachePatch(params, first.nextState, { mode: 'vivt' });
    expect(patched.ok).toBe(true);
    if (patched.ok) {
      expect(patched.modeChanged).toBe(true);
      expect(patched.state.lines.every((l) => !l.valid)).toBe(true);
      expect(patched.params.mode).toBe('vivt');
    }
  });

  it('只改地址时保留 cache 行与快表', () => {
    const first = run(BASE);
    const patched = applyTlbCachePatch(BASE, first.nextState, { address: 0x1240 });
    expect(patched.ok).toBe(true);
    if (patched.ok) {
      expect(patched.state.tlb).toEqual([{ vpn: 1, pfn: 5 }]);
      expect(patched.state.lines.some((l) => l.valid)).toBe(true);
      expect(patched.state.address).toBe(0x1240);
    }
  });

  it('补丁不合法时报错', () => {
    const bad = applyTlbCachePatch(BASE, createTlbCacheState(BASE), { address: 2 ** 40 });
    expect(bad.ok).toBe(false);
    const unknown = applyTlbCachePatch(BASE, createTlbCacheState(BASE), { pageSize: 8192 });
    expect(unknown.ok).toBe(false);
  });

  it('补丁可以把某页改成不在内存', () => {
    const patched = applyTlbCachePatch(BASE, createTlbCacheState(BASE), {
      entries: [{ vpn: 1, pfn: 5, present: false }],
    });
    expect(patched.ok).toBe(true);
    if (patched.ok) {
      expect(simulateAccess(patched.params, patched.state).outcome).toBe('page-fault');
    }
  });
});
