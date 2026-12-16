/**
 * 6.1 局部性：复用距离（stack distance）与步长分布。
 *
 * 纯 TypeScript，无 React / DOM；界面上的每个数字都由本文件算出。
 *
 * 约定：
 * - 访问序列是「按字节的地址」序列，块号 = floor(地址 / 块大小)。
 * - 复用距离 = 自上一次访问同一块以来访问过的**不同块**个数（不含该块自身）；
 *   首次访问某块时没有前驱，复用距离记为 null（界面上写成「冷访问」）。
 * - 步长 = 本次地址 − 上一次地址，首访为 null。
 * - 越界 / 非法输入一律抛 LabParamError，由界面显示，不做截断或静默兜底。
 */

export class LabParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LabParamError';
  }
}

export interface LocalityParams {
  /** 访问地址序列（字节地址） */
  trace: number[];
  /** 块大小（字节） */
  blockSize: number;
}

export interface LocalityAccess {
  /** 0 基序号 */
  index: number;
  addr: number;
  block: number;
  offset: number;
  /** 与上一次访问的地址差；首访为 null */
  stride: number | null;
  /** 上一次访问同一块的下标；首次访问该块为 null */
  prevIndex: number | null;
  /** 复用距离；首次访问该块（冷访问）为 null */
  reuseDistance: number | null;
  /** 是否与上一次访问落在同一个块 */
  sameBlockAsPrev: boolean;
}

export interface Bucket {
  value: number;
  count: number;
  /** 在本类统计里的占比（0–1） */
  ratio: number;
}

export interface LocalitySummary {
  accesses: number;
  distinctBlocks: number;
  /** 首次访问某个块的次数 */
  coldAccesses: number;
  /** 有前驱的访问次数 */
  reuses: number;
  meanReuseDistance: number | null;
  minReuseDistance: number | null;
  maxReuseDistance: number | null;
  /** 复用距离直方图（只含有限值），ratio 的分母是 reuses */
  reuseHistogram: Bucket[];
  /** 步长直方图，ratio 的分母是 accesses − 1 */
  strideHistogram: Bucket[];
  /** 出现次数最多的步长及其占比；没有步长时为 null */
  dominantStride: Bucket | null;
  /** 相邻两次访问落在同一块的比例（0–1）；只有一次访问时为 null */
  spatialRatio: number | null;
  /** 步长绝对值的平均；只有一次访问时为 null */
  meanAbsStride: number | null;
}

export interface LocalityReport {
  params: LocalityParams;
  accesses: LocalityAccess[];
  summary: LocalitySummary;
}

export interface LocalityVerdict {
  temporal: string;
  spatial: string;
  overall: string;
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

/** 校验并规范化 params；不合法直接抛 LabParamError */
export function parseLocalityParams(raw: Record<string, unknown>): LocalityParams {
  const trace = raw.trace;
  if (!Array.isArray(trace) || trace.length === 0) {
    throw new LabParamError('params.trace 必须是非空数组（访问地址序列，单位：字节）');
  }
  const blockSize = raw.blockSize;
  if (!isNonNegativeInt(blockSize) || blockSize === 0) {
    throw new LabParamError(`params.blockSize 必须是正整数（块大小，单位：字节），收到「${String(blockSize)}」`);
  }
  trace.forEach((addr, i) => {
    if (!isNonNegativeInt(addr)) {
      throw new LabParamError(`params.trace[${i}] = ${String(addr)} 不是非负整数地址`);
    }
  });
  return { trace: [...(trace as number[])], blockSize };
}

function buildHistogram(values: number[], denominator: number): Bucket[] {
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([value, count]) => ({ value, count, ratio: denominator > 0 ? count / denominator : 0 }));
}

