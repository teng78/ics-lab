/**
 * 8.2 异常与中断：事件卡片与时间线的判定（真实实现，答案由 params 推导，不在界面里写死）。
 *
 * 事件卡片：每个事件要判断 4 件事 —— 类型（同步异常 / 异步中断）、发生原因、响应时机、恢复位置。
 *   选项来自全部事件取值的并集（可再用 optionPools 追加干扰项），判定就是与 params 里的真值比较。
 *
 * 时间线：每条时间线由 { t, text, actor } 组成，t 必须严格递增。
 *   由 actor（显式 role 优先，否则按 actor 名称推断）推导：
 *   - 响应时刻 = 第一条内核 / 调度步骤；
 *   - 恢复位置 = 响应之后第一条用户态步骤；
 *   - 分类 = 响应前的用户进程与恢复后的用户进程是否同一个（中断后返回原进程 / 调度后切到另一进程）。
 *   顺序题的正确答案由 t 排序得到；角色无法确定时明确说明并让相关题目不可用，不静默兜底。
 *
 * 纯 TS，无 React、无 DOM。
 */

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export type EventKind = 'sync' | 'async';

export const EVENT_KINDS: EventKind[] = ['sync', 'async'];

export const KIND_LABEL: Record<EventKind, string> = {
  sync: '同步异常',
  async: '异步中断',
};

export const KIND_NOTE: Record<EventKind, string> = {
  sync: '由当前正在执行的指令引起（指令执行过程中检测到）',
  async: '由 CPU 外部的事件引起，与当前指令无关',
};

export type StepRole = 'user' | 'kernel' | 'scheduler' | 'device';

export const STEP_ROLES: StepRole[] = ['user', 'kernel', 'scheduler', 'device'];

export const ROLE_LABEL: Record<StepRole, string> = {
  user: '用户进程',
  kernel: '内核（异常 / 中断处理）',
  scheduler: '调度程序',
  device: '外部设备',
};

export interface EventSpec {
  id: string;
  name: string;
  kind: EventKind;
  cause: string;
  response: string;
  returnTo: string;
}

export interface TimelineStepSpec {
  t: number;
  text: string;
  actor: string;
  /** 可选：显式角色；缺省时按 actor 名称推断 */
  role?: StepRole;
}

export interface TimelineSpec {
  id: string;
  title: string;
  steps: TimelineStepSpec[];
}

export interface OptionPools {
  causes: string[];
  responses: string[];
  returnTos: string[];
}

export interface EventCardsParams {
  events: EventSpec[];
  timelines: TimelineSpec[];
  optionPools: OptionPools;
}

/* ------------------------------------------------------------------ */
/* 参数校验                                                            */
/* ------------------------------------------------------------------ */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function describe(value: unknown): string {
  if (typeof value === 'string') return `「${value}」`;
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) return String(value);
  if (Array.isArray(value)) return '数组';
  if (typeof value === 'object') return '对象';
  return String(value);
}

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function parsePool(raw: unknown, name: string): Result<string[]> {
  if (raw === undefined) return { ok: true, value: [] };
  if (!Array.isArray(raw)) return fail(`params.optionPools.${name} 必须是字符串数组`);
  const out: string[] = [];
  for (const item of raw) {
    if (!nonEmptyString(item)) return fail(`params.optionPools.${name} 的元素必须是非空字符串`);
    if (!out.includes(item)) out.push(item);
  }
  return { ok: true, value: out };
}

