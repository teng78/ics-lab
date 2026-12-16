/**
 * 冯·诺依曼教学机（累加器结构，单步执行）。
 *
 * 教学点（教材 1.1）：
 * - 存储程序：指令和数据同处一个主存，形式上没有区别；
 * - PC 给出「指令地址」，指令里的地址码给出「操作数地址」，从主存读回的才是「数据」；
 * - 每条指令的执行被拆成固定的微操作序列，由控制器发出控制信号。
 *
 * 约定：
 * - 主存按字节编址，base 起 size 字节；
 * - 一个主存单元 width 位（默认 8 位），占 width/8 字节，单元内按大端存放；
 * - 指令字 = 高 4 位操作码 + 低 (width-4) 位地址码，地址码是相对 base 的字节偏移；
 * - 指令区从 base 起顺序存放，第 i 条指令的地址是 base + i × (width/8)；
 * - 越界访问、跳转到非指令地址都报错并停在当前步，不截断、不静默兜底。
 */

export type VnWidth = 8 | 16 | 32;

export interface VnInstructionSpec {
  text: string;
  opcode: string;
  operand?: number;
}

export interface VnMemorySpec {
  base: number;
  size: number;
  bytes?: Record<string, number[]>;
}

export interface VnInit {
  instructions: VnInstructionSpec[];
  memory: VnMemorySpec;
  acc?: number;
  width?: VnWidth;
}

export class VnError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VnError';
  }
}

export class VnMemoryError extends VnError {
  constructor(message: string) {
    super(message);
    this.name = 'VnMemoryError';
  }
}

/* ------------------------------------------------------------------ */
/* 操作码表                                                            */
/* ------------------------------------------------------------------ */

export type OpcodeKind = 'load' | 'store' | 'alu' | 'jmp' | 'hlt';
export type AluOp = 'add' | 'sub' | 'and' | 'or' | 'xor';

export interface OpcodeInfo {
  name: string;
  /** 4 位操作码 */
  code: number;
  label: string;
  needsOperand: boolean;
  kind: OpcodeKind;
  aluOp?: AluOp;
  symbol?: string;
}

/** 操作码编号与教材图 1.2 一致：M 型 1110 = load、1111 = store */
export const VN_OPCODES: OpcodeInfo[] = [
  { name: 'add', code: 0b0001, label: '加：ACC ← ACC + M[addr]', needsOperand: true, kind: 'alu', aluOp: 'add', symbol: '+' },
  { name: 'sub', code: 0b0010, label: '减：ACC ← ACC − M[addr]', needsOperand: true, kind: 'alu', aluOp: 'sub', symbol: '−' },
  { name: 'and', code: 0b0011, label: '与：ACC ← ACC & M[addr]', needsOperand: true, kind: 'alu', aluOp: 'and', symbol: '&' },
  { name: 'or', code: 0b0100, label: '或：ACC ← ACC | M[addr]', needsOperand: true, kind: 'alu', aluOp: 'or', symbol: '|' },
  { name: 'xor', code: 0b0101, label: '异或：ACC ← ACC ^ M[addr]', needsOperand: true, kind: 'alu', aluOp: 'xor', symbol: '^' },
  { name: 'jmp', code: 0b0110, label: '跳转：PC ← addr', needsOperand: true, kind: 'jmp' },
  { name: 'hlt', code: 0b0111, label: '停机', needsOperand: false, kind: 'hlt' },
  { name: 'load', code: 0b1110, label: '取数：ACC ← M[addr]', needsOperand: true, kind: 'load' },
  { name: 'store', code: 0b1111, label: '存数：M[addr] ← ACC', needsOperand: true, kind: 'store' },
];

const OPCODE_BY_NAME = new Map<string, OpcodeInfo>(VN_OPCODES.map((o) => [o.name, o]));
const OPCODE_BY_CODE = new Map<number, OpcodeInfo>(VN_OPCODES.map((o) => [o.code, o]));

