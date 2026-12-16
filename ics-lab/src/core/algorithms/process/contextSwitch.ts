/**
 * 8.1 进程的上下文切换（真实模拟，判定全部由本模块给出）。
 *
 * 模型（教学假设，界面会原样写出来）：
 * - CPU 只有一套物理寄存器：PC + params 里出现过的全部寄存器名（各进程 regs 的并集）。
 * - 每个进程有「逻辑上下文」（它自己的 PC 与 regs）和「PCB 上下文区」。
 *   PCB 上下文区初值 = params 给的 pc / regs，表示上一次切换时已经保存好的内容。
 * - schedule[k] 表示第 k 个时间片由哪个进程占用 CPU。每片执行 quantum 条指令（PC += quantum），
 *   并按该进程 work[k] 写自己的寄存器（work 可选，缺省寄存器不变）。
 * - 一次切换分两步：
 *   ① 保存：学生选择字段，CPU 当前值写入 PCB[当前进程]；
 *   ② 恢复：把 PCB[下一进程] 里已有的字段装入 CPU，PCB 里没有的字段保留上一个进程留下的值。
 * - 保存阶段判「漏选 / 多选」；恢复阶段逐字段比对「逻辑上下文」与「恢复后的 CPU」。
 * - 非法输入（schedule 越界、PC 越界、调度阻塞进程等）一律报错并停在当前步，不截断、不兜底。
 *
 * 纯 TS，无 React、无 DOM。
 */

export type ProcessState = 'running' | 'ready' | 'blocked';

export const PROCESS_STATES: ProcessState[] = ['running', 'ready', 'blocked'];

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

/** PC 在字段集合里的名字 */
export const PC_FIELD = 'PC';

export interface ProcessWork {
  /** 这一次占用 CPU 时写入的寄存器（必须是该进程自己的寄存器） */
  regs?: Record<string, number>;
}

export interface ProcessSpec {
  pid: string;
  /** 显示名，缺省用 pid */
  name?: string;
  pc: number;
  regs: Record<string, number>;
  state: ProcessState;
  /** 可选：按占用 CPU 的次序给出每次的寄存器写入 */
  work?: ProcessWork[];
}

export interface ContextSwitchParams {
  processes: ProcessSpec[];
  schedule: number[];
  /** 每个时间片执行的指令条数，缺省 1 */
  quantum: number;
  /** 位宽，缺省 32 */
  bits: 32 | 64;
  /** 候选里不该保存的字段名（干扰项），缺省为空 */
  distractors: string[];
}

/* ------------------------------------------------------------------ */
/* 参数校验                                                            */
/* ------------------------------------------------------------------ */

export function maxValue(bits: 32 | 64): number {
  return bits === 64 ? Number.MAX_SAFE_INTEGER : 0xffffffff;
}

function maxText(bits: 32 | 64): string {
  return bits === 64 ? '2^53 − 1（安全整数上限）' : '0xFFFFFFFF';
}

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

function isValue(value: unknown, bits: 32 | 64): value is number {
  if (typeof value !== 'number' || !Number.isInteger(value)) return false;
  return value >= 0 && value <= maxValue(bits);
}

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

