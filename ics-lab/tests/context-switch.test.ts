import { describe, expect, it } from 'vitest';
import {
  ContextSwitchSim,
  PC_FIELD,
  buildTimeline,
  candidateFields,
  collectChecks,
  contextFieldIds,
  formatValue,
  parseContextSwitchParams,
  registerNames,
  type ContextSwitchParams,
} from '../src/core/algorithms/process/contextSwitch';

/** 8.1 验收数据：两个进程交替执行 A → B → A */
const BASE = {
  processes: [
    { pid: 'A', pc: 0x1000, regs: { EAX: 1, EBX: 2 }, state: 'running' },
    { pid: 'B', pc: 0x2000, regs: { EAX: 10, EBX: 20 }, state: 'ready' },
  ],
  schedule: [0, 1, 0],
};

function mustParse(raw: unknown): ContextSwitchParams {
  const r = parseContextSwitchParams(raw);
  if (!r.ok) throw new Error(`解析失败：${r.error}`);
  return r.value;
}

/** 一路作答到指定步；saveAnswers[k] 是第 k 次切换时选的字段 */
function runTo(params: ContextSwitchParams, target: number, saveAnswers: Record<number, string[]> = {}) {
  const sim = new ContextSwitchSim(params);
  while (sim.position < target) {
    const phase = sim.view.phase;
    if (phase === 'save') {
      const k = (sim.position + 1) / 2;
      const selected = saveAnswers[k] ?? contextFieldIds(params, sim.view.running);
      const r = sim.submitSave(selected);
      if (!r.ok) throw new Error(r.error);
    } else {
      const r = sim.advance();
      if (!r.ok) throw new Error(r.error);
    }
  }
  return sim;
}

describe('参数校验（非法输入报错，不静默兜底）', () => {
  it('契约字段解析成功，缺省 quantum = 1、bits = 32、distractors 为空', () => {
    const p = mustParse(BASE);
    expect(p.quantum).toBe(1);
    expect(p.bits).toBe(32);
    expect(p.distractors).toEqual([]);
    expect(p.processes.map((x) => x.pid)).toEqual(['A', 'B']);
    expect(registerNames(p)).toEqual(['EAX', 'EBX']);
  });

  it('schedule 越界给出可理解的错误', () => {
    const r = parseContextSwitchParams({ ...BASE, schedule: [0, 2] });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toMatch(/params\.schedule\[1\] = 2 越界/);
      expect(r.error).toMatch(/0–1/);
    }
  });

  it('没有 / 多个 running 进程、running 与 schedule[0] 不一致都报错', () => {
    const none = parseContextSwitchParams({
      ...BASE,
      processes: [
        { pid: 'A', pc: 1, regs: {}, state: 'ready' },
        { pid: 'B', pc: 2, regs: {}, state: 'ready' },
      ],
    });
    expect(none.ok).toBe(false);
    if (!none.ok) expect(none.error).toMatch(/恰有一个 state 为 'running'/);

    const two = parseContextSwitchParams({
      ...BASE,
      processes: [
        { pid: 'A', pc: 1, regs: {}, state: 'running' },
        { pid: 'B', pc: 2, regs: {}, state: 'running' },
      ],
    });
    expect(two.ok).toBe(false);
    if (!two.ok) expect(two.error).toMatch(/当前有 2 个/);

    const mismatch = parseContextSwitchParams({
      ...BASE,
      processes: [
        { pid: 'A', pc: 1, regs: {}, state: 'ready' },
        { pid: 'B', pc: 2, regs: {}, state: 'running' },
      ],
    });
    expect(mismatch.ok).toBe(false);
    if (!mismatch.ok) expect(mismatch.error).toMatch(/初始运行进程应是「B」/);
  });

  it('pc / 寄存器越界、非法 state、重复 pid 都报错', () => {
    const badPc = parseContextSwitchParams({
      ...BASE,
      processes: [{ pid: 'A', pc: 0x1_0000_0000, regs: {}, state: 'running' }, BASE.processes[1]],
    });
    expect(badPc.ok).toBe(false);
    if (!badPc.ok) expect(badPc.error).toMatch(/0xFFFFFFFF/);

    const badReg = parseContextSwitchParams({
      ...BASE,
      processes: [{ pid: 'A', pc: 0, regs: { EAX: -1 }, state: 'running' }, BASE.processes[1]],
    });
    expect(badReg.ok).toBe(false);
    if (!badReg.ok) expect(badReg.error).toMatch(/regs\.EAX/);

    const badState = parseContextSwitchParams({
      ...BASE,
      processes: [{ pid: 'A', pc: 0, regs: {}, state: 'runing' }, BASE.processes[1]],
    });
    expect(badState.ok).toBe(false);
    if (!badState.ok) expect(badState.error).toMatch(/'running' \| 'ready' \| 'blocked'/);

    const dup = parseContextSwitchParams({
      ...BASE,
      processes: [BASE.processes[0], { ...BASE.processes[1], pid: 'A' }],
    });
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.error).toMatch(/重复/);
  });

  it('连续两项相同的 schedule、干扰项与寄存器重名、work 引用未知寄存器都报错', () => {
    const same = parseContextSwitchParams({ ...BASE, schedule: [0, 0] });
    expect(same.ok).toBe(false);
    if (!same.ok) expect(same.error).toMatch(/切换到正在运行的进程没有意义/);

    const clash = parseContextSwitchParams({ ...BASE, distractors: ['EAX'] });
    expect(clash.ok).toBe(false);
    if (!clash.ok) expect(clash.error).toMatch(/重名/);

    const badWork = parseContextSwitchParams({
      ...BASE,
      processes: [{ ...BASE.processes[0], work: [{ regs: { ECX: 1 } }] }, BASE.processes[1]],
    });
    expect(badWork.ok).toBe(false);
    if (!badWork.ok) expect(badWork.error).toMatch(/不在 params\.processes\[0\]\.regs 里/);
  });

  it('64 位与十六进制格式', () => {
    const p = mustParse({ ...BASE, bits: 64, processes: [{ pid: 'A', pc: 0x1234, regs: { RAX: 1 }, state: 'running' }], schedule: [0] });
    expect(formatValue(0x1234, 64)).toBe('0x0000000000001234');
    expect(formatValue(0x1000, 32)).toBe('0x00001000');
    expect(p.bits).toBe(64);
  });
});

