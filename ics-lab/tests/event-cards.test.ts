import { describe, expect, it } from 'vitest';
import {
  CLASS_OPTIONS,
  DIMENSIONS,
  analyzeTimeline,
  checkEventCard,
  checkTimeline,
  checkTimelineOrder,
  eventQuestions,
  inferRole,
  labTasks,
  parseEventCardsParams,
  shuffledOrder,
  taskAt,
  type EventCardsParams,
} from '../src/core/algorithms/process/events';

/** 8.2 验收数据：两张事件卡片 + 两条时间线（中断后返回原进程 / 调度后切到另一进程） */
const BASE = {
  events: [
    {
      id: 'page-fault',
      name: '缺页异常',
      kind: 'sync',
      cause: '当前指令访问的页不在内存',
      response: '指令执行过程中立即响应',
      returnTo: '重新执行引起异常的那条指令',
    },
    {
      id: 'timer-irq',
      name: '时钟中断',
      kind: 'async',
      cause: '时钟芯片到时发出中断请求',
      response: '当前指令执行完后响应',
      returnTo: '从被中断的下一条指令继续',
    },
  ],
  timelines: [
    {
      id: 'tl-return',
      title: '中断后返回原进程',
      steps: [
        { t: 1, text: '进程 A 取指执行', actor: '用户进程 A' },
        { t: 2, text: '设备发出中断请求', actor: '外部设备' },
        { t: 3, text: 'CPU 保护现场并转入中断处理程序', actor: '内核' },
        { t: 4, text: '中断处理程序处理完毕并恢复现场', actor: '内核' },
        { t: 5, text: '进程 A 从被中断处继续执行', actor: '用户进程 A' },
      ],
    },
    {
      id: 'tl-switch',
      title: '调度后切到另一进程',
      steps: [
        { t: 1, text: '进程 A 执行', actor: '用户进程 A' },
        { t: 2, text: '时钟中断发生', actor: '外部设备' },
        { t: 3, text: '内核保存 A 的上下文', actor: '内核' },
        { t: 4, text: '调度程序选中进程 B', actor: '调度程序' },
        { t: 5, text: '进程 B 从保存的 PC 开始执行', actor: '用户进程 B' },
      ],
    },
  ],
};

function mustParse(raw: unknown): EventCardsParams {
  const r = parseEventCardsParams(raw);
  if (!r.ok) throw new Error(`解析失败：${r.error}`);
  return r.value;
}

describe('参数校验（非法输入报错，不静默兜底）', () => {
  it('契约字段解析成功，optionPools 缺省为空', () => {
    const p = mustParse(BASE);
    expect(p.events).toHaveLength(2);
    expect(p.timelines).toHaveLength(2);
    expect(p.optionPools).toEqual({ causes: [], responses: [], returnTos: [] });
  });

  it('事件字段缺失 / 非法 kind / 重复 id 报错', () => {
    const noCause = parseEventCardsParams({
      ...BASE,
      events: [{ ...BASE.events[0], cause: '' }, BASE.events[1]],
    });
    expect(noCause.ok).toBe(false);
    if (!noCause.ok) expect(noCause.error).toMatch(/params\.events\[0\]\.cause/);

    const badKind = parseEventCardsParams({
      ...BASE,
      events: [{ ...BASE.events[0], kind: 'async-ish' }, BASE.events[1]],
    });
    expect(badKind.ok).toBe(false);
    if (!badKind.ok) expect(badKind.error).toMatch(/'sync' \| 'async'/);

    const dup = parseEventCardsParams({ ...BASE, events: [BASE.events[0], { ...BASE.events[1], id: 'page-fault' }] });
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.error).toMatch(/重复/);

    const empty = parseEventCardsParams({ ...BASE, events: [] });
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.error).toMatch(/非空数组/);
  });

  it('时间线 t 必须严格递增，步骤不能为空，role 非法报错', () => {
    const badT = parseEventCardsParams({
      ...BASE,
      timelines: [
        {
          ...BASE.timelines[0],
          steps: [
            { t: 1, text: 'a', actor: '用户进程 A' },
            { t: 1, text: 'b', actor: '内核' },
          ],
        },
      ],
    });
    expect(badT.ok).toBe(false);
    if (!badT.ok) expect(badT.error).toMatch(/t 必须严格递增/);

    const noSteps = parseEventCardsParams({
      ...BASE,
      timelines: [{ ...BASE.timelines[0], steps: [] }],
    });
    expect(noSteps.ok).toBe(false);
    if (!noSteps.ok) expect(noSteps.error).toMatch(/steps 必须是非空数组/);

    const badRole = parseEventCardsParams({
      ...BASE,
      timelines: [{ ...BASE.timelines[0], steps: [{ t: 1, text: 'a', actor: 'x', role: 'boss' }] }],
    });
    expect(badRole.ok).toBe(false);
    if (!badRole.ok) expect(badRole.error).toMatch(/role 只能是/);

    const noTimelines = parseEventCardsParams({ ...BASE, timelines: [] });
    expect(noTimelines.ok).toBe(false);
    if (!noTimelines.ok) expect(noTimelines.error).toMatch(/params\.timelines 必须是非空数组/);
  });
});

