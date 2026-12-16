/**
 * 整数加减法与标志位（ZF / SF / OF / CF）。
 *
 * 纯函数、无 React、无 DOM。全部判定用 BigInt 做精确整数运算：
 * - JS 位运算 `a & mask` 返回有符号 int32，32 位加法还会溢出 Number 精度；
 * - 标志位的判据必须来自「未截断的精确结果」，截断后再比较会算错。
 *
 * 约定（与 IA-32 一致）：
 * - CF：加法看无符号进位（ua + ub > 2^width − 1），减法看无符号借位（ua < ub）；
 * - OF：按补码解释的精确结果落在 [−2^(width−1), 2^(width−1) − 1] 之外；
 * - ZF：截断后的结果为 0；SF：截断后结果的最高位。
 */

export type AluWidth = 8 | 16 | 32;
export type AluOp = 'add' | 'sub';

export type FlagName = 'ZF' | 'SF' | 'OF' | 'CF';

export const FLAG_NAMES: FlagName[] = ['ZF', 'SF', 'OF', 'CF'];

export interface Flags {
  ZF: 0 | 1;
  SF: 0 | 1;
  OF: 0 | 1;
  CF: 0 | 1;
}

export class AluError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AluError';
  }
}

export interface AluConfig {
  width: AluWidth;
  a: number;
  b: number;
  op: AluOp;
}

export interface AluOperand {
  /** 原始输入 */
  raw: number;
  /** width 位位模式（无符号） */
  bits: bigint;
  unsigned: number;
  /** 按补码解释 */
  signed: number;
  binary: string;
  hex: string;
}

export interface AluResult {
  width: AluWidth;
  op: AluOp;
  a: AluOperand;
  b: AluOperand;
  /** 按补码解释的精确结果（不截断） */
  exactSigned: bigint;
  /** 按无符号解释的精确结果（减法可能为负，表示借位） */
  exactUnsigned: bigint;
  /** 截断到 width 位后的位模式 */
  resultBits: bigint;
  resultUnsigned: number;
  resultSigned: number;
  resultBinary: string;
  resultHex: string;
  flags: Flags;
  /** 精确结果是否超出无符号范围（等于 CF） */
  carry: boolean;
  /** 精确结果是否超出补码范围（等于 OF） */
  overflow: boolean;
}

export function widthMask(width: AluWidth): bigint {
  return (1n << BigInt(width)) - 1n;
}

export function toHex(value: bigint, width: AluWidth): string {
  return `0x${(value & widthMask(width)).toString(16).toUpperCase().padStart(width / 4, '0')}`;
}

export function toBinary(value: bigint, width: AluWidth): string {
  return (value & widthMask(width)).toString(2).padStart(width, '0');
}

function operandOf(raw: unknown, width: AluWidth, name: string): AluOperand {
  if (typeof raw !== 'number' || !Number.isInteger(raw)) {
    throw new AluError(`${name} 必须是整数，收到 ${JSON.stringify(raw)}`);
  }
  const max = Number(widthMask(width));
  const min = -(max + 1) / 2;
  if (raw > max || raw < min) {
    throw new AluError(
      `${name} = ${raw} 超出 ${width} 位可表示范围（${min} … ${max}）`,
    );
  }
  const bits = BigInt.asUintN(width, BigInt(raw));
  return {
    raw,
    bits,
    unsigned: Number(bits),
    signed: Number(BigInt.asIntN(width, bits)),
    binary: toBinary(bits, width),
    hex: toHex(bits, width),
  };
}