export function parseEventCardsParams(raw: unknown): Result<EventCardsParams> {
  if (!isRecord(raw)) return fail('params 必须是对象');

  const eventsRaw = raw.events;
  if (!Array.isArray(eventsRaw) || eventsRaw.length === 0) return fail('params.events 必须是非空数组');
  const events: EventSpec[] = [];
  const eventIds = new Set<string>();
  for (let i = 0; i < eventsRaw.length; i += 1) {
    const e = eventsRaw[i];
    const at = `params.events[${i}]`;
    if (!isRecord(e)) return fail(`${at} 必须是对象`);
    if (!nonEmptyString(e.id)) return fail(`${at}.id 必须是非空字符串`);
    if (eventIds.has(e.id)) return fail(`${at}.id「${e.id}」重复`);
    eventIds.add(e.id);
    if (!nonEmptyString(e.name)) return fail(`${at}.name 必须是非空字符串`);
    if (e.kind !== 'sync' && e.kind !== 'async') {
      return fail(`${at}.kind 只能是 'sync' | 'async'，收到 ${describe(e.kind)}`);
    }
    if (!nonEmptyString(e.cause)) return fail(`${at}.cause 必须是非空字符串`);
    if (!nonEmptyString(e.response)) return fail(`${at}.response 必须是非空字符串`);
    if (!nonEmptyString(e.returnTo)) return fail(`${at}.returnTo 必须是非空字符串`);
    events.push({ id: e.id, name: e.name, kind: e.kind, cause: e.cause, response: e.response, returnTo: e.returnTo });
  }

  const timelinesRaw = raw.timelines;
  if (!Array.isArray(timelinesRaw) || timelinesRaw.length === 0) return fail('params.timelines 必须是非空数组');
  const timelines: TimelineSpec[] = [];
  const timelineIds = new Set<string>();
  for (let i = 0; i < timelinesRaw.length; i += 1) {
    const tl = timelinesRaw[i];
    const at = `params.timelines[${i}]`;
    if (!isRecord(tl)) return fail(`${at} 必须是对象`);
    if (!nonEmptyString(tl.id)) return fail(`${at}.id 必须是非空字符串`);
    if (timelineIds.has(tl.id)) return fail(`${at}.id「${tl.id}」重复`);
    timelineIds.add(tl.id);
    if (!nonEmptyString(tl.title)) return fail(`${at}.title 必须是非空字符串`);
    if (!Array.isArray(tl.steps) || tl.steps.length === 0) return fail(`${at}.steps 必须是非空数组`);
    const steps: TimelineStepSpec[] = [];
    for (let k = 0; k < tl.steps.length; k += 1) {
      const s = tl.steps[k];
      const sat = `${at}.steps[${k}]`;
      if (!isRecord(s)) return fail(`${sat} 必须是对象`);
      if (typeof s.t !== 'number' || !Number.isFinite(s.t)) return fail(`${sat}.t 必须是数值，收到 ${describe(s.t)}`);
      if (k > 0 && steps[k - 1].t >= s.t) {
        return fail(
          `${sat}.t = ${s.t} 没有比上一步的 t = ${steps[k - 1].t} 大：同一条时间线里 t 必须严格递增`,
        );
      }
      if (!nonEmptyString(s.text)) return fail(`${sat}.text 必须是非空字符串`);
      if (!nonEmptyString(s.actor)) return fail(`${sat}.actor 必须是非空字符串`);
      let role: StepRole | undefined;
      if (s.role !== undefined) {
        if (!STEP_ROLES.includes(s.role as StepRole)) {
          return fail(`${sat}.role 只能是 ${STEP_ROLES.join(' | ')}，收到 ${describe(s.role)}`);
        }
        role = s.role as StepRole;
      }
      steps.push({ t: s.t, text: s.text, actor: s.actor, role });
    }
    timelines.push({ id: tl.id, title: tl.title, steps });
  }

  let pools: OptionPools = { causes: [], responses: [], returnTos: [] };
  if (raw.optionPools !== undefined) {
    if (!isRecord(raw.optionPools)) return fail('params.optionPools 必须是对象');
    const causes = parsePool(raw.optionPools.causes, 'causes');
    if (!causes.ok) return causes;
    const responses = parsePool(raw.optionPools.responses, 'responses');
    if (!responses.ok) return responses;
    const returnTos = parsePool(raw.optionPools.returnTos, 'returnTos');
    if (!returnTos.ok) return returnTos;
    pools = { causes: causes.value, responses: responses.value, returnTos: returnTos.value };
  }

  return { ok: true, value: { events, timelines, optionPools: pools } };
}

