/**
 * 4.2 选择 / 循环语句的机器级表示：基本块、分支方向、迭代次数、变量变化。
 *
 * 全部结论都由**真实执行轨迹**算出：
 * - 基本块：静态分析（首条可执行行、跳转目标、终止指令之后的一行）；
 * - 分支方向 / 执行次数 / 迭代次数 / 变量变化：把程序在 ia32 的 Machine 上跑完，
 *   再统计每一步的真实轨迹，组件里不写死任何答案。
 *
 * 迭代次数的定义（界面必须写清）：
 * - 回边 = 目标行下标 ≤ 自身行下标的跳转；
 * - 迭代次数 = **回边所在基本块的执行次数**（回边在循环体末尾时即循环体执行轮数）。
 */

import { REG32, formatHex, type Flags, type Reg32 } from './ia32';
import {
  CallMachine,
  LabParamError,
  analyzeProgram,
  isEntryStepKind,
  parseCallStackParams,
  type CallStep,
  type MemorySpec,
  type ProgramImage,
} from './callStack';

export { LabParamError };

export interface ControlFlowParams {
  program: string[];
  registers?: Partial<Record<Reg32, number>>;
  memory?: MemorySpec;
}

/** 校验并规范化 params；不合法直接抛 LabParamError */
export function parseControlFlowParams(raw: Record<string, unknown>): ControlFlowParams {
  if (raw.abi !== undefined) {
    throw new LabParamError('control-flow 实验不接受 params.abi（过程调用约定属于 call-stack 实验）');
  }
  const parsed = parseCallStackParams({ ...raw, abi: 'ia32' });
  return { program: parsed.program, registers: parsed.registers, memory: parsed.memory };
}

/* ------------------------------------------------------------------ */
/* 基本块（静态）                                                      */
/* ------------------------------------------------------------------ */

export type TerminatorKind = 'jmp' | 'jcc' | 'ret' | 'fallthrough' | 'end';

export interface BlockTerminator {
  kind: TerminatorKind;
  line: number;
  text: string;
  target: number | null;
}

export interface BasicBlock {
  id: number;
  /** 块内可执行行下标（升序） */
  lines: number[];
  start: number;
  end: number;
  terminator: BlockTerminator;
  /** 后继块 id（ret 的返回目标由运行时决定，这里为空） */
  successors: number[];
  /** 动态执行次数（由真实轨迹统计） */
  executions: number;
}

function isTerminator(image: ProgramImage, line: number): boolean {
  const ln = image.lines[line];
  return ln.isJump || ln.isCondJump || ln.role === 'ret';
}

export function buildBlocks(image: ProgramImage): { blocks: BasicBlock[]; blockOfLine: number[] } {
  const executableLines = image.lines.filter((l) => image.executable[l.index]).map((l) => l.index);
  const leaders = new Set<number>();
  if (executableLines.length > 0) leaders.add(executableLines[0]);
  for (const i of executableLines) {
    const ln = image.lines[i];
    if (ln.target !== null) leaders.add(ln.target);
    if (isTerminator(image, i)) {
      const next = image.nextExecutable(i + 1);
      if (next < image.lines.length) leaders.add(next);
    }
  }

  const raw: number[][] = [];
  let current: number[] = [];
  for (const i of executableLines) {
    if (leaders.has(i) && current.length > 0) {
      raw.push(current);
      current = [];
    }
    current.push(i);
    if (isTerminator(image, i)) {
      raw.push(current);
      current = [];
    }
  }
  if (current.length > 0) raw.push(current);

  const blocks: BasicBlock[] = raw.map((lines, id) => {
    const last = lines[lines.length - 1];
    const ln = image.lines[last];
    let terminator: BlockTerminator;
    if (ln.isJump) {
      terminator = { kind: 'jmp', line: last, text: ln.raw, target: ln.target };
    } else if (ln.isCondJump) {
      terminator = { kind: 'jcc', line: last, text: ln.raw, target: ln.target };
    } else if (ln.role === 'ret') {
      terminator = { kind: 'ret', line: last, text: ln.raw, target: null };
    } else {
      const next = image.nextExecutable(last + 1);
      terminator =
        next < image.lines.length
          ? { kind: 'fallthrough', line: last, text: ln.raw, target: next }
          : { kind: 'end', line: last, text: ln.raw, target: null };
    }
    return { id, lines, start: lines[0], end: last, terminator, successors: [], executions: 0 };
  });

  const blockOfLine = new Array<number>(image.lines.length).fill(-1);
  for (const b of blocks) for (const line of b.lines) blockOfLine[line] = b.id;

  for (const b of blocks) {
    const t = b.terminator;
    const succ: number[] = [];
    const add = (line: number | null): void => {
      if (line === null) return;
      const id = blockOfLine[line];
      if (id >= 0 && !succ.includes(id)) succ.push(id);
    };
    if (t.kind === 'jmp') add(t.target);
    else if (t.kind === 'jcc') {
      add(t.target);
      add(image.nextExecutable(t.line + 1));
    } else if (t.kind === 'fallthrough') add(t.target);
    b.successors = succ;
  }

  return { blocks, blockOfLine };
}

