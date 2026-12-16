/**
 * 6.3 磁盘访问时间：寻道 + 旋转等待 + 传输。
 *
 * 纯 TypeScript，无 React / DOM；界面上的每个数字都由本文件算出。
 *
 * 教学模型：
 * - 旋转一圈时间 = 60000 ÷ 转速（毫秒）；平均旋转等待 = 半圈。
 * - 一个扇区的传输时间 = 一圈时间 ÷ 每磁道扇区数。
 * - 寻道时间默认按「平均寻道时间」模型：每次请求固定 seekMs；
 *   也可选 `seekModel: 'per-track'`，此时 seekMs 是**每磁道**寻道时间，
 *   实际寻道时间 = seekMs × 磁头移动的磁道数。
 * - 队列按 FCFS 顺序处理；旋转等待按平均值计算（题目未给磁头初始角度）。
 * - 非法输入一律抛 LabParamError，由界面显示，不做截断或静默兜底。
 */

export class LabParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LabParamError';
  }
}

export type SeekModel = 'fixed' | 'per-track';

export interface DiskParams {
  /** 转速（转/分钟） */
  rpm: number;
  /** 寻道时间（毫秒）：fixed 模型下是平均寻道时间；per-track 模型下是每磁道寻道时间 */
  seekMs: number;
  /** 每磁道扇区数 */
  sectorsPerTrack: number;
  /** 每扇区字节数 */
  sectorBytes: number;
  /** 请求队列：磁道号，按 FCFS 顺序处理 */
  queue: number[];
  /** 可选：寻道时间模型，默认 'fixed' */
  seekModel?: SeekModel;
  /** 可选：磁头初始磁道号，默认 0 */
  startTrack?: number;
}

export interface DiskRequest {
  /** 0 基序号 */
  index: number;
  track: number;
  fromTrack: number;
  trackDistance: number;
  seekMs: number;
  rotationMs: number;
  transferMs: number;
  totalMs: number;
  /** 到这一步为止的累计时间（毫秒） */
  cumulativeMs: number;
}

