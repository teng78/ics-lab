/**
 * 从源程序到可执行文件（教材 1.2.2）的阶段流水线。
 *
 * 纯数据 + 纯函数：阶段内容全部来自 params，判定（顺序是否复原、
 * 相邻阶段是否衔接）由本文件计算，组件只负责界面与反馈。
 */

export interface PipelineStage {
  id: string;
  name: string;
  input: string;
  output: string;
  adds: string;
}

export interface PipelineSpec {
  source: string;
  stages: PipelineStage[];
}

export class PipelineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PipelineError';
  }
}

function requireText(value: unknown, what: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new PipelineError(`${what} 必须是非空字符串`);
  }
  return value;
}

export function readPipelineParams(params: Record<string, unknown>): { spec: PipelineSpec } | { error: string } {
  try {
    return { spec: buildPipeline(params) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

export function buildPipeline(params: Record<string, unknown>): PipelineSpec {
  const source = requireText(params.source, 'params.source');
  const rawStages = params.stages;
  if (!Array.isArray(rawStages) || rawStages.length === 0) {
    throw new PipelineError('params.stages 必须是非空数组');
  }
  const seen = new Set<string>();
  const stages = rawStages.map((raw, i) => {
    if (!raw || typeof raw !== 'object') {
      throw new PipelineError(`params.stages[${i}] 必须是对象 { id, name, input, output, adds }`);
    }
    const record = raw as Record<string, unknown>;
    const id = requireText(record.id, `params.stages[${i}].id`);
    if (seen.has(id)) {
      throw new PipelineError(`params.stages 中阶段 id「${id}」重复`);
    }
    seen.add(id);
    return {
      id,
      name: requireText(record.name, `params.stages[${i}].name`),
      input: requireText(record.input, `params.stages[${i}].input`),
      output: requireText(record.output, `params.stages[${i}].output`),
      adds: requireText(record.adds, `params.stages[${i}].adds`),
    };
  });
  return { source, stages };
}

/** 正确顺序的阶段 id 列表（以 params.stages 的书写顺序为准） */
export function canonicalOrder(spec: PipelineSpec): string[] {
  return spec.stages.map((s) => s.id);
}

export function stageById(spec: PipelineSpec, id: string): PipelineStage | null {
  return spec.stages.find((s) => s.id === id) ?? null;
}

/** 确定性伪随机数（线性同余），保证打乱结果可复现、可单测 */
function nextRandom(seed: number): { value: number; seed: number } {
  const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return { value: next / 0x100000000, seed: next };
}

/**
 * 打乱阶段顺序：给定种子，结果确定；阶段数 ≥ 2 时保证结果与正确顺序不同。
 */
export function shuffledOrder(spec: PipelineSpec, seed = 1): string[] {
  const ids = canonicalOrder(spec);
  if (ids.length < 2) return ids.slice();
  let state = (seed >>> 0) || 1;
  for (let attempt = 0; attempt < 32; attempt += 1) {
    const out = ids.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const r = nextRandom(state);
      state = r.seed;
      const j = Math.floor(r.value * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    if (out.some((id, i) => id !== ids[i])) return out;
  }
  // 极端情况下退化为「首尾交换」，仍然是合法且与正确顺序不同的排列
  const swapped = ids.slice();
  const first = swapped[0];
  swapped[0] = swapped[swapped.length - 1];
  swapped[swapped.length - 1] = first;
  return swapped;
}

/** 把 order 中第 from 项移动到第 to 项（0 基），返回新数组 */
export function moveItem(order: string[], from: number, to: number): string[] {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= order.length || to >= order.length) {
    throw new RangeError(`移动位置 ${from} → ${to} 越界（共 ${order.length} 项）`);
  }
  if (from === to) return order.slice();
  const out = order.slice();
  const [moved] = out.splice(from, 1);
  out.splice(to, 0, moved);
  return out;
}

export interface OrderItem {
  id: string;
  name: string;
  /** 正确序号（1 基） */
  expected: number;
  /** 当前序号（1 基）；缺失时为 null */
  actual: number | null;
  status: 'ok' | 'misplaced' | 'missing' | 'unknown' | 'duplicate';
}

export interface OrderCheck {
  correct: boolean;
  placed: number;
  total: number;
  items: OrderItem[];
  message: string;
}

/** 判定当前排列：缺项、重复、未知 id 都如实报告，不做静默修正 */
export function checkOrder(spec: PipelineSpec, order: string[]): OrderCheck {
  const canonical = canonicalOrder(spec);
  const counts = new Map<string, number>();
  for (const id of order) counts.set(id, (counts.get(id) ?? 0) + 1);

  const items: OrderItem[] = canonical.map((id, expectedIndex) => {
    const stage = stageById(spec, id);
    const actualIndex = order.indexOf(id);
    const count = counts.get(id) ?? 0;
    let status: OrderItem['status'];
    if (count === 0) status = 'missing';
    else if (count > 1) status = 'duplicate';
    else if (actualIndex === expectedIndex) status = 'ok';
    else status = 'misplaced';
    return {
      id,
      name: stage ? stage.name : id,
      expected: expectedIndex + 1,
      actual: actualIndex >= 0 ? actualIndex + 1 : null,
      status,
    };
  });

  const unknownIds = order.filter((id) => !canonical.includes(id));
  for (const id of unknownIds) {
    items.push({ id, name: `未知阶段「${id}」`, expected: 0, actual: order.indexOf(id) + 1, status: 'unknown' });
  }

  const placed = canonical.filter((id) => (counts.get(id) ?? 0) > 0).length;
  const correct = items.length === canonical.length && items.every((item) => item.status === 'ok');
  const wrongCount = items.filter((item) => item.status !== 'ok').length;
  const message = correct
    ? `顺序正确：${canonical.length} 个阶段全部复原。`
    : `还有 ${wrongCount} 个阶段位置不对（共 ${canonical.length} 个）。`;
  return { correct, placed, total: canonical.length, items, message };
}

export interface StageDetail {
  stage: PipelineStage;
  /** 在正确顺序中的位置（1 基） */
  position: number;
  total: number;
  before: PipelineStage | null;
  after: PipelineStage | null;
  /** 这一阶段的输入来自哪里：上一阶段的产物，或源程序 */
  inputFrom: string;
  /** 这一阶段的产物交给谁 */
  outputTo: string;
  /** 与相邻阶段的衔接是否一致（上一阶段 output 是否等于本阶段 input） */
  chainOk: boolean;
  chainNote: string;
  adds: string;
}

export function stageDetail(spec: PipelineSpec, id: string): StageDetail {
  const index = spec.stages.findIndex((s) => s.id === id);
  if (index < 0) throw new PipelineError(`没有 id 为「${id}」的阶段`);
  const stage = spec.stages[index];
  const before = index > 0 ? spec.stages[index - 1] : null;
  const after = index < spec.stages.length - 1 ? spec.stages[index + 1] : null;
  const inputFrom = before ? before.output : spec.source;
  const outputTo = after ? after.input : stage.output;
  const chainOk = before ? before.output === stage.input : spec.source === stage.input;
  let chainNote: string;
  if (chainOk) {
    chainNote = before ? `输入与上一阶段「${before.name}」的产物一致` : '输入就是源程序本身';
  } else if (before) {
    chainNote = `注意：上一阶段「${before.name}」的产物是「${before.output}」，与本阶段输入「${stage.input}」不一致`;
  } else {
    chainNote = `注意：本阶段输入「${stage.input}」与源程序「${spec.source}」不一致`;
  }
  return {
    stage,
    position: index + 1,
    total: spec.stages.length,
    before,
    after,
    inputFrom,
    outputTo,
    chainOk,
    chainNote,
    adds: stage.adds,
  };
}

/** 整条链路的衔接报告（按正确顺序） */
export function chainReport(spec: PipelineSpec): { id: string; name: string; chainOk: boolean; chainNote: string }[] {
  return spec.stages.map((s) => {
    const detail = stageDetail(spec, s.id);
    return { id: s.id, name: s.name, chainOk: detail.chainOk, chainNote: detail.chainNote };
  });
}
