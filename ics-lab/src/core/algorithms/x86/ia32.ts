/**
 * IA-32 教学机（AT&T 语法、小端序、32 位操作数）。
 *
 * 只实现明确列出的指令子集；子集之外的指令抛出 UnsupportedInstructionError，
 * 由界面显示「尚未实现」，不静默兜底。
 *
 * 约定：
 * - 内存是「基址 + 字节数组」的模拟内存，越界访问报错而不是截断。
 * - 数据访存统计不含取指。
 * - 每一步保留完整状态快照，因此可以回退到任意一步。
 */

export type Reg32 = 'EAX' | 'ECX' | 'EDX' | 'EBX' | 'ESP' | 'EBP' | 'ESI' | 'EDI';

export const REG32: Reg32[] = ['EAX', 'ECX', 'EDX', 'EBX', 'ESP', 'EBP', 'ESI', 'EDI'];

interface RegPart {
  reg: Reg32;
  bits: 8 | 16 | 32;
  /** 8 位别名的高位字节（AH/CH/DH/BH） */
  high?: boolean;
}

const REG_ALIASES: Record<string, RegPart> = {
  EAX: { reg: 'EAX', bits: 32 },
  ECX: { reg: 'ECX', bits: 32 },
  EDX: { reg: 'EDX', bits: 32 },
  EBX: { reg: 'EBX', bits: 32 },
  ESP: { reg: 'ESP', bits: 32 },
  EBP: { reg: 'EBP', bits: 32 },
  ESI: { reg: 'ESI', bits: 32 },
  EDI: { reg: 'EDI', bits: 32 },
  AX: { reg: 'EAX', bits: 16 },
  CX: { reg: 'ECX', bits: 16 },
  DX: { reg: 'EDX', bits: 16 },
  BX: { reg: 'EBX', bits: 16 },
  SP: { reg: 'ESP', bits: 16 },
  BP: { reg: 'EBP', bits: 16 },
  SI: { reg: 'ESI', bits: 16 },
  DI: { reg: 'EDI', bits: 16 },
  AL: { reg: 'EAX', bits: 8 },
  CL: { reg: 'ECX', bits: 8 },
  DL: { reg: 'EDX', bits: 8 },
  BL: { reg: 'EBX', bits: 8 },
  AH: { reg: 'EAX', bits: 8, high: true },
  CH: { reg: 'ECX', bits: 8, high: true },
  DH: { reg: 'EDX', bits: 8, high: true },
  BH: { reg: 'EBX', bits: 8, high: true },
};

export interface Flags {
  ZF: 0 | 1;
  SF: 0 | 1;
  OF: 0 | 1;
  CF: 0 | 1;
}

export type Operand =
  | { kind: 'reg'; name: string; part: RegPart; text: string }
  | { kind: 'imm'; value: number; text: string }
  | {
      kind: 'mem';
      base: Reg32 | null;
      index: Reg32 | null;
      scale: 1 | 2 | 4 | 8;
      disp: number;
      text: string;
    };

export interface Instruction {
  mnemonic: string;
  /** 去掉后缀的操作码 */
  op: string;
  width: 8 | 16 | 32;
  operands: Operand[];
  text: string;
  line: number;
  /** 跳转目标标号原文（jmp / jcc） */
  label?: string;
  /** 解析后的跳转目标行号 */
  targetLine?: number;
}

/** 把标号名解析成目标行号；无法解析时返回 null */
export type LabelResolver = (name: string, fromLine: number) => number | null;

export class UnsupportedInstructionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedInstructionError';
  }
}

export class MemoryAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MemoryAccessError';
  }
}

export interface MachineState {
  regs: Record<Reg32, number>;
  memory: Uint8Array;
  memoryBase: number;
  flags: Flags;
  pc: number;
}

export interface Access {
  kind: 'reg' | 'mem';
  /** 寄存器全名（32 位视角），如 EAX */
  reg?: Reg32;
  /** 写入的位宽与位置 */
  bits?: 8 | 16 | 32;
  high?: boolean;
  addr?: number;
  size: number;
  before: number;
  after: number;
}

export type OperandSource = 'register' | 'immediate' | 'memory' | 'address';

export interface OperandTrace {
  text: string;
  role: 'src' | 'dst' | 'both';
  source: OperandSource;
  /** 该操作数提供的值（地址操作数给的是有效地址） */
  value: number;
  /** 内存操作数的有效地址 */
  addr?: number;
  /** 地址计算过程，如 0x1000 + 2×4 + 0 */
  addressExpr?: string;
  /** 内存操作数是否真的被读写（leal 不读内存） */
  touchedMemory: boolean;
}

export interface StepTrace {
  index: number;
  line: number;
  text: string;
  mnemonic: string;
  operands: OperandTrace[];
  reads: Access[];
  writes: Access[];
  flagsBefore: Flags;
  flagsAfter: Flags;
  notes: string[];
  error?: string;
  stateBefore: MachineState;
  stateAfter: MachineState;
}

export interface MachineInit {
  program: string[];
  registers?: Partial<Record<Reg32, number>>;
  memory?: { base: number; size: number; bytes?: Record<string, number[]> };
  flags?: Partial<Flags>;
}

