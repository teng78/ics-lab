/**
 * 4.1 过程调用：调用 / 返回 / 栈帧的逐步追踪。
 *
 * 真实执行全部交给 `ia32.ts` 的 Machine（不修改该文件）；本文件只负责：
 * - 把 call / ret / leave 展开成 Machine 能执行的指令序列；
 * - 在外层维护栈帧模型（调用点、返回地址、帧指针、帧深度）；
 * - 给出栈槽视图，以及 AMD64 侧的调用约定对照（AMD64 侧**不逐步执行**）。
 *
 * 教学约定（界面必须写清）：
 * - 本教学机「基于 PC」，指令地址用**行下标（0 基）**表示：call 压栈的「返回地址」就是
 *   call 之后第一条可执行行的行下标，界面上同时给出十六进制与十进制；
 * - call 展开为 `pushl $返回地址` + `jmp 目标标号`（由 Machine 真实执行压栈与跳转）；
 * - ret 展开为 `leal 4(%esp), %esp` + `jmp 返回处`：leal 不改标志位、不破坏任何寄存器，
 *   等价于「弹出返回地址并把控制转移过去」；
 * - leave 展开为 `movl %ebp, %esp` + `popl %ebp`；
 * - 展开后的每一条指令都是 Machine 的一步真实执行，界面逐条显示，不合并、不伪造。
 */

import {
  Machine,
  REG32,
  formatHex,
  initialState,
  parseInstruction,
  type Flags,
  type MachineInit,
  type MachineState,
  type Reg32,
  type StepTrace,
} from './ia32';

export class LabParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LabParamError';
  }
}

export type Abi = 'ia32' | 'amd64';

export interface MemorySpec {
  base: number;
  size: number;
  bytes?: Record<string, number[]>;
}

export interface CallStackParams {
  program: string[];
  registers?: Partial<Record<Reg32, number>>;
  memory?: MemorySpec;
  abi: Abi;
}

/** 本文件插入的合成标号；用户程序不得使用 */
export const ENTRY_LABEL = '__ics_entry';
export const RET_LABEL = '__ics_ret_cont';

const LABEL_RE = /^([.\w$]+):\s*(.*)$/;

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

/** 校验并规范化 params；不合法直接抛 LabParamError，绝不静默兜底 */
export function parseCallStackParams(raw: Record<string, unknown>): CallStackParams {
  const program = raw.program;
  if (!Array.isArray(program) || program.length === 0 || program.some((l) => typeof l !== 'string')) {
    throw new LabParamError('params.program 必须是非空字符串数组（每行一条 IA-32 · AT&T 指令或一个标号）');
  }
  const abi = raw.abi;
  if (abi !== 'ia32' && abi !== 'amd64') {
    throw new LabParamError(`params.abi 必须是 'ia32' 或 'amd64'，收到「${String(abi)}」`);
  }

  let memory: MemorySpec | undefined;
  if (raw.memory !== undefined) {
    const m = raw.memory;
    if (m === null || typeof m !== 'object') {
      throw new LabParamError('params.memory 必须是对象 { base, size, bytes? }');
    }
    const spec = m as Record<string, unknown>;
    if (!isNonNegativeInt(spec.base)) {
      throw new LabParamError(`params.memory.base 必须是非负整数（字节地址），收到「${String(spec.base)}」`);
    }
    if (!isNonNegativeInt(spec.size) || spec.size === 0) {
      throw new LabParamError(`params.memory.size 必须是正整数（字节数），收到「${String(spec.size)}」`);
    }
    if (spec.bytes !== undefined) {
      if (spec.bytes === null || typeof spec.bytes !== 'object') {
        throw new LabParamError('params.memory.bytes 必须是 { 十六进制地址（不含 0x）: 字节数组 }');
      }
      for (const [addr, list] of Object.entries(spec.bytes as Record<string, unknown>)) {
        if (!/^[0-9a-fA-F]+$/.test(addr)) {
          throw new LabParamError(`params.memory.bytes 的地址「${addr}」不是十六进制（不含 0x）`);
        }
        if (!Array.isArray(list) || list.some((b) => !isNonNegativeInt(b) || b > 255)) {
          throw new LabParamError(`params.memory.bytes[${addr}] 必须是 0–255 的字节数组`);
        }
      }
    }
    memory = {
      base: spec.base as number,
      size: spec.size as number,
      bytes: spec.bytes as Record<string, number[]> | undefined,
    };
  }

  let registers: Partial<Record<Reg32, number>> | undefined;
  if (raw.registers !== undefined) {
    const r = raw.registers;
    if (r === null || typeof r !== 'object') {
      throw new LabParamError('params.registers 必须是 { 寄存器名: 数值 }');
    }
    registers = {};
    for (const [name, value] of Object.entries(r as Record<string, unknown>)) {
      const upper = name.toUpperCase();
      if (!REG32.includes(upper as Reg32)) {
        throw new LabParamError(`params.registers 里的「${name}」不是 IA-32 通用寄存器（${REG32.join(' / ')}）`);
      }
      if (!isNonNegativeInt(value) || value > 0xffffffff) {
        throw new LabParamError(`params.registers.${name} 必须是 0–0xFFFFFFFF 的整数，收到「${String(value)}」`);
      }
      registers[upper as Reg32] = value;
    }
  }

  return { program: [...(program as string[])], registers, memory, abi };
}

