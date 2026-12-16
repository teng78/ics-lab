/**
 * 9.5 「hello, world」完整时间线：可回退的逐步追踪。
 *
 * 纯 TypeScript，无 React / DOM；界面上的每个判定都由本文件算出。
 *
 * 教学模型：
 * - `steps` 按时间顺序给出；每一步都要回答三个问题：
 *   CPU 在执行谁（cpu）、数据在哪里（data）、下一步由谁触发（trigger）。
 * - `links` 是这一步「可能跳到哪些步骤」，用步骤 id 表示；空数组表示这是终点。
 *   指向自身或更早步骤的 link 记为回边（例如中断处理完返回被打断的那一步）。
 * - 可达性、深度、终点、回边全部由 links 推出，界面不预设答案。
 * - 自测判定：把学生填的内容与标准答案规范化后比较（去空白、去标点、英文大小写无关）。
 *   完全相同算对；互为包含关系算「接近」，仍判为错并给出标准答案。
 */

export class TimelineParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TimelineParamError';
  }
}

export interface TimelineStep {
  id: string;
  title: string;
  /** 这一步 CPU 在执行谁 */
  cpu: string;
  /** 这一步数据在哪里 */
  data: string;
  /** 下一步由谁触发 */
  trigger: string;
  /** 这一步可能跳到的步骤 id */
  links: string[];
}

export interface TimelineParams {
  steps: TimelineStep[];
}

export interface NormalizedTimelineParams {
  steps: TimelineStep[];
}

const FIELDS = ['cpu', 'data', 'trigger'] as const;

export type TimelineField = (typeof FIELDS)[number];

export const FIELD_LABEL: Record<TimelineField, string> = {
  cpu: 'CPU 在执行谁',
  data: '数据在哪里',
  trigger: '下一步由谁触发',
};

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

export function parseTimelineParams(raw: Record<string, unknown>): NormalizedTimelineParams {
  const rawSteps = raw.steps;
  if (!Array.isArray(rawSteps) || rawSteps.length === 0) {
    throw new TimelineParamError('params.steps 必须是非空数组（按时间顺序列出每一步）');
  }
  const steps: TimelineStep[] = [];
  const ids = new Set<string>();
  for (let i = 0; i < rawSteps.length; i += 1) {
    const item = rawSteps[i];
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new TimelineParamError(`params.steps[${i}] 必须是对象 { id, title, cpu, data, trigger, links }`);
    }
    const step = item as Record<string, unknown>;
    if (!isNonEmptyString(step.id)) {
      throw new TimelineParamError(`params.steps[${i}].id 必须是非空字符串`);
    }
    const id = (step.id as string).trim();
    if (ids.has(id)) {
      throw new TimelineParamError(`params.steps 里的步骤 id「${id}」重复；id 必须唯一，links 才能指向确定的一步`);
    }
    ids.add(id);
    if (!isNonEmptyString(step.title)) {
      throw new TimelineParamError(`params.steps[${i}].title 必须是非空字符串`);
    }
    for (const field of FIELDS) {
      if (!isNonEmptyString(step[field])) {
        throw new TimelineParamError(
          `params.steps[${i}]（${id}）的 ${field} 必须是非空字符串（${FIELD_LABEL[field]}）`,
        );
      }
    }
    const rawLinks = step.links;
    if (rawLinks !== undefined && !Array.isArray(rawLinks)) {
      throw new TimelineParamError(`params.steps[${i}]（${id}）的 links 必须是字符串数组`);
    }
    const links: string[] = [];
    for (const link of (rawLinks as unknown[] | undefined) ?? []) {
      if (!isNonEmptyString(link)) {
        throw new TimelineParamError(`params.steps[${i}]（${id}）的 links 只能包含非空字符串`);
      }
      const target = (link as string).trim();
      if (!links.includes(target)) links.push(target);
    }
    steps.push({
      id,
      title: (step.title as string).trim(),
      cpu: (step.cpu as string).trim(),
      data: (step.data as string).trim(),
      trigger: (step.trigger as string).trim(),
      links,
    });
  }

  for (const step of steps) {
    for (const target of step.links) {
      if (!ids.has(target)) {
        throw new TimelineParamError(
          `步骤「${step.id}」的 links 指向不存在的步骤「${target}」；可选 id：${[...ids].join('、')}`,
        );
      }
    }
  }

  return { steps };
}

export interface TimelineEdge {
  from: number;
  to: number;
  fromId: string;
  toId: string;
  /** 指向自身或更早的步骤 */
  isBack: boolean;
  isSelf: boolean;
}

export interface TimelineNode {
  index: number;
  step: TimelineStep;
  nextIndices: number[];
  nextIds: string[];
  prevIndices: number[];
  outDegree: number;
  inDegree: number;
  isTerminal: boolean;
  /** 从第 1 步出发能否走到 */
  reachable: boolean;
  /** 从第 1 步出发的最短步数（BFS 层数，第 1 步为 0）；不可达为 null */
  depth: number | null;
  backEdges: string[];
  forwardEdges: string[];
}

export interface Timeline {
  nodes: TimelineNode[];
  edges: TimelineEdge[];
  /** 从第 1 步出发走不到的步骤序号 */
  orphans: number[];
  /** 没有出边的步骤序号 */
  terminals: number[];
  backEdgeCount: number;
  /** 可达步骤的最大深度 */
  maxDepth: number;
}