/** 对一段访问记录做统计；组件用它显示「执行到第 n 步为止」的指标 */
export function summarizeLocality(accesses: LocalityAccess[]): LocalitySummary {
  const total = accesses.length;
  const distinctBlocks = new Set(accesses.map((a) => a.block)).size;
  const distances = accesses.map((a) => a.reuseDistance).filter((d): d is number => d !== null);
  const strides = accesses.map((a) => a.stride).filter((s): s is number => s !== null);
  const reuses = distances.length;
  const coldAccesses = total - reuses;

  const reuseHistogram = buildHistogram(distances, reuses);
  const strideHistogram = buildHistogram(strides, strides.length);
  const dominantStride =
    strides.length === 0
      ? null
      : strideHistogram.reduce((best, b) => (b.count > best.count ? b : best), strideHistogram[0]);

  const spatialRatio =
    total > 1 ? accesses.filter((a) => a.sameBlockAsPrev).length / (total - 1) : null;
  const meanAbsStride =
    strides.length > 0 ? strides.reduce((sum, s) => sum + Math.abs(s), 0) / strides.length : null;

  return {
    accesses: total,
    distinctBlocks,
    coldAccesses,
    reuses,
    meanReuseDistance: reuses > 0 ? distances.reduce((s, d) => s + d, 0) / reuses : null,
    minReuseDistance: reuses > 0 ? Math.min(...distances) : null,
    maxReuseDistance: reuses > 0 ? Math.max(...distances) : null,
    reuseHistogram,
    strideHistogram,
    dominantStride,
    spatialRatio,
    meanAbsStride,
  };
}

/** 完整分析：逐次访问给出块号、偏移、步长与复用距离 */
export function analyzeLocality(params: LocalityParams): LocalityReport {
  const { trace, blockSize } = params;
  /** 最近访问优先的块栈（栈顶 = 最近访问） */
  const stack: number[] = [];
  const lastIndex = new Map<number, number>();
  const accesses: LocalityAccess[] = [];

  trace.forEach((addr, index) => {
    const block = Math.floor(addr / blockSize);
    const offset = addr % blockSize;
    const pos = stack.indexOf(block);
    const reuseDistance = pos === -1 ? null : stack.length - 1 - pos;
    const prevIndex = lastIndex.has(block) ? (lastIndex.get(block) as number) : null;
    if (pos !== -1) stack.splice(pos, 1);
    stack.push(block);
    lastIndex.set(block, index);

    const prevAddr = index > 0 ? trace[index - 1] : null;
    accesses.push({
      index,
      addr,
      block,
      offset,
      stride: prevAddr === null ? null : addr - prevAddr,
      prevIndex,
      reuseDistance,
      sameBlockAsPrev: prevAddr !== null && Math.floor(prevAddr / blockSize) === block,
    });
  });

  return { params, accesses, summary: summarizeLocality(accesses) };
}

/**
 * 由统计量给出结论（阈值是规则，不是答案）：
 * - 时间局部性：平均复用距离与「不同块数的一半」比较；
 * - 空间局部性：相邻访问同块比例 ≥ 0.5 判为较好，≥ 0.2 判为一般。
 */
export function localityVerdict(summary: LocalitySummary): LocalityVerdict {
  const half = summary.distinctBlocks / 2;
  let temporal: string;
  if (summary.reuses === 0 || summary.meanReuseDistance === null) {
    temporal = '没有出现对同一块的重复访问，无法从这段序列判断时间局部性。';
  } else if (summary.meanReuseDistance < half) {
    temporal = `时间局部性较好：平均复用距离 ${summary.meanReuseDistance.toFixed(2)} 小于不同块数 ${summary.distinctBlocks} 的一半。`;
  } else {
    temporal = `时间局部性较差：平均复用距离 ${summary.meanReuseDistance.toFixed(2)} 不小于不同块数 ${summary.distinctBlocks} 的一半。`;
  }

  let spatial: string;
  if (summary.spatialRatio === null) {
    spatial = '只有一次访问，无法判断空间局部性。';
  } else if (summary.spatialRatio >= 0.5) {
    spatial = `空间局部性较好：${(summary.spatialRatio * 100).toFixed(1)}% 的相邻访问落在同一个块内。`;
  } else if (summary.spatialRatio >= 0.2) {
    spatial = `空间局部性一般：${(summary.spatialRatio * 100).toFixed(1)}% 的相邻访问落在同一个块内。`;
  } else {
    spatial = `空间局部性较差：只有 ${(summary.spatialRatio * 100).toFixed(1)}% 的相邻访问落在同一个块内。`;
  }

  const temporalGood = summary.reuses > 0 && summary.meanReuseDistance !== null && summary.meanReuseDistance < half;
  const spatialGood = summary.spatialRatio !== null && summary.spatialRatio >= 0.5;
  const overall =
    temporalGood && spatialGood
      ? '这段访问序列同时具备时间局部性与空间局部性。'
      : temporalGood
        ? '这段访问序列以时间局部性为主，空间局部性不明显。'
        : spatialGood
          ? '这段访问序列以空间局部性为主，时间局部性不明显。'
          : '这段访问序列两种局部性都不明显。';

  return { temporal, spatial, overall };
}