/* ------------------------------------------------------------------ */
/* 事件卡片                                                            */
/* ------------------------------------------------------------------ */

export type Dimension = 'kind' | 'cause' | 'response' | 'returnTo';

export const DIMENSIONS: Dimension[] = ['kind', 'cause', 'response', 'returnTo'];

export const DIMENSION_LABEL: Record<Dimension, string> = {
  kind: '事件类型',
  cause: '发生原因',
  response: '响应时机',
  returnTo: '恢复位置',
};

export interface Option {
  value: string;
  label: string;
}

export interface DimensionQuestion {
  dimension: Dimension;
  label: string;
  options: Option[];
  answer: string;
}

export interface EventQuestion {
  index: number;
  eventId: string;
  name: string;
  questions: DimensionQuestion[];
}

function unionValues(values: string[], extra: string[]): string[] {
  const out: string[] = [];
  for (const v of [...values, ...extra]) if (!out.includes(v)) out.push(v);
  return out;
}

export function eventQuestions(params: EventCardsParams): EventQuestion[] {
  const causePool = unionValues(params.events.map((e) => e.cause), params.optionPools.causes);
  const responsePool = unionValues(params.events.map((e) => e.response), params.optionPools.responses);
  const returnPool = unionValues(params.events.map((e) => e.returnTo), params.optionPools.returnTos);

  return params.events.map((e, index) => ({
    index,
    eventId: e.id,
    name: e.name,
    questions: [
      {
        dimension: 'kind',
        label: DIMENSION_LABEL.kind,
        options: EVENT_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] })),
        answer: e.kind,
      },
      {
        dimension: 'cause',
        label: DIMENSION_LABEL.cause,
        options: causePool.map((v) => ({ value: v, label: v })),
        answer: e.cause,
      },
      {
        dimension: 'response',
        label: DIMENSION_LABEL.response,
        options: responsePool.map((v) => ({ value: v, label: v })),
        answer: e.response,
      },
      {
        dimension: 'returnTo',
        label: DIMENSION_LABEL.returnTo,
        options: returnPool.map((v) => ({ value: v, label: v })),
        answer: e.returnTo,
      },
    ],
  }));
}

export interface DimensionResult {
  dimension: Dimension;
  label: string;
  selected: string | null;
  expected: string;
  correct: boolean;
  note: string;
}

export interface EventCardResult {
  eventId: string;
  name: string;
  correct: boolean;
  unanswered: Dimension[];
  results: DimensionResult[];
}

function optionLabel(question: DimensionQuestion, value: string | null): string {
  if (value === null) return '未作答';
  const hit = question.options.find((o) => o.value === value);
  return hit ? hit.label : value;
}

export function checkEventCard(
  params: EventCardsParams,
  eventId: string,
  answers: Partial<Record<Dimension, string>>,
): Result<EventCardResult> {
  const question = eventQuestions(params).find((q) => q.eventId === eventId);
  if (!question) return fail(`找不到事件「${eventId}」`);

  const results: DimensionResult[] = [];
  const unanswered: Dimension[] = [];

  for (const q of question.questions) {
    const raw = answers[q.dimension];
    const selected = raw === undefined || raw === '' ? null : raw;
    if (selected !== null && !q.options.some((o) => o.value === selected)) {
      return fail(`「${q.label}」的选项「${selected}」不在候选里`);
    }
    const correct = selected !== null && selected === q.answer;
    if (selected === null) unanswered.push(q.dimension);

    let note: string;
    if (selected === null) {
      note = `${q.label}未作答；正确答案是「${optionLabel(q, q.answer)}」`;
    } else if (correct) {
      note = `${q.label}正确`;
    } else if (q.dimension === 'kind') {
      note = `${q.label}应为「${KIND_LABEL[q.answer as EventKind]}」：${KIND_NOTE[q.answer as EventKind]}`;
    } else {
      note = `${q.label}应为「${q.answer}」`;
    }

    results.push({
      dimension: q.dimension,
      label: q.label,
      selected,
      expected: optionLabel(q, q.answer),
      correct,
      note,
    });
  }

  return {
    ok: true,
    value: {
      eventId,
      name: question.name,
      correct: results.every((r) => r.correct),
      unanswered,
      results,
    },
  };
}

