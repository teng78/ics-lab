import { describe, expect, it } from 'vitest';
import {
  LabParamError,
  cacheGeometry,
  checkCachePrediction,
  parseCacheParams,
  simulateCache,
  type CacheParams,
} from '../src/core/algorithms/memory/cache';

function run(params: CacheParams) {
  return simulateCache(parseCacheParams(params as unknown as Record<string, unknown>));
}

const COLD_DIRECT: CacheParams = {
  dataBytes: 16,
  blockBytes: 4,
  mapping: 'direct',
  trace: [
    { op: 'read', addr: 0 },
    { op: 'read', addr: 1 },
    { op: 'read', addr: 16 },
    { op: 'read', addr: 0 },
  ],
};

describe('6.4 验收数据：16 B 数据、4 B 块、直接映射、冷启动，读 0、1、16、0', () => {
  const result = run(COLD_DIRECT);

  it('四次访问依次是 缺失、命中、缺失、缺失', () => {
    expect(result.steps.map((s) => (s.hit ? '命中' : '缺失'))).toEqual(['缺失', '命中', '缺失', '缺失']);
    expect(result.steps.map((s) => s.hit)).toEqual([false, true, false, false]);
  });

  it('地址分解：偏移 2 位、行号 2 位、标记 28 位', () => {
    expect(result.geometry).toEqual({
      lines: 4,
      sets: 4,
      ways: 1,
      offsetBits: 2,
      indexBits: 2,
      tagBits: 28,
      addressBits: 32,
    });
    expect(result.steps.map((s) => s.blockAddr)).toEqual([0, 0, 4, 0]);
    expect(result.steps.map((s) => s.setIndex)).toEqual([0, 0, 0, 0]);
    expect(result.steps.map((s) => s.tag)).toEqual([0, 0, 1, 0]);
    expect(result.steps.map((s) => s.offset)).toEqual([0, 1, 0, 0]);
  });

  it('缺失类型：第 1 次冷缺失、第 3 次冷缺失（块 4 首次出现）、第 4 次冲突缺失', () => {
    expect(result.steps.map((s) => s.missKind)).toEqual(['compulsory', null, 'compulsory', 'conflict']);
    expect(result.compulsoryMisses).toBe(2);
    expect(result.conflictMisses).toBe(1);
    expect(result.capacityMisses).toBe(0);
  });

  it('第 3 次访问把第 0 行的块 0 替换成块 4，第 4 次访问因此再次缺失', () => {
    expect(result.steps[2].evicted).toEqual({ blockAddr: 0, dirty: false });
    expect(result.steps[2].victimLine).toBe(0);
    expect(result.steps[3].linesAfter[0]).toMatchObject({ valid: true, tag: 0, blockAddr: 0 });
    expect(result.steps[2].linesAfter[0]).toMatchObject({ valid: true, tag: 1, blockAddr: 4 });
  });

  it('统计：命中 1 次、缺失 3 次、命中率 25%，读主存 3 次', () => {
    expect(result.hits).toBe(1);
    expect(result.misses).toBe(3);
    expect(result.hitRate).toBeCloseTo(0.25, 10);
    expect(result.memoryReads).toBe(3);
    expect(result.memoryWrites).toBe(0);
    expect(result.steps.map((s) => s.hits)).toEqual([0, 1, 1, 1]);
    expect(result.steps.map((s) => s.misses)).toEqual([1, 1, 2, 3]);
  });

  it('预测校验由模拟结果判定', () => {
    expect(checkCachePrediction(result.steps[0], 'miss').correct).toBe(true);
    expect(checkCachePrediction(result.steps[1], 'hit').correct).toBe(true);
    expect(checkCachePrediction(result.steps[1], 'miss').correct).toBe(false);
    expect(checkCachePrediction(result.steps[2], 'hit').correct).toBe(false);
    expect(checkCachePrediction(result.steps[3], 'hit').correct).toBe(false);
    expect(checkCachePrediction(result.steps[3], null).correct).toBe(false);
  });
});