export function parseContextSwitchParams(raw: unknown): Result<ContextSwitchParams> {
  if (!isRecord(raw)) return fail('params 必须是对象');

  let bits: 32 | 64 = 32;
  if (raw.bits !== undefined) {
    if (raw.bits !== 32 && raw.bits !== 64) return fail('params.bits 只能是 32 或 64');
    bits = raw.bits;
  }

  let quantum = 1;
  if (raw.quantum !== undefined) {
    const q = raw.quantum;
    if (typeof q !== 'number' || !Number.isInteger(q) || q < 1) {
      return fail('params.quantum 必须是 ≥ 1 的整数（每个时间片执行的指令条数）');
    }
    quantum = q;
  }

  const processesRaw = raw.processes;
  if (!Array.isArray(processesRaw) || processesRaw.length === 0) {
    return fail('params.processes 必须是非空数组');
  }

  const processes: ProcessSpec[] = [];
  const pids = new Set<string>();
  const regNameSet = new Set<string>();

  for (let i = 0; i < processesRaw.length; i += 1) {
    const p = processesRaw[i];
    const at = `params.processes[${i}]`;
    if (!isRecord(p)) return fail(`${at} 必须是对象`);

    if (typeof p.pid !== 'string' || p.pid.trim() === '') return fail(`${at}.pid 必须是非空字符串`);
    const pid = p.pid;
    if (pids.has(pid)) return fail(`${at}.pid「${pid}」与前面的进程重复`);
    pids.add(pid);

    let name: string | undefined;
    if (p.name !== undefined) {
      if (typeof p.name !== 'string' || p.name.trim() === '') return fail(`${at}.name 必须是非空字符串`);
      name = p.name;
    }

    if (!isValue(p.pc, bits)) {
      return fail(`${at}.pc 必须是 0 到 ${maxText(bits)} 之间的整数，收到 ${describe(p.pc)}`);
    }

    if (!isRecord(p.regs)) return fail(`${at}.regs 必须是「寄存器名 → 数值」的对象`);
    const regs: Record<string, number> = {};
    for (const [regName, value] of Object.entries(p.regs)) {
      if (regName.trim() === '') return fail(`${at}.regs 里有空的寄存器名`);
      if (regName === PC_FIELD) return fail(`${at}.regs 不能用保留名「PC」，PC 请写在 ${at}.pc`);
      if (!isValue(value, bits)) {
        return fail(`${at}.regs.${regName} 必须是 0 到 ${maxText(bits)} 之间的整数，收到 ${describe(value)}`);
      }
      regs[regName] = value;
      regNameSet.add(regName);
    }

    if (p.state !== 'running' && p.state !== 'ready' && p.state !== 'blocked') {
      return fail(`${at}.state 只能是 'running' | 'ready' | 'blocked'，收到 ${describe(p.state)}`);
    }

    let work: ProcessWork[] | undefined;
    if (p.work !== undefined) {
      if (!Array.isArray(p.work)) return fail(`${at}.work 必须是数组`);
      work = [];
      for (let k = 0; k < p.work.length; k += 1) {
        const w = p.work[k];
        const wat = `${at}.work[${k}]`;
        if (!isRecord(w)) return fail(`${wat} 必须是对象`);
        if (w.regs === undefined) {
          work.push({});
          continue;
        }
        if (!isRecord(w.regs)) return fail(`${wat}.regs 必须是对象`);
        const wr: Record<string, number> = {};
        for (const [regName, value] of Object.entries(w.regs)) {
          if (!(regName in regs)) return fail(`${wat}.regs.${regName} 不在 ${at}.regs 里`);
          if (!isValue(value, bits)) {
            return fail(`${wat}.regs.${regName} 必须是 0 到 ${maxText(bits)} 之间的整数，收到 ${describe(value)}`);
          }
          wr[regName] = value;
        }
        work.push({ regs: wr });
      }
    }

    processes.push({ pid, name, pc: p.pc, regs, state: p.state, work });
  }

  const scheduleRaw = raw.schedule;
  if (!Array.isArray(scheduleRaw) || scheduleRaw.length === 0) {
    return fail('params.schedule 必须是非空数组');
  }
  const schedule: number[] = [];
  for (let i = 0; i < scheduleRaw.length; i += 1) {
    const v = scheduleRaw[i];
    if (typeof v !== 'number' || !Number.isInteger(v)) {
      return fail(`params.schedule[${i}] 必须是整数，收到 ${describe(v)}`);
    }
    if (v < 0 || v >= processes.length) {
      return fail(
        `params.schedule[${i}] = ${v} 越界：processes 只有 ${processes.length} 个（下标 0–${processes.length - 1}）`,
      );
    }
    if (i > 0 && schedule[i - 1] === v) {
      return fail(`params.schedule[${i}] = ${v} 与前一项相同：切换到正在运行的进程没有意义`);
    }
    schedule.push(v);
  }

  const running = processes
    .map((p, i) => (p.state === 'running' ? i : -1))
    .filter((i) => i >= 0);
  if (running.length !== 1) {
    return fail(
      `params.processes 中必须恰有一个 state 为 'running' 的进程作为初始运行进程，当前有 ${running.length} 个`,
    );
  }
  if (running[0] !== schedule[0]) {
    return fail(
      `params.schedule[0] = ${schedule[0]} 指向进程「${processes[schedule[0]].pid}」，但它的 state 是 ` +
        `'${processes[schedule[0]].state}'；初始运行进程应是「${processes[running[0]].pid}」`,
    );
  }

  let distractors: string[] = [];
  if (raw.distractors !== undefined) {
    if (!Array.isArray(raw.distractors)) return fail('params.distractors 必须是字符串数组');
    for (const d of raw.distractors) {
      if (typeof d !== 'string' || d.trim() === '') return fail('params.distractors 的元素必须是非空字符串');
      if (d === PC_FIELD || regNameSet.has(d)) {
        return fail(`params.distractors 里的「${d}」与 PC 或某个寄存器重名`);
      }
      if (!distractors.includes(d)) distractors.push(d);
    }
  }

  return { ok: true, value: { processes, schedule, quantum, bits, distractors } };
}