export function buildTimeline(config: NormalizedTimelineParams): Timeline {
  const { steps } = config;
  const indexOfId = new Map<string, number>();
  steps.forEach((s, i) => indexOfId.set(s.id, i));

  const edges: TimelineEdge[] = [];
  const prevIndices: number[][] = steps.map(() => []);
  const nextIndices: number[][] = steps.map(() => []);
  const backEdges: string[][] = steps.map(() => []);
  const forwardEdges: string[][] = steps.map(() => []);

  steps.forEach((step, from) => {
    step.links.forEach((targetId) => {
      const to = indexOfId.get(targetId);
      if (to === undefined) {
        throw new TimelineParamError(`步骤「${step.id}」的 links 指向不存在的步骤「${targetId}」`);
      }
      const isSelf = to === from;
      const isBack = to <= from;
      edges.push({ from, to, fromId: step.id, toId: targetId, isBack, isSelf });
      nextIndices[from].push(to);
      prevIndices[to].push(from);
      if (isBack) backEdges[from].push(targetId);
      else forwardEdges[from].push(targetId);
    });
  });

  // 从第 1 步出发的 BFS：可达性与最短深度
  const depth: (number | null)[] = steps.map(() => null);
  const queue: number[] = [0];
  depth[0] = 0;
  while (queue.length > 0) {
    const cur = queue.shift() as number;
    for (const nxt of nextIndices[cur]) {
      if (depth[nxt] === null) {
        depth[nxt] = (depth[cur] as number) + 1;
        queue.push(nxt);
      }
    }
  }

  const nodes: TimelineNode[] = steps.map((step, index) => ({
    index,
    step,
    nextIndices: nextIndices[index],
    nextIds: step.links,
    prevIndices: prevIndices[index],
    outDegree: nextIndices[index].length,
    inDegree: prevIndices[index].length,
    isTerminal: nextIndices[index].length === 0,
    reachable: depth[index] !== null,
    depth: depth[index],
    backEdges: backEdges[index],
    forwardEdges: forwardEdges[index],
  }));

  const orphans = nodes.filter((n) => !n.reachable).map((n) => n.index);
  const terminals = nodes.filter((n) => n.isTerminal).map((n) => n.index);
  const backEdgeCount = edges.filter((e) => e.isBack).length;
  const maxDepth = depth.reduce<number>((acc, d) => (d !== null && d > acc ? d : acc), 0);

  return { nodes, edges, orphans, terminals, backEdgeCount, maxDepth };
}

/** 规范化：去空白、去标点（含全角），英文统一小写 */
export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s\u3000]+/g, '')
    .replace(
      /[\u3001-\u303f\uff00-\uffef\u0021-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u007e]/g,
      '',
    );
}

export interface FieldCheck {
  correct: boolean;
  /** 互为包含关系但不完全相同 */
  close: boolean;
  expected: string;
  guess: string;
  normalizedGuess: string;
  message: string;
}

/** 判定学生对某一步某一栏的填写；标准答案来自 params，不在界面里写死 */
export function checkFieldAnswer(step: TimelineStep, field: TimelineField, guess: string): FieldCheck {
  const expected = step[field];
  const normalizedGuess = normalizeAnswer(guess);
  const normalizedExpected = normalizeAnswer(expected);
  const correct = normalizedGuess.length > 0 && normalizedGuess === normalizedExpected;
  const close =
    !correct &&
    normalizedGuess.length >= 2 &&
    (normalizedExpected.includes(normalizedGuess) || normalizedGuess.includes(normalizedExpected));
  const message = correct
    ? `正确：${FIELD_LABEL[field]}是「${expected}」。`
    : close
      ? `接近但不算对：你写的是「${guess}」，标准答案是「${expected}」。`
      : `不对：你写的是「${guess}」，标准答案是「${expected}」。`;
  return { correct, close, expected, guess, normalizedGuess, message };
}

export interface StepGotoResult {
  ok: boolean;
  error?: string;
}

/** 在时间线上前进 / 回退的游标；每一步都可回退到任意位置 */
export class TimelineCursor {
  readonly timeline: Timeline;
  private cursor = 0;

  constructor(timeline: Timeline) {
    this.timeline = timeline;
  }

  get position(): number {
    return this.cursor;
  }

  get length(): number {
    return this.timeline.nodes.length;
  }

  get node(): TimelineNode {
    return this.timeline.nodes[this.cursor];
  }

  /** 下一步按顺序走（线性时间线）；已经到末尾时为 null */
  get sequentialNext(): TimelineNode | null {
    return this.cursor + 1 < this.timeline.nodes.length ? this.timeline.nodes[this.cursor + 1] : null;
  }

  stepForward(): TimelineNode | null {
    if (this.cursor + 1 >= this.timeline.nodes.length) return null;
    this.cursor += 1;
    return this.node;
  }

  stepBack(): TimelineNode | null {
    if (this.cursor === 0) return null;
    this.cursor -= 1;
    return this.node;
  }

  /** 沿 links 跳到某个步骤；目标不在 links 里时报错并停在当前步 */
  followLink(targetId: string): StepGotoResult {
    const index = this.timeline.nodes.findIndex((n) => n.step.id === targetId);
    if (index < 0) {
      return { ok: false, error: `时间线里没有 id 为「${targetId}」的步骤` };
    }
    if (!this.node.nextIds.includes(targetId)) {
      return {
        ok: false,
        error: `步骤「${this.node.step.id}」的 links 里没有「${targetId}」，不能直接跳过去`,
      };
    }
    this.cursor = index;
    return { ok: true };
  }

  /** 跳到第 index 步（0 基）；越界时报错并停在当前步 */
  goto(index: number): StepGotoResult {
    if (!Number.isInteger(index) || index < 0 || index >= this.timeline.nodes.length) {
      return {
        ok: false,
        error: `第 ${index + 1} 步越界：可回退范围是第 1–${this.timeline.nodes.length} 步`,
      };
    }
    this.cursor = index;
    return { ok: true };
  }

  reset(): void {
    this.cursor = 0;
  }
}