describe('6.4 映射方式', () => {
  it('组相联（2 路）：0 与 16 不再互相替换', () => {
    const result = run({
      dataBytes: 16,
      blockBytes: 4,
      mapping: 'set',
      ways: 2,
      trace: [
        { op: 'read', addr: 0 },
        { op: 'read', addr: 16 },
        { op: 'read', addr: 0 },
      ],
    });
    expect(result.geometry.sets).toBe(2);
    expect(result.geometry.indexBits).toBe(1);
    expect(result.steps.map((s) => s.hit)).toEqual([false, false, true]);
    expect(result.steps[1].evicted).toBeNull();
  });

  it('全相联：只有一组，标记就是块地址', () => {
    const result = run({
      dataBytes: 8,
      blockBytes: 4,
      mapping: 'full',
      trace: [
        { op: 'read', addr: 0 },
        { op: 'read', addr: 64 },
        { op: 'read', addr: 0 },
      ],
    });
    expect(result.geometry.sets).toBe(1);
    expect(result.geometry.indexBits).toBe(0);
    expect(result.steps.map((s) => s.tag)).toEqual([0, 16, 0]);
    expect(result.steps.map((s) => s.hit)).toEqual([false, false, true]);
  });

  it('直接映射下 ways 只能为 1，全相联下 ways 只能是行数', () => {
    expect(() => parseCacheParams({ ...COLD_DIRECT, ways: 2 })).toThrow(/直接映射/);
    expect(() => parseCacheParams({ dataBytes: 8, blockBytes: 4, mapping: 'full', ways: 1, trace: [{ op: 'read', addr: 0 }] })).toThrow(/全相联/);
  });
});

describe('6.4 替换策略', () => {
  const trace = [0, 4, 8, 12, 0, 16, 4].map((addr) => ({ op: 'read' as const, addr }));

  it('LRU 淘汰最近最少使用的块', () => {
    const lru = run({ dataBytes: 16, blockBytes: 4, mapping: 'full', replace: 'lru', trace });
    expect(lru.steps.map((s) => s.hit)).toEqual([false, false, false, false, true, false, false]);
    expect(lru.steps[5].evicted).toEqual({ blockAddr: 1, dirty: false });
  });

  it('FIFO 淘汰最早装入的块', () => {
    const fifo = run({ dataBytes: 16, blockBytes: 4, mapping: 'full', replace: 'fifo', trace });
    expect(fifo.steps.map((s) => s.hit)).toEqual([false, false, false, false, true, false, true]);
    expect(fifo.steps[5].evicted).toEqual({ blockAddr: 0, dirty: false });
  });

  it('缺页时优先填空行', () => {
    const result = run({
      dataBytes: 16,
      blockBytes: 4,
      mapping: 'set',
      ways: 2,
      trace: [
        { op: 'read', addr: 0 },
        { op: 'read', addr: 32 },
      ],
    });
    expect(result.steps.map((s) => s.victimLine)).toEqual([0, 1]);
    expect(result.steps[1].evicted).toBeNull();
  });
});