const SUPPORTED: Record<string, { width: 'w' | 'b' | 'l' | 'any'; arity: number[] }> = {
  mov: { width: 'w', arity: [2] },
  lea: { width: 'l', arity: [2] },
  add: { width: 'w', arity: [2] },
  sub: { width: 'w', arity: [2] },
  and: { width: 'w', arity: [2] },
  or: { width: 'w', arity: [2] },
  xor: { width: 'w', arity: [2] },
  cmp: { width: 'w', arity: [2] },
  test: { width: 'w', arity: [2] },
  imul: { width: 'l', arity: [2] },
  inc: { width: 'w', arity: [1] },
  dec: { width: 'w', arity: [1] },
  neg: { width: 'w', arity: [1] },
  not: { width: 'w', arity: [1] },
  shl: { width: 'w', arity: [2] },
  shr: { width: 'w', arity: [2] },
  sar: { width: 'w', arity: [2] },
  push: { width: 'l', arity: [1] },
  pop: { width: 'l', arity: [1] },
  jmp: { width: 'any', arity: [1] },
};

const JCC: Record<string, (f: Flags) => boolean> = {
  je: (f) => f.ZF === 1,
  jz: (f) => f.ZF === 1,
  jne: (f) => f.ZF === 0,
  jnz: (f) => f.ZF === 0,
  jl: (f) => f.SF !== f.OF,
  jnge: (f) => f.SF !== f.OF,
  jle: (f) => f.ZF === 1 || f.SF !== f.OF,
  jng: (f) => f.ZF === 1 || f.SF !== f.OF,
  jg: (f) => f.ZF === 0 && f.SF === f.OF,
  jnle: (f) => f.ZF === 0 && f.SF === f.OF,
  jge: (f) => f.SF === f.OF,
  jnl: (f) => f.SF === f.OF,
  jb: (f) => f.CF === 1,
  jnae: (f) => f.CF === 1,
  jbe: (f) => f.CF === 1 || f.ZF === 1,
  jna: (f) => f.CF === 1 || f.ZF === 1,
  ja: (f) => f.CF === 0 && f.ZF === 0,
  jnbe: (f) => f.CF === 0 && f.ZF === 0,
  jae: (f) => f.CF === 0,
  jnb: (f) => f.CF === 0,
};

export function mask(width: 8 | 16 | 32): number {
  return width === 8 ? 0xff : width === 16 ? 0xffff : 0xffffffff;
}

function toSigned(value: number, width: 8 | 16 | 32): number {
  const m = mask(width);
  const v = (value & m) >>> 0;
  const signBit = width === 8 ? 0x80 : width === 16 ? 0x8000 : 0x80000000;
  return v & signBit ? v - (m + 1) : v;
}

function parseNumber(text: string): number {
  const t = text.trim();
  const negative = t.startsWith('-');
  const body = negative ? t.slice(1) : t;
  const value = body.startsWith('0x') || body.startsWith('0X')
    ? Number.parseInt(body.slice(2), 16)
    : Number.parseInt(body, 10);
  if (!Number.isFinite(value)) throw new UnsupportedInstructionError(`无法解析立即数「${text}」`);
  return negative ? -value : value;
}

function parseRegister(text: string): Operand {
  const name = text.trim().replace(/^%/, '').toUpperCase();
  const part = REG_ALIASES[name];
  if (!part) throw new UnsupportedInstructionError(`不支持的寄存器「${text}」`);
  return { kind: 'reg', name, part, text: text.trim() };
}

function parseMemory(text: string): Operand {
  const raw = text.trim();
  const m = /^([^()]*)\(([^)]*)\)$/.exec(raw);
  if (!m) throw new UnsupportedInstructionError(`无法解析内存操作数「${raw}」`);
  const dispText = m[1].trim();
  const inner = m[2].trim();
  let base: Reg32 | null = null;
  let index: Reg32 | null = null;
  let scale: 1 | 2 | 4 | 8 = 1;
  if (inner.length > 0) {
    const parts = inner.split(',').map((s) => s.trim());
    if (parts.length > 3) throw new UnsupportedInstructionError(`内存操作数分量过多「${raw}」`);
    if (parts[0]) {
      const name = parts[0].replace(/^%/, '').toUpperCase();
      if (!REG32.includes(name as Reg32)) {
        throw new UnsupportedInstructionError(`不支持的基址寄存器「${parts[0]}」`);
      }
      base = name as Reg32;
    }
    if (parts[1]) {
      const name = parts[1].replace(/^%/, '').toUpperCase();
      if (!REG32.includes(name as Reg32)) {
        throw new UnsupportedInstructionError(`不支持的变址寄存器「${parts[1]}」`);
      }
      index = name as Reg32;
    }
    if (parts[2]) {
      const s = Number.parseInt(parts[2], 10);
      if (s !== 1 && s !== 2 && s !== 4 && s !== 8) {
        throw new UnsupportedInstructionError(`比例只能是 1、2、4、8，收到「${parts[2]}」`);
      }
      scale = s;
    }
  }
  const disp = dispText ? parseNumber(dispText) : 0;
  return { kind: 'mem', base, index, scale, disp, text: raw };
}

function parseOperand(text: string): Operand {
  const t = text.trim();
  if (t.startsWith('$')) return { kind: 'imm', value: parseNumber(t.slice(1)), text: t };
  if (t.startsWith('%')) return parseRegister(t);
  if (t.includes('(')) return parseMemory(t);
  return { kind: 'imm', value: parseNumber(t), text: t };
}