/* ------------------------------------------------------------------ */
/* 字段                                                                */
/* ------------------------------------------------------------------ */

export type FieldKind = 'pc' | 'reg' | 'other';

export interface FieldInfo {
  id: string;
  kind: FieldKind;
  /** 界面上显示的名字；不泄露「该不该保存」 */
  label: string;
}

/** CPU 寄存器文件里的寄存器名（各进程 regs 的并集，按首次出现排序） */
export function registerNames(params: ContextSwitchParams): string[] {
  const names: string[] = [];
  for (const p of params.processes) {
    for (const r of Object.keys(p.regs)) if (!names.includes(r)) names.push(r);
  }
  return names;
}

/** 学生可选的字段：PC + 全部寄存器 + 干扰项 */
export function candidateFields(params: ContextSwitchParams): FieldInfo[] {
  const fields: FieldInfo[] = [{ id: PC_FIELD, kind: 'pc', label: 'PC（程序计数器）' }];
  for (const r of registerNames(params)) fields.push({ id: r, kind: 'reg', label: `寄存器 ${r}` });
  for (const d of params.distractors) fields.push({ id: d, kind: 'other', label: d });
  return fields;
}

/** 某个进程的上下文 = PC + 它自己的寄存器 */
export function contextFieldIds(params: ContextSwitchParams, index: number): string[] {
  return [PC_FIELD, ...Object.keys(params.processes[index].regs)];
}

export function formatValue(value: number, bits: 32 | 64): string {
  return `0x${value.toString(16).toUpperCase().padStart(bits / 4, '0')}`;
}

/* ------------------------------------------------------------------ */
/* 时间线                                                              */
/* ------------------------------------------------------------------ */

export interface CpuView {
  pc: number;
  regs: Record<string, number>;
}

export interface ProcessView {
  index: number;
  pid: string;
  name: string;
  state: ProcessState;
  /** 该进程自己的（正确的）上下文 */
  logical: { pc: number; regs: Record<string, number> };
  /** PCB 上下文区里实际存的内容 */
  pcb: { pc: number; regs: Record<string, number> };
  /** 字段 → 最近一次保存发生在第几步；null 表示仍是初始 PCB 的值 */
  savedAt: Record<string, number | null>;
  /** 已经占用过 CPU 几次 */
  occupations: number;
  lastSwitchOutStep: number | null;
  lastSwitchOutSelected: string[] | null;
}

export interface SaveDetail {
  field: string;
  verdict: 'missed' | 'extra';
  note: string;
}

export interface SaveCheck {
  step: number;
  process: number;
  pid: string;
  required: string[];
  selected: string[];
  missed: string[];
  extra: string[];
  correct: boolean;
  /** 跳步时由引擎自动补全（学生未作答） */
  auto: boolean;
  details: SaveDetail[];
}

export type FieldSource = 'saved' | 'initial-pcb' | 'leaked';