/* ------------------------------------------------------------------ */
/* 程序静态分析                                                        */
/* ------------------------------------------------------------------ */

export type LineRole = 'blank' | 'other' | 'call' | 'ret' | 'leave';

export interface ProgramLine {
  /** 行下标（0 基） */
  index: number;
  raw: string;
  /** 去掉注释后的整行 */
  code: string;
  /** 本行定义的标号；没有则为 null */
  label: string | null;
  /** 去掉标号与注释后的指令体；空串表示该行不可执行 */
  body: string;
  role: LineRole;
  mnemonic: string | null;
  /** jmp / jcc / call 的目标标号原文 */
  targetLabel: string | null;
  /** 解析后的目标行下标；无法解析为 null */
  target: number | null;
  isJump: boolean;
  isCondJump: boolean;
  /** 该行无法执行的原因（未实现指令、call/ret 形式错误等） */
  error: string | null;
}

export interface ProgramImage {
  lines: ProgramLine[];
  /** 标号 → 定义所在行下标（重名取第一个，与 Machine 一致） */
  labels: Map<string, number>;
  executable: boolean[];
  parseIssues: { line: number; message: string }[];
  /** 从 line 起（含）第一条可执行行；没有则返回 lines.length */
  nextExecutable(line: number): number;
  firstExecutable(): number;
}

/** 静态分析程序：标号、可执行行、call / ret / leave、跳转目标 */
export function analyzeProgram(program: string[]): ProgramImage {
  const lines: ProgramLine[] = program.map((raw, index) => {
    const code = raw.split('#')[0].trim();
    const m = LABEL_RE.exec(code);
    const label = m ? m[1] : null;
    const body = (m ? m[2] : code).trim();
    return {
      index,
      raw,
      code,
      label,
      body,
      role: body === '' ? 'blank' : 'other',
      mnemonic: null,
      targetLabel: null,
      target: null,
      isJump: false,
      isCondJump: false,
      error: null,
    };
  });

  const labels = new Map<string, number>();
  for (const ln of lines) {
    if (ln.label !== null && !labels.has(ln.label)) labels.set(ln.label, ln.index);
  }
  const executable = lines.map((l) => l.body !== '');
  const nextExecutable = (line: number): number => {
    for (let i = Math.max(0, line); i < lines.length; i += 1) if (executable[i]) return i;
    return lines.length;
  };

  const resolve = (name: string, fromLine: number): number | null => {
    const local = /^(\d+)([fb])$/.exec(name);
    if (local) {
      const defs = lines.filter((l) => l.label === local[1]);
      const pick =
        local[2] === 'f'
          ? defs.find((l) => l.index > fromLine)
          : [...defs].reverse().find((l) => l.index < fromLine);
      return pick ? nextExecutable(pick.index) : null;
    }
    const def = labels.get(name);
    return def === undefined ? null : nextExecutable(def);
  };

  for (const ln of lines) {
    if (ln.body === '') continue;
    const callMatch = /^callq?\s+(\S+)$/i.exec(ln.body);
    const retMatch = /^retq?\b(.*)$/i.exec(ln.body);
    if (callMatch) {
      const operand = callMatch[1];
      ln.role = 'call';
      ln.mnemonic = 'call';
      if (operand.startsWith('$') || operand.startsWith('%') || operand.startsWith('*') || operand.includes('(')) {
        ln.error = `只支持 call 到标号，不支持「${operand}」`;
        continue;
      }
      ln.targetLabel = operand;
      const target = resolve(operand, ln.index);
      if (target === null) {
        ln.error = `未知标号「${operand}」`;
        continue;
      }
      ln.target = target;
      if (nextExecutable(ln.index + 1) >= lines.length) {
        ln.error = 'call 之后没有可返回的指令（call 必须是函数体中间的一条语句）';
      }
    } else if (retMatch) {
      ln.role = 'ret';
      ln.mnemonic = 'ret';
      if (retMatch[1].trim() !== '') {
        ln.error = `本教学机只实现不带立即数的 ret，收到「${ln.body}」`;
      }
    } else if (/^leaveq?$/i.test(ln.body)) {
      ln.role = 'leave';
      ln.mnemonic = 'leave';
    } else {
      try {
        const ins = parseInstruction(ln.body, ln.index, resolve);
        ln.mnemonic = ins.mnemonic;
        ln.targetLabel = ins.label ?? null;
        ln.target = ins.targetLine ?? null;
        ln.isJump = ins.op === 'jmp';
        ln.isCondJump = ins.targetLine !== undefined && ins.op !== 'jmp';
      } catch (error) {
        ln.error = error instanceof Error ? error.message : String(error);
      }
    }
  }

  const parseIssues = lines
    .filter((l) => l.error !== null)
    .map((l) => ({ line: l.index, message: l.error as string }));

  return {
    lines,
    labels,
    executable,
    parseIssues,
    nextExecutable,
    firstExecutable: () => nextExecutable(0),
  };
}

