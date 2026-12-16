import { describe, expect, it } from 'vitest';
import {
  FIELD_LABEL,
  TimelineCursor,
  TimelineParamError,
  buildTimeline,
  checkFieldAnswer,
  normalizeAnswer,
  parseTimelineParams,
  type TimelineParams,
  type TimelineStep,
} from '../src/core/algorithms/io/helloTimeline';

const STEPS: TimelineStep[] = [
  {
    id: 'shell',
    title: 'shell 读入命令',
    cpu: 'shell 进程',
    data: '命令字符串在用户内存',
    trigger: '用户敲回车',
    links: ['exec'],
  },
  {
    id: 'exec',
    title: 'execve 装入 hello',
    cpu: '内核的加载程序',
    data: '磁盘上的可执行文件',
    trigger: 'shell 调用 execve',
    links: ['main'],
  },
  {
    id: 'main',
    title: 'main 开始执行',
    cpu: 'hello 进程',
    data: '代码段与数据段已在内存',
    trigger: '内核把控制权交给进程',
    links: ['printf'],
  },
  {
    id: 'printf',
    title: 'printf 格式化字符串',
    cpu: 'hello 进程里的 printf',
    data: '用户缓冲区里的字符串',
    trigger: 'main 调用 printf',
    links: ['write'],
  },
  {
    id: 'write',
    title: 'write 系统调用进入内核',
    cpu: '内核的 write 系统调用',
    data: '字符串还在用户缓冲区',
    trigger: 'printf 调用 write',
    links: ['driver'],
  },
  {
    id: 'driver',
    title: '驱动程序启动设备',
    cpu: '设备驱动程序',
    data: '设备寄存器与命令',
    trigger: '内核把请求交给驱动程序',
    links: ['irq'],
  },
  {
    id: 'irq',
    title: '设备完成并发出中断',
    cpu: '中断服务程序',
    data: '设备控制器的数据缓冲',
    trigger: '设备发出中断请求',
    links: ['wake'],
  },
  {
    id: 'wake',
    title: '唤醒被阻塞的进程',
    cpu: '内核调度代码',
    data: '内核缓冲区里的数据',
    trigger: '中断服务程序唤醒进程',
    links: ['write', 'exit'],
  },
  {
    id: 'exit',
    title: '进程退出',
    cpu: '内核的退出处理',
    data: '进程的地址空间被回收',
    trigger: '进程调用 exit',
    links: [],
  },
];

function timelineOf(params: TimelineParams) {
  return buildTimeline(parseTimelineParams(params as unknown as Record<string, unknown>));
}