export interface FieldCheck {
  field: string;
  kind: 'pc' | 'reg';
  expected: number;
  actual: number;
  source: FieldSource;
  savedAtStep: number | null;
  ok: boolean;
  /** 值对，但该字段在上次切出时没有被重新保存 */
  stale: boolean;
  note: string;
}

export interface RestoreCheck {
  step: number;
  process: number;
  pid: string;
  fields: FieldCheck[];
  mismatches: FieldCheck[];
  stale: FieldCheck[];
  /** 所有字段的值都正确 */
  correct: boolean;
  /** 值正确，且没有陈旧字段 */
  complete: boolean;
}

export type Phase = 'init' | 'save' | 'restore' | 'done';

export interface StepView {
  step: number;
  phase: Phase;
  /** 当前时间片在 schedule 里的下标 */
  slice: number;
  /** 当前占用 CPU 的进程下标 */
  running: number;
  /** restore 阶段：刚被切出的进程下标 */
  switchedOut: number | null;
  sliceNote: string | null;
  cpu: CpuView;
  processes: ProcessView[];
  saveCheck: SaveCheck | null;
  restoreCheck: RestoreCheck | null;
  /** 这一步进不去时给出的原因 */
  error: string | null;
}

function cloneProcess(p: ProcessView): ProcessView {
  return {
    ...p,
    logical: { pc: p.logical.pc, regs: { ...p.logical.regs } },
    pcb: { pc: p.pcb.pc, regs: { ...p.pcb.regs } },
    savedAt: { ...p.savedAt },
    lastSwitchOutSelected: p.lastSwitchOutSelected ? p.lastSwitchOutSelected.slice() : null,
  };
}

function runSlice(
  params: ContextSwitchParams,
  proc: ProcessView,
  cpu: CpuView,
): { ok: true; note: string } | { ok: false; error: string } {
  const spec = params.processes[proc.index];
  const before = cpu.pc;
  const max = maxValue(params.bits);
  if (proc.logical.pc + params.quantum > max || cpu.pc + params.quantum > max) {
    return {
      ok: false,
      error:
        `进程「${proc.pid}」的 PC 递增 ${params.quantum} 后会超出 ${params.bits} 位无符号范围` +
        `（当前 ${formatValue(cpu.pc, params.bits)}）`,
    };
  }
  proc.logical.pc += params.quantum;
  cpu.pc += params.quantum;

  const work = spec.work?.[proc.occupations];
  const written: string[] = [];
  if (work?.regs) {
    for (const [regName, value] of Object.entries(work.regs)) {
      proc.logical.regs[regName] = value;
      if (regName in cpu.regs) cpu.regs[regName] = value;
      written.push(`${regName} = ${formatValue(value, params.bits)}`);
    }
  }
  proc.occupations += 1;

  let note =
    `进程「${proc.pid}」执行 ${params.quantum} 条指令：PC ${formatValue(before, params.bits)} → ` +
    `${formatValue(cpu.pc, params.bits)}（十进制 ${before} → ${cpu.pc}）`;
  if (written.length > 0) note += `；写入 ${written.join('、')}`;
  return { ok: true, note };
}

function judgeSave(
  params: ContextSwitchParams,
  index: number,
  step: number,
  required: string[],
  selected: string[],
  auto: boolean,
): SaveCheck {
  const proc = params.processes[index];
  const sel = [...new Set(selected)];
  const missed = required.filter((f) => !sel.includes(f));
  const extra = sel.filter((f) => !required.includes(f));
  const regNames = registerNames(params);

  const details: SaveDetail[] = [];
  for (const f of missed) {
    details.push({
      field: f,
      verdict: 'missed',
      note:
        f === PC_FIELD
          ? `PC 未保存：PCB 里仍是旧值，「${proc.pid}」再次被调度时 CPU 会带着别的进程留下的 PC 去取指`
          : `寄存器 ${f} 未保存：PCB 里仍是旧值，「${proc.pid}」再次被调度时会拿到过期的 ${f}`,
    });
  }
  for (const f of extra) {
    details.push({
      field: f,
      verdict: 'extra',
      note: regNames.includes(f)
        ? `寄存器 ${f} 不在「${proc.pid}」的上下文里（该进程没有用到它），不必保存`
        : `${f} 不属于 CPU 上下文（既不是 PC 也不是寄存器），不需要保存`,
    });
  }

  return {
    step,
    process: index,
    pid: proc.pid,
    required,
    selected: sel,
    missed,
    extra,
    correct: missed.length === 0 && extra.length === 0,
    auto,
    details,
  };
}