/* ------------------------------------------------------------------ */
/* 时间线                                                              */
/* ------------------------------------------------------------------ */

export function inferRole(actor: string): StepRole | null {
  if (/调度|scheduler/i.test(actor)) return 'scheduler';
  if (/内核|核态|异常处理|中断处理|处理程序|handler|kernel|操作系统|\bOS\b/i.test(actor)) return 'kernel';
  if (/设备|device|磁盘|网卡|键盘|I\/O/i.test(actor)) return 'device';
  if (/用户|进程|user|process/i.test(actor)) return 'user';
  return null;
}

export type TimelineClass = 'same-process' | 'other-process' | 'no-return';

export const CLASS_OPTIONS: Option[] = [
  { value: 'same-process', label: '处理完返回被中断的原进程继续执行' },
  { value: 'other-process', label: '处理完由调度程序切换到另一个进程' },
  { value: 'no-return', label: '处理完不返回用户进程' },
];

export interface AnalyzedStep {
  index: number;
  t: number;
  text: string;
  actor: string;
  role: StepRole | null;
  /** 角色是按 actor 名称推断出来的（params 没给 role） */
  roleInferred: boolean;
}

export interface TimelineAnalysis {
  index: number;
  id: string;
  title: string;
  steps: AnalyzedStep[];
  /** 正确顺序（原始下标，按 t 升序） */
  correctOrder: number[];
  /** 响应时刻：第一条内核 / 调度步骤；无法确定时为 null */
  responseStep: number | null;
  /** 恢复位置：响应之后第一条用户态步骤 */
  resumeStep: number | null;
  resumeActor: string | null;
  /** 响应之前最后一个用户态 actor */
  userBefore: string | null;
  classification: TimelineClass | null;
  /** 角色 / 判定不可用的说明 */
  notes: string[];
}

export function analyzeTimeline(params: EventCardsParams, timelineId: string): Result<TimelineAnalysis> {
  const index = params.timelines.findIndex((t) => t.id === timelineId);
  if (index < 0) return fail(`找不到时间线「${timelineId}」`);
  const tl = params.timelines[index];

  const notes: string[] = [];
  const steps: AnalyzedStep[] = tl.steps.map((s, i) => {
    const inferred = s.role ?? inferRole(s.actor);
    return {
      index: i,
      t: s.t,
      text: s.text,
      actor: s.actor,
      role: inferred,
      roleInferred: s.role === undefined && inferred !== null,
    };
  });

  const unknown = steps.filter((s) => s.role === null);
  if (unknown.length > 0) {
    notes.push(
      `第 ${unknown.map((s) => s.index + 1).join('、')} 步的 actor（${unknown
        .map((s) => `「${s.actor}」`)
        .join('、')}）无法推断角色，相关判定不可用；请在 params 里给这些步骤补 role`,
    );
  }
  if (steps.some((s) => s.roleInferred)) {
    notes.push('部分步骤的角色是按 actor 名称推断的（params 没给 role）');
  }

  const correctOrder = steps
    .map((s) => s.index)
    .sort((a, b) => steps[a].t - steps[b].t);

  const responseStep = steps.find((s) => s.role === 'kernel' || s.role === 'scheduler')?.index ?? null;
  if (responseStep === null) {
    notes.push('时间线里没有内核 / 调度步骤，无法判定响应时刻');
  }

  let resumeStep: number | null = null;
  let userBefore: string | null = null;
  if (responseStep !== null) {
    resumeStep = steps.find((s) => s.index > responseStep && s.role === 'user')?.index ?? null;
    const before = steps.filter((s) => s.index < responseStep && s.role === 'user');
    userBefore = before.length > 0 ? before[before.length - 1].actor : null;
  }

  let classification: TimelineClass | null = null;
  if (responseStep !== null) {
    if (resumeStep === null) {
      classification = 'no-return';
    } else if (userBefore === null) {
      notes.push('响应之前没有用户态步骤，无法判断返回的是不是原进程');
    } else {
      classification = steps[resumeStep].actor === userBefore ? 'same-process' : 'other-process';
    }
  }

  return {
    ok: true,
    value: {
      index,
      id: tl.id,
      title: tl.title,
      steps,
      correctOrder,
      responseStep,
      resumeStep,
      resumeActor: resumeStep === null ? null : steps[resumeStep].actor,
      userBefore,
      classification,
      notes,
    },
  };
}