/* ------------------------------------------------------------------ */
/* 动态统计                                                            */
/* ------------------------------------------------------------------ */

export interface BranchEvent {
  stepIndex: number;
  flags: Flags;
  taken: boolean;
  /** 跳转目标行下标（未跳转时为顺序执行的下一行） */
  nextLine: number;
}

export interface BranchRecord {
  line: number;
  text: string;
  mnemonic: string;
  conditional: boolean;
  target: number;
  isBackEdge: boolean;
  taken: number;
  notTaken: number;
  events: BranchEvent[];
}

export interface LoopRecord {
  /** 回边所在行下标 */
  backEdgeLine: number;
  targetLine: number;
  sourceBlock: number;
  headerBlock: number;
  /** 回边目标到回边源之间的基本块 */
  bodyBlocks: number[];
  /** 迭代次数 = 回边源所在基本块的执行次数 */
  iterations: number;
  backEdgeTaken: number;
  headerExecutions: number;
}

export interface VariableChange {
  stepIndex: number;
  line: number;
  text: string;
  before: number;
  after: number;
}

export interface VariableTrack {
  key: string;
  label: string;
  kind: 'reg' | 'mem';
  reg?: Reg32;
  addr?: number;
  /** 位宽（字节） */
  size: number;
  initial: number;
  final: number;
  changes: VariableChange[];
}

export interface ControlFlowReport {
  params: ControlFlowParams;
  image: ProgramImage;
  blocks: BasicBlock[];
  blockOfLine: number[];
  branches: BranchRecord[];
  loops: LoopRecord[];
  variables: VariableTrack[];
  /** 每行被进入的次数（call / ret / leave 展开只算第一步） */
  lineExecutions: number[];
  steps: CallStep[];
  totalSteps: number;
  /** 程序是否正常执行到末尾 */
  completed: boolean;
  error: string | null;
  warnings: string[];
}

function readInitial(
  machine: CallMachine,
  kind: 'reg' | 'mem',
  reg: Reg32 | undefined,
  addr: number | undefined,
  size: number,
  fallback: number,
): number {
  const state = machine.initialState;
  if (kind === 'reg' && reg) return state.regs[reg] >>> 0;
  if (kind === 'mem' && addr !== undefined) {
    const start = state.memoryBase;
    if (addr < start || addr + size > start + state.memory.length) return fallback;
    let value = 0;
    for (let i = size - 1; i >= 0; i -= 1) value = (value << 8) | state.memory[addr - start + i];
    return value >>> 0;
  }
  return fallback;
}

function readFinal(
  machine: CallMachine,
  kind: 'reg' | 'mem',
  reg: Reg32 | undefined,
  addr: number | undefined,
  size: number,
  fallback: number,
): number {
  const state = machine.currentState;
  if (kind === 'reg' && reg) return state.regs[reg] >>> 0;
  if (kind === 'mem' && addr !== undefined) {
    const start = state.memoryBase;
    if (addr < start || addr + size > start + state.memory.length) return fallback;
    let value = 0;
    for (let i = size - 1; i >= 0; i -= 1) value = (value << 8) | state.memory[addr - start + i];
    return value >>> 0;
  }
  return fallback;
}