/** 某一行的展开说明（call / ret / leave）；普通指令返回空数组 */
export function lineExpansion(image: ProgramImage, index: number): string[] {
  const ln = image.lines[index];
  if (!ln) return [];
  if (ln.role === 'call') {
    const ret = image.nextExecutable(index + 1);
    return [
      `pushl $0x${ret.toString(16)}    # 压入返回地址（行下标 ${ret}，即第 ${ret + 1} 行）`,
      `jmp ${ln.targetLabel ?? ''}    # 转移到被调用过程`,
    ];
  }
  if (ln.role === 'ret') {
    return ['leal 4(%esp), %esp    # 弹出返回地址（不改标志位、不破坏寄存器）', 'jmp <返回处>    # 返回地址在执行时才确定'];
  }
  if (ln.role === 'leave') {
    return ['movl %ebp, %esp    # 释放当前栈帧', 'popl %ebp    # 恢复调用者的帧指针'];
  }
  return [];
}

/* ------------------------------------------------------------------ */
/* 逐步执行的调用栈机器                                                */
/* ------------------------------------------------------------------ */

export interface CallFrame {
  depth: number;
  /** 函数标号（入口行定义的标号）；没有则为 null */
  label: string | null;
  /** 调用点行下标；主帧为 null */
  callLine: number | null;
  /** 被调用过程入口行下标 */
  entryLine: number;
  /** 压栈的返回地址（行下标）；主帧为 null */
  returnLine: number | null;
  /** 建立该帧时的步号（0 基）；主帧为 -1 */
  stepIndex: number;
  espAtEntry: number;
  ebpAtEntry: number;
}

export type CallStepKind = 'other' | 'call-push' | 'call-jump' | 'ret-pop' | 'ret-jump' | 'leave-mov' | 'leave-pop';

/** 「进入某一行」的那一步（展开指令只算第一步） */
export function isEntryStepKind(kind: CallStepKind): boolean {
  return kind === 'other' || kind === 'call-push' || kind === 'ret-pop' || kind === 'leave-mov';
}

export interface CallStep {
  /** 步号（0 基） */
  index: number;
  /** 原始程序行下标（0 基） */
  line: number;
  /** 原始行文本 */
  text: string;
  /** 实际执行的指令文本（call / ret / leave 为展开后的指令） */
  executed: string;
  kind: CallStepKind;
  /** Machine 给出的真实轨迹；line 已改写成原始行下标 */
  trace: StepTrace;
  espBefore: number;
  espAfter: number;
  ebpBefore: number;
  ebpAfter: number;
  /** 这一步之后控制流所在的原始行下标 */
  nextLine: number;
  framesAfter: CallFrame[];
  notes: string[];
}

