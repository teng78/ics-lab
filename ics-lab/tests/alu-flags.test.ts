import { describe, expect, it } from 'vitest';
import {
  AluError,
  FLAG_NAMES,
  aluSteps,
  checkFlags,
  computeAlu,
  parseAluParams,
  parseOperandText,
  toBinary,
  toHex,
  widthMask,
  type AluConfig,
} from '../src/core/algorithms/alu/flags';

function run(config: AluConfig) {
  return computeAlu(config);
}

describe('验收数据：8 位 0x7F + 1 → OF = 1 / CF = 0', () => {
  it('结果截断为 0x80，OF = 1、CF = 0、SF = 1、ZF = 0', () => {
    const r = run({ width: 8, a: 0x7f, b: 1, op: 'add' });
    expect(r.resultHex).toBe('0x80');
    expect(r.resultUnsigned).toBe(0x80);
    expect(r.resultSigned).toBe(-128);
    expect(r.flags.OF).toBe(1);
    expect(r.flags.CF).toBe(0);
    expect(r.flags.SF).toBe(1);
    expect(r.flags.ZF).toBe(0);
    expect(r.overflow).toBe(true);
    expect(r.carry).toBe(false);
  });

  it('精确结果不截断：127 + 1 = 128，超出 8 位补码上限 127', () => {
    const r = run({ width: 8, a: 0x7f, b: 1, op: 'add' });
    expect(r.exactSigned).toBe(128n);
    expect(r.exactUnsigned).toBe(128n);
  });

  it('params 解析后得到同一结果', () => {
    const parsed = parseAluParams({ width: 8, a: 0x7f, b: 1, op: 'add' });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const r = computeAlu(parsed.config);
    expect(r.flags).toEqual({ ZF: 0, SF: 1, OF: 1, CF: 0 });
  });
});

describe('验收数据：8 位 0xFF + 1 → OF = 0 / CF = 1', () => {
  it('结果截断为 0x00，OF = 0、CF = 1、ZF = 1、SF = 0', () => {
    const r = run({ width: 8, a: 0xff, b: 1, op: 'add' });
    expect(r.resultHex).toBe('0x00');
    expect(r.resultUnsigned).toBe(0);
    expect(r.resultSigned).toBe(0);
    expect(r.flags.OF).toBe(0);
    expect(r.flags.CF).toBe(1);
    expect(r.flags.ZF).toBe(1);
    expect(r.flags.SF).toBe(0);
  });

  it('精确结果 255 + 1 = 256，超出 8 位无符号上限 255', () => {
    const r = run({ width: 8, a: 0xff, b: 1, op: 'add' });
    expect(r.exactSigned).toBe(0n);
    expect(r.exactUnsigned).toBe(256n);
  });
});

describe('16 位与 32 位', () => {
  it('16 位 0x7FFF + 1 → OF = 1 / CF = 0', () => {
    const r = run({ width: 16, a: 0x7fff, b: 1, op: 'add' });
    expect(r.resultHex).toBe('0x8000');
    expect(r.flags.OF).toBe(1);
    expect(r.flags.CF).toBe(0);
  });

  it('16 位 0xFFFF + 1 → OF = 0 / CF = 1', () => {
    const r = run({ width: 16, a: 0xffff, b: 1, op: 'add' });
    expect(r.resultHex).toBe('0x0000');
    expect(r.flags.OF).toBe(0);
    expect(r.flags.CF).toBe(1);
    expect(r.flags.ZF).toBe(1);
  });

  it('32 位 0x7FFFFFFF + 1 → OF = 1 / CF = 0', () => {
    const r = run({ width: 32, a: 0x7fffffff, b: 1, op: 'add' });
    expect(r.resultHex).toBe('0x80000000');
    expect(r.flags.OF).toBe(1);
    expect(r.flags.CF).toBe(0);
    expect(r.resultSigned).toBe(-2147483648);
  });

  it('32 位 0xFFFFFFFF + 1 → OF = 0 / CF = 1（位运算在这里会溢出，必须用 BigInt）', () => {
    const r = run({ width: 32, a: 0xffffffff, b: 1, op: 'add' });
    expect(r.resultHex).toBe('0x00000000');
    expect(r.flags.OF).toBe(0);
    expect(r.flags.CF).toBe(1);
    expect(r.exactUnsigned).toBe(4294967296n);
  });

  it('32 位最大值与最小值之间的减法', () => {
    const r = run({ width: 32, a: 0x80000000, b: 1, op: 'sub' });
    expect(r.resultHex).toBe('0x7FFFFFFF');
    expect(r.flags.OF).toBe(1);
    expect(r.flags.CF).toBe(0);
  });
});