describe('9.5 时间线：每一步回答三个问题', () => {
  it('每一步都带 CPU / 数据 / 触发者三栏，标准答案来自 params', () => {
    const timeline = timelineOf({ steps: STEPS });
    expect(timeline.nodes).toHaveLength(9);
    expect(timeline.nodes[4].step.cpu).toBe('内核的 write 系统调用');
    expect(timeline.nodes[4].step.data).toBe('字符串还在用户缓冲区');
    expect(timeline.nodes[4].step.trigger).toBe('printf 调用 write');
    expect(FIELD_LABEL.cpu).toBe('CPU 在执行谁');
    expect(FIELD_LABEL.data).toBe('数据在哪里');
    expect(FIELD_LABEL.trigger).toBe('下一步由谁触发');
  });

  it('links 推出下一步：顺序推进与回边都记录下来', () => {
    const timeline = timelineOf({ steps: STEPS });
    expect(timeline.nodes[0].nextIds).toEqual(['exec']);
    expect(timeline.nodes[7].nextIds).toEqual(['write', 'exit']);
    expect(timeline.nodes[7].backEdges).toEqual(['write']);
    expect(timeline.nodes[7].forwardEdges).toEqual(['exit']);
    expect(timeline.nodes[8].isTerminal).toBe(true);
    expect(timeline.terminals).toEqual([8]);
    expect(timeline.backEdgeCount).toBe(1);
    expect(timeline.edges).toHaveLength(9);
  });

  it('可达性与深度由 links 推出：从第 1 步出发 8 步走完', () => {
    const timeline = timelineOf({ steps: STEPS });
    expect(timeline.orphans).toEqual([]);
    expect(timeline.nodes.map((n) => n.depth)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(timeline.maxDepth).toBe(8);
    expect(timeline.nodes.every((n) => n.reachable)).toBe(true);
  });

  it('write 有两条入边：printf 的顺序推进与中断唤醒后的回退', () => {
    const timeline = timelineOf({ steps: STEPS });
    expect(timeline.nodes[4].prevIndices).toEqual([3, 7]);
    expect(timeline.nodes[4].inDegree).toBe(2);
    expect(timeline.nodes[4].outDegree).toBe(1);
  });

  it('没有任何入边的步骤会被标成走不到', () => {
    const orphan: TimelineStep = {
      id: 'orphan',
      title: '孤立的一步',
      cpu: '没人执行',
      data: '没有数据',
      trigger: '没有触发者',
      links: [],
    };
    const timeline = timelineOf({ steps: [...STEPS, orphan] });
    expect(timeline.orphans).toEqual([9]);
    expect(timeline.nodes[9].reachable).toBe(false);
    expect(timeline.nodes[9].depth).toBeNull();
  });
});

describe('9.5 可回退的游标', () => {
  it('可以逐步前进到终点，再逐步回退到第 1 步', () => {
    const cursor = new TimelineCursor(timelineOf({ steps: STEPS }));
    expect(cursor.position).toBe(0);
    expect(cursor.node.step.id).toBe('shell');
    for (let i = 0; i < 8; i += 1) expect(cursor.stepForward()).not.toBeNull();
    expect(cursor.position).toBe(8);
    expect(cursor.stepForward()).toBeNull();
    expect(cursor.sequentialNext).toBeNull();
    cursor.stepBack();
    expect(cursor.node.step.id).toBe('wake');
    cursor.reset();
    expect(cursor.position).toBe(0);
    expect(cursor.stepBack()).toBeNull();
  });

  it('沿 links 跳转：目标不在 links 里时报错并停在当前步', () => {
    const cursor = new TimelineCursor(timelineOf({ steps: STEPS }));
    const bad = cursor.followLink('main');
    expect(bad.ok).toBe(false);
    expect(bad.error).toMatch(/links/);
    expect(cursor.position).toBe(0);
    expect(cursor.followLink('exec').ok).toBe(true);
    expect(cursor.position).toBe(1);
  });

  it('跳到越界步骤：报错并停在当前步，不截断', () => {
    const cursor = new TimelineCursor(timelineOf({ steps: STEPS }));
    cursor.stepForward();
    const before = cursor.position;
    expect(cursor.goto(99).ok).toBe(false);
    expect(cursor.goto(99).error).toMatch(/越界/);
    expect(cursor.goto(-1).ok).toBe(false);
    expect(cursor.goto(1.5).ok).toBe(false);
    expect(cursor.position).toBe(before);
    expect(cursor.goto(8).ok).toBe(true);
    expect(cursor.node.step.id).toBe('exit');
  });

  it('回退到中断前的一步后，可以再沿回边走回来', () => {
    const cursor = new TimelineCursor(timelineOf({ steps: STEPS }));
    cursor.goto(7);
    expect(cursor.node.step.id).toBe('wake');
    expect(cursor.followLink('write').ok).toBe(true);
    expect(cursor.node.step.id).toBe('write');
    expect(cursor.position).toBe(4);
  });
});

describe('9.5 自测判定由算法层给出', () => {
  const step = STEPS[4];

  it('规范化后完全相同算对：忽略空白、标点与英文大小写', () => {
    expect(checkFieldAnswer(step, 'cpu', '内核的 write 系统调用').correct).toBe(true);
    expect(checkFieldAnswer(step, 'cpu', ' 内核的 WRITE 系统调用 ').correct).toBe(true);
    expect(checkFieldAnswer(step, 'cpu', '内核的write系统调用。').correct).toBe(true);
    expect(checkFieldAnswer(step, 'data', '字符串还在用户缓冲区').correct).toBe(true);
    expect(checkFieldAnswer(step, 'trigger', 'printf 调用 write').correct).toBe(true);
  });

  it('互为包含关系算「接近」，仍判为错并给出标准答案', () => {
    const check = checkFieldAnswer(step, 'cpu', 'write');
    expect(check.correct).toBe(false);
    expect(check.close).toBe(true);
    expect(check.expected).toBe('内核的 write 系统调用');
    expect(check.message).toMatch(/接近/);
  });

  it('答错时给出标准答案', () => {
    const check = checkFieldAnswer(step, 'cpu', 'shell 进程');
    expect(check.correct).toBe(false);
    expect(check.close).toBe(false);
    expect(check.message).toMatch(/不对/);
    expect(check.message).toContain('内核的 write 系统调用');
  });

  it('空答案不算对', () => {
    expect(checkFieldAnswer(step, 'cpu', '').correct).toBe(false);
    expect(checkFieldAnswer(step, 'cpu', '   ').correct).toBe(false);
  });

  it('normalizeAnswer 去掉空白与全角标点', () => {
    expect(normalizeAnswer(' A B ')).toBe('ab');
    expect(normalizeAnswer('用户，程序。')).toBe('用户程序');
    expect(normalizeAnswer('read( )')).toBe('read');
  });
});

describe('9.5 参数不合法必须报错', () => {
  it('steps 必须是非空数组，每一步都要有 id / title / cpu / data / trigger', () => {
    expect(() => parseTimelineParams({ steps: [] })).toThrow(/非空数组/);
    const { cpu, ...withoutCpu } = STEPS[0];
    expect(() => parseTimelineParams({ steps: [withoutCpu] })).toThrow(/cpu/);
    const { title, ...withoutTitle } = STEPS[0];
    expect(() => parseTimelineParams({ steps: [withoutTitle] })).toThrow(/title/);
    expect(cpu).toBeTruthy();
    expect(title).toBeTruthy();
  });

  it('id 必须唯一', () => {
    expect(() => parseTimelineParams({ steps: [STEPS[0], STEPS[0]] })).toThrow(/重复/);
  });

  it('links 指向不存在的步骤时报错', () => {
    expect(() =>
      parseTimelineParams({ steps: [{ ...STEPS[0], links: ['nowhere'] }] }),
    ).toThrow(/不存在/);
  });

  it('links 必须是字符串数组', () => {
    expect(() => parseTimelineParams({ steps: [{ ...STEPS[0], links: 'exec' }] })).toThrow(
      TimelineParamError,
    );
    expect(() => parseTimelineParams({ steps: [{ ...STEPS[0], links: [1] }] })).toThrow(/非空字符串/);
  });

  it('links 缺省视为空数组（终点）', () => {
    const config = parseTimelineParams({
      steps: [{ id: 'only', title: '只有一步', cpu: 'CPU', data: '内存', trigger: '没有人' }],
    });
    expect(config.steps[0].links).toEqual([]);
    const timeline = buildTimeline(config);
    expect(timeline.terminals).toEqual([0]);
    expect(timeline.orphans).toEqual([]);
  });
});
