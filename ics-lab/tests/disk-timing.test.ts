import { describe, expect, it } from 'vitest';
import {
  LabParamError,
  analyzeDiskTiming,
  averageRotationalLatencyMs,
  parseDiskParams,
  rotationPeriodMs,
  sectorTransferMs,
} from '../src/core/algorithms/storage/disk';

describe('6.3 验收数据：7200 rpm 的平均旋转等待约 4.17 ms', () => {
  it('旋转一圈 8.33 ms，平均旋转等待 ≈ 4.17 ms', () => {
    expect(rotationPeriodMs(7200)).toBeCloseTo(8.3333, 3);
    const avg = averageRotationalLatencyMs(7200);
    expect(avg).toBeCloseTo(4.17, 2);
    expect(avg.toFixed(2)).toBe('4.17');
  });

  it('由参数算出的平均旋转等待同样约 4.17 ms', () => {
    const timing = analyzeDiskTiming(
      parseDiskParams({ rpm: 7200, seekMs: 8, sectorsPerTrack: 512, sectorBytes: 512, queue: [0] }),
    );
    expect(timing.avgRotationalMs).toBeCloseTo(4.17, 2);
    expect(timing.avgRotationalMs.toFixed(2)).toBe('4.17');
  });

  it('转速越快等待越短：15000 rpm 约 2 ms', () => {
    expect(averageRotationalLatencyMs(15000)).toBeCloseTo(2, 6);
  });

  it('扇区传输时间 = 一圈 ÷ 每磁道扇区数', () => {
    expect(sectorTransferMs(7200, 400)).toBeCloseTo(8.3333 / 400, 6);
  });
});

describe('6.3 参数校验', () => {
  const base = { rpm: 7200, seekMs: 8, sectorsPerTrack: 512, sectorBytes: 512, queue: [3, 7] };

  it('合法参数通过并补上默认值', () => {
    expect(parseDiskParams(base)).toEqual({ ...base, seekModel: 'fixed', startTrack: 0 });
  });

  it('非法参数抛 LabParamError，不静默兜底', () => {
    expect(() => parseDiskParams({ ...base, rpm: 0 })).toThrow(/rpm/);
    expect(() => parseDiskParams({ ...base, rpm: Number.NaN })).toThrow(LabParamError);
    expect(() => parseDiskParams({ ...base, seekMs: -1 })).toThrow(/seekMs/);
    expect(() => parseDiskParams({ ...base, sectorsPerTrack: 0 })).toThrow(/sectorsPerTrack/);
    expect(() => parseDiskParams({ ...base, sectorBytes: 2.5 })).toThrow(/sectorBytes/);
    expect(() => parseDiskParams({ ...base, queue: [] })).toThrow(/queue/);
    expect(() => parseDiskParams({ ...base, queue: [1, -2] })).toThrow(/queue\[1\]/);
    expect(() => parseDiskParams({ ...base, seekModel: 'nearest' })).toThrow(/seekModel/);
    expect(() => parseDiskParams({ ...base, startTrack: -1 })).toThrow(/startTrack/);
  });
});

describe('6.3 逐个请求的寻道 / 旋转 / 传输', () => {
  it('FCFS 顺序、固定平均寻道时间模型', () => {
    const timing = analyzeDiskTiming(
      parseDiskParams({ rpm: 7200, seekMs: 8, sectorsPerTrack: 512, sectorBytes: 512, queue: [10, 30, 5] }),
    );
    expect(timing.requests.map((r) => r.track)).toEqual([10, 30, 5]);
    expect(timing.requests.map((r) => r.fromTrack)).toEqual([0, 10, 30]);
    expect(timing.requests.map((r) => r.trackDistance)).toEqual([10, 20, 25]);
    expect(timing.requests.map((r) => r.seekMs)).toEqual([8, 8, 8]);
    expect(timing.requests[0].rotationMs).toBeCloseTo(4.1667, 3);
    expect(timing.requests[0].transferMs).toBeCloseTo(8.3333 / 512, 6);
    expect(timing.requests[0].totalMs).toBeCloseTo(8 + 4.1667 + 0.01628, 3);
    expect(timing.totalTrackDistance).toBe(55);
    expect(timing.totalSeekMs).toBe(24);
    expect(timing.totalMs).toBeCloseTo(timing.requests[2].cumulativeMs, 10);
    expect(timing.averageMs).toBeCloseTo(timing.totalMs / 3, 10);
  });

  it('每磁道寻道时间模型：寻道时间随移动磁道数变化', () => {
    const timing = analyzeDiskTiming(
      parseDiskParams({
        rpm: 7200,
        seekMs: 0.2,
        sectorsPerTrack: 512,
        sectorBytes: 512,
        queue: [10, 30, 5],
        seekModel: 'per-track',
      }),
    );
    expect(timing.seekModel).toBe('per-track');
    expect(timing.requests.map((r) => r.seekMs)).toEqual([2, 4, 5]);
    expect(timing.totalSeekMs).toBe(11);
  });

  it('磁头初始磁道可指定', () => {
    const timing = analyzeDiskTiming(
      parseDiskParams({
        rpm: 7200,
        seekMs: 8,
        sectorsPerTrack: 512,
        sectorBytes: 512,
        queue: [10],
        startTrack: 40,
      }),
    );
    expect(timing.startTrack).toBe(40);
    expect(timing.requests[0].trackDistance).toBe(30);
  });

  it('传输速率 = 每圈字节数 ÷ 每圈秒数', () => {
    const timing = analyzeDiskTiming(
      parseDiskParams({ rpm: 7200, seekMs: 8, sectorsPerTrack: 512, sectorBytes: 512, queue: [0] }),
    );
    expect(timing.transferRateBps).toBeCloseTo((512 * 512) / (rotationPeriodMs(7200) / 1000), 6);
  });

  it('同磁道连续请求的寻道距离为 0', () => {
    const timing = analyzeDiskTiming(
      parseDiskParams({ rpm: 7200, seekMs: 8, sectorsPerTrack: 512, sectorBytes: 512, queue: [7, 7] }),
    );
    expect(timing.requests.map((r) => r.trackDistance)).toEqual([7, 0]);
  });
});