/** 计算 a op b，并给出精确结果、截断结果与四个标志位 */
export function computeAlu(config: AluConfig): AluResult {
  const { width, op } = config;
  if (width !== 8 && width !== 16 && width !== 32) {
    throw new AluError(`不支持的位宽 ${String(width)}，只支持 8、16 或 32`);
  }
  if (op !== 'add' && op !== 'sub') {
    throw new AluError(`不支持的运算 ${JSON.stringify(op)}，只支持 "add" 或 "sub"`);
  }
  const a = operandOf(config.a, width, 'a');
  const b = operandOf(config.b, width, 'b');
  const mask = widthMask(width);
  const aSigned = BigInt.asIntN(width, a.bits);
  const bSigned = BigInt.asIntN(width, b.bits);

  const exactSigned = op === 'add' ? aSigned + bSigned : aSigned - bSigned;
  const exactUnsigned = op === 'add' ? a.bits + b.bits : a.bits - b.bits;
  const resultBits = BigInt.asUintN(width, exactUnsigned);
  const resultSigned = BigInt.asIntN(width, resultBits);

  const carry = op === 'add' ? a.bits + b.bits > mask : a.bits < b.bits;
  const minSigned = -(1n << BigInt(width - 1));
  const maxSigned = (1n << BigInt(width - 1)) - 1n;
  const overflow = exactSigned > maxSigned || exactSigned < minSigned;

  const flags: Flags = {
    ZF: resultBits === 0n ? 1 : 0,
    SF: (resultBits >> BigInt(width - 1)) & 1n ? 1 : 0,
    OF: overflow ? 1 : 0,
    CF: carry ? 1 : 0,
  };

  return {
    width,
    op,
    a,
    b,
    exactSigned,
    exactUnsigned,
    resultBits,
    resultUnsigned: Number(resultBits),
    resultSigned: Number(resultSigned),
    resultBinary: toBinary(resultBits, width),
    resultHex: toHex(resultBits, width),
    flags,
    carry,
    overflow,
  };
}

export interface AluStep {
  index: number;
  key: 'operands' | 'exact' | 'truncate' | 'carry' | 'overflow' | 'zero-sign';
  title: string;
  lines: string[];
}

/** 逐步推导：操作数 → 精确结果 → 截断 → CF → OF → ZF/SF */
export function aluSteps(r: AluResult): AluStep[] {
  const { width, op } = r;
  const opText = op === 'add' ? '+' : '−';
  const maxUnsigned = widthMask(width);
  const minSigned = -(1n << BigInt(width - 1));
  const maxSigned = (1n << BigInt(width - 1)) - 1n;

  const operandLines = [
    `a = ${r.a.raw}（无符号 ${r.a.unsigned}，补码 ${r.a.signed}），位模式 ${r.a.hex} = ${r.a.binary}₂`,
    `b = ${r.b.raw}（无符号 ${r.b.unsigned}，补码 ${r.b.signed}），位模式 ${r.b.hex} = ${r.b.binary}₂`,
    `位宽 ${width} 位：${op === 'add' ? '加法' : '减法'} a ${opText} b，两个操作数都先按 ${width} 位保存。`,
  ];

  const exactLines = [
    `按补码解释的精确结果：${r.a.signed} ${opText} ${r.b.signed} = ${r.exactSigned.toString()}`,
    `按无符号解释的精确结果：${r.a.unsigned} ${opText} ${r.b.unsigned} = ${r.exactUnsigned.toString()}`,
  ];

  const truncateLines = [
    `只保留低 ${width} 位：${r.resultHex} = ${r.resultBinary}₂`,
    `截断后无符号值 = ${r.resultUnsigned}，补码值 = ${r.resultSigned}。`,
  ];

  const carryLines =
    op === 'add'
      ? [
          `加法的 CF 看无符号进位：${r.a.unsigned} + ${r.b.unsigned} = ${r.exactUnsigned.toString()}，` +
            `${width} 位能表示的最大无符号数是 ${maxUnsigned.toString()}。`,
          `${r.exactUnsigned > maxUnsigned ? '超出' : '未超出'} → CF = ${r.flags.CF}。`,
        ]
      : [
          `减法的 CF 看无符号借位：${r.a.unsigned} − ${r.b.unsigned} = ${r.exactUnsigned.toString()}。`,
          `${r.a.bits < r.b.bits ? '被减数小于减数，需要借位' : '不需要借位'} → CF = ${r.flags.CF}。`,
        ];

  const overflowLines = [
    `${width} 位补码能表示的范围是 ${minSigned.toString()} … ${maxSigned.toString()}。`,
    `精确结果 ${r.exactSigned.toString()} ${r.overflow ? '超出' : '没有超出'}这个范围 → OF = ${r.flags.OF}。`,
    'OF 与 CF 互相独立：正溢出（CF=0、OF=1）与无符号进位（CF=1、OF=0）可以分别出现。',
  ];

  const zeroSignLines = [
    `ZF：截断结果${r.resultBits === 0n ? '为 0' : '不为 0'} → ZF = ${r.flags.ZF}。`,
    `SF：截断结果的最高位是 ${r.flags.SF} → SF = ${r.flags.SF}。`,
  ];

  return [
    { index: 0, key: 'operands', title: `第 1 步：读入 ${width} 位操作数`, lines: operandLines },
    { index: 1, key: 'exact', title: '第 2 步：算出不截断的精确结果', lines: exactLines },
    { index: 2, key: 'truncate', title: `第 3 步：截断到 ${width} 位`, lines: truncateLines },
    { index: 3, key: 'carry', title: '第 4 步：判定 CF（无符号）', lines: carryLines },
    { index: 4, key: 'overflow', title: '第 5 步：判定 OF（补码）', lines: overflowLines },
    { index: 5, key: 'zero-sign', title: '第 6 步：判定 ZF 与 SF', lines: zeroSignLines },
  ];
}

