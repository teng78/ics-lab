/**
 * 9.3 / 9.4 I/O 路径追踪：设备无关层 → 驱动程序 → 设备接口 → 中断服务程序。
 *
 * 纯 TypeScript，无 React / DOM；界面上的每个判定都由本文件算出。
 *
 * 教学模型：
 * - `layers` 按「离用户最近 → 离硬件最近」的顺序给出，层号越大越靠近硬件。
 * - `events` 按时间顺序给出，`kind` 区分软件调用（CPU 主动发起）与硬件事件
 *   （设备 / 中断控制器异步发起）。
 * - 事件属于哪一层：事件里显式写了 `layer`（必须是某个层名）就按它归属；
 *   否则用层名与角色描述里的关键词在事件文本中匹配，得分最高者归属，
 *   一个都匹配不上就标成「未归属」，绝不给它随便挑一层。
 * - 层号递增记为「下行」（请求往设备送），递减记为「上行」（完成 / 中断往回送）。
 * - 事件时间必须严格递增：顺序有歧义的输入直接报错，不做静默排序。
 */

export class PathParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PathParamError';
  }
}

export type PathEventKind = 'software' | 'hardware';

export interface PathLayer {
  name: string;
  role: string;
}

export interface PathEvent {
  /** 事件发生的时刻（任意一致的时间单位，界面上原样显示） */
  t: number;
  kind: PathEventKind;
  text: string;
  /** 可选：显式指定事件所属的层名（必须出现在 layers 里） */
  layer?: string;
}

export interface PathParams {
  layers: PathLayer[];
  events: PathEvent[];
}

export interface NormalizedPathParams {
  layers: PathLayer[];
  events: PathEvent[];
}

const EVENT_KINDS: PathEventKind[] = ['software', 'hardware'];

/** 未归属层的选项值：层号之外的哨兵值 */
export const UNASSIGNED = -1;

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

export function parsePathParams(raw: Record<string, unknown>): NormalizedPathParams {
  const rawLayers = raw.layers;
  if (!Array.isArray(rawLayers) || rawLayers.length === 0) {
    throw new PathParamError('params.layers 必须是非空数组（从用户到硬件依次列出各层）');
  }
  const layers: PathLayer[] = [];
  const names = new Set<string>();
  for (let i = 0; i < rawLayers.length; i += 1) {
    const item = rawLayers[i];
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new PathParamError(`params.layers[${i}] 必须是对象 { name, role }`);
    }
    const layer = item as Record<string, unknown>;
    if (!isNonEmptyString(layer.name)) {
      throw new PathParamError(`params.layers[${i}].name 必须是非空字符串`);
    }
    if (!isNonEmptyString(layer.role)) {
      throw new PathParamError(`params.layers[${i}].role 必须是非空字符串（这一层负责什么）`);
    }
    const name = (layer.name as string).trim();
    if (names.has(name)) {
      throw new PathParamError(`params.layers 里的层名「${name}」重复；层名必须唯一，事件才能按层归属`);
    }
    names.add(name);
    layers.push({ name, role: (layer.role as string).trim() });
  }

  const rawEvents = raw.events;
  if (!Array.isArray(rawEvents) || rawEvents.length === 0) {
    throw new PathParamError('params.events 必须是非空数组（按时间顺序列出每一步）');
  }
  const events: PathEvent[] = [];
  for (let i = 0; i < rawEvents.length; i += 1) {
    const item = rawEvents[i];
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new PathParamError(`params.events[${i}] 必须是对象 { t, kind, text }`);
    }
    const ev = item as Record<string, unknown>;
    if (typeof ev.t !== 'number' || !Number.isFinite(ev.t)) {
      throw new PathParamError(`params.events[${i}].t 必须是有限的数值（事件时刻），收到「${String(ev.t)}」`);
    }
    if (typeof ev.kind !== 'string' || !EVENT_KINDS.includes(ev.kind as PathEventKind)) {
      throw new PathParamError(
        `params.events[${i}].kind 必须是 'software' | 'hardware'，收到「${String(ev.kind)}」`,
      );
    }
    if (!isNonEmptyString(ev.text)) {
      throw new PathParamError(`params.events[${i}].text 必须是非空字符串（这一步发生了什么）`);
    }
    let layer: string | undefined;
    if (ev.layer !== undefined) {
      if (!isNonEmptyString(ev.layer)) {
        throw new PathParamError(`params.events[${i}].layer 若给出必须是非空字符串`);
      }
      const name = (ev.layer as string).trim();
      if (!names.has(name)) {
        throw new PathParamError(
          `params.events[${i}].layer「${name}」不在 params.layers 里；可选层名：${[...names].join('、')}`,
        );
      }
      layer = name;
    }
    events.push({ t: ev.t, kind: ev.kind as PathEventKind, text: (ev.text as string).trim(), layer });
  }

  for (let i = 1; i < events.length; i += 1) {
    if (events[i].t <= events[i - 1].t) {
      throw new PathParamError(
        `params.events[${i}].t = ${events[i].t} 必须大于上一条事件的 t = ${events[i - 1].t}；` +
          '事件时刻必须严格递增，顺序有歧义时不做静默排序',
      );
    }
  }

  return { layers, events };
}