function splitOperands(rest: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of rest) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (ch === ',' && depth === 0) {
      out.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) out.push(current);
  return out.map((s) => s.trim()).filter((s) => s.length > 0);
}

export function parseInstruction(line: string, lineNumber = 0, resolveLabel?: LabelResolver): Instruction {
  const withoutComment = line.split('#')[0].trim();
  if (!withoutComment) throw new UnsupportedInstructionError('空指令');
  const match = /^([a-zA-Z]+)\s*(.*)$/.exec(withoutComment);
  if (!match) throw new UnsupportedInstructionError(`无法解析指令「${line}」`);
  const mnemonic = match[1].toLowerCase();
  const rest = match[2].trim();

  const suffix = mnemonic.slice(-1);
  const stem = /[bwl]$/.test(mnemonic) ? mnemonic.slice(0, -1) : mnemonic;
  const isJcc = Object.prototype.hasOwnProperty.call(JCC, mnemonic);
  const op = isJcc ? mnemonic : stem;

  const spec = SUPPORTED[op];
  if (!spec && !isJcc) {
    throw new UnsupportedInstructionError(`尚未实现指令「${mnemonic}」`);
  }

  if (op === 'jmp' || isJcc) {
    if (!rest) throw new UnsupportedInstructionError(`跳转指令「${mnemonic}」缺少目标`);
    if (rest.startsWith('$') || rest.startsWith('%') || rest.includes('(')) {
      throw new UnsupportedInstructionError(`只支持跳转到标号，不支持「${rest}」`);
    }
    const target = resolveLabel ? resolveLabel(rest, lineNumber) : null;
    if (target === null) throw new UnsupportedInstructionError(`未知标号「${rest}」`);
    return {
      mnemonic,
      op,
      width: 32,
      operands: [],
      text: withoutComment,
      line: lineNumber,
      label: rest,
      targetLine: target,
    };
  }

  const operands = rest ? splitOperands(rest).map(parseOperand) : [];
  if (spec && !spec.arity.includes(operands.length)) {
    throw new UnsupportedInstructionError(`指令「${mnemonic}」不支持 ${operands.length} 个操作数`);
  }

  if (op === 'lea') {
    const [src, dst] = operands;
    if (!src || src.kind !== 'mem') {
      throw new UnsupportedInstructionError('leal 的源操作数必须是内存形式');
    }
    if (!dst || dst.kind !== 'reg') {
      throw new UnsupportedInstructionError('leal 的目的操作数必须是寄存器');
    }
  }

  if (op !== 'push' && operands.length > 0) {
    const last = operands[operands.length - 1];
    if (last.kind === 'imm') {
      throw new UnsupportedInstructionError(`立即数「${last.text}」不能作为目的操作数`);
    }
  }

  const isShift = op === 'shl' || op === 'shr' || op === 'sar';
  if (operands.length === 2 && !isShift) {
    const [src, dst] = operands;
    if (src.kind === 'reg' && dst.kind === 'reg' && src.part.bits !== dst.part.bits) {
      throw new UnsupportedInstructionError(`操作数位宽不一致：${src.text} 与 ${dst.text}`);
    }
  }

  let width: 8 | 16 | 32 = 32;
  if (spec) {
    if (spec.width === 'b') width = 8;
    else if (spec.width === 'w') width = suffix === 'b' ? 8 : suffix === 'w' ? 16 : 32;
    else width = 32;
  }

  return { mnemonic, op, width, operands, text: withoutComment, line: lineNumber };
}

function readReg(state: MachineState, part: RegPart): number {
  const value = state.regs[part.reg];
  if (part.bits === 32) return value >>> 0;
  if (part.bits === 16) return value & 0xffff;
  return part.high ? (value >>> 8) & 0xff : value & 0xff;
}

function writeReg(state: MachineState, part: RegPart, value: number): void {
  const current = state.regs[part.reg] >>> 0;
  if (part.bits === 32) {
    state.regs[part.reg] = value >>> 0;
    return;
  }
  if (part.bits === 16) {
    state.regs[part.reg] = ((current & 0xffff0000) | (value & 0xffff)) >>> 0;
    return;
  }
  if (part.high) {
    state.regs[part.reg] = ((current & 0xffff00ff) | ((value & 0xff) << 8)) >>> 0;
    return;
  }
  state.regs[part.reg] = ((current & 0xffffff00) | (value & 0xff)) >>> 0;
}

function checkRange(state: MachineState, addr: number, size: number): void {
  const start = state.memoryBase;
  const end = start + state.memory.length;
  if (addr < start || addr + size > end) {
    throw new MemoryAccessError(
      `访问地址 0x${(addr >>> 0).toString(16).toUpperCase()}（${size} 字节）越出模拟内存范围 ` +
        `0x${start.toString(16).toUpperCase()}–0x${(end - 1).toString(16).toUpperCase()}`,
    );
  }
}

function readMem(state: MachineState, addr: number, size: number): number {
  checkRange(state, addr, size);
  let value = 0;
  for (let i = size - 1; i >= 0; i -= 1) {
    value = (value << 8) | state.memory[addr - state.memoryBase + i];
  }
  return value >>> 0;
}

