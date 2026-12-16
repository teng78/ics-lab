import { describe, expect, it } from 'vitest';
import {
  LabParamError,
  analyzeLocality,
  localityVerdict,
  parseLocalityParams,
  summarizeLocality,
} from '../src/core/algorithms/memory/locality';

describe('6.1 局部性参数校验', () => {
  it('合法参数原样通过', () => {
    expect(parseLocalityParams({ trace: [0, 1, 2], blockSize: 4 })).toEqual({ trace: [0, 1, 2], blockSize: 4 });
  });

  it('非法参数抛 LabParamError，不静默兜底', () => {
    expect(() => parseLocalityParams({ trace: [], blockSize: 4 })).toThrow(LabParamError);
    expect(() => parseLocalityParams({ trace: [0], blockSize: 0 })).toThrow(/blockSize/);
    expect(() => parseLocalityParams({ trace: [0], blockSize: 2.5 })).toThrow(/blockSize/);
    expect(() => parseLocalityParams({ trace: [0, -1], blockSize: 4 })).toThrow(/trace\[1\]/);
    expect(() => parseLocalityParams({ trace: [0, 1.5], blockSize: 4 })).toThrow(/trace\[1\]/);
    expect(() => parseLocalityParams({ trace: '0,1', blockSize: 4 })).toThrow(LabParamError);
  });
});

describe('6.1 复用距离（stack distance）', () => {
  const report = analyzeLocality({ trace: [0, 1, 2, 16, 17, 0], blockSize: 4 });

  it('块号与块内偏移由地址和块大小算出', () => {
    expect(report.accesses.map((a) => a.block)).toEqual([0, 0, 0, 4, 4, 0]);
    expect(report.accesses.map((a) => a.offset)).toEqual([0, 1, 2, 0, 1, 0]);
  });

  it('首次访问某块记为冷访问（复用距离 null），重复访问给出有限值', () => {
    expect(report.accesses.map((a) => a.reuseDistance)).toEqual([null, 0, 0, null, 0, 1]);
    expect(report.accesses.map((a) => a.prevIndex)).toEqual([null, 0, 1, null, 3, 2]);
  });

  it('步长 = 本次地址 − 上一次地址，首访为 null', () => {
    expect(report.accesses.map((a) => a.stride)).toEqual([null, 1, 1, 14, 1, -17]);
  });

  it('相邻访问是否同块', () => {
    expect(report.accesses.map((a) => a.sameBlockAsPrev)).toEqual([false, true, true, false, true, false]);
  });

  it('汇总指标由逐次记录算出', () => {
    const s = report.summary;
    expect(s.accesses).toBe(6);
    expect(s.distinctBlocks).toBe(2);
    expect(s.coldAccesses).toBe(2);
    expect(s.reuses).toBe(4);
    expect(s.meanReuseDistance).toBeCloseTo(0.25, 10);
    expect(s.minReuseDistance).toBe(0);
    expect(s.maxReuseDistance).toBe(1);
    expect(s.spatialRatio).toBeCloseTo(0.6, 10);
    expect(s.meanAbsStride).toBeCloseTo((1 + 1 + 14 + 1 + 17) / 5, 10);
  });

  it('复用距离数的是「自上次访问以来访问过的不同块个数」', () => {
    // 块 0、1、2、0：第 4 次访问块 0 时，其间经过了块 1、2 两个不同块
    const r = analyzeLocality({ trace: [0, 4, 8, 0], blockSize: 4 });
    expect(r.accesses.map((a) => a.reuseDistance)).toEqual([null, null, null, 2]);
    expect(r.summary.distinctBlocks).toBe(3);
  });

  it('复用距离直方图的占比以「有前驱的访问数」为分母', () => {
    const s = report.summary;
    expect(s.reuseHistogram).toEqual([
      { value: 0, count: 3, ratio: 0.75 },
      { value: 1, count: 1, ratio: 0.25 },
    ]);
  });

  it('步长直方图与主导步长', () => {
    const s = report.summary;
    expect(s.strideHistogram).toEqual([
      { value: -17, count: 1, ratio: 0.2 },
      { value: 1, count: 3, ratio: 0.6 },
      { value: 14, count: 1, ratio: 0.2 },
    ]);
    expect(s.dominantStride).toEqual({ value: 1, count: 3, ratio: 0.6 });
  });

  it('没有重复访问时复用距离统计为空', () => {
    const s = summarizeLocality(analyzeLocality({ trace: [0, 64, 128], blockSize: 4 }).accesses);
    expect(s.reuses).toBe(0);
    expect(s.coldAccesses).toBe(3);
    expect(s.meanReuseDistance).toBeNull();
    expect(s.reuseHistogram).toEqual([]);
    expect(s.spatialRatio).toBe(0);
  });

  it('只有一次访问时空间局部性无法判断', () => {
    const s = analyzeLocality({ trace: [0], blockSize: 4 }).summary;
    expect(s.spatialRatio).toBeNull();
    expect(s.dominantStride).toBeNull();
    expect(s.strideHistogram).toEqual([]);
  });

  it('结论由统计量判定，不是写死的文本', () => {
    const good = localityVerdict(analyzeLocality({ trace: [0, 1, 2, 3, 0, 1], blockSize: 4 }).summary);
    expect(good.temporal).toMatch(/时间局部性较好/);
    expect(good.spatial).toMatch(/空间局部性较好/);
    expect(good.overall).toMatch(/同时具备/);

    const cold = localityVerdict(analyzeLocality({ trace: [0, 64, 128], blockSize: 4 }).summary);
    expect(cold.temporal).toMatch(/无法/);
    expect(cold.spatial).toMatch(/较差/);
  });
});