const ASCII_WORD_RE = /[A-Za-z][A-Za-z0-9_]{1,}/g;
const CJK_RUN_RE = /[\u4e00-\u9fff]{2,}/g;

/** 从层名与角色描述里抽关键词：整个层名、ASCII 词、连续汉字的二元组 */
export function layerKeywords(layer: PathLayer): string[] {
  const set = new Set<string>();
  const name = layer.name.trim();
  if (name.length >= 2) set.add(name);
  const text = `${layer.name} ${layer.role}`;
  for (const m of text.matchAll(ASCII_WORD_RE)) set.add(m[0].toLowerCase());
  for (const run of text.matchAll(CJK_RUN_RE)) {
    const s = run[0];
    for (let i = 0; i + 2 <= s.length; i += 1) set.add(s.slice(i, i + 2));
  }
  return [...set];
}

export interface LayerMatch {
  /** 层号；null 表示一个关键词都没匹配上 */
  index: number | null;
  name: string | null;
  score: number;
  matched: string[];
  /** 是否由事件里的 layer 字段显式指定 */
  explicit: boolean;
}

const NAME_SCORE = 10;

/** 判定事件属于哪一层：显式 layer 优先，否则按关键词得分，取不到就返回 null */
export function assignLayer(event: PathEvent, layers: PathLayer[]): LayerMatch {
  if (event.layer !== undefined) {
    const index = layers.findIndex((l) => l.name === event.layer);
    if (index < 0) {
      throw new PathParamError(`事件「${event.text}」指定的层「${event.layer}」不在 layers 里`);
    }
    return { index, name: layers[index].name, score: Number.POSITIVE_INFINITY, matched: [layers[index].name], explicit: true };
  }

  const haystack = event.text.toLowerCase();
  let best: LayerMatch | null = null;
  layers.forEach((layer, index) => {
    const matched: string[] = [];
    let score = 0;
    const name = layer.name.trim();
    if (name.length >= 2 && haystack.includes(name.toLowerCase())) {
      score += NAME_SCORE;
      matched.push(name);
    }
    for (const kw of layerKeywords(layer)) {
      if (kw === name) continue;
      if (haystack.includes(kw.toLowerCase())) {
        score += 1;
        matched.push(kw);
      }
    }
    if (score === 0) return;
    if (best === null || score > best.score) {
      best = { index, name: layer.name, score, matched, explicit: false };
    }
  });

  return best ?? { index: null, name: null, score: 0, matched: [], explicit: false };
}

export type PathDirection = 'start' | 'down' | 'up' | 'same' | 'unknown';

export interface PathStep {
  index: number;
  t: number;
  kind: PathEventKind;
  text: string;
  layerIndex: number | null;
  layerName: string | null;
  matched: string[];
  explicit: boolean;
  /** 相对上一个已归属层的事件，层号是变大（下行）、变小（上行）还是不变 */
  direction: PathDirection;
  layerDelta: number | null;
  notes: string[];
}

export interface PathSegment {
  kind: PathEventKind;
  /** 这一段的起止步骤序号（含两端） */
  from: number;
  to: number;
  count: number;
}

export interface PathTrace {
  steps: PathStep[];
  softwareCount: number;
  hardwareCount: number;
  /** 未能归属到任何层的步骤序号 */
  unassigned: number[];
  /** 相邻两步之间层号发生变化的次数 */
  transitions: number;
  /** 每一层被多少个事件命中 */
  layerHits: number[];
  /** 连续同类事件的分段 */
  segments: PathSegment[];
  /** 每一层的关键词，供界面展示归属依据 */
  keywords: string[][];
}

const KIND_LABEL: Record<PathEventKind, string> = {
  software: '软件调用',
  hardware: '硬件事件',
};