function applySave(proc: ProcessView, cpu: CpuView, selected: string[], step: number): void {
  for (const f of selected) {
    if (f === PC_FIELD) {
      proc.pcb.pc = cpu.pc;
      proc.savedAt[PC_FIELD] = step;
    } else if (f in proc.pcb.regs) {
      proc.pcb.regs[f] = cpu.regs[f];
      proc.savedAt[f] = step;
    }
  }
}

function loadPcb(proc: ProcessView, cpu: CpuView, regNames: string[]): void {
  cpu.pc = proc.pcb.pc;
  for (const r of regNames) {
    if (r in proc.pcb.regs) cpu.regs[r] = proc.pcb.regs[r];
  }
}

function judgeRestore(
  params: ContextSwitchParams,
  proc: ProcessView,
  cpu: CpuView,
  step: number,
): RestoreCheck {
  const fields: FieldCheck[] = [];
  for (const field of contextFieldIds(params, proc.index)) {
    const kind: 'pc' | 'reg' = field === PC_FIELD ? 'pc' : 'reg';
    const expected = field === PC_FIELD ? proc.logical.pc : proc.logical.regs[field];
    const actual = field === PC_FIELD ? cpu.pc : cpu.regs[field];
    const hasPcbSlot = field === PC_FIELD || field in proc.pcb.regs;
    const savedAtStep = proc.savedAt[field] ?? null;
    const source: FieldSource = !hasPcbSlot ? 'leaked' : savedAtStep === null ? 'initial-pcb' : 'saved';
    const ok = expected === actual;
    const stale = ok && savedAtStep === null && proc.lastSwitchOutStep !== null;

    let note: string;
    if (!ok) {
      const reason =
        source === 'leaked'
          ? 'PCB 里没有这个字段，CPU 保留了上一个进程留下的值'
          : source === 'initial-pcb'
            ? `PCB 里还是初始值（第 ${proc.lastSwitchOutStep ?? '?'} 步切出时漏保存了 ${field}）`
            : `PCB 里是第 ${savedAtStep} 步保存的值，与当前逻辑上下文不一致`;
      note =
        `恢复错误：应为 ${formatValue(expected, params.bits)}（十进制 ${expected}），` +
        `实际为 ${formatValue(actual, params.bits)}（十进制 ${actual}）；${reason}`;
    } else if (stale) {
      note = `值恰好正确，但 PCB 里仍是初始值：第 ${proc.lastSwitchOutStep} 步切出时没有保存 ${field}`;
    } else if (source === 'saved') {
      note = `由第 ${savedAtStep} 步保存，恢复正确`;
    } else {
      note = `来自初始 PCB（「${proc.pid}」此前没有被切出）`;
    }

    fields.push({ field, kind, expected, actual, source, savedAtStep, ok, stale, note });
  }

  const mismatches = fields.filter((f) => !f.ok);
  const stale = fields.filter((f) => f.stale);
  return {
    step,
    process: proc.index,
    pid: proc.pid,
    fields,
    mismatches,
    stale,
    correct: mismatches.length === 0,
    complete: mismatches.length === 0 && stale.length === 0,
  };
}

/**
 * 由 params 与学生的保存选择推演整条时间线。
 * selections[k] 是第 k 次切换（schedule[k-1] → schedule[k]）时学生选的字段；undefined 表示未作答，
 * 推演下游步骤时按「完整保存」自动补全（界面会标明 auto）。
 */