export interface StackSlot {
  addr: number;
  /** 小端 4 字节；越出模拟内存时为 null */
  value: number | null;
  bytes: number[] | null;
  /** 最后一次写入该槽位的步骤 */
  writtenBy: { stepIndex: number; text: string; kind: CallStepKind } | null;
  isReturnAddress: boolean;
  frameDepth: number;
}

export interface NextPreview {
  line: number;
  text: string;
  kind: CallStepKind;
  error: string | null;
}

interface Segment {
  machine: Machine;
  /** 内层行下标 → 原始行下标；合成行记 -1 */
  map: number[];
  kinds: CallStepKind[];
  entry: number;
  retTarget: number | null;
}

/** 一次对栈槽的写入记录（ia32 的 push 不产生 mem 写记录，这里补上） */
interface SlotWrite {
  addr: number;
  size: number;
  stepIndex: number;
  text: string;
  kind: CallStepKind;
}

function cloneState(state: MachineState): MachineState {
  return {
    regs: { ...state.regs },
    memory: new Uint8Array(state.memory),
    memoryBase: state.memoryBase,
    flags: { ...state.flags },
    pc: state.pc,
  };
}

function bytesFromState(state: MachineState): Record<string, number[]> {
  const bytes: Record<string, number[]> = {};
  for (let i = 0; i < state.memory.length; i += 1) {
    bytes[(state.memoryBase + i).toString(16)] = [state.memory[i]];
  }
  return bytes;
}

function readLE(state: MachineState, addr: number, size: number): number | null {
  const start = state.memoryBase;
  const end = start + state.memory.length;
  if (addr < start || addr + size > end) return null;
  let value = 0;
  for (let i = size - 1; i >= 0; i -= 1) value = (value << 8) | state.memory[addr - start + i];
  return value >>> 0;
}

/**
 * 调用栈机器：外层维护栈帧与历史，每一步都由 ia32 的 Machine 真实执行。
 *
 * 遇到 ret 时需要重建内层机器（返回地址在执行时才确定，Machine 只支持跳到标号），
 * 因此 goto / stepBack 用「从头重放」实现，保证结果与逐步执行完全一致。
 */
export class CallMachine {
  readonly image: ProgramImage;
  readonly warnings: string[] = [];
  private readonly params: CallStackParams;
  private readonly maxSteps: number;
  private readonly initial: MachineState;
  private steps: CallStep[] = [];
  private seg: Segment | null = null;
  private state: MachineState;
  private frameList: CallFrame[] = [];
  private stopped = false;
  private lastError: string | null = null;
  /** 当前 ret 的展开已执行到一半（ret-pop 已执行，下一步是 ret-jump） */
  private retInProgress = false;
  private slotWrites: SlotWrite[] = [];

  constructor(params: CallStackParams, options: { maxSteps?: number } = {}) {
    if (params.abi !== 'ia32') {
      throw new LabParamError('CallMachine 只逐步执行 IA-32；AMD64 侧只做调用约定对照');
    }
    this.params = params;
    this.maxSteps = options.maxSteps ?? 1000;
    this.image = analyzeProgram(params.program);
    for (const name of [ENTRY_LABEL, RET_LABEL]) {
      if (this.image.labels.has(name)) {
        throw new LabParamError(`程序里使用了保留标号「${name}」，请改名`);
      }
    }
    const base = initialState({
      program: params.program,
      registers: params.registers,
      memory: params.memory,
    });
    this.initial = { ...base, pc: this.image.firstExecutable() };
    this.state = cloneState(this.initial);
    this.frameList = [this.makeInitialFrame()];
    if (this.initial.regs.ESP === 0) {
      this.warnings.push(
        'params.registers 没有给出 ESP：栈指针默认为 0，任何压栈都会越出模拟内存并报错（请显式给出 ESP）',
      );
    }
  }

  private makeInitialFrame(): CallFrame {
    const entry = this.initial.pc;
    return {
      depth: 0,
      label: entry < this.image.lines.length ? this.image.lines[entry].label : null,
      callLine: null,
      entryLine: entry,
      returnLine: null,
      stepIndex: -1,
      espAtEntry: this.initial.regs.ESP,
      ebpAtEntry: this.initial.regs.EBP,
    };
  }