describe('事件卡片：判断类型、发生原因、响应时机与恢复位置', () => {
  it('选项来自全部事件取值的并集，答案来自 params', () => {
    const qs = eventQuestions(mustParse(BASE));
    expect(qs).toHaveLength(2);
    const first = qs[0];
    expect(first.eventId).toBe('page-fault');
    expect(first.questions.map((q) => q.dimension)).toEqual(DIMENSIONS);
    expect(first.questions[0].options.map((o) => o.value)).toEqual(['sync', 'async']);
    expect(first.questions[1].options.map((o) => o.value)).toEqual([
      '当前指令访问的页不在内存',
      '时钟芯片到时发出中断请求',
    ]);
    expect(first.questions.map((q) => q.answer)).toEqual([
      'sync',
      '当前指令访问的页不在内存',
      '指令执行过程中立即响应',
      '重新执行引起异常的那条指令',
    ]);
  });

  it('optionPools 追加干扰项且不改变正确答案', () => {
    const p = mustParse({ ...BASE, optionPools: { causes: ['程序计数器溢出'], returnTos: ['重新启动机器'] } });
    const q = eventQuestions(p)[1];
    expect(q.questions[1].options.map((o) => o.value)).toContain('程序计数器溢出');
    expect(q.questions[1].answer).toBe('时钟芯片到时发出中断请求');
    expect(q.questions[3].options.map((o) => o.value)).toContain('重新启动机器');
  });

  it('全对判对', () => {
    const p = mustParse(BASE);
    const r = checkEventCard(p, 'timer-irq', {
      kind: 'async',
      cause: '时钟芯片到时发出中断请求',
      response: '当前指令执行完后响应',
      returnTo: '从被中断的下一条指令继续',
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.correct).toBe(true);
    expect(r.value.unanswered).toEqual([]);
    expect(r.value.results.every((x) => x.correct)).toBe(true);
  });

  it('类型判错时说明同步 / 异步的判据；漏答会被指出', () => {
    const p = mustParse(BASE);
    const r = checkEventCard(p, 'timer-irq', {
      kind: 'sync',
      cause: '时钟芯片到时发出中断请求',
      response: '当前指令执行完后响应',
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.correct).toBe(false);
    expect(r.value.unanswered).toEqual(['returnTo']);
    const kind = r.value.results.find((x) => x.dimension === 'kind')!;
    expect(kind.correct).toBe(false);
    expect(kind.note).toMatch(/异步中断/);
    expect(kind.note).toMatch(/CPU 外部/);
    const ret = r.value.results.find((x) => x.dimension === 'returnTo')!;
    expect(ret.selected).toBeNull();
    expect(ret.note).toMatch(/未作答/);
  });

  it('选了候选之外的选项 / 未知事件都报错', () => {
    const p = mustParse(BASE);
    const bad = checkEventCard(p, 'page-fault', { kind: 'sync', cause: '凭空捏造的原因' });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error).toMatch(/不在候选里/);
    expect(checkEventCard(p, 'nope', {}).ok).toBe(false);
  });
});

describe('时间线：响应时机、恢复位置与两条时间线的分类', () => {
  it('中断后返回原进程：响应在第 3 步，恢复到第 5 步且仍是进程 A', () => {
    const a = analyzeTimeline(mustParse(BASE), 'tl-return');
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.value.steps.map((s) => s.role)).toEqual(['user', 'device', 'kernel', 'kernel', 'user']);
    expect(a.value.responseStep).toBe(2);
    expect(a.value.resumeStep).toBe(4);
    expect(a.value.resumeActor).toBe('用户进程 A');
    expect(a.value.userBefore).toBe('用户进程 A');
    expect(a.value.classification).toBe('same-process');
    expect(a.value.correctOrder).toEqual([0, 1, 2, 3, 4]);
  });

  it('调度后切到另一进程：响应在第 3 步，恢复后执行的是进程 B', () => {
    const a = analyzeTimeline(mustParse(BASE), 'tl-switch');
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.value.steps.map((s) => s.role)).toEqual(['user', 'device', 'kernel', 'scheduler', 'user']);
    expect(a.value.responseStep).toBe(2);
    expect(a.value.resumeStep).toBe(4);
    expect(a.value.resumeActor).toBe('用户进程 B');
    expect(a.value.classification).toBe('other-process');
  });

  it('顺序题由 t 排序判定', () => {
    const p = mustParse(BASE);
    const ok = checkTimelineOrder(p, 'tl-return', [0, 1, 2, 3, 4]);
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.value.correct).toBe(true);

    const wrong = checkTimelineOrder(p, 'tl-return', [0, 2, 1, 3, 4]);
    expect(wrong.ok).toBe(true);
    if (!wrong.ok) return;
    expect(wrong.value.correct).toBe(false);
    expect(wrong.value.wrongPositions).toEqual([1, 2]);
    expect(wrong.value.note).toMatch(/第 2、3 位放错了/);

    const bad = checkTimelineOrder(p, 'tl-return', [0, 1, 2]);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error).toMatch(/必须包含全部 5 个步骤/);
    expect(checkTimelineOrder(p, 'tl-return', [0, 1, 2, 3, 3]).ok).toBe(false);
    expect(checkTimelineOrder(p, 'tl-return', [0, 1, 2, 3, 9]).ok).toBe(false);
  });

  it('整条时间线判对 / 判错', () => {
    const p = mustParse(BASE);
    const good = checkTimeline(p, 'tl-switch', [0, 1, 2, 3, 4], {
      responseStep: 2,
      resumeStep: 4,
      classification: 'other-process',
    });
    expect(good.ok).toBe(true);
    if (good.ok) {
      expect(good.value.correct).toBe(true);
      expect(good.value.response.correct).toBe(true);
      expect(good.value.resume.expected).toMatch(/进程 B 从保存的 PC 开始执行/);
      expect(good.value.classification.expected).toBe(
        CLASS_OPTIONS.find((o) => o.value === 'other-process')!.label,
      );
    }

    const bad = checkTimeline(p, 'tl-switch', [0, 1, 2, 3, 4], {
      responseStep: 3,
      resumeStep: 4,
      classification: 'same-process',
    });
    expect(bad.ok).toBe(true);
    if (!bad.ok) return;
    expect(bad.value.correct).toBe(false);
    expect(bad.value.response.correct).toBe(false);
    expect(bad.value.response.note).toMatch(/响应时刻应为/);
    expect(bad.value.classification.correct).toBe(false);
  });

  it('显式 role 优先于 actor 名称推断', () => {
    const p = mustParse({
      ...BASE,
      timelines: [
        {
          id: 'tl-explicit',
          title: '显式角色',
          steps: [
            { t: 1, text: '甲在跑', actor: '甲', role: 'user' },
            { t: 2, text: '乙接管', actor: '乙', role: 'kernel' },
            { t: 3, text: '甲接着跑', actor: '甲', role: 'user' },
          ],
        },
      ],
    });
    const a = analyzeTimeline(p, 'tl-explicit');
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.value.steps.every((s) => s.roleInferred === false)).toBe(true);
    expect(a.value.responseStep).toBe(1);
    expect(a.value.resumeStep).toBe(2);
    expect(a.value.classification).toBe('same-process');
  });

  it('角色无法推断时明确说明，相关题目不可用而不是瞎猜', () => {
    const p = mustParse({
      ...BASE,
      timelines: [
        {
          id: 'tl-unknown',
          title: '角色未知',
          steps: [
            { t: 1, text: '第一步', actor: '甲' },
            { t: 2, text: '第二步', actor: '乙' },
          ],
        },
      ],
    });
    const a = analyzeTimeline(p, 'tl-unknown');
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.value.notes.join('')).toMatch(/无法推断角色/);
    expect(a.value.responseStep).toBeNull();
    expect(a.value.classification).toBeNull();

    const check = checkTimeline(p, 'tl-unknown', [0, 1], {});
    expect(check.ok).toBe(true);
    if (!check.ok) return;
    expect(check.value.response.available).toBe(false);
    expect(check.value.response.correct).toBeNull();
    expect(check.value.classification.available).toBe(false);
    expect(check.value.order.correct).toBe(true);
  });

  it('处理完不返回用户进程时归为 no-return', () => {
    const p = mustParse({
      ...BASE,
      timelines: [
        {
          id: 'tl-exit',
          title: '进程终止',
          steps: [
            { t: 1, text: '进程 A 执行', actor: '用户进程 A' },
            { t: 2, text: '内核回收进程 A', actor: '内核' },
          ],
        },
      ],
    });
    const a = analyzeTimeline(p, 'tl-exit');
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.value.classification).toBe('no-return');
    expect(a.value.resumeStep).toBeNull();
  });

  it('inferRole 按 actor 名称推断角色', () => {
    expect(inferRole('用户进程 A')).toBe('user');
    expect(inferRole('内核')).toBe('kernel');
    expect(inferRole('中断处理程序')).toBe('kernel');
    expect(inferRole('调度程序')).toBe('scheduler');
    expect(inferRole('外部设备')).toBe('device');
    expect(inferRole('甲')).toBeNull();
  });
});

describe('卡片顺序与打乱', () => {
  it('任务序列 = 事件 + 时间线，越界报错', () => {
    const p = mustParse(BASE);
    const tasks = labTasks(p);
    expect(tasks).toHaveLength(4);
    expect(tasks.map((t) => t.type)).toEqual(['event', 'event', 'timeline', 'timeline']);
    expect(taskAt(p, 3).ok).toBe(true);
    const over = taskAt(p, 4);
    expect(over.ok).toBe(false);
    if (!over.ok) expect(over.error).toMatch(/越界：有效范围是 0–3/);
    expect(taskAt(p, -1).ok).toBe(false);
  });

  it('打乱是确定性的，且不会恰好是原顺序', () => {
    const a = shuffledOrder(5, 1);
    const b = shuffledOrder(5, 1);
    expect(a).toEqual(b);
    expect([...a].sort((x, y) => x - y)).toEqual([0, 1, 2, 3, 4]);
    expect(a).not.toEqual([0, 1, 2, 3, 4]);
    expect(shuffledOrder(1, 7)).toEqual([0]);
  });
});