export function kindLabel(kind: PathEventKind): string {
  return KIND_LABEL[kind];
}

export function directionLabel(direction: PathDirection): string {
  switch (direction) {
    case 'down':
      return '下行（往设备方向）';
    case 'up':
      return '上行（往用户方向）';
    case 'same':
      return '停留在同一层';
    case 'start':
      return '起点';
    default:
      return '无法判断方向（未归属层）';
  }
}

export function buildPathTrace(config: NormalizedPathParams): PathTrace {
  const { layers, events } = config;
  const keywords = layers.map(layerKeywords);
  const steps: PathStep[] = [];
  let softwareCount = 0;
  let hardwareCount = 0;
  let transitions = 0;
  const layerHits = layers.map(() => 0);
  const unassigned: number[] = [];
  let prevLayer: number | null = null;

  events.forEach((event, index) => {
    const match = assignLayer(event, layers);
    if (match.index !== null) layerHits[match.index] += 1;
    else unassigned.push(index);

    let direction: PathDirection;
    let layerDelta: number | null = null;
    if (match.index === null) {
      direction = 'unknown';
    } else if (prevLayer === null) {
      direction = 'start';
    } else {
      layerDelta = match.index - prevLayer;
      direction = layerDelta > 0 ? 'down' : layerDelta < 0 ? 'up' : 'same';
      if (layerDelta !== 0) transitions += 1;
    }

    const notes: string[] = [];
    notes.push(
      event.kind === 'software'
        ? '软件调用：由 CPU 上的指令主动发起，执行者是软件。'
        : '硬件事件：由设备或中断控制器异步发起，CPU 只是被动响应。',
    );
    if (match.index === null) {
      notes.push('这一步的文本里没有出现任何层的名称或角色关键词，未归属到任何层（可在事件里写 layer 字段指定）。');
    } else if (match.explicit) {
      notes.push(`按事件里的 layer 字段归属到「${match.name}」。`);
    } else {
      notes.push(`按关键词归属到「${match.name}」（命中：${match.matched.join('、')}）。`);
    }
    if (direction !== 'unknown' && direction !== 'start') {
      notes.push(`相对上一步：${directionLabel(direction)}。`);
    }

    steps.push({
      index,
      t: event.t,
      kind: event.kind,
      text: event.text,
      layerIndex: match.index,
      layerName: match.name,
      matched: match.matched,
      explicit: match.explicit,
      direction,
      layerDelta,
      notes,
    });

    if (match.index !== null) prevLayer = match.index;
    if (event.kind === 'software') softwareCount += 1;
    else hardwareCount += 1;
  });

  const segments: PathSegment[] = [];
  steps.forEach((step) => {
    const last = segments[segments.length - 1];
    if (last && last.kind === step.kind) {
      last.to = step.index;
      last.count += 1;
      return;
    }
    segments.push({ kind: step.kind, from: step.index, to: step.index, count: 1 });
  });

  return { steps, softwareCount, hardwareCount, unassigned, transitions, layerHits, segments, keywords };
}

export interface KindPrediction {
  correct: boolean;
  expected: PathEventKind;
  guessed: string;
  message: string;
}

/** 判定「这一步是软件调用还是硬件事件」的预测 */
export function checkKindPrediction(step: PathStep, guess: string): KindPrediction {
  const correct = guess === step.kind;
  return {
    correct,
    expected: step.kind,
    guessed: guess,
    message: correct
      ? `预测正确：t = ${step.t} 这一步是${KIND_LABEL[step.kind]}。`
      : `预测「${KIND_LABEL[guess as PathEventKind] ?? guess}」，实际是${KIND_LABEL[step.kind]}。`,
  };
}

export interface LayerPrediction {
  correct: boolean;
  expected: number | null;
  guessed: number;
  message: string;
}

/** 判定「这一步属于哪一层」的预测；未归属的步骤只有选「未归属」才算对 */
export function checkLayerPrediction(step: PathStep, guess: number, layers: PathLayer[]): LayerPrediction {
  const guessedName = guess >= 0 && guess < layers.length ? layers[guess].name : '未归属';
  const correct = step.layerIndex === null ? guess === UNASSIGNED : guess === step.layerIndex;
  const expectedName = step.layerName ?? '未归属';
  return {
    correct,
    expected: step.layerIndex,
    guessed: guess,
    message: correct
      ? `预测正确：t = ${step.t} 这一步发生在「${expectedName}」。`
      : `预测「${guessedName}」，实际是「${expectedName}」。`,
  };
}