export function buildTimeline(
  params: ContextSwitchParams,
  selections: (string[] | undefined)[],
): StepView[] {
  const n = params.schedule.length;
  const regNames = registerNames(params);

  const procs: ProcessView[] = params.processes.map((p, index) => {
    const savedAt: Record<string, number | null> = { [PC_FIELD]: null };
    for (const r of Object.keys(p.regs)) savedAt[r] = null;
    return {
      index,
      pid: p.pid,
      name: p.name ?? p.pid,
      state: p.state,
      logical: { pc: p.pc, regs: { ...p.regs } },
      pcb: { pc: p.pc, regs: { ...p.regs } },
      savedAt,
      occupations: 0,
      lastSwitchOutStep: null,
      lastSwitchOutSelected: null,
    };
  });

  const cpu: CpuView = { pc: 0, regs: {} };
  for (const r of regNames) cpu.regs[r] = 0;
  loadPcb(procs[params.schedule[0]], cpu, regNames);

  const makeView = (
    step: number,
    phase: Phase,
    extra: {
      slice: number;
      running: number;
      switchedOut?: number | null;
      sliceNote?: string | null;
      saveCheck?: SaveCheck | null;
      restoreCheck?: RestoreCheck | null;
      error?: string | null;
    },
  ): StepView => ({
    step,
    phase,
    slice: extra.slice,
    running: extra.running,
    switchedOut: extra.switchedOut ?? null,
    sliceNote: extra.sliceNote ?? null,
    cpu: { pc: cpu.pc, regs: { ...cpu.regs } },
    processes: procs.map(cloneProcess),
    saveCheck: extra.saveCheck ?? null,
    restoreCheck: extra.restoreCheck ?? null,
    error: extra.error ?? null,
  });

  const views: StepView[] = [makeView(0, 'init', { slice: 0, running: params.schedule[0] })];

  for (let k = 0; k < n; k += 1) {
    const cur = params.schedule[k];
    const proc = procs[cur];
    const slice = runSlice(params, proc, cpu);
    const isLast = k === n - 1;
    const targetStep = isLast ? 2 * n - 1 : 2 * k + 1;

    if (!slice.ok) {
      views.push(makeView(targetStep, isLast ? 'done' : 'save', { slice: k, running: cur, error: slice.error }));
      return views;
    }
    if (isLast) {
      views.push(makeView(targetStep, 'done', { slice: k, running: cur, sliceNote: slice.note }));
      return views;
    }

    const saveStep = 2 * k + 1;
    views.push(makeView(saveStep, 'save', { slice: k, running: cur, sliceNote: slice.note }));

    const required = contextFieldIds(params, cur);
    const raw = selections[k + 1];
    const auto = raw === undefined;
    const selected = auto ? required.slice() : [...new Set(raw)];
    const saveCheck = judgeSave(params, cur, saveStep, required, selected, auto);

    applySave(proc, cpu, selected, saveStep);
    proc.lastSwitchOutStep = saveStep;
    proc.lastSwitchOutSelected = selected.slice();

    const nextIndex = params.schedule[k + 1];
    const nextProc = procs[nextIndex];
    if (nextProc.state === 'blocked') {
      views.push(
        makeView(2 * k + 2, 'restore', {
          slice: k + 1,
          running: nextIndex,
          switchedOut: cur,
          error: `进程「${nextProc.pid}」处于阻塞态，不能被调度；请检查 params.schedule 或该进程的 state`,
        }),
      );
      return views;
    }

    proc.state = 'ready';
    nextProc.state = 'running';
    loadPcb(nextProc, cpu, regNames);
    const restoreCheck = judgeRestore(params, nextProc, cpu, 2 * k + 2);
    views.push(
      makeView(2 * k + 2, 'restore', {
        slice: k + 1,
        running: nextIndex,
        switchedOut: cur,
        saveCheck,
        restoreCheck,
      }),
    );
  }

  return views;
}

export interface SwitchRecord {
  switchIndex: number;
  save: SaveCheck | null;
  restore: RestoreCheck | null;
}