export interface DiskTiming {
  params: DiskParams;
  seekModel: SeekModel;
  startTrack: number;
  /** 旋转一圈的时间（毫秒） */
  rotationMs: number;
  /** 平均旋转等待（毫秒） */
  avgRotationalMs: number;
  /** 传输一个扇区的时间（毫秒） */
  sectorTransferMs: number;
  /** 传输速率（字节/秒） */
  transferRateBps: number;
  requests: DiskRequest[];
  totalMs: number;
  averageMs: number;
  totalSeekMs: number;
  totalRotationMs: number;
  totalTransferMs: number;
  totalTrackDistance: number;
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

/** 一圈时间（毫秒） */
export function rotationPeriodMs(rpm: number): number {
  return 60000 / rpm;
}

/** 平均旋转等待（毫秒）= 半圈 */
export function averageRotationalLatencyMs(rpm: number): number {
  return rotationPeriodMs(rpm) / 2;
}

/** 传输一个扇区的时间（毫秒） */
export function sectorTransferMs(rpm: number, sectorsPerTrack: number): number {
  return rotationPeriodMs(rpm) / sectorsPerTrack;
}

/** 校验并规范化 params；不合法直接抛 LabParamError */
export function parseDiskParams(raw: Record<string, unknown>): DiskParams {
  const rpm = raw.rpm;
  const seekMs = raw.seekMs;
  const sectorsPerTrack = raw.sectorsPerTrack;
  const sectorBytes = raw.sectorBytes;
  const queue = raw.queue;
  const seekModel = raw.seekModel;
  const startTrack = raw.startTrack;

  if (typeof rpm !== 'number' || !Number.isFinite(rpm) || rpm <= 0) {
    throw new LabParamError(`params.rpm 必须是正数（转速，单位：转/分钟），收到「${String(rpm)}」`);
  }
  if (typeof seekMs !== 'number' || !Number.isFinite(seekMs) || seekMs < 0) {
    throw new LabParamError(`params.seekMs 必须是非负数（寻道时间，单位：毫秒），收到「${String(seekMs)}」`);
  }
  if (!isNonNegativeInt(sectorsPerTrack) || sectorsPerTrack === 0) {
    throw new LabParamError(`params.sectorsPerTrack 必须是正整数（每磁道扇区数），收到「${String(sectorsPerTrack)}」`);
  }
  if (!isNonNegativeInt(sectorBytes) || sectorBytes === 0) {
    throw new LabParamError(`params.sectorBytes 必须是正整数（每扇区字节数），收到「${String(sectorBytes)}」`);
  }
  if (!Array.isArray(queue) || queue.length === 0) {
    throw new LabParamError('params.queue 必须是非空数组（请求的磁道号，按 FCFS 顺序）');
  }
  queue.forEach((track, i) => {
    if (!isNonNegativeInt(track)) {
      throw new LabParamError(`params.queue[${i}] = ${String(track)} 不是非负整数磁道号`);
    }
  });
  if (seekModel !== undefined && seekModel !== 'fixed' && seekModel !== 'per-track') {
    throw new LabParamError(`params.seekModel 只能是 'fixed' 或 'per-track'，收到「${String(seekModel)}」`);
  }
  if (startTrack !== undefined && !isNonNegativeInt(startTrack)) {
    throw new LabParamError(`params.startTrack 必须是非负整数（磁头初始磁道号），收到「${String(startTrack)}」`);
  }

  return {
    rpm,
    seekMs,
    sectorsPerTrack,
    sectorBytes,
    queue: [...(queue as number[])],
    seekModel: (seekModel as SeekModel | undefined) ?? 'fixed',
    startTrack: (startTrack as number | undefined) ?? 0,
  };
}

export interface RotationPredictionCheck {
  correct: boolean;
  /** 期望值（毫秒） */
  expected: number;
  /** 学生填的值；没填为 null */
  actual: number | null;
  /** 允许的误差（毫秒），四舍五入到 0.05 ms */
  tolerance: number;
}

/** 学生预测「平均旋转等待」的校验：与真实计算值比较，允许 ±0.05 ms 的舍入误差 */
export function checkRotationPrediction(timing: DiskTiming, guessMs: number | null): RotationPredictionCheck {
  const expected = timing.avgRotationalMs;
  const tolerance = 0.05;
  if (guessMs === null || !Number.isFinite(guessMs)) {
    return { correct: false, expected, actual: null, tolerance };
  }
  return { correct: Math.abs(guessMs - expected) <= tolerance, expected, actual: guessMs, tolerance };
}

/** 逐个请求算出寻道 / 旋转等待 / 传输时间 */
export function analyzeDiskTiming(params: DiskParams): DiskTiming {
  const seekModel: SeekModel = params.seekModel ?? 'fixed';
  const startTrack = params.startTrack ?? 0;
  const rotationMs = rotationPeriodMs(params.rpm);
  const avgRotationalMs = rotationMs / 2;
  const perSectorMs = sectorTransferMs(params.rpm, params.sectorsPerTrack);
  const bytesPerRotation = params.sectorsPerTrack * params.sectorBytes;
  const transferRateBps = bytesPerRotation / (rotationMs / 1000);

  const requests: DiskRequest[] = [];
  let current = startTrack;
  let cumulativeMs = 0;
  let totalSeekMs = 0;
  let totalRotationMs = 0;
  let totalTransferMs = 0;
  let totalTrackDistance = 0;

  params.queue.forEach((track, index) => {
    const fromTrack = current;
    const trackDistance = Math.abs(track - fromTrack);
    const seekMs = seekModel === 'fixed' ? params.seekMs : params.seekMs * trackDistance;
    const rotationWait = avgRotationalMs;
    const transferMs = perSectorMs;
    const totalMs = seekMs + rotationWait + transferMs;
    cumulativeMs += totalMs;
    totalSeekMs += seekMs;
    totalRotationMs += rotationWait;
    totalTransferMs += transferMs;
    totalTrackDistance += trackDistance;
    requests.push({
      index,
      track,
      fromTrack,
      trackDistance,
      seekMs,
      rotationMs: rotationWait,
      transferMs,
      totalMs,
      cumulativeMs,
    });
    current = track;
  });

  return {
    params,
    seekModel,
    startTrack,
    rotationMs,
    avgRotationalMs,
    sectorTransferMs: perSectorMs,
    transferRateBps,
    requests,
    totalMs: cumulativeMs,
    averageMs: requests.length > 0 ? cumulativeMs / requests.length : 0,
    totalSeekMs,
    totalRotationMs,
    totalTransferMs,
    totalTrackDistance,
  };
}