describe('6.4 写策略', () => {
  it('写直达：每次写都写主存，行不留脏位', () => {
    const result = run({
      dataBytes: 8,
      blockBytes: 4,
      mapping: 'direct',
      write: 'write-through',
      trace: [
        { op: 'write', addr: 0 },
        { op: 'read', addr: 0 },
      ],
    });
    expect(result.steps[0].memoryWrites).toBe(1);
    expect(result.steps[0].linesAfter[0].dirty).toBe(false);
    expect(result.memoryWrites).toBe(1);
    expect(result.writeBacks).toBe(0);
  });

  it('写回：写只改 cache 并置脏位，替换脏块时才写回主存', () => {
    const result = run({
      dataBytes: 8,
      blockBytes: 4,
      mapping: 'direct',
      write: 'write-back',
      trace: [
        { op: 'write', addr: 0 },
        { op: 'read', addr: 0 },
        { op: 'read', addr: 8 },
      ],
    });
    expect(result.steps[0].linesAfter[0].dirty).toBe(true);
    expect(result.steps[0].memoryWrites).toBe(0);
    expect(result.steps[1].hit).toBe(true);
    expect(result.steps[2].evicted).toEqual({ blockAddr: 0, dirty: true });
    expect(result.steps[2].writeBack).toBe(true);
    expect(result.memoryWrites).toBe(1);
    expect(result.writeBacks).toBe(1);
  });

  it('写缺失先调入块（写分配）', () => {
    const result = run({
      dataBytes: 8,
      blockBytes: 4,
      mapping: 'direct',
      write: 'write-through',
      trace: [{ op: 'write', addr: 8 }],
    });
    expect(result.steps[0].hit).toBe(false);
    expect(result.steps[0].missKind).toBe('compulsory');
    expect(result.steps[0].linesAfter[0]).toMatchObject({ valid: true, tag: 1, blockAddr: 2 });
    expect(result.memoryReads).toBe(1);
  });
});

describe('6.4 参数校验', () => {
  const base = { dataBytes: 16, blockBytes: 4, mapping: 'direct', trace: [{ op: 'read', addr: 0 }] };

  it('缺省值：替换 LRU、写直达', () => {
    const p = parseCacheParams(base);
    expect(p.replace).toBe('lru');
    expect(p.write).toBe('write-through');
    expect(p.ways).toBe(1);
  });

  it('非法参数抛 LabParamError，不静默兜底', () => {
    expect(() => parseCacheParams({ ...base, dataBytes: 0 })).toThrow(/dataBytes/);
    expect(() => parseCacheParams({ ...base, blockBytes: 6 })).toThrow(/2 的幂/);
    expect(() => parseCacheParams({ ...base, blockBytes: 32 })).toThrow(/不能大于数据容量/);
    expect(() => parseCacheParams({ ...base, dataBytes: 18 })).toThrow(/整除/);
    expect(() => parseCacheParams({ ...base, dataBytes: 12 })).toThrow(/2 的幂/);
    expect(() => parseCacheParams({ ...base, mapping: 'set' })).toThrow(/params.ways/);
    expect(() => parseCacheParams({ ...base, mapping: 'set', ways: 1 })).toThrow(/至少为 2/);
    expect(() => parseCacheParams({ ...base, mapping: 'set', ways: 3 })).toThrow(/整除/);
    expect(() => parseCacheParams({ ...base, mapping: 'way' })).toThrow(/mapping/);
    expect(() => parseCacheParams({ ...base, replace: 'random' })).toThrow(/replace/);
    expect(() => parseCacheParams({ ...base, write: 'write-around' })).toThrow(/write/);
    expect(() => parseCacheParams({ ...base, trace: [] })).toThrow(/trace/);
    expect(() => parseCacheParams({ ...base, trace: [{ op: 'read', addr: -1 }] })).toThrow(/addr/);
    expect(() => parseCacheParams({ ...base, trace: [{ op: 'read', addr: 1.5 }] })).toThrow(/addr/);
    expect(() => parseCacheParams({ ...base, trace: [{ op: 'read', addr: 0x100000000 }] })).toThrow(/32 位地址范围/);
    expect(() => parseCacheParams({ ...base, trace: [{ op: 'fetch', addr: 0 }] })).toThrow(/op/);
  });

  it('几何量由参数推出', () => {
    expect(cacheGeometry(parseCacheParams({ ...base, mapping: 'set', ways: 2 }))).toMatchObject({
      lines: 4,
      sets: 2,
      ways: 2,
      offsetBits: 2,
      indexBits: 1,
      tagBits: 29,
    });
  });

  it('错误类型是 LabParamError', () => {
    expect(() => parseCacheParams({ ...base, dataBytes: -4 })).toThrow(LabParamError);
  });
});