describe('减法与借位', () => {
  it('8 位 0x00 − 1：借位 CF = 1，不溢出 OF = 0', () => {
    const r = run({ width: 8, a: 0, b: 1, op: 'sub' });
    expect(r.resultHex).toBe('0xFF');
    expect(r.resultSigned).toBe(-1);
    expect(r.flags.CF).toBe(1);
    expect(r.flags.OF).toBe(0);
    expect(r.flags.SF).toBe(1);
    expect(r.flags.ZF).toBe(0);
  });

  it('8 位 0x80 − 1：−128 − 1 超出补码范围 → OF = 1，无借位 CF = 0', () => {
    const r = run({ width: 8, a: 0x80, b: 1, op: 'sub' });
    expect(r.resultHex).toBe('0x7F');
    expect(r.flags.OF).toBe(1);
    expect(r.flags.CF).toBe(0);
  });

  it('相减得 0：ZF = 1，CF = 0', () => {
    const r = run({ width: 8, a: 0x5a, b: 0x5a, op: 'sub' });
    expect(r.resultHex).toBe('0x00');
    expect(r.flags.ZF).toBe(1);
    expect(r.flags.CF).toBe(0);
    expect(r.flags.OF).toBe(0);
  });

  it('负数输入按补码存放', () => {
    const r = run({ width: 8, a: -1, b: -1, op: 'add' });
    expect(r.a.hex).toBe('0xFF');
    expect(r.a.signed).toBe(-1);
    expect(r.resultHex).toBe('0xFE');
    expect(r.flags.CF).toBe(1);
    expect(r.flags.OF).toBe(0);
  });
});

describe('非法输入必须报错，不截断', () => {
  it('超出位宽范围', () => {
    expect(() => run({ width: 8, a: 256, b: 1, op: 'add' })).toThrow(/超出 8 位可表示范围/);
    expect(() => run({ width: 8, a: -129, b: 1, op: 'add' })).toThrow(/超出 8 位可表示范围/);
    expect(() => run({ width: 16, a: 0x10000, b: 1, op: 'add' })).toThrow(/超出 16 位可表示范围/);
    expect(() => run({ width: 32, a: 4294967296, b: 1, op: 'add' })).toThrow(/超出 32 位可表示范围/);
  });

  it('非整数、非数值', () => {
    expect(() => run({ width: 8, a: 1.5, b: 1, op: 'add' })).toThrow(/必须是整数/);
    expect(() => run({ width: 8, a: '1' as unknown as number, b: 1, op: 'add' })).toThrow(/必须是整数/);
  });

  it('不支持的位宽与运算', () => {
    expect(() => run({ width: 64 as unknown as 8, a: 1, b: 1, op: 'add' })).toThrow(/只支持 8、16 或 32/);
    expect(() => run({ width: 8, a: 1, b: 1, op: 'mul' as unknown as 'add' })).toThrow(/只支持 "add" 或 "sub"/);
  });

  it('params 不合法时返回中文错误', () => {
    expect(parseAluParams({ width: 8, a: 1, b: 1 }).ok).toBe(false);
    expect(parseAluParams({ a: 1, b: 1, op: 'add' }).ok).toBe(false);
    expect(parseAluParams({ width: 12, a: 1, b: 1, op: 'add' }).ok).toBe(false);
    expect(parseAluParams({ width: 8, a: 1, b: 1, op: 'xor' }).ok).toBe(false);
    expect(parseAluParams({ width: 8, a: 300, b: 1, op: 'add' }).ok).toBe(false);
    expect(parseAluParams(null).ok).toBe(false);
  });

  it('错误类型是 AluError', () => {
    expect(() => run({ width: 8, a: 256, b: 1, op: 'add' })).toThrow(AluError);
  });
});