export interface OrderCheck {
  correct: boolean;
  expected: number[];
  given: number[];
  /** 放错的位置（0 基） */
  wrongPositions: number[];
  note: string;
}

export function checkTimelineOrder(
  params: EventCardsParams,
  timelineId: string,
  order: number[],
): Result<OrderCheck> {
  const analysis = analyzeTimeline(params, timelineId);
  if (!analysis.ok) return analysis;
  const { steps, correctOrder } = analysis.value;

  if (!Array.isArray(order)) return fail('顺序必须是步骤下标数组');
  if (order.length !== steps.length) {
    return fail(`顺序必须包含全部 ${steps.length} 个步骤，收到 ${order.length} 个`);
  }
  for (const v of order) {
    if (!Number.isInteger(v) || v < 0 || v >= steps.length) {
      return fail(`顺序里的步骤下标 ${String(v)} 非法：有效范围是 0–${steps.length - 1}`);
    }
  }
  if (new Set(order).size !== order.length) return fail('顺序里同一个步骤出现了多次');

  const wrongPositions: number[] = [];
  for (let i = 0; i < order.length; i += 1) {
    if (order[i] !== correctOrder[i]) wrongPositions.push(i);
  }
  const correct = wrongPositions.length === 0;
  const note = correct
    ? '顺序正确'
    : `第 ${wrongPositions.map((p) => p + 1).join('、')} 位放错了；正确顺序为 ` +
      correctOrder.map((i) => `「${steps[i].text}」`).join(' → ');

  return { ok: true, value: { correct, expected: correctOrder, given: order.slice(), wrongPositions, note } };
}

export interface TimelineAnswers {
  responseStep?: number;
  resumeStep?: number;
  classification?: string;
}

export interface ChoiceResult {
  available: boolean;
  label: string;
  selected: string | null;
  expected: string | null;
  /** 题目不可用时为 null */
  correct: boolean | null;
  note: string;
}

export interface TimelineCheck {
  timelineId: string;
  order: OrderCheck;
  response: ChoiceResult;
  resume: ChoiceResult;
  classification: ChoiceResult;
  correct: boolean;
}

function stepLabel(analysis: TimelineAnalysis, index: number | null): string | null {
  if (index === null) return null;
  const s = analysis.steps[index];
  return s ? `「${s.text}」（${s.actor}）` : null;
}

function checkStepChoice(
  analysis: TimelineAnalysis,
  label: string,
  selected: number | undefined,
  expected: number | null,
): Result<ChoiceResult> {
  if (expected === null) {
    return {
      ok: true,
      value: {
        available: false,
        label,
        selected: selected === undefined ? null : stepLabel(analysis, selected),
        expected: null,
        correct: null,
        note: `${label}无法判定：时间线里缺少可用的角色信息`,
      },
    };
  }
  if (selected !== undefined && (!Number.isInteger(selected) || selected < 0 || selected >= analysis.steps.length)) {
    return fail(`${label}的选项 ${String(selected)} 不在步骤范围内`);
  }
  const ok = selected !== undefined && selected === expected;
  return {
    ok: true,
    value: {
      available: true,
      label,
      selected: selected === undefined ? null : stepLabel(analysis, selected),
      expected: stepLabel(analysis, expected),
      correct: ok,
      note: selected === undefined ? `${label}未作答` : ok ? `${label}正确` : `${label}应为 ${stepLabel(analysis, expected)}`,
    },
  };
}