/** 解析操作码：支持助记符（不区分大小写）与 4 位二进制串；未知的一律报错 */
export function parseOpcode(raw: unknown): OpcodeInfo {
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new VnError('opcode 必须是非空字符串');
  }
  const key = raw.trim().toLowerCase();
  const byName = OPCODE_BY_NAME.get(key);
  if (byName) return byName;
  if (/^[01]{4}$/.test(key)) {
    const byCode = OPCODE_BY_CODE.get(Number.parseInt(key, 2));
    if (byCode) return byCode;
  }
  throw new VnError(
    `不支持的操作码「${raw}」。支持：${VN_OPCODES.map((o) => o.name).join('、')}（或 4 位二进制操作码）`,
  );
}

export function opcodeNameList(): string {
  return VN_OPCODES.map((o) => o.name).join('、');
}

/* ------------------------------------------------------------------ */
/* 格式化                                                              */
/* ------------------------------------------------------------------ */

export function hex(value: number, digits = 4): string {
  return `0x${(value >>> 0).toString(16).toUpperCase().padStart(digits, '0')}`;
}

export function bin(value: number, width: number): string {
  return (value >>> 0).toString(2).padStart(width, '0').slice(-width);
}

export function wrap(value: number, width: VnWidth): number {
  const mod = 2 ** width;
  return ((value % mod) + mod) % mod;
}

/* ------------------------------------------------------------------ */
/* 参数校验                                                            */
/* ------------------------------------------------------------------ */

export interface VnInstruction {
  index: number;
  /** 指令地址（绝对主存地址） */
  address: number;
  text: string;
  opcode: OpcodeInfo;
  /** 地址码对应的绝对主存地址 */
  operand: number | null;
  /** 地址码字段的值（相对 base 的字节偏移） */
  offset: number | null;
  /** 指令字 */
  word: number;
}

export interface VnProgram {
  width: VnWidth;
  unitBytes: number;
  addrBits: number;
  base: number;
  size: number;
  instructions: VnInstruction[];
  /** 指令区之后的第一个地址 */
  endAddress: number;
  initialAcc: number;
  /** 已校验过的初始数据（地址十六进制串 → 字节数组） */
  initialBytes: Record<string, number[]>;
}

function isInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