  get length(): number {
    return this.image.lines.length;
  }

  /** 已执行步数 */
  get position(): number {
    return this.steps.length;
  }

  get halted(): boolean {
    return this.stopped || this.state.pc >= this.image.lines.length;
  }

  get error(): string | null {
    return this.lastError;
  }

  get currentState(): MachineState {
    return cloneState(this.state);
  }

  get initialState(): MachineState {
    return cloneState(this.initial);
  }

  get history(): CallStep[] {
    return this.steps.slice();
  }

  get frames(): CallFrame[] {
    return this.frameList.map((f) => ({ ...f }));
  }

  get memoryBase(): number {
    return this.state.memoryBase;
  }

  get memorySize(): number {
    return this.state.memory.length;
  }

  get initialEsp(): number {
    return this.initial.regs.ESP;
  }

  /** 解析失败 / 无法执行的行 */
  get parseIssues(): { line: number; message: string }[] {
    return this.image.parseIssues;
  }

  reset(): void {
    this.steps = [];
    this.seg = null;
    this.state = cloneState(this.initial);
    this.frameList = [this.makeInitialFrame()];
    this.stopped = false;
    this.lastError = null;
    this.retInProgress = false;
    this.slotWrites = [];
  }

  stepBack(): void {
    if (this.position > 0) this.goto(this.position - 1);
  }

  goto(index: number): void {
    if (!Number.isInteger(index) || index < 0) throw new RangeError(`步骤 ${index} 越界`);
    this.reset();
    while (this.position < index) {
      if (this.step() === null) break;
    }
  }

  /** 预览下一步会执行哪一行、是否会失败（不改变状态） */
  peekNext(): NextPreview {
    const pc = this.state.pc;
    if (pc >= this.image.lines.length) return { line: pc, text: '', kind: 'other', error: null };
    const ln = this.image.lines[pc];
    if (ln.error) return { line: pc, text: ln.raw, kind: 'other', error: ln.error };
    if (ln.role === 'ret') {
      if (this.retInProgress) return { line: pc, text: ln.raw, kind: 'ret-jump', error: null };
      if (this.frameList.length <= 1) {
        return { line: pc, text: ln.raw, kind: 'ret-pop', error: '当前没有活动调用（只剩主帧），ret 无处可返回' };
      }
      const read = this.readReturnAddress(this.state);
      if ('error' in read) return { line: pc, text: ln.raw, kind: 'ret-pop', error: read.error };
      return { line: pc, text: ln.raw, kind: 'ret-pop', error: null };
    }
    const kind: CallStepKind =
      ln.role === 'call' ? 'call-push' : ln.role === 'leave' ? 'leave-mov' : 'other';
    return { line: pc, text: ln.raw, kind, error: null };
  }