export function checkTimeline(
  params: EventCardsParams,
  timelineId: string,
  order: number[],
  answers: TimelineAnswers,
): Result<TimelineCheck> {
  const analysis = analyzeTimeline(params, timelineId);
  if (!analysis.ok) return analysis;
  const a = analysis.value;

  const orderCheck = checkTimelineOrder(params, timelineId, order);
  if (!orderCheck.ok) return orderCheck;

  const response = checkStepChoice(a, '响应时刻', answers.responseStep, a.responseStep);
  if (!response.ok) return response;

  const resume = checkStepChoice(a, '恢复位置', answers.resumeStep, a.resumeStep);
  if (!resume.ok) return resume;

  let classification: ChoiceResult;
  if (a.classification === null) {
    classification = {
      available: false,
      label: '时间线类型',
      selected: answers.classification ?? null,
      expected: null,
      correct: null,
      note: '时间线类型无法判定：缺少可用的角色信息',
    };
  } else {
    const expectedLabel = CLASS_OPTIONS.find((o) => o.value === a.classification)?.label ?? a.classification;
    const selected = answers.classification ?? null;
    if (selected !== null && !CLASS_OPTIONS.some((o) => o.value === selected)) {
      return fail(`时间线类型的选项「${selected}」不在候选里`);
    }
    const ok = selected !== null && selected === a.classification;
    classification = {
      available: true,
      label: '时间线类型',
      selected,
      expected: expectedLabel,
      correct: ok,
      note:
        selected === null
          ? '时间线类型未作答'
          : ok
            ? '时间线类型正确'
            : `时间线类型应为「${expectedLabel}」`,
    };
  }

  const parts = [orderCheck.value.correct, response.value.correct, resume.value.correct, classification.correct];
  const correct = parts.every((p) => p === true || p === null) && orderCheck.value.correct;

  return {
    ok: true,
    value: {
      timelineId,
      order: orderCheck.value,
      response: response.value,
      resume: resume.value,
      classification,
      correct,
    },
  };
}

/* ------------------------------------------------------------------ */
/* 任务序列与打乱                                                      */
/* ------------------------------------------------------------------ */

export interface LabTask {
  step: number;
  type: 'event' | 'timeline';
  index: number;
  title: string;
}

/** 卡片顺序：先全部事件，再全部时间线 */
export function labTasks(params: EventCardsParams): LabTask[] {
  const tasks: LabTask[] = [];
  params.events.forEach((e, index) => {
    tasks.push({ step: tasks.length, type: 'event', index, title: e.name });
  });
  params.timelines.forEach((t, index) => {
    tasks.push({ step: tasks.length, type: 'timeline', index, title: t.title });
  });
  return tasks;
}

export function taskAt(params: EventCardsParams, step: number): Result<LabTask> {
  const tasks = labTasks(params);
  if (typeof step !== 'number' || !Number.isInteger(step) || step < 0) {
    return fail(`步骤「${String(step)}」非法：必须是非负整数`);
  }
  if (step >= tasks.length) {
    return fail(`步骤 ${step} 越界：有效范围是 0–${tasks.length - 1}`);
  }
  return { ok: true, value: tasks[step] };
}

/** 确定性打乱（mulberry32），保证重放时顺序一致；n > 1 时不会恰好是原顺序 */
export function shuffledOrder(count: number, seed: number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  let s = (Math.floor(seed) >>> 0) || 1;
  const rnd = (): number => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  if (order.length > 1 && order.every((v, i) => v === i)) {
    const first = order.shift();
    if (first !== undefined) order.push(first);
  }
  return order;
}