describe('输入框解析', () => {
  it('十进制与 0x 十六进制', () => {
    expect(parseOperandText('127', 'a')).toBe(127);
    expect(parseOperandText('0x7F', 'a')).toBe(127);
    expect(parseOperandText('-1', 'a')).toBe(-1);
  });

  it('非法输入报错', () => {
    expect(() => parseOperandText('', 'a')).toThrow(/不是整数/);
    expect(() => parseOperandText('1.5', 'a')).toThrow(/不是整数/);
    expect(() => parseOperandText('zz', 'a')).toThrow(/不是整数/);
  });
});

describe('标志位预测由算法判定', () => {
  it('四个都预测对 → correct', () => {
    const r = run({ width: 8, a: 0x7f, b: 1, op: 'add' });
    const check = checkFlags(r.flags, { ZF: 0, SF: 1, OF: 1, CF: 0 });
    expect(check.complete).toBe(true);
    expect(check.correct).toBe(true);
    expect(check.wrong).toEqual([]);
    expect(check.missing).toEqual([]);
  });

  it('漏预测 → complete = false 且列出漏掉的标志位', () => {
    const r = run({ width: 8, a: 0xff, b: 1, op: 'add' });
    const check = checkFlags(r.flags, { ZF: 1, SF: 0 });
    expect(check.complete).toBe(false);
    expect(check.correct).toBe(false);
    expect(check.missing).toEqual(['OF', 'CF']);
  });

  it('猜错 → wrong 列出猜错的标志位', () => {
    const r = run({ width: 8, a: 0xff, b: 1, op: 'add' });
    const check = checkFlags(r.flags, { ZF: 1, SF: 0, OF: 1, CF: 1 });
    expect(check.complete).toBe(true);
    expect(check.correct).toBe(false);
    expect(check.wrong).toEqual(['OF']);
    expect(check.actual).toEqual({ ZF: 1, SF: 0, OF: 0, CF: 1 });
  });

  it('标志位名字固定为 ZF / SF / OF / CF', () => {
    expect(FLAG_NAMES).toEqual(['ZF', 'SF', 'OF', 'CF']);
  });
});

describe('replay.init 覆盖', () => {
  it('init 逐项覆盖 a / b / op / width', () => {
    const r = parseAluParams({ width: 8, a: 0x7f, b: 1, op: 'add' }, { a: 0xff });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.config.a).toBe(0xff);
    expect(computeAlu(r.config).flags).toEqual({ ZF: 1, SF: 0, OF: 0, CF: 1 });

    const opOverride = parseAluParams({ width: 8, a: 0x7f, b: 1, op: 'add' }, { op: 'sub' });
    expect(opOverride.ok).toBe(true);
    if (!opOverride.ok) return;
    expect(computeAlu(opOverride.config).resultHex).toBe('0x7E');
  });

  it('init 里的值不合法同样报错', () => {
    const r = parseAluParams({ width: 8, a: 1, b: 1, op: 'add' }, { a: 999 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/超出 8 位可表示范围/);
  });
});

describe('逐步推导与格式', () => {
  it('六步：操作数 → 精确结果 → 截断 → CF → OF → ZF/SF', () => {
    const r = run({ width: 8, a: 0x7f, b: 1, op: 'add' });
    const steps = aluSteps(r);
    expect(steps.map((s) => s.key)).toEqual(['operands', 'exact', 'truncate', 'carry', 'overflow', 'zero-sign']);
    expect(steps[1].lines.join('')).toContain('128');
    expect(steps[3].lines.join('')).toContain('CF = 0');
    expect(steps[4].lines.join('')).toContain('OF = 1');
  });

  it('十六进制与二进制按位宽补齐', () => {
    expect(toHex(0x80n, 8)).toBe('0x80');
    expect(toHex(0x80n, 32)).toBe('0x00000080');
    expect(toBinary(0x80n, 8)).toBe('10000000');
    expect(toBinary(0x80n, 16)).toBe('0000000010000000');
    expect(widthMask(8)).toBe(255n);
    expect(widthMask(32)).toBe(4294967295n);
  });
});