  step(): CallStep | null {
    if (this.stopped) return null;
    const pc = this.state.pc;
    if (pc >= this.image.lines.length) {
      if (this.frameList.length > 1) {
        this.stopped = true;
        this.lastError = `执行流越过程序末尾，但栈里还有 ${this.frameList.length - 1} 层未返回的调用（可能缺少 ret）`;
      }
      return null;
    }
    if (this.steps.length >= this.maxSteps) {
      this.stopped = true;
      this.lastError = `已执行 ${this.maxSteps} 步仍未结束，疑似死循环`;
      return null;
    }
    const line = this.image.lines[pc];
    if (line.error) {
      this.stopped = true;
      this.lastError = `第 ${pc + 1} 行无法执行：${line.error}`;
      return null;
    }

    if (line.role === 'ret') {
      if (!this.retInProgress || !this.segmentAt(pc)) {
        if (this.frameList.length <= 1) {
          this.stopped = true;
          this.lastError = `第 ${pc + 1} 行 ret：当前没有活动调用（只剩主帧），无处可返回`;
          return null;
        }
        const read = this.readReturnAddress(this.state);
        if ('error' in read) {
          this.stopped = true;
          this.lastError = `第 ${pc + 1} 行 ret：${read.error}`;
          return null;
        }
        this.buildSegment(pc, read.target);
        this.retInProgress = true;
      }
    } else if (!this.segmentAt(pc)) {
      this.buildSegment(pc, null);
    }

    const seg = this.seg as Segment;
    const innerTrace = seg.machine.step();
    if (innerTrace === null) {
      this.stopped = true;
      this.lastError = `第 ${pc + 1} 行：内层机器已停止，无法继续执行`;
      return null;
    }
    if (innerTrace.error) {
      this.stopped = true;
      this.lastError = `第 ${pc + 1} 行「${line.raw}」执行失败：${innerTrace.error}`;
      return null;
    }

    const mapped = seg.map[innerTrace.stateAfter.pc];
    if (mapped === -1) {
      this.stopped = true;
      this.lastError = '内层机器跳到了合成行，属于实现错误，已停止';
      return null;
    }
    const nextLine = mapped === undefined ? this.image.lines.length : mapped;
    const kind = seg.kinds[innerTrace.line] ?? 'other';
    const nextState: MachineState = {
      regs: { ...innerTrace.stateAfter.regs },
      memory: innerTrace.stateAfter.memory,
      memoryBase: innerTrace.stateAfter.memoryBase,
      flags: { ...innerTrace.stateAfter.flags },
      pc: nextLine,
    };
    const frames = this.frameList.map((f) => ({ ...f }));
    const notes = [...innerTrace.notes];

    if (kind === 'call-push') {
      const returnLine = this.image.nextExecutable(pc + 1);
      const entryLine = line.target ?? -1;
      frames.push({
        depth: frames.length,
        label: entryLine >= 0 ? this.image.lines[entryLine].label : null,
        callLine: pc,
        entryLine,
        returnLine,
        stepIndex: this.steps.length,
        espAtEntry: nextState.regs.ESP,
        ebpAtEntry: nextState.regs.EBP,
      });
      notes.push(
        `call 展开①：把返回地址 ${formatHex(returnLine)}（行下标 ${returnLine}，即第 ${returnLine + 1} 行）压栈，ESP ← ESP − 4`,
      );
    } else if (kind === 'call-jump') {
      notes.push(`call 展开②：控制转移到第 ${(line.target ?? 0) + 1} 行，建立第 ${frames.length - 1} 层栈帧`);
    } else if (kind === 'ret-pop') {
      const target = seg.retTarget ?? -1;
      frames.pop();
      notes.push(
        `ret 展开①：弹出返回地址 ${formatHex(target)}（行下标 ${target}，即第 ${target + 1} 行），ESP ← ESP + 4`,
      );
    } else if (kind === 'ret-jump') {
      notes.push(`ret 展开②：控制返回到第 ${(seg.retTarget ?? 0) + 1} 行，销毁第 ${frames.length} 层栈帧`);
    } else if (kind === 'leave-mov') {
      notes.push('leave 展开①：ESP ← EBP，释放当前栈帧的局部变量区');
    } else if (kind === 'leave-pop') {
      notes.push('leave 展开②：弹出保存的 EBP，恢复调用者的帧指针');
    }

    const step: CallStep = {
      index: this.steps.length,
      line: pc,
      text: line.raw,
      executed: innerTrace.text,
      kind,
      trace: { ...innerTrace, line: pc },
      espBefore: this.state.regs.ESP,
      espAfter: nextState.regs.ESP,
      ebpBefore: this.state.regs.EBP,
      ebpAfter: nextState.regs.EBP,
      nextLine,
      framesAfter: frames,
      notes,
    };
    this.steps.push(step);
    this.state = nextState;
    this.frameList = frames;
    if (kind !== 'ret-pop') this.retInProgress = false;

    for (const w of innerTrace.writes) {
      if (w.kind === 'mem' && w.addr !== undefined) {
        this.slotWrites.push({ addr: w.addr, size: w.size, stepIndex: step.index, text: step.executed, kind });
      }
    }
    // ia32 的 push 只登记 ESP 的写入，这里补一条「栈槽被写」的记录
    if (kind === 'call-push' || innerTrace.mnemonic.startsWith('push')) {
      this.slotWrites.push({ addr: nextState.regs.ESP, size: 4, stepIndex: step.index, text: step.executed, kind });
    }
    return step;
  }