/** 收集第 upTo 步（含）之前所有已完成的切换记录 */
export function collectChecks(views: StepView[], upTo: number): SwitchRecord[] {
  const out: SwitchRecord[] = [];
  for (const v of views) {
    if (v.step > upTo) break;
    if (v.restoreCheck) out.push({ switchIndex: v.step / 2, save: v.saveCheck, restore: v.restoreCheck });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 交互外壳                                                            */
/* ------------------------------------------------------------------ */

export class ContextSwitchSim {
  private readonly params: ContextSwitchParams;
  private selections: (string[] | undefined)[];
  private timeline: StepView[];
  private pos = 0;

  constructor(params: ContextSwitchParams) {
    this.params = params;
    this.selections = new Array(params.schedule.length);
    this.timeline = buildTimeline(params, this.selections);
  }

  get spec(): ContextSwitchParams {
    return this.params;
  }

  /** 最后一步的下标 */
  get maxStep(): number {
    return 2 * this.params.schedule.length - 1;
  }

  get position(): number {
    return this.pos;
  }

  get view(): StepView {
    return this.timeline[this.pos];
  }

  get views(): StepView[] {
    return this.timeline;
  }

  /** 某一步（必须是保存步）已记录的学生选择；没有则返回 null */
  selectionAt(step: number): string[] | null {
    if (step < 1 || step % 2 !== 1) return null;
    const s = this.selections[(step + 1) / 2];
    return s ? s.slice() : null;
  }

  get checks(): SwitchRecord[] {
    return collectChecks(this.timeline, this.pos);
  }

  /** 提交保存选择：从保存步进入恢复步 */
  submitSave(selected: string[]): Result<SaveCheck> {
    const v = this.view;
    if (v.phase !== 'save') {
      return { ok: false, error: `第 ${this.pos} 步不是「保存」步，没有待提交的选择` };
    }
    const known = new Set(candidateFields(this.params).map((f) => f.id));
    for (const f of selected) {
      if (!known.has(f)) {
        return { ok: false, error: `未知的字段「${f}」；可选字段：${[...known].join('、')}` };
      }
    }
    const switchIndex = (this.pos + 1) / 2;
    const next = this.selections.slice();
    next[switchIndex] = [...new Set(selected)];
    const timeline = buildTimeline(this.params, next);
    const target = timeline[this.pos + 1];
    if (!target) return { ok: false, error: '无法继续：时间线在前面已经中断' };
    if (target.error) return { ok: false, error: target.error };
    this.selections = next;
    this.timeline = timeline;
    this.pos += 1;
    return { ok: true, value: this.view.saveCheck as SaveCheck };
  }

  /** 进入下一步（不需要学生作答的步骤） */
  advance(): Result<StepView> {
    const v = this.view;
    if (v.phase === 'save') return { ok: false, error: '当前要先选择要保存的状态并提交' };
    if (v.phase === 'done') return { ok: false, error: '已经到最后一步' };
    const target = this.timeline[this.pos + 1];
    if (!target) return { ok: false, error: '下一步不可达：时间线在前面已经中断' };
    if (target.error) return { ok: false, error: target.error };
    this.pos += 1;
    return { ok: true, value: target };
  }

  stepBack(): boolean {
    if (this.pos === 0) return false;
    this.pos -= 1;
    return true;
  }

  goto(step: number): Result<StepView> {
    if (typeof step !== 'number' || !Number.isInteger(step) || step < 0) {
      return { ok: false, error: `步骤「${String(step)}」非法：必须是非负整数` };
    }
    if (step > this.maxStep) {
      return { ok: false, error: `步骤 ${step} 越界：有效范围是 0–${this.maxStep}` };
    }
    if (step >= this.timeline.length) {
      const last = this.timeline[this.timeline.length - 1];
      return {
        ok: false,
        error: `第 ${step} 步不可达：${last.error ?? '时间线在前面已经中断'}`,
      };
    }
    const target = this.timeline[step];
    if (target.error) return { ok: false, error: `第 ${step} 步进不去：${target.error}` };
    this.pos = step;
    return { ok: true, value: this.view };
  }

  reset(): void {
    this.selections = new Array(this.params.schedule.length);
    this.timeline = buildTimeline(this.params, this.selections);
    this.pos = 0;
  }
}