describe('候选字段与上下文字段由算法给出', () => {
  it('候选 = PC + 全部寄存器 + 干扰项；上下文 = PC + 该进程自己的寄存器', () => {
    const p = mustParse({ ...BASE, distractors: ['内存内容', '磁盘数据'] });
    const fields = candidateFields(p);
    expect(fields.map((f) => f.id)).toEqual([PC_FIELD, 'EAX', 'EBX', '内存内容', '磁盘数据']);
    expect(fields[0].kind).toBe('pc');
    expect(fields[1].kind).toBe('reg');
    expect(fields[3].kind).toBe('other');
    // 干扰项的显示名不泄露「不该保存」
    expect(fields[3].label).toBe('内存内容');
    expect(contextFieldIds(p, 0)).toEqual([PC_FIELD, 'EAX', 'EBX']);
    expect(contextFieldIds(p, 1)).toEqual([PC_FIELD, 'EAX', 'EBX']);
  });
});

describe('8.1 验收：暂停后选择要保存的状态，恢复时检查各自 PC 与寄存器', () => {
  it('初始状态：CPU 上是 A，PC = 0x1000、EAX = 1、EBX = 2', () => {
    const sim = new ContextSwitchSim(mustParse(BASE));
    expect(sim.position).toBe(0);
    expect(sim.maxStep).toBe(5);
    const v = sim.view;
    expect(v.phase).toBe('init');
    expect(v.running).toBe(0);
    expect(v.slice).toBe(0);
    expect(v.cpu.pc).toBe(0x1000);
    expect(v.cpu.regs).toEqual({ EAX: 1, EBX: 2 });
    expect(v.processes.map((p) => p.state)).toEqual(['running', 'ready']);
  });

  it('第 1 步：A 执行一个时间片后 PC = 0x1001，进入「保存」步', () => {
    const sim = new ContextSwitchSim(mustParse(BASE));
    const r = sim.advance();
    expect(r.ok).toBe(true);
    expect(sim.position).toBe(1);
    expect(sim.view.phase).toBe('save');
    expect(sim.view.running).toBe(0);
    expect(sim.view.cpu.pc).toBe(0x1001);
    expect(sim.view.processes[0].logical.pc).toBe(0x1001);
    expect(sim.view.sliceNote).toMatch(/0x00001000 → 0x00001001/);
    // 保存步还没判定
    expect(sim.view.saveCheck).toBeNull();
  });

  it('完整保存 → 判对；恢复 B 时逐字段检查 PC 与寄存器', () => {
    const sim = new ContextSwitchSim(mustParse(BASE));
    sim.advance();
    const r = sim.submitSave([PC_FIELD, 'EAX', 'EBX']);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.correct).toBe(true);
    expect(r.value.missed).toEqual([]);
    expect(r.value.extra).toEqual([]);
    expect(r.value.required).toEqual([PC_FIELD, 'EAX', 'EBX']);

    expect(sim.position).toBe(2);
    const v = sim.view;
    expect(v.phase).toBe('restore');
    expect(v.running).toBe(1);
    expect(v.switchedOut).toBe(0);
    expect(v.cpu).toEqual({ pc: 0x2000, regs: { EAX: 10, EBX: 20 } });
    const check = v.restoreCheck!;
    expect(check.pid).toBe('B');
    expect(check.correct).toBe(true);
    expect(check.complete).toBe(true);
    expect(check.fields.map((f) => [f.field, f.expected, f.actual, f.source])).toEqual([
      [PC_FIELD, 0x2000, 0x2000, 'initial-pcb'],
      ['EAX', 10, 10, 'initial-pcb'],
      ['EBX', 20, 20, 'initial-pcb'],
    ]);
    expect(v.processes.map((p) => p.state)).toEqual(['ready', 'running']);
  });

  it('漏选 PC：保存判错并指出少了 PC，恢复 A 时 PC 变成旧值', () => {
    const sim = new ContextSwitchSim(mustParse(BASE));
    sim.advance();
    const r = sim.submitSave(['EAX', 'EBX']);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.correct).toBe(false);
    expect(r.value.missed).toEqual([PC_FIELD]);
    expect(r.value.extra).toEqual([]);
    expect(r.value.details[0].note).toMatch(/PC 未保存/);

    sim.advance(); // 第 3 步：保存 B
    expect(sim.view.phase).toBe('save');
    expect(sim.view.running).toBe(1);
    sim.submitSave([PC_FIELD, 'EAX', 'EBX']);
    expect(sim.position).toBe(4);
    const check = sim.view.restoreCheck!;
    expect(check.pid).toBe('A');
    expect(check.correct).toBe(false);
    expect(check.mismatches.map((f) => f.field)).toEqual([PC_FIELD]);
    const pc = check.mismatches[0];
    expect(pc.expected).toBe(0x1001);
    expect(pc.actual).toBe(0x1000);
    expect(pc.source).toBe('initial-pcb');
    expect(pc.note).toMatch(/漏保存了 PC/);
  });

  it('漏选寄存器：值恰好没变时标为「陈旧」，并指出是哪个寄存器没保存', () => {
    const sim = new ContextSwitchSim(mustParse(BASE));
    sim.advance();
    const r = sim.submitSave([PC_FIELD, 'EAX']);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.missed).toEqual(['EBX']);
    expect(r.value.details[0].note).toMatch(/寄存器 EBX 未保存/);

    sim.advance();
    sim.submitSave([PC_FIELD, 'EAX', 'EBX']);
    const check = sim.view.restoreCheck!;
    expect(check.correct).toBe(true);
    expect(check.complete).toBe(false);
    expect(check.stale.map((f) => f.field)).toEqual(['EBX']);
    expect(check.stale[0].note).toMatch(/第 1 步切出时没有保存 EBX/);
  });

  it('寄存器在时间片里被改写时，漏保存会直接导致恢复出错', () => {
    const params = mustParse({
      ...BASE,
      processes: [
        { ...BASE.processes[0], work: [{ regs: { EAX: 0x100 } }] },
        BASE.processes[1],
      ],
    });
    const sim = new ContextSwitchSim(params);
    sim.advance();
    expect(sim.view.cpu.regs.EAX).toBe(0x100);
    sim.submitSave([PC_FIELD, 'EBX']); // 漏 EAX
    sim.advance();
    sim.submitSave([PC_FIELD, 'EAX', 'EBX']);
    const check = sim.view.restoreCheck!;
    expect(check.correct).toBe(false);
    expect(check.mismatches.map((f) => [f.field, f.expected, f.actual])).toEqual([['EAX', 0x100, 1]]);
  });

  it('多选干扰项判错，并说明它不属于 CPU 上下文', () => {
    const params = mustParse({ ...BASE, distractors: ['内存内容'] });
    const sim = new ContextSwitchSim(params);
    sim.advance();
    const r = sim.submitSave([PC_FIELD, 'EAX', 'EBX', '内存内容']);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.correct).toBe(false);
    expect(r.value.extra).toEqual(['内存内容']);
    expect(r.value.missed).toEqual([]);
    expect(r.value.details[0].note).toMatch(/不属于 CPU 上下文/);
  });

  it('提交未知字段报错并停在当前步', () => {
    const sim = new ContextSwitchSim(mustParse(BASE));
    sim.advance();
    const r = sim.submitSave([PC_FIELD, 'ECX']);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/未知的字段「ECX」/);
    expect(sim.position).toBe(1);
  });

  it('跑完整条时间线：最后一步是完成态，收集到两次切换的判定', () => {
    const sim = runTo(mustParse(BASE), 5);
    expect(sim.view.phase).toBe('done');
    expect(sim.view.running).toBe(0);
    expect(sim.view.processes[0].logical.pc).toBe(0x1002);
    const records = sim.checks;
    expect(records).toHaveLength(2);
    expect(records.map((r) => r.switchIndex)).toEqual([1, 2]);
    expect(records.every((r) => r.save?.correct === true && r.restore?.correct === true)).toBe(true);
    expect(collectChecks(sim.views, 2)).toHaveLength(1);
  });

  it('跳到未作答的恢复步时按「完整保存」自动推演，并标明 auto', () => {
    const sim = new ContextSwitchSim(mustParse(BASE));
    const r = sim.goto(2);
    expect(r.ok).toBe(true);
    expect(sim.view.saveCheck?.auto).toBe(true);
    expect(sim.view.saveCheck?.correct).toBe(true);
    expect(sim.view.restoreCheck?.correct).toBe(true);
    // 回到保存步时自动补全的答案不算学生作答
    expect(sim.selectionAt(1)).toBeNull();
  });

  it('上一步 / 重置 / 越界跳步', () => {
    const sim = runTo(mustParse(BASE), 4);
    expect(sim.stepBack()).toBe(true);
    expect(sim.position).toBe(3);
    expect(sim.view.phase).toBe('save');
    expect(sim.selectionAt(3)).toEqual([PC_FIELD, 'EAX', 'EBX']);
    expect(sim.stepBack()).toBe(true);
    expect(sim.stepBack()).toBe(true);
    expect(sim.position).toBe(1);
    expect(sim.stepBack()).toBe(true);
    expect(sim.stepBack()).toBe(false);

    const over = sim.goto(9);
    expect(over.ok).toBe(false);
    if (!over.ok) expect(over.error).toMatch(/越界：有效范围是 0–5/);
    expect(sim.goto(-1).ok).toBe(false);
    expect(sim.position).toBe(0);

    sim.reset();
    expect(sim.position).toBe(0);
    expect(sim.selectionAt(1)).toBeNull();
  });

  it('保存步不能直接「继续」', () => {
    const sim = new ContextSwitchSim(mustParse(BASE));
    sim.advance();
    const r = sim.advance();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/先选择要保存的状态/);
    expect(sim.position).toBe(1);
  });
});