function writeMem(state: MachineState, addr: number, size: number, value: number): void {
  checkRange(state, addr, size);
  for (let i = 0; i < size; i += 1) {
    state.memory[addr - state.memoryBase + i] = (value >>> (8 * i)) & 0xff;
  }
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

function setArithFlags(state: MachineState, a: number, b: number, result: number, width: 8 | 16 | 32, op: 'add' | 'sub'): void {
  const m = mask(width);
  const res = result & m;
  // 位运算结果是有符号 int32，比较进位/借位前必须转回无符号
  const ua = (a & m) >>> 0;
  const ub = (b & m) >>> 0;
  state.flags.ZF = res === 0 ? 1 : 0;
  state.flags.SF = toSigned(res, width) < 0 ? 1 : 0;
  if (op === 'add') {
    state.flags.CF = ua + ub > m ? 1 : 0;
    const sa = toSigned(a, width);
    const sb = toSigned(b, width);
    const sr = toSigned(res, width);
    state.flags.OF = sa + sb !== sr ? 1 : 0;
  } else {
    state.flags.CF = ua < ub ? 1 : 0;
    const sa = toSigned(a, width);
    const sb = toSigned(b, width);
    const sr = toSigned(res, width);
    state.flags.OF = sa - sb !== sr ? 1 : 0;
  }
}

function setLogicFlags(state: MachineState, result: number, width: 8 | 16 | 32): void {
  const res = result & mask(width);
  state.flags.ZF = res === 0 ? 1 : 0;
  state.flags.SF = toSigned(res, width) < 0 ? 1 : 0;
  state.flags.CF = 0;
  state.flags.OF = 0;
}

function effectiveAddress(state: MachineState, op: Extract<Operand, { kind: 'mem' }>): { addr: number; expr: string } {
  const parts: string[] = [];
  let addr = op.disp;
  if (op.disp !== 0 || (!op.base && !op.index)) {
    parts.push(op.disp < 0 ? `-0x${Math.abs(op.disp).toString(16).toUpperCase()}` : `0x${op.disp.toString(16).toUpperCase()}`);
  }
  if (op.base) {
    const v = state.regs[op.base] >>> 0;
    addr += v;
    parts.push(`R[${op.base.toLowerCase()}]=0x${v.toString(16).toUpperCase()}`);
  }
  if (op.index) {
    const v = state.regs[op.index] >>> 0;
    addr += v * op.scale;
    parts.push(`R[${op.index.toLowerCase()}]×${op.scale}=0x${(v * op.scale).toString(16).toUpperCase()}`);
  }
  return { addr: addr >>> 0, expr: parts.join(' + ') || '0x0' };
}

function operandWidth(op: Operand, fallback: 8 | 16 | 32): 8 | 16 | 32 {
  if (op.kind === 'reg') return op.part.bits;
  return fallback;
}

function resolveValue(
  state: MachineState,
  op: Operand,
  width: 8 | 16 | 32,
  reads: Access[],
): { value: number; trace: OperandTrace } {
  if (op.kind === 'imm') {
    return {
      value: op.value & mask(width),
      trace: { text: op.text, role: 'src', source: 'immediate', value: op.value & mask(width), touchedMemory: false },
    };
  }
  if (op.kind === 'reg') {
    const value = readReg(state, op.part);
    reads.push({ kind: 'reg', reg: op.part.reg, bits: op.part.bits, high: op.part.high, size: op.part.bits / 8, before: value, after: value });
    return {
      value,
      trace: { text: op.text, role: 'src', source: 'register', value, touchedMemory: false },
    };
  }
  const { addr, expr } = effectiveAddress(state, op);
  const size = width / 8;
  const value = readMem(state, addr, size);
  reads.push({ kind: 'mem', addr, size, before: value, after: value });
  return {
    value,
    trace: { text: op.text, role: 'src', source: 'memory', value, addr, addressExpr: expr, touchedMemory: true },
  };
}

function writeValue(
  state: MachineState,
  op: Operand,
  value: number,
  width: 8 | 16 | 32,
  writes: Access[],
  addrOverride?: number,
): void {
  if (op.kind === 'reg') {
    const before = readReg(state, op.part);
    writeReg(state, op.part, value);
    const after = readReg(state, op.part);
    writes.push({ kind: 'reg', reg: op.part.reg, bits: op.part.bits, high: op.part.high, size: op.part.bits / 8, before, after });
    return;
  }
  if (op.kind === 'mem') {
    const { addr } = addrOverride !== undefined ? { addr: addrOverride } : effectiveAddress(state, op);
    const size = width / 8;
    const before = readMem(state, addr, size);
    writeMem(state, addr, size, value);
    const after = readMem(state, addr, size);
    writes.push({ kind: 'mem', addr, size, before, after });
    return;
  }
  throw new UnsupportedInstructionError('立即数不能作为目的操作数');
}

interface ExecResult {
  operands: OperandTrace[];
  reads: Access[];
  writes: Access[];
  notes: string[];
  /** 跳转后的目标行号；undefined 表示顺序执行下一条指令 */
  branchPc?: number;
}

function execute(state: MachineState, ins: Instruction): ExecResult {
  const reads: Access[] = [];
  const writes: Access[] = [];
  const notes: string[] = [];
  const traces: OperandTrace[] = [];
  const { op, width } = ins;

  if (Object.prototype.hasOwnProperty.call(JCC, op)) {
    const taken = JCC[op](state.flags);
    notes.push(`条件 ${op}：ZF=${state.flags.ZF} SF=${state.flags.SF} OF=${state.flags.OF} CF=${state.flags.CF} → ${taken ? '跳转' : '不跳转'}`);
    return { operands: traces, reads, writes, notes, branchPc: taken ? ins.targetLine : undefined };
  }

  if (op === 'jmp') {
    notes.push(`无条件跳转到标号 ${ins.label ?? ''}`);
    return { operands: traces, reads, writes, notes, branchPc: ins.targetLine };
  }

  if (op === 'lea') {
    const [src, dst] = ins.operands;
    if (src.kind !== 'mem') throw new UnsupportedInstructionError('leal 的源操作数必须是内存形式');
    if (dst.kind !== 'reg') throw new UnsupportedInstructionError('leal 的目的操作数必须是寄存器');
    const { addr, expr } = effectiveAddress(state, src);
    traces.push({ text: src.text, role: 'src', source: 'address', value: addr, addr, addressExpr: expr, touchedMemory: false });
    writeValue(state, dst, addr, 32, writes);
    traces.push({ text: dst.text, role: 'dst', source: 'register', value: addr, touchedMemory: false });
    notes.push('leal 只计算有效地址，不读取内存');
    return { operands: traces, reads, writes, notes };
  }

  if (op === 'push' || op === 'pop') {
    const operand = ins.operands[0];
    if (op === 'push') {
      const resolved = resolveValue(state, operand, 32, reads);
      traces.push({ ...resolved.trace, role: 'src' });
      const esp = (state.regs.ESP - 4) >>> 0;
      state.regs.ESP = esp;
      const before = readMem(state, esp, 4);
      writeMem(state, esp, 4, resolved.value);
      const after = readMem(state, esp, 4);
      writes.push({ kind: 'mem', addr: esp, size: 4, before, after });
      writes.push({ kind: 'reg', reg: 'ESP', bits: 32, size: 4, before: (esp + 4) >>> 0, after: esp });
      notes.push(`压栈：ESP ← ESP − 4，M[0x${esp.toString(16).toUpperCase()}] ← 0x${resolved.value.toString(16).toUpperCase()}`);
      return { operands: traces, reads, writes, notes };
    }
    if (operand.kind !== 'reg') throw new UnsupportedInstructionError('popl 的目的操作数必须是寄存器');
    const esp = state.regs.ESP;
    const value = readMem(state, esp, 4);
    reads.push({ kind: 'mem', addr: esp, size: 4, before: value, after: value });
    traces.push({ text: `M[0x${esp.toString(16).toUpperCase()}]`, role: 'src', source: 'memory', value, addr: esp, touchedMemory: true });
    writeValue(state, operand, value, 32, writes);
    state.regs.ESP = (esp + 4) >>> 0;
    writes.push({ kind: 'reg', reg: 'ESP', bits: 32, size: 4, before: esp, after: (esp + 4) >>> 0 });
    notes.push('出栈：ESP ← ESP + 4');
    return { operands: traces, reads, writes, notes };
  }

  const arity = ins.operands.length;
  if (arity === 1) {
    const target = ins.operands[0];
    const w = operandWidth(target, width);
    const resolved = resolveValue(state, target, w, reads);
    traces.push({ ...resolved.trace, role: 'both' });
    let result = resolved.value;
    if (op === 'inc') result = (resolved.value + 1) & mask(w);
    else if (op === 'dec') result = (resolved.value - 1) & mask(w);
    else if (op === 'neg') result = (-resolved.value) & mask(w);
    else if (op === 'not') result = ~resolved.value & mask(w);
    else throw new UnsupportedInstructionError(`尚未实现指令「${ins.mnemonic}」`);

    if (op === 'inc' || op === 'dec') {
      const before = resolved.value & mask(w);
      const after = result & mask(w);
      state.flags.ZF = after === 0 ? 1 : 0;
      state.flags.SF = toSigned(after, w) < 0 ? 1 : 0;
      state.flags.OF =
        (op === 'inc' && before === mask(w) >>> 1) || (op === 'dec' && before === (mask(w) >>> 1) + 1) ? 1 : 0;
      notes.push('inc/dec 不修改 CF');
    } else if (op === 'neg') {
      setArithFlags(state, 0, resolved.value, result, w, 'sub');
      state.flags.CF = (resolved.value & mask(w)) !== 0 ? 1 : 0;
    } else if (op === 'not') {
      notes.push('not 不修改标志位');
    }
    writeValue(state, target, result, w, writes);
    return { operands: traces, reads, writes, notes };
  }

  const [src, dst] = ins.operands;
  const w = operandWidth(dst, width);
  const isShift = op === 'shl' || op === 'shr' || op === 'sar';
  if (!isShift && src.kind === 'reg' && src.part.bits !== w) {
    throw new UnsupportedInstructionError(`操作数位宽不一致：${src.text} 与 ${dst.text}`);
  }
  const srcResolved = resolveValue(state, src, w, reads);
  traces.push({ ...srcResolved.trace, role: 'src' });
  const a = srcResolved.value & mask(w);

  if (op === 'mov') {
    writeValue(state, dst, a, w, writes);
    traces.push({ text: dst.text, role: 'dst', source: dst.kind === 'reg' ? 'register' : 'memory', value: a, touchedMemory: dst.kind === 'mem' });
    notes.push('mov 不修改标志位');
    return { operands: traces, reads, writes, notes };
  }

  if (op === 'cmp' || op === 'test') {
    const b = (() => {
      const r = resolveValue(state, dst, w, reads);
      traces.push({ ...r.trace, role: 'src' });
      return r.value & mask(w);
    })();
    if (op === 'cmp') {
      // cmp src, dst → 标志位等同 dst − src
      const result = (b - a) & mask(w);
      setArithFlags(state, b, a, result, w, 'sub');
      notes.push(`cmp 只改标志位，不写回；结果 0x${result.toString(16).toUpperCase()} 被丢弃`);
    } else {
      const result = a & b;
      setLogicFlags(state, result, w);
      notes.push('test 只改标志位，不写回');
    }
    return { operands: traces, reads, writes, notes };
  }

  if (op === 'shl' || op === 'shr' || op === 'sar') {
    const count = a & 0x1f;
    const dstResolved = resolveValue(state, dst, w, reads);
    traces.push({ ...dstResolved.trace, role: 'both' });
    const value = dstResolved.value & mask(w);
    let result = value;
    if (count > 0) {
      if (count >= w) {
        // 位数超过操作数位宽：移位结果被移空（sar 按符号填充），CF 置 0
        result = op === 'sar' && toSigned(value, w) < 0 ? mask(w) : 0;
        state.flags.CF = 0;
        notes.push(`移位位数 ${count} 不小于位宽 ${w}，结果被移空`);
      } else if (op === 'shl') {
        result = (value << count) & mask(w);
        state.flags.CF = ((value >>> (w - count)) & 1) as 0 | 1;
      } else if (op === 'shr') {
        result = (value >>> count) & mask(w);
        state.flags.CF = ((value >>> (count - 1)) & 1) as 0 | 1;
      } else {
        const signed = toSigned(value, w);
        result = (signed >> count) & mask(w);
        state.flags.CF = ((value >>> (count - 1)) & 1) as 0 | 1;
      }
      state.flags.ZF = result === 0 ? 1 : 0;
      state.flags.SF = toSigned(result, w) < 0 ? 1 : 0;
      if (count === 1) {
        if (op === 'shl') state.flags.OF = ((result >>> (w - 1)) & 1) !== state.flags.CF ? 1 : 0;
        else if (op === 'shr') state.flags.OF = (value >>> (w - 1)) & 1 ? 1 : 0;
        else state.flags.OF = 0;
      }
    }
    writeValue(state, dst, result, w, writes);
    notes.push(`移位位数按 5 位取模：${a} → ${count}`);
    return { operands: traces, reads, writes, notes };
  }

  const dstResolved = resolveValue(state, dst, w, reads);
  traces.push({ ...dstResolved.trace, role: 'both' });
  const b = dstResolved.value & mask(w);
  let result: number;
  switch (op) {
    case 'add':
      result = (a + b) & mask(w);
      setArithFlags(state, a, b, result, w, 'add');
      break;
    case 'sub':
      result = (b - a) & mask(w);
      setArithFlags(state, b, a, result, w, 'sub');
      break;
    case 'and':
      result = a & b;
      setLogicFlags(state, result, w);
      break;
    case 'or':
      result = a | b;
      setLogicFlags(state, result, w);
      break;
    case 'xor':
      result = a ^ b;
      setLogicFlags(state, result, w);
      break;
    case 'imul': {
      // 32 位乘积可达 2^62，超出 double 精度，必须用 BigInt 判定是否可容纳
      const full = BigInt(toSigned(a, w)) * BigInt(toSigned(b, w));
      result = Number(BigInt.asUintN(w, full));
      const truncated = BigInt.asIntN(w, full);
      state.flags.ZF = (result & mask(w)) === 0 ? 1 : 0;
      state.flags.SF = toSigned(result, w) < 0 ? 1 : 0;
      const overflow = truncated !== full;
      state.flags.CF = overflow ? 1 : 0;
      state.flags.OF = overflow ? 1 : 0;
      break;
    }
    default:
      throw new UnsupportedInstructionError(`尚未实现指令「${ins.mnemonic}」`);
  }
  writeValue(state, dst, result, w, writes);
  return { operands: traces, reads, writes, notes };
}

export function initialState(init: MachineInit): MachineState {
  const regs = {} as Record<Reg32, number>;
  for (const r of REG32) regs[r] = 0;
  const memoryBase = init.memory?.base ?? 0x1000;
  const size = init.memory?.size ?? 64;
  const memory = new Uint8Array(size);
  if (init.memory?.bytes) {
    for (const [addrText, bytes] of Object.entries(init.memory.bytes)) {
      const addr = Number.parseInt(addrText, 16);
      const offset = addr - memoryBase;
      if (offset < 0 || offset + bytes.length > size) {
        throw new MemoryAccessError(`初始内存 0x${addr.toString(16).toUpperCase()} 越出模拟内存范围`);
      }
      bytes.forEach((b, i) => {
        memory[offset + i] = b & 0xff;
      });
    }
  }
  for (const [name, value] of Object.entries(init.registers ?? {})) {
    regs[name as Reg32] = (value ?? 0) >>> 0;
  }
  const flags: Flags = { ZF: 0, SF: 0, OF: 0, CF: 0, ...(init.flags ?? {}) };
  return { regs, memory, memoryBase, flags, pc: 0 };
}

const LABEL_DEF_RE = /^([.\w$]+):\s*(.*)$/;

export class Machine {
  private readonly program: string[];
  private readonly init: MachineInit;
  private readonly instructions: (Instruction | null | Error)[];
  private readonly executable: boolean[];
  private readonly labelDefs: { name: string; line: number }[] = [];
  private readonly maxSteps: number;
  private states: MachineState[] = [];
  private traces: StepTrace[] = [];
  private cursor = 0;
  private dataReadCount = 0;
  private dataWriteCount = 0;
  private stopped = false;

  constructor(init: MachineInit, options: { maxSteps?: number } = {}) {
    this.init = init;
    this.program = init.program;
    this.maxSteps = options.maxSteps ?? 1000;

    const bodies = this.program.map((text, i) => {
      const trimmed = text.split('#')[0].trim();
      const m = LABEL_DEF_RE.exec(trimmed);
      if (m) {
        this.labelDefs.push({ name: m[1], line: i });
        return m[2].trim();
      }
      return trimmed;
    });
    this.executable = bodies.map((b) => b.length > 0);
    this.instructions = bodies.map((body, i) => {
      if (!body) return null;
      try {
        return parseInstruction(body, i, (name, from) => this.resolveLabel(name, from));
      } catch (error) {
        return error as Error;
      }
    });
    this.states = [this.initialMachineState()];
  }

  /** 可执行指令行数（不含空行、注释与纯标号行） */
  get length(): number {
    return this.executable.filter(Boolean).length;
  }

  get lineCount(): number {
    return this.program.length;
  }

  get position(): number {
    return this.cursor;
  }

  /** 已执行到程序末尾，或因出错 / 超出步数上限而停止 */
  get halted(): boolean {
    return this.stopped || this.states[this.cursor].pc >= this.program.length;
  }

  /** 第 line 行是否为可执行指令 */
  isExecutableLine(line: number): boolean {
    return this.executable[line] === true;
  }

  private executableFrom(line: number): number {
    for (let i = Math.max(0, line); i < this.program.length; i += 1) {
      if (this.executable[i]) return i;
    }
    return this.program.length;
  }

  private resolveLabel(name: string, fromLine: number): number | null {
    const local = /^(\d+)([fb])$/.exec(name);
    if (local) {
      const defs = this.labelDefs.filter((l) => l.name === local[1]);
      const pick =
        local[2] === 'f'
          ? defs.find((l) => l.line > fromLine)
          : [...defs].reverse().find((l) => l.line < fromLine);
      return pick ? this.executableFrom(pick.line) : null;
    }
    const def = this.labelDefs.find((l) => l.name === name);
    return def ? this.executableFrom(def.line) : null;
  }

  private initialMachineState(): MachineState {
    const state = initialState(this.init);
    state.pc = this.executableFrom(0);
    return state;
  }

  private traceAt(stepIndex: number, before: MachineState): StepTrace {
    const line = before.pc;
    const ins = this.instructions[line];
    const base: StepTrace = {
      index: stepIndex,
      line,
      text: this.program[line] ?? '',
      mnemonic: '',
      operands: [],
      reads: [],
      writes: [],
      flagsBefore: { ...before.flags },
      flagsAfter: { ...before.flags },
      notes: [],
      stateBefore: before,
      stateAfter: before,
    };
    if (ins === undefined || ins === null) {
      return { ...base, error: `第 ${line + 1} 行没有可执行指令` };
    }
    if (ins instanceof Error) {
      return { ...base, error: ins.message };
    }
    const after = cloneState(before);
    try {
      const result = execute(after, ins);
      after.pc = result.branchPc !== undefined ? result.branchPc : this.executableFrom(line + 1);
      return {
        ...base,
        text: ins.text,
        mnemonic: ins.mnemonic,
        operands: result.operands,
        reads: result.reads,
        writes: result.writes,
        flagsAfter: { ...after.flags },
        notes: result.notes,
        stateAfter: after,
      };
    } catch (error) {
      return {
        ...base,
        text: ins.text,
        mnemonic: ins.mnemonic,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /** 预览第 index 步（从当前状态推演，不改变机器状态） */
  peek(index: number): StepTrace {
    if (index < 0) throw new RangeError(`步骤 ${index} 越界`);
    if (index <= this.cursor) return this.traceAt(index, cloneState(this.states[index]));
    let state = cloneState(this.states[this.cursor]);
    let trace = this.traceAt(this.cursor, cloneState(state));
    for (let i = this.cursor; i <= index; i += 1) {
      trace = this.traceAt(i, cloneState(state));
      if (trace.error) return trace;
      state = cloneState(trace.stateAfter);
    }
    return trace;
  }

  /** 前进一步；到达末尾返回 null，出错或超出步数上限返回带 error 的 trace */
  step(): StepTrace | null {
    if (this.halted) return null;
    if (this.cursor >= this.maxSteps) {
      this.stopped = true;
      const before = cloneState(this.states[this.cursor]);
      return {
        index: this.cursor,
        line: before.pc,
        text: this.program[before.pc] ?? '',
        mnemonic: '',
        operands: [],
        reads: [],
        writes: [],
        flagsBefore: { ...before.flags },
        flagsAfter: { ...before.flags },
        notes: [],
        error: `已执行 ${this.maxSteps} 步仍未结束，疑似死循环`,
        stateBefore: before,
        stateAfter: before,
      };
    }
    const trace = this.traceAt(this.cursor, cloneState(this.states[this.cursor]));
    if (trace.error) {
      this.stopped = true;
      return trace;
    }
    this.states[this.cursor + 1] = cloneState(trace.stateAfter);
    this.states.length = this.cursor + 2;
    this.traces[this.cursor] = trace;
    this.traces.length = this.cursor + 1;
    this.dataReadCount += trace.reads.filter((r) => r.kind === 'mem').length;
    this.dataWriteCount += trace.writes.filter((w) => w.kind === 'mem').length;
    this.cursor += 1;
    return trace;
  }

  stepBack(): StepTrace | null {
    if (this.cursor === 0) return null;
    this.stopped = false;
    this.cursor -= 1;
    const trace = this.traces[this.cursor];
    this.dataReadCount -= trace.reads.filter((r) => r.kind === 'mem').length;
    this.dataWriteCount -= trace.writes.filter((w) => w.kind === 'mem').length;
    return trace;
  }

  goto(index: number): void {
    if (index < 0) throw new RangeError(`步骤 ${index} 越界`);
    while (this.cursor > index) this.stepBack();
    while (this.cursor < index) {
      const trace = this.step();
      if (!trace || trace.error) break;
    }
  }

  reset(): void {
    this.states = [this.initialMachineState()];
    this.traces = [];
    this.cursor = 0;
    this.dataReadCount = 0;
    this.dataWriteCount = 0;
    this.stopped = false;
  }

  get dataReads(): number {
    return this.dataReadCount;
  }

  get dataWrites(): number {
    return this.dataWriteCount;
  }

  get currentState(): MachineState {
    return cloneState(this.states[this.cursor]);
  }

  get history(): StepTrace[] {
    return this.traces.slice(0, this.cursor);
  }

  get instructionErrors(): { line: number; message: string }[] {
    return this.instructions
      .map((ins, i) => (ins instanceof Error ? { line: i, message: ins.message } : null))
      .filter((x): x is { line: number; message: string } => x !== null);
  }

  /** 第 line 行的解析错误（行号从 0 起，与 program 下标一致） */
  parseErrorAt(line: number): string | null {
    const ins = this.instructions[line];
    return ins instanceof Error ? ins.message : null;
  }
}

/** 预测校验：学生勾选「哪些位置会变」，由引擎判定对错 */
export interface PredictionTarget {
  id: string;
  label: string;
  kind: 'reg' | 'mem';
  reg?: Reg32;
  addr?: number;
  size?: number;
}

export function predictionTargets(state: MachineState, trace: StepTrace): PredictionTarget[] {
  const targets: PredictionTarget[] = [];
  for (const reg of REG32) {
    targets.push({ id: `reg:${reg}`, label: reg, kind: 'reg', reg });
  }
  const addrs = new Set<number>();
  for (const w of trace.writes) if (w.kind === 'mem' && w.addr !== undefined) addrs.add(w.addr);
  for (const r of trace.reads) if (r.kind === 'mem' && r.addr !== undefined) addrs.add(r.addr);
  for (const addr of [...addrs].sort((a, b) => a - b)) {
    targets.push({
      id: `mem:${addr.toString(16)}`,
      label: `M[0x${addr.toString(16).toUpperCase()}]`,
      kind: 'mem',
      addr,
      size: 4,
    });
  }
  void state;
  return targets;
}

export function changedTargets(trace: StepTrace): Set<string> {
  const changed = new Set<string>();
  for (const w of trace.writes) {
    if (w.before === w.after) continue;
    if (w.kind === 'reg' && w.reg) changed.add(`reg:${w.reg}`);
    if (w.kind === 'mem' && w.addr !== undefined) changed.add(`mem:${w.addr.toString(16)}`);
  }
  return changed;
}

export interface PredictionCheck {
  correct: boolean;
  missed: string[];
  wrong: string[];
  /** 实际被改的位置与新值 */
  actual: { id: string; label: string; before: number; after: number }[];
}

export function checkPrediction(trace: StepTrace, selected: string[]): PredictionCheck {
  const changed = changedTargets(trace);
  const selectedSet = new Set(selected);
  const missed = [...changed].filter((id) => !selectedSet.has(id));
  const wrong = [...selectedSet].filter((id) => !changed.has(id));
  const actual = trace.writes
    .filter((w) => w.before !== w.after)
    .map((w) => ({
      id: w.kind === 'reg' ? `reg:${w.reg}` : `mem:${w.addr!.toString(16)}`,
      label: w.kind === 'reg' ? w.reg! : `M[0x${w.addr!.toString(16).toUpperCase()}]`,
      before: w.before,
      after: w.after,
    }));
  return { correct: missed.length === 0 && wrong.length === 0, missed, wrong, actual };
}

export function formatHex(value: number, width: 8 | 16 | 32 = 32): string {
  const digits = width / 4;
  return `0x${(value >>> 0).toString(16).toUpperCase().padStart(digits, '0')}`;
}

export function formatSigned(value: number, width: 8 | 16 | 32 = 32): number {
  return toSigned(value, width);
}