export interface FlagsCheck {
  /** 四个标志位都给了预测 */
  complete: boolean;
  correct: boolean;
  missing: FlagName[];
  wrong: FlagName[];
  actual: Flags;
}

/** 预测判定：与真实标志位逐个比较，答案不写死在界面 */
export function checkFlags(actual: Flags, predicted: Partial<Flags>): FlagsCheck {
  const missing: FlagName[] = [];
  const wrong: FlagName[] = [];
  for (const name of FLAG_NAMES) {
    const p = predicted[name];
    if (p === undefined) {
      missing.push(name);
    } else if (p !== actual[name]) {
      wrong.push(name);
    }
  }
  return {
    complete: missing.length === 0,
    correct: missing.length === 0 && wrong.length === 0,
    missing,
    wrong,
    actual,
  };
}

/** 把界面输入框里的整数（十进制或 0x 十六进制）解析成数值；不合法抛错，不截断 */
export function parseOperandText(text: unknown, name = '操作数'): number {
  if (typeof text !== 'string') {
    throw new AluError(`${name}输入必须是字符串`);
  }
  const m = /^([+-]?)(0[xX][0-9a-fA-F]+|[0-9]+)$/.exec(text.trim());
  if (!m) {
    throw new AluError(`${name}「${text}」不是整数（支持 127 或 0x7F）`);
  }
  const sign = m[1] === '-' ? -1 : 1;
  const body = m[2];
  const parsed = body.toLowerCase().startsWith('0x')
    ? Number.parseInt(body.slice(2), 16)
    : Number.parseInt(body, 10);
  const value = sign * parsed;
  if (!Number.isSafeInteger(value)) {
    throw new AluError(`${name}「${text}」超出可精确表示的范围`);
  }
  return value;
}

/**
 * 读取 params（以及可选的 replay.init 覆盖）。
 *
 * 规则：width / a / b / op 都可以被 replay.init 逐项覆盖；任何一项不合法返回中文错误。
 */
export function parseAluParams(
  params: unknown,
  init?: unknown,
): { ok: true; config: AluConfig } | { ok: false; error: string } {
  if (params === null || typeof params !== 'object' || Array.isArray(params)) {
    return { ok: false, error: 'params 必须是对象' };
  }
  const base = params as Record<string, unknown>;
  const initObj =
    init !== null && typeof init === 'object' && !Array.isArray(init)
      ? (init as Record<string, unknown>)
      : null;
  const pick = (key: string): unknown =>
    initObj && initObj[key] !== undefined ? initObj[key] : base[key];

  const width = pick('width');
  if (width !== 8 && width !== 16 && width !== 32) {
    return { ok: false, error: `params.width 必须是 8、16 或 32，收到 ${JSON.stringify(width)}` };
  }
  const op = pick('op');
  if (op !== 'add' && op !== 'sub') {
    return { ok: false, error: `params.op 必须是 "add" 或 "sub"，收到 ${JSON.stringify(op)}` };
  }
  try {
    const a = pick('a');
    const b = pick('b');
    operandOf(a, width, 'params.a');
    operandOf(b, width, 'params.b');
    const config: AluConfig = { width, a: a as number, b: b as number, op };
    computeAlu(config);
    return { ok: true, config };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