  /** 栈槽视图：从当前 ESP 到初始 ESP，每 4 字节一格 */
  stackSlots(): StackSlot[] {
    const esp = this.state.regs.ESP >>> 0;
    const top = this.initial.regs.ESP >>> 0;
    const slots: StackSlot[] = [];
    if (esp >= top) return slots;
    for (let addr = esp; addr + 4 <= top; addr += 4) {
      let writtenBy: StackSlot['writtenBy'] = null;
      for (const w of this.slotWrites) {
        if (w.addr <= addr && addr < w.addr + w.size) {
          writtenBy = { stepIndex: w.stepIndex, text: w.text, kind: w.kind };
        }
      }
      let frameDepth = 0;
      for (const f of this.frameList) if (f.espAtEntry <= addr) frameDepth = Math.max(frameDepth, f.depth);
      const value = readLE(this.state, addr, 4);
      slots.push({
        addr,
        value,
        bytes: value === null ? null : Array.from(this.state.memory.slice(addr - this.state.memoryBase, addr - this.state.memoryBase + 4)),
        writtenBy,
        isReturnAddress: writtenBy?.kind === 'call-push',
        frameDepth,
      });
    }
    return slots;
  }

  private segmentAt(pc: number): boolean {
    if (!this.seg) return false;
    return this.seg.map[this.seg.machine.currentState.pc] === pc;
  }

  private readReturnAddress(state: MachineState): { target: number } | { error: string } {
    const esp = state.regs.ESP >>> 0;
    const start = state.memoryBase;
    const end = start + state.memory.length;
    if (esp < start || esp + 4 > end) {
      return {
        error: `读取返回地址 M[${formatHex(esp)}]（4 字节）越出模拟内存范围 ${formatHex(start)}–${formatHex(end - 1)}`,
      };
    }
    const target = readLE(state, esp, 4) as number;
    if (target >= this.image.lines.length || !this.image.executable[target]) {
      return {
        error: `返回地址 ${formatHex(target)}（十进制 ${target}）不是可执行行（有效范围是 0–${this.image.lines.length - 1} 内的可执行行）`,
      };
    }
    return { target };
  }

  private buildSegment(entry: number, retTarget: number | null): void {
    const lines = this.image.lines;
    const texts: string[] = [];
    const map: number[] = [];
    const kinds: CallStepKind[] = [];
    const push = (text: string, orig: number, kind: CallStepKind): void => {
      texts.push(text);
      map.push(orig);
      kinds.push(kind);
    };

    push(`jmp ${ENTRY_LABEL}`, -1, 'other');
    for (let i = 0; i < lines.length; i += 1) {
      const ln = lines[i];
      if (i === entry) push(`${ENTRY_LABEL}:`, -1, 'other');
      if (retTarget !== null && i === retTarget) push(`${RET_LABEL}:`, -1, 'other');
      const prefix = ln.label !== null ? `${ln.label}: ` : '';
      if (ln.role === 'call') {
        const ret = this.image.nextExecutable(i + 1);
        push(`${prefix}pushl $0x${ret.toString(16)}`, i, 'call-push');
        push(`jmp ${ln.targetLabel ?? ''}`, i, 'call-jump');
      } else if (ln.role === 'ret') {
        // 只有入口处的那条 ret 会被真正执行；其余 ret 在执行前一定会重建内层机器，
        // 这里只需放一条可解析的占位指令，保证 PC 能停在它上面。
        push(`${prefix}leal 4(%esp), %esp`, i, 'ret-pop');
        if (i === entry && retTarget !== null) push(`jmp ${RET_LABEL}`, i, 'ret-jump');
      } else if (ln.role === 'leave') {
        push(`${prefix}movl %ebp, %esp`, i, 'leave-mov');
        push('popl %ebp', i, 'leave-pop');
      } else {
        push(ln.raw, i, 'other');
      }
    }

    const init: MachineInit = {
      program: texts,
      registers: { ...this.state.regs },
      memory: {
        base: this.state.memoryBase,
        size: this.state.memory.length,
        bytes: bytesFromState(this.state),
      },
      flags: { ...this.state.flags } as Flags,
    };
    // 内层机器还要多跑一条合成入口 jmp，步数上限放宽 1，真实上限由外层统一把关
    const machine = new Machine(init, { maxSteps: this.maxSteps + 1 });
    const entryTrace = machine.step();
    if (!entryTrace || entryTrace.error) {
      throw new LabParamError(`内层机器无法从第 ${entry + 1} 行开始执行：${entryTrace?.error ?? '未知原因'}`);
    }
    this.seg = { machine, map, kinds, entry, retTarget };
  }