export function readVnParams(params: Record<string, unknown>): { program: VnProgram } | { error: string } {
  try {
    return { program: buildProgram(params as unknown as VnInit) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

export function buildProgram(init: VnInit): VnProgram {
  const instructions = init?.instructions;
  if (!Array.isArray(instructions) || instructions.length === 0) {
    throw new VnError('params.instructions 必须是非空数组');
  }
  const memory = init.memory;
  if (!memory || typeof memory !== 'object') {
    throw new VnError('params.memory 必须是 { base, size, bytes? }');
  }
  if (!isInt(memory.base) || memory.base < 0) {
    throw new VnError('params.memory.base 必须是非负整数');
  }
  if (!isInt(memory.size) || memory.size <= 0) {
    throw new VnError('params.memory.size 必须是正整数（字节数）');
  }

  const width: VnWidth = init.width === undefined ? 8 : init.width;
  if (width !== 8 && width !== 16 && width !== 32) {
    throw new VnError('params.width 只能是 8、16 或 32');
  }
  const unitBytes = width / 8;
  const addrBits = width - 4;
  const addrLimit = 2 ** addrBits;
  const instrBytes = instructions.length * unitBytes;
  if (instrBytes > memory.size) {
    throw new VnError(
      `指令区需要 ${instrBytes} 字节（${instructions.length} 条 × ${unitBytes} 字节），超出主存 ${memory.size} 字节`,
    );
  }

  const initialBytes: Record<string, number[]> = {};
  for (const [addrText, bytes] of Object.entries(memory.bytes ?? {})) {
    if (!/^[0-9a-fA-F]+$/.test(addrText)) {
      throw new VnError(`params.memory.bytes 的地址「${addrText}」不是十六进制`);
    }
    const addr = Number.parseInt(addrText, 16);
    if (!Array.isArray(bytes) || bytes.some((b) => !isInt(b) || b < 0 || b > 255)) {
      throw new VnError(`params.memory.bytes[${addrText}] 必须是 0–255 的字节数组`);
    }
    if (addr < memory.base || addr + bytes.length > memory.base + memory.size) {
      throw new VnMemoryError(
        `初始内存 ${hex(addr)}（${bytes.length} 字节）越出主存范围 ${hex(memory.base)}–${hex(memory.base + memory.size - 1)}`,
      );
    }
    for (let i = 0; i < bytes.length; i += 1) {
      const at = addr + i;
      if (at >= memory.base && at < memory.base + instrBytes) {
        throw new VnError(`初始内存 ${hex(at)} 落在指令区内（指令区 ${hex(memory.base)}–${hex(memory.base + instrBytes - 1)}），数据不能覆盖指令`);
      }
    }
    initialBytes[addrText] = bytes.slice();
  }

  const parsed: VnInstruction[] = instructions.map((raw, i) => {
    if (!raw || typeof raw !== 'object') {
      throw new VnError(`params.instructions[${i}] 必须是对象 { text, opcode, operand? }`);
    }
    if (typeof raw.text !== 'string' || raw.text.trim() === '') {
      throw new VnError(`params.instructions[${i}].text 必须是非空字符串`);
    }
    let info: OpcodeInfo;
    try {
      info = parseOpcode(raw.opcode);
    } catch (error) {
      throw new VnError(`params.instructions[${i}].opcode：${error instanceof Error ? error.message : String(error)}`);
    }
    let operand: number | null = null;
    let offset: number | null = null;
    if (info.needsOperand) {
      if (!isInt(raw.operand)) {
        throw new VnError(`params.instructions[${i}]（${info.name}）需要整数 operand 作为地址码`);
      }
      offset = raw.operand - memory.base;
      if (offset < 0 || offset >= addrLimit) {
        throw new VnError(
          `params.instructions[${i}] 的 operand ${hex(raw.operand)} 超出 ${width} 位指令字能表示的地址码范围` +
            `（基址 ${hex(memory.base)} 起 ${addrLimit} 字节内）`,
        );
      }
      operand = raw.operand;
    } else if (raw.operand !== undefined) {
      throw new VnError(`params.instructions[${i}]（${info.name}）不接受 operand`);
    }
    const address = memory.base + i * unitBytes;
    const word = info.code * 2 ** addrBits + (offset ?? 0);
    return { index: i, address, text: raw.text, opcode: info, operand, offset, word };
  });

  let initialAcc = 0;
  if (init.acc !== undefined) {
    if (!isInt(init.acc) || init.acc < 0 || init.acc > 2 ** width - 1) {
      throw new VnError(`params.acc 必须是 0–${2 ** width - 1} 的整数（${width} 位无符号）`);
    }
    initialAcc = init.acc;
  }

  return {
    width,
    unitBytes,
    addrBits,
    base: memory.base,
    size: memory.size,
    instructions: parsed,
    endAddress: memory.base + instrBytes,
    initialAcc,
    initialBytes,
  };
}

/* ------------------------------------------------------------------ */
/* 状态与轨迹                                                          */
/* ------------------------------------------------------------------ */

export interface VnState {
  pc: number;
  ir: number | null;
  mar: number | null;
  mdr: number | null;
  acc: number;
  memory: Uint8Array;
  base: number;
  size: number;
  width: VnWidth;
  halted: boolean;
}

export type VnPhase = 'fetch' | 'decode' | 'execute';
export type VnTarget = 'PC' | 'IR' | 'MAR' | 'MDR' | 'ACC' | 'M';
export type AddressRole = 'instruction' | 'operand';

export interface VnBusAccess {
  /** 这次访存用的是指令地址还是操作数地址 */
  role: AddressRole;
  kind: 'read' | 'write';
  addr: number;
  size: number;
  /** 读回或写入的数据 */
  value: number;
}

export interface VnChange {
  target: VnTarget;
  before: number | null;
  after: number | null;
  /** target 为 M 时的地址 */
  addr?: number;
}

export interface VnMicroOp {
  /** 1 基序号 */
  order: number;
  phase: VnPhase;
  text: string;
  detail: string;
  signals: string[];
  bus?: VnBusAccess;
  changes: VnChange[];
  failed?: boolean;
}

export interface VnStep {
  /** 第几步（0 基，按执行顺序计数） */
  index: number;
  instructionIndex: number;
  instructionAddress: number;
  instruction: VnInstruction;
  microOps: VnMicroOp[];
  stateBefore: VnState;
  stateAfter: VnState;
  error?: string;
  /** 出错的微操作序号（1 基） */
  errorAt?: number;
}

export interface DecodedWord {
  info: OpcodeInfo;
  code: number;
  offset: number;
  /** 地址码对应的绝对主存地址 */
  operand: number;
}

export function decodeWord(word: number, width: VnWidth, base: number): DecodedWord {
  const addrBits = width - 4;
  const code = (word >>> addrBits) & 0xf;
  const offset = word & (2 ** addrBits - 1);
  const info = OPCODE_BY_CODE.get(code);
  if (!info) {
    throw new VnError(`指令字 ${hex(word, width / 4)} 的操作码 ${bin(code, 4)} 未定义`);
  }
  return { info, code, offset, operand: base + offset };
}

function cloneState(state: VnState): VnState {
  return {
    pc: state.pc,
    ir: state.ir,
    mar: state.mar,
    mdr: state.mdr,
    acc: state.acc,
    memory: new Uint8Array(state.memory),
    base: state.base,
    size: state.size,
    width: state.width,
    halted: state.halted,
  };
}

function checkRange(state: VnState, addr: number, size: number, what: string): void {
  if (addr < state.base || addr + size > state.base + state.size) {
    throw new VnMemoryError(
      `${what} ${hex(addr)}（${size} 字节）越出主存范围 ${hex(state.base)}–${hex(state.base + state.size - 1)}`,
    );
  }
}

function readWord(state: VnState, addr: number, size: number): number {
  checkRange(state, addr, size, '访问地址');
  let value = 0;
  for (let i = 0; i < size; i += 1) {
    value = value * 256 + state.memory[addr - state.base + i];
  }
  return wrap(value, state.width);
}

function writeWord(state: VnState, addr: number, size: number, value: number): void {
  checkRange(state, addr, size, '访问地址');
  for (let i = 0; i < size; i += 1) {
    state.memory[addr - state.base + i] = Math.floor(value / 256 ** (size - 1 - i)) % 256;
  }
}

/* ------------------------------------------------------------------ */
/* 机器                                                                */
/* ------------------------------------------------------------------ */

export class VnMachine {
  readonly program: VnProgram;
  private readonly maxSteps: number;
  private states: VnState[] = [];
  private traces: VnStep[] = [];
  private cursor = 0;
  private stopped = false;

  constructor(program: VnProgram, options: { maxSteps?: number } = {}) {
    this.program = program;
    this.maxSteps = options.maxSteps ?? 200;
    this.states = [this.initialState()];
  }

  private initialState(): VnState {
    const { program } = this;
    const memory = new Uint8Array(program.size);
    // 指令区
    for (const ins of program.instructions) {
      writeWord(
        { pc: 0, ir: null, mar: null, mdr: null, acc: 0, memory, base: program.base, size: program.size, width: program.width, halted: false },
        ins.address,
        program.unitBytes,
        ins.word,
      );
    }
    // 数据区（params.memory.bytes）
    for (const [addrText, bytes] of Object.entries(program.initialBytes)) {
      const addr = Number.parseInt(addrText, 16);
      bytes.forEach((b, i) => {
        memory[addr - program.base + i] = b & 0xff;
      });
    }
    return {
      pc: program.base,
      ir: null,
      mar: null,
      mdr: null,
      acc: program.initialAcc,
      memory,
      base: program.base,
      size: program.size,
      width: program.width,
      halted: false,
    };
  }

  /** 指令条数 */
  get length(): number {
    return this.program.instructions.length;
  }

  /** 已执行的指令条数 */
  get position(): number {
    return this.cursor;
  }

  get halted(): boolean {
    if (this.stopped) return true;
    const state = this.states[this.cursor];
    return state.halted || state.pc === this.program.endAddress;
  }

  /** 因出错或超出步数上限而停止 */
  get failed(): boolean {
    return this.stopped;
  }

  get currentState(): VnState {
    return cloneState(this.states[this.cursor]);
  }

  get history(): VnStep[] {
    return this.traces.slice(0, this.cursor);
  }

  instructionIndexAt(addr: number): number | null {
    const { base, unitBytes, instructions } = this.program;
    const offset = addr - base;
    if (offset < 0 || offset % unitBytes !== 0) return null;
    const index = offset / unitBytes;
    return index >= 0 && index < instructions.length ? index : null;
  }

  reset(): void {
    this.states = [this.initialState()];
    this.traces = [];
    this.cursor = 0;
    this.stopped = false;
  }

  private traceAt(index: number, before: VnState): VnStep {
    const { program } = this;
    const { width, unitBytes, addrBits, base, size, endAddress } = program;
    const instructionIndex = this.instructionIndexAt(before.pc);

    if (instructionIndex === null) {
      const fallback = program.instructions[0];
      return {
        index,
        instructionIndex: -1,
        instructionAddress: before.pc,
        instruction: fallback,
        microOps: [],
        stateBefore: before,
        stateAfter: before,
        error: `PC 指向的地址 ${hex(before.pc)} 不是指令地址，无法取指`,
        errorAt: 1,
      };
    }

    const instruction = program.instructions[instructionIndex];
    const s = cloneState(before);
    const ops: VnMicroOp[] = [];
    /** 当前正在尝试的微操作；出错时用它补一条 failed 记录 */
    const attempted: { phase: VnPhase; text: string; detail: string; signals: string[] }[] = [];
    /** 译码结果；用数组持有，避免闭包赋值后的类型收窄问题 */
    const decodedHolder: DecodedWord[] = [];

    const step = (
      phase: VnPhase,
      text: string,
      detail: string,
      signals: string[],
      compute: () => { changes: VnChange[]; bus?: VnBusAccess },
    ): void => {
      attempted.length = 0;
      attempted.push({ phase, text, detail, signals });
      const result = compute();
      attempted.length = 0;
      ops.push({ order: ops.length + 1, phase, text, detail, signals, bus: result.bus, changes: result.changes });
    };

    const head = {
      index,
      instructionIndex,
      instructionAddress: before.pc,
      instruction,
    };

    try {
      /* ---------- 取指令阶段 ---------- */
      step('fetch', 'MAR ← PC', `把指令地址 ${hex(before.pc)} 送到主存地址寄存器 MAR`, [], () => {
        const prev = s.mar;
        s.mar = s.pc;
        return { changes: [{ target: 'MAR', before: prev, after: s.pc }] };
      });

      step('fetch', 'MDR ← M[MAR]', `主存读：${hex(before.pc)} 处存放的是指令字`, ['Read'], () => {
        const value = readWord(s, s.pc, unitBytes);
        const prev = s.mdr;
        s.mdr = value;
        return {
          bus: { role: 'instruction', kind: 'read', addr: s.pc, size: unitBytes, value },
          changes: [{ target: 'MDR', before: prev, after: value }],
        };
      });

      step('fetch', 'IR ← MDR', '指令字送入指令寄存器 IR 暂存，供控制器译码', [], () => {
        const prev = s.ir;
        s.ir = s.mdr;
        return { changes: [{ target: 'IR', before: prev, after: s.mdr }] };
      });

      step('fetch', `PC ← PC + ${unitBytes}`, `顺序型指令：下一条指令地址 = 当前指令地址 + 1 个单元（${unitBytes} 字节）`, [], () => {
        const prev = s.pc;
        s.pc = prev + unitBytes;
        return { changes: [{ target: 'PC', before: prev, after: s.pc }] };
      });

      /* ---------- 译码阶段 ---------- */
      step(
        'decode',
        '控制器译码',
        `取 IR 的高 4 位 ${bin(instruction.opcode.code, 4)} 译码为「${instruction.opcode.name}」` +
          (instruction.operand === null
            ? '；该指令没有地址码'
            : `；低 ${addrBits} 位地址码给出操作数地址 ${hex(instruction.operand)}`),
        [],
        () => {
          decodedHolder.push(decodeWord(s.ir as number, width, base));
          return { changes: [] };
        },
      );
      const decoded = decodedHolder[0];
      const info = decoded.info;
      const operandAddr = decoded.operand;

      /* ---------- 执行阶段 ---------- */
      const marStep = (): void => {
        step('execute', `MAR ← ${hex(operandAddr)}`, '这次送上地址线的是指令地址码给出的操作数地址，不是 PC', [], () => {
          if (operandAddr < base || operandAddr + unitBytes > base + size) {
            throw new VnMemoryError(
              `操作数地址 ${hex(operandAddr)}（${unitBytes} 字节）越出主存范围 ${hex(base)}–${hex(base + size - 1)}`,
            );
          }
          const prev = s.mar;
          s.mar = operandAddr;
          return { changes: [{ target: 'MAR', before: prev, after: operandAddr }] };
        });
      };

      const readOperand = (): void => {
        step('execute', 'MDR ← M[MAR]', `主存读：${hex(operandAddr)} 处存放的是数据`, ['Read'], () => {
          const value = readWord(s, operandAddr, unitBytes);
          const prev = s.mdr;
          s.mdr = value;
          return {
            bus: { role: 'operand', kind: 'read', addr: operandAddr, size: unitBytes, value },
            changes: [{ target: 'MDR', before: prev, after: value }],
          };
        });
      };

      if (info.kind === 'load') {
        marStep();
        readOperand();
        step('execute', 'ACC ← MDR', '把读回的数据送入累加器 ACC', [], () => {
          const prev = s.acc;
          s.acc = s.mdr as number;
          return { changes: [{ target: 'ACC', before: prev, after: s.acc }] };
        });
      } else if (info.kind === 'store') {
        marStep();
        step('execute', 'MDR ← ACC', '要写入主存的数据先放进 MDR', [], () => {
          const prev = s.mdr;
          s.mdr = s.acc;
          return { changes: [{ target: 'MDR', before: prev, after: s.acc }] };
        });
        step('execute', 'M[MAR] ← MDR', `主存写：把数据写到 ${hex(operandAddr)}`, ['Write'], () => {
          const before = readWord(s, operandAddr, unitBytes);
          const value = s.mdr as number;
          writeWord(s, operandAddr, unitBytes, value);
          return {
            bus: { role: 'operand', kind: 'write', addr: operandAddr, size: unitBytes, value },
            changes: [{ target: 'M', before, after: value, addr: operandAddr }],
          };
        });
      } else if (info.kind === 'alu') {
        marStep();
        readOperand();
        const symbol = info.symbol ?? '?';
        step('execute', `ACC ← ACC ${symbol} MDR`, `运算器执行「${info.aluOp}」，结果送回 ACC`, [`ALUop=${info.aluOp}`], () => {
          const prev = s.acc;
          const operandValue = s.mdr as number;
          let result: number;
          switch (info.aluOp) {
            case 'add':
              result = prev + operandValue;
              break;
            case 'sub':
              result = prev - operandValue;
              break;
            case 'and':
              result = prev & operandValue;
              break;
            case 'or':
              result = prev | operandValue;
              break;
            case 'xor':
              result = prev ^ operandValue;
              break;
            default:
              throw new VnError(`尚未实现的运算「${String(info.aluOp)}」`);
          }
          s.acc = wrap(result, width);
          return { changes: [{ target: 'ACC', before: prev, after: s.acc }] };
        });
      } else if (info.kind === 'jmp') {
        step('execute', `PC ← ${hex(operandAddr)}`, '跳转型指令：下一条指令地址由地址码给出，覆盖取指阶段的 PC 增量', [], () => {
          if (this.instructionIndexAt(operandAddr) === null && operandAddr !== endAddress) {
            throw new VnError(`跳转目标 ${hex(operandAddr)} 不是指令地址`);
          }
          const prev = s.pc;
          s.pc = operandAddr;
          return { changes: [{ target: 'PC', before: prev, after: operandAddr }] };
        });
      } else {
        step('execute', '停机', '控制器发出停机信号，程序执行结束', ['Halt'], () => {
          s.halted = true;
          return { changes: [] };
        });
      }

      return { ...head, microOps: ops, stateBefore: before, stateAfter: s };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const p = attempted[0];
      if (p) {
        ops.push({ order: ops.length + 1, phase: p.phase, text: p.text, detail: p.detail, signals: p.signals, changes: [], failed: true });
      }
      return { ...head, microOps: ops, stateBefore: before, stateAfter: before, error: message, errorAt: ops.length };
    }
  }

  /** 预览第 index 步，不改变机器状态 */
  peek(index: number): VnStep {
    if (!Number.isInteger(index) || index < 0 || index > this.length) {
      throw new RangeError(`步骤 ${index} 越界（共 ${this.length} 条指令）`);
    }
    if (index <= this.cursor) return this.traceAt(index, cloneState(this.states[index]));
    let state = cloneState(this.states[this.cursor]);
    let trace = this.traceAt(this.cursor, state);
    for (let i = this.cursor; i <= index; i += 1) {
      if (state.halted || state.pc === this.program.endAddress) {
        return {
          ...trace,
          index,
          error: `程序已执行完毕，没有第 ${index + 1} 步`,
          errorAt: undefined,
        };
      }
      trace = this.traceAt(i, cloneState(state));
      if (trace.error) return trace;
      state = cloneState(trace.stateAfter);
    }
    return trace;
  }

  /** 执行下一条指令；已结束返回 null，出错或超出步数上限返回带 error 的轨迹（不推进） */
  step(): VnStep | null {
    if (this.halted) return null;
    if (this.cursor >= this.maxSteps) {
      this.stopped = true;
      const before = cloneState(this.states[this.cursor]);
      return {
        index: this.cursor,
        instructionIndex: -1,
        instructionAddress: before.pc,
        instruction: this.program.instructions[0],
        microOps: [],
        stateBefore: before,
        stateAfter: before,
        error: `已执行 ${this.maxSteps} 条指令仍未结束，疑似死循环`,
        errorAt: 1,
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
    this.cursor += 1;
    return trace;
  }

  stepBack(): VnStep | null {
    if (this.cursor === 0) return null;
    this.stopped = false;
    this.cursor -= 1;
    return this.traces[this.cursor];
  }

  goto(index: number): void {
    if (!Number.isInteger(index) || index < 0 || index > this.length) {
      throw new RangeError(`步骤 ${index} 越界（共 ${this.length} 条指令）`);
    }
    while (this.cursor > index) this.stepBack();
    while (this.cursor < index) {
      const trace = this.step();
      if (!trace || trace.error) break;
    }
  }
}

/* ------------------------------------------------------------------ */
/* 预测校验                                                            */
/* ------------------------------------------------------------------ */

export interface VnPredictionTarget {
  id: VnTarget;
  label: string;
}

export const VN_TARGETS: VnPredictionTarget[] = [
  { id: 'PC', label: 'PC（程序计数器）' },
  { id: 'IR', label: 'IR（指令寄存器）' },
  { id: 'MAR', label: 'MAR（主存地址寄存器）' },
  { id: 'MDR', label: 'MDR（主存数据寄存器）' },
  { id: 'ACC', label: 'ACC（累加器）' },
  { id: 'M', label: '主存单元' },
];

export function changedTargets(step: VnStep): Set<string> {
  const changed = new Set<string>();
  for (const op of step.microOps) {
    if (op.failed) continue;
    for (const change of op.changes) {
      if (change.before === change.after) continue;
      changed.add(change.target);
    }
  }
  return changed;
}

export interface VnPredictionCheck {
  correct: boolean;
  missed: string[];
  wrong: string[];
  actual: { id: string; label: string; before: number | null; after: number | null }[];
}

const TARGET_LABEL = new Map<string, string>(VN_TARGETS.map((t) => [t.id, t.label]));

export function checkPrediction(step: VnStep, selected: string[]): VnPredictionCheck {
  const changed = changedTargets(step);
  const selectedSet = new Set(selected);
  const missed = [...changed].filter((id) => !selectedSet.has(id));
  const wrong = [...selectedSet].filter((id) => !changed.has(id));
  const actual: VnPredictionCheck['actual'] = [];
  const seen = new Set<string>();
  for (const op of step.microOps) {
    if (op.failed) continue;
    for (const change of op.changes) {
      if (change.before === change.after || seen.has(change.target)) continue;
      seen.add(change.target);
      actual.push({
        id: change.target,
        label: TARGET_LABEL.get(change.target) ?? change.target,
        before: change.before,
        after: change.after,
      });
    }
  }
  return { correct: missed.length === 0 && wrong.length === 0, missed, wrong, actual };
}