/** 跑完整个程序并给出全部统计；出错时停在出错那一步，不截断 */
export function analyzeControlFlow(
  params: ControlFlowParams,
  options: { maxSteps?: number } = {},
): ControlFlowReport {
  const maxSteps = options.maxSteps ?? 2000;
  const image = analyzeProgram(params.program);
  let machine: CallMachine;
  try {
    machine = new CallMachine({ ...params, abi: 'ia32' }, { maxSteps });
  } catch (error) {
    if (error instanceof LabParamError) throw error;
    throw new LabParamError(`初始状态不合法：${error instanceof Error ? error.message : String(error)}`);
  }

  const steps: CallStep[] = [];
  // 由 CallMachine 自己负责步数上限：超限时它会报错并停止，这里就能拿到错误信息
  for (;;) {
    const step = machine.step();
    if (step === null) break;
    steps.push(step);
  }

  const { blocks, blockOfLine } = buildBlocks(image);

  const lineExecutions = new Array<number>(image.lines.length).fill(0);
  for (const s of steps) {
    if (isEntryStepKind(s.kind)) lineExecutions[s.line] += 1;
  }
  for (const b of blocks) b.executions = lineExecutions[b.start];

  const branches: BranchRecord[] = [];
  for (const ln of image.lines) {
    if (!image.executable[ln.index]) continue;
    if (!ln.isJump && !ln.isCondJump) continue;
    const target = ln.target ?? -1;
    branches.push({
      line: ln.index,
      text: ln.raw,
      mnemonic: ln.mnemonic ?? '',
      conditional: ln.isCondJump,
      target,
      isBackEdge: target >= 0 && target <= ln.index,
      taken: 0,
      notTaken: 0,
      events: [],
    });
  }
  const branchByLine = new Map<number, BranchRecord>(branches.map((b) => [b.line, b]));
  for (const s of steps) {
    if (s.kind !== 'other') continue;
    const record = branchByLine.get(s.line);
    if (!record) continue;
    const fallthrough = image.nextExecutable(s.line + 1);
    const taken = record.conditional ? s.nextLine !== fallthrough : true;
    if (taken) record.taken += 1;
    else record.notTaken += 1;
    record.events.push({
      stepIndex: s.index,
      flags: s.trace.flagsBefore,
      taken,
      nextLine: s.nextLine,
    });
  }

  const loops: LoopRecord[] = [];
  for (const b of branches) {
    if (!b.isBackEdge) continue;
    const sourceBlock = blockOfLine[b.line];
    const headerBlock = blockOfLine[b.target];
    const bodyBlocks = blocks
      .filter((blk) => blk.start >= b.target && blk.end <= b.line)
      .map((blk) => blk.id);
    loops.push({
      backEdgeLine: b.line,
      targetLine: b.target,
      sourceBlock,
      headerBlock,
      bodyBlocks,
      iterations: sourceBlock >= 0 ? blocks[sourceBlock].executions : 0,
      backEdgeTaken: b.taken,
      headerExecutions: headerBlock >= 0 ? blocks[headerBlock].executions : 0,
    });
  }

  const tracks = new Map<string, VariableTrack>();
  for (const s of steps) {
    for (const w of s.trace.writes) {
      if (w.before === w.after) continue;
      if (w.kind === 'reg' && w.reg) {
        const key = `reg:${w.reg}`;
        const existing = tracks.get(key);
        const track: VariableTrack = existing ?? {
          key,
          label: w.reg,
          kind: 'reg',
          reg: w.reg,
          size: w.size,
          initial: readInitial(machine, 'reg', w.reg, undefined, w.size, w.before),
          final: 0,
          changes: [],
        };
        track.changes.push({ stepIndex: s.index, line: s.line, text: s.executed, before: w.before, after: w.after });
        tracks.set(key, track);
      } else if (w.kind === 'mem' && w.addr !== undefined) {
        const key = `mem:${w.addr.toString(16)}`;
        const existing = tracks.get(key);
        const track: VariableTrack = existing ?? {
          key,
          label: `M[${formatHex(w.addr)}]`,
          kind: 'mem',
          addr: w.addr,
          size: w.size,
          initial: readInitial(machine, 'mem', undefined, w.addr, w.size, w.before),
          final: 0,
          changes: [],
        };
        track.changes.push({ stepIndex: s.index, line: s.line, text: s.executed, before: w.before, after: w.after });
        tracks.set(key, track);
      }
    }
  }
  const variables = [...tracks.values()];
  for (const t of variables) {
    t.final = readFinal(machine, t.kind, t.reg, t.addr, t.size, t.changes[t.changes.length - 1].after);
  }
  variables.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'reg' ? -1 : 1;
    if (a.kind === 'reg') return REG32.indexOf(a.reg as Reg32) - REG32.indexOf(b.reg as Reg32);
    return (a.addr ?? 0) - (b.addr ?? 0);
  });

  return {
    params,
    image,
    blocks,
    blockOfLine,
    branches,
    loops,
    variables,
    lineExecutions,
    steps,
    totalSteps: steps.length,
    completed: machine.error === null && machine.halted,
    error: machine.error,
    warnings: [...machine.warnings],
  };
}

/** 某一步是否是分支，以及它跳没跳（供界面逐步显示） */
export function stepBranch(image: ProgramImage, step: CallStep): { taken: boolean; target: number } | null {
  if (step.kind !== 'other') return null;
  const ln = image.lines[step.line];
  if (!ln || (!ln.isJump && !ln.isCondJump)) return null;
  const fallthrough = image.nextExecutable(step.line + 1);
  return { taken: ln.isJump ? true : step.nextLine !== fallthrough, target: ln.target ?? -1 };
}