  /** 供界面显示：当前状态下的栈指针与帧指针 */
  get esp(): number {
    return this.state.regs.ESP;
  }

  get ebp(): number {
    return this.state.regs.EBP;
  }

  /** 原始参数（只读） */
  get source(): CallStackParams {
    return this.params;
  }
}

/* ------------------------------------------------------------------ */
/* AMD64 约定对照（不逐步执行）                                        */
/* ------------------------------------------------------------------ */

export interface Amd64Convention {
  /** 界面上必须原样显示的说明 */
  banner: string;
  parameterRegisters: { order: number; register: string; narrow: string }[];
  returnRegister: string;
  callerSaved: string[];
  calleeSaved: string[];
  framePointer: string;
  stackRules: string[];
  ia32Contrast: string[];
  /** 出处（教材 PDF 页码，1 基） */
  pages: number[];
}

/** 教材 4.1.6（p662–p663）与 4.1.1（p648）给出的调用约定 */
export function amd64Convention(): Amd64Convention {
  return {
    banner: 'AMD64 侧仅做调用约定对照，未逐步执行：本实验不会运行 x86-64 代码，也不给出逐步结果。',
    parameterRegisters: [
      { order: 1, register: 'RDI', narrow: 'EDI / DI / DIL' },
      { order: 2, register: 'RSI', narrow: 'ESI / SI / SIL' },
      { order: 3, register: 'RDX', narrow: 'EDX / DX / DL' },
      { order: 4, register: 'RCX', narrow: 'ECX / CX / CL' },
      { order: 5, register: 'R8', narrow: 'R8D / R8W / R8B' },
      { order: 6, register: 'R9', narrow: 'R9D / R9W / R9B' },
    ],
    returnRegister: 'RAX（返回 short 时用 AX，返回 char 时用 AL）',
    callerSaved: ['R10', 'R11'],
    calleeSaved: ['RBX', 'RBP', 'R12', 'R13', 'R14', 'R15'],
    framePointer: 'x86-64 不再用 RBP 作帧指针，而是用 RSP 作基址访问栈帧，RBP 作为普通寄存器使用',
    stackRules: [
      '前 6 个整型或指针型入口参数用寄存器传递，超过 6 个的参数通过栈传递',
      '在栈中传递的基本类型参数一律分配 8 字节',
      'call 压入 64 位返回地址（R[rsp] ← R[rsp] − 8），ret 弹出 64 位返回地址（R[rsp] ← R[rsp] + 8）',
      '参数不足 6 个或参数已用完时，对应寄存器可作临时寄存器使用',
    ],
    ia32Contrast: [
      'IA-32 只有 8 个通用寄存器，入口参数全部通过栈传递',
      'IA-32 中 EAX、ECX、EDX 是调用者保存寄存器，EBX、ESI、EDI 是被调用者保存寄存器',
      'IA-32 用 EBP 作帧指针、ESP 作栈指针；整数返回结果放在 EAX',
      'IA-32 的 call 压入 32 位返回地址（ESP ← ESP − 4）',
    ],
    pages: [647, 648, 662, 663],
  };
}

export type CallStackSession =
  | { abi: 'ia32'; executed: true; machine: CallMachine; image: ProgramImage; convention: null }
  | { abi: 'amd64'; executed: false; machine: null; image: ProgramImage; convention: Amd64Convention };

/** 建立实验会话：IA-32 走真实 Machine，AMD64 只给约定对照 */
export function createCallStackSession(
  params: CallStackParams,
  options: { maxSteps?: number } = {},
): CallStackSession {
  const image = analyzeProgram(params.program);
  if (params.abi === 'amd64') {
    return { abi: 'amd64', executed: false, machine: null, image, convention: amd64Convention() };
  }
  let machine: CallMachine;
  try {
    machine = new CallMachine(params, options);
  } catch (error) {
    if (error instanceof LabParamError) throw error;
    throw new LabParamError(
      `初始状态不合法：${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return { abi: 'ia32', executed: true, machine, image, convention: null };
}