describe('非法状态报错并停在当前步', () => {
  it('调度一个阻塞进程：提交保存时报错，位置不变', () => {
    const params = mustParse({
      ...BASE,
      processes: [BASE.processes[0], { ...BASE.processes[1], state: 'blocked' }],
      schedule: [0, 1],
    });
    const sim = new ContextSwitchSim(params);
    sim.advance();
    const r = sim.submitSave([PC_FIELD, 'EAX', 'EBX']);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/阻塞态/);
    expect(sim.position).toBe(1);
    // 出错的那一步进不去；时间线在出错处中断，后面的步骤不可达
    const jump = sim.goto(2);
    expect(jump.ok).toBe(false);
    if (!jump.ok) expect(jump.error).toMatch(/第 2 步进不去：.*阻塞态/);
    expect(sim.goto(3).ok).toBe(false);
  });

  it('PC 递增后超出位宽：报错并停在当前步', () => {
    const params = mustParse({
      processes: [{ pid: 'A', pc: 0xffffffff, regs: {}, state: 'running' }],
      schedule: [0],
    });
    const sim = new ContextSwitchSim(params);
    const r = sim.advance();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/超出 32 位无符号范围/);
    expect(sim.position).toBe(0);
    expect(sim.view.phase).toBe('init');
  });

  it('buildTimeline 对未作答的切换按完整保存推演，答案由算法给出', () => {
    const params = mustParse(BASE);
    const views = buildTimeline(params, []);
    expect(views).toHaveLength(6);
    expect(views.map((v) => v.phase)).toEqual(['init', 'save', 'restore', 'save', 'restore', 'done']);
    expect(views[2].saveCheck?.auto).toBe(true);
    expect(views[4].restoreCheck?.complete).toBe(true);
  });
});
