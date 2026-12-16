import { describe, expect, it } from 'vitest';
import {
  CATEGORY_LABEL,
  checkCategoryPrediction,
  decodeFloat,
  encodeDecimal,
  exactDecimalString,
  fieldOfBit,
  floatFormat,
  floatSteps,
  getBit,
  parseHexBits,
  parseIeee754Params,
  setBit,
  toggleBit,
} from '../src/core/algorithms/float/ieee754';

const F32 = 32 as const;
const F64 = 64 as const;

function decodeHex(hex: string, width: 32 | 64 = 32) {
  return decodeFloat(parseHexBits(hex, width), width);
}

describe('格式参数（binary32 / binary64）', () => {
  it('32 位：1 + 8 + 23，偏置 127', () => {
    const f = floatFormat(32);
    expect(f.exponentBits).toBe(8);
    expect(f.fractionBits).toBe(23);
    expect(f.bias).toBe(127);
    expect(f.exponentAllOnes).toBe(255n);
    expect(f.maxExponent).toBe(127);
    expect(f.minExponent).toBe(-126);
  });

  it('64 位：1 + 11 + 52，偏置 1023', () => {
    const f = floatFormat(64);
    expect(f.exponentBits).toBe(11);
    expect(f.fractionBits).toBe(52);
    expect(f.bias).toBe(1023);
    expect(f.exponentAllOnes).toBe(2047n);
    expect(f.maxExponent).toBe(1023);
    expect(f.minExponent).toBe(-1022);
  });

  it('其他位宽一律报错，不静默兜底', () => {
    expect(() => floatFormat(16)).toThrow(/只支持 32 或 64/);
    expect(() => floatFormat(128)).toThrow(/只支持 32 或 64/);
  });
});

describe('验收数据：0x3F800000 = 1.0', () => {
  it('符号 0、阶码字段 127、尾数 0 → 正规数，精确值 1', () => {
    const d = decodeHex('0x3F800000');
    expect(d.signBit).toBe(0);
    expect(d.exponentField).toBe(127n);
    expect(d.fractionField).toBe(0n);
    expect(d.category).toBe('normal');
    expect(d.exponentValue).toBe(0);
    expect(d.implicitBit).toBe(1);
    expect(d.exactDecimal).toBe('1');
    expect(d.approx).toBe(1);
    expect(d.hex).toBe('0x3F800000');
    expect(d.binary).toBe('00111111100000000000000000000000');
  });

  it('由十进制 1.0 反过来也能得到同一个位模式', () => {
    const encoded = encodeDecimal(1, F32);
    expect(encoded.bits).toBe(0x3f800000n);
    expect(encoded.rounded).toBe(false);
  });

  it('逐步推导共 5 步，数值一步给出精确值 1', () => {
    const steps = floatSteps(decodeHex('0x3F800000'));
    expect(steps.map((s) => s.key)).toEqual(['sign', 'exponent', 'fraction', 'category', 'value']);
    expect(steps[1].lines.join('')).toContain('127');
    expect(steps[4].lines.join('')).toContain('精确值 = 1');
  });
});

describe('正规数', () => {
  it('1.5 = 0x3FC00000', () => {
    const d = decodeHex('0x3FC00000');
    expect(d.category).toBe('normal');
    expect(d.exponentValue).toBe(0);
    expect(d.exactDecimal).toBe('1.5');
    expect(d.approx).toBe(1.5);
  });

  it('-2.5 = 0xC0200000', () => {
    const d = decodeHex('0xC0200000');
    expect(d.signBit).toBe(1);
    expect(d.category).toBe('normal');
    expect(d.exactDecimal).toBe('-2.5');
    expect(d.approx).toBe(-2.5);
  });

  it('最大正规数 0x7F7FFFFF 的阶码真值是 127', () => {
    const d = decodeHex('0x7F7FFFFF');
    expect(d.category).toBe('normal');
    expect(d.exponentValue).toBe(127);
    expect(d.exact!.denominator).toBe(1n);
    expect(d.approx).toBe(3.4028234663852886e38);
  });

  it('最小正正规数 0x00800000 的阶码真值是 -126', () => {
    const d = decodeHex('0x00800000');
    expect(d.category).toBe('normal');
    expect(d.exponentValue).toBe(-126);
    expect(d.exact).toEqual({ numerator: 1n, denominator: 2n ** 126n });
  });

  it('双精度 0x3FF0000000000000 = 1.0（BigInt 保 64 位精度）', () => {
    const d = decodeHex('0x3FF0000000000000', 64);
    expect(d.exponentField).toBe(1023n);
    expect(d.fractionField).toBe(0n);
    expect(d.category).toBe('normal');
    expect(d.exactDecimal).toBe('1');
    expect(d.approx).toBe(1);
  });
});

describe('非正规数', () => {
  it('0x00000001：阶码字段全 0、尾数非 0，阶码真值取 1 - bias = -126', () => {
    const d = decodeHex('0x00000001');
    expect(d.category).toBe('subnormal');
    expect(d.implicitBit).toBe(0);
    expect(d.exponentValue).toBe(-126);
    expect(d.exact).toEqual({ numerator: 1n, denominator: 2n ** 149n });
    expect(d.approx).toBe(1.401298464324817e-45);
    // 2^-149 = 5^149 × 10^-149：149 位小数，其中前面补 0
    const digits149 = (5n ** 149n).toString();
    expect(d.exactDecimal).toBe(`0.${'0'.repeat(149 - digits149.length)}${digits149}`);
  });

  it('0x007FFFFF：最大的非正规数', () => {
    const d = decodeHex('0x007FFFFF');
    expect(d.category).toBe('subnormal');
    expect(d.exponentValue).toBe(-126);
    expect(d.approx).toBe(1.1754942106924411e-38);
  });

  it('双精度 0x0000000000000001 是非正规数', () => {
    const d = decodeHex('0x0000000000000001', 64);
    expect(d.category).toBe('subnormal');
    expect(d.exact).toEqual({ numerator: 1n, denominator: 2n ** 1074n });
  });
});

describe('±0、无穷与 NaN', () => {
  it('+0 与 −0 都是零，符号位不同', () => {
    const pz = decodeHex('0x00000000');
    const nz = decodeHex('0x80000000');
    expect(pz.category).toBe('zero');
    expect(nz.category).toBe('zero');
    expect(pz.exactDecimal).toBe('0');
    expect(nz.exactDecimal).toBe('-0');
    expect(nz.signBit).toBe(1);
    expect(pz.exponentValue).toBeNull();
  });

  it('+∞ 与 −∞：阶码字段全 1、尾数全 0', () => {
    const pi = decodeHex('0x7F800000');
    const ni = decodeHex('0xFF800000');
    expect(pi.category).toBe('infinity');
    expect(ni.category).toBe('infinity');
    expect(pi.exactDecimal).toBe('+∞');
    expect(ni.exactDecimal).toBe('-∞');
    expect(pi.approx).toBe(Number.POSITIVE_INFINITY);
    expect(ni.approx).toBe(Number.NEGATIVE_INFINITY);
    expect(pi.exact).toBeNull();
  });

  it('NaN：阶码字段全 1 且尾数非 0', () => {
    for (const hex of ['0x7FC00000', '0x7F800001', '0xFFFFFFFF']) {
      const d = decodeHex(hex);
      expect(d.category).toBe('nan');
      expect(d.exactDecimal).toBe('NaN');
      expect(Number.isNaN(d.approx)).toBe(true);
    }
  });

  it('双精度的无穷与 NaN', () => {
    expect(decodeHex('0x7FF0000000000000', 64).category).toBe('infinity');
    expect(decodeHex('0x7FF8000000000000', 64).category).toBe('nan');
  });

  it('类别标签是数据而不是答案', () => {
    expect(CATEGORY_LABEL.normal).toBe('正规数');
    expect(CATEGORY_LABEL.subnormal).toBe('非正规数');
    expect(CATEGORY_LABEL.zero).toBe('零（±0）');
    expect(CATEGORY_LABEL.infinity).toBe('无穷（±∞）');
    expect(CATEGORY_LABEL.nan).toBe('NaN');
  });
});

describe('逐位修改', () => {
  it('把 0x3F800000 的第 23 位（阶码字段最低位）清 0 → 阶码字段 126 → 0.5', () => {
    const bits = parseHexBits('0x3F800000', F32);
    const next = setBit(bits, F32, 23, 0);
    expect(next).toBe(0x3f000000n);
    const d = decodeFloat(next, F32);
    expect(d.exponentField).toBe(126n);
    expect(d.exponentValue).toBe(-1);
    expect(d.exactDecimal).toBe('0.5');
  });

  it('把第 30 位（阶码字段最高位）置 1 → 阶码字段全 1 → 无穷', () => {
    const bits = parseHexBits('0x3F800000', F32);
    const next = setBit(bits, F32, 30, 1);
    expect(next).toBe(0x7f800000n);
    expect(decodeFloat(next, F32).category).toBe('infinity');
  });

  it('翻转符号位（第 31 位）→ −1.0', () => {
    const bits = parseHexBits('0x3F800000', F32);
    expect(getBit(bits, F32, 31)).toBe(0);
    const next = toggleBit(bits, F32, 31);
    expect(next).toBe(0xbf800000n);
    expect(decodeFloat(next, F32).exactDecimal).toBe('-1');
  });

  it('把阶码字段全清 0 → 变成非正规数或零', () => {
    let bits = parseHexBits('0x3F800000', F32);
    for (let i = 23; i <= 30; i += 1) bits = setBit(bits, F32, i, 0);
    expect(decodeFloat(bits, F32).category).toBe('zero');
  });

  it('把阶码字段全置 1 → 无穷（尾数全 0）或 NaN', () => {
    let bits = parseHexBits('0x3F800000', F32);
    for (let i = 23; i <= 30; i += 1) bits = setBit(bits, F32, i, 1);
    expect(decodeFloat(bits, F32).category).toBe('infinity');
    const nan = setBit(bits, F32, 0, 1);
    expect(decodeFloat(nan, F32).category).toBe('nan');
  });

  it('64 位也能逐位改（超过 32 位必须走 BigInt）', () => {
    const bits = parseHexBits('0x3FF0000000000000', F64);
    // 第 52 位是阶码字段最低位：清 0 后阶码字段 1022，数值 0.5
    const half = setBit(bits, F64, 52, 0);
    expect(half).toBe(0x3fe0000000000000n);
    expect(decodeFloat(half, F64).exactDecimal).toBe('0.5');
    // 第 62 位是阶码字段最高位：置 1 后阶码字段全 1 → 无穷
    const inf = setBit(bits, F64, 62, 1);
    expect(inf).toBe(0x7ff0000000000000n);
    expect(decodeFloat(inf, F64).category).toBe('infinity');
  });

  it('位下标越界报错，不静默忽略', () => {
    const bits = parseHexBits('0x3F800000', F32);
    expect(() => setBit(bits, F32, 32, 1)).toThrow(/越界/);
    expect(() => setBit(bits, F32, -1, 1)).toThrow(/越界/);
    expect(() => getBit(bits, F32, 32)).toThrow(/越界/);
    expect(() => setBit(bits, F32, 0, 2 as unknown as 1)).toThrow(/只能是 0 或 1/);
  });

  it('字段归属：第 31 位是符号，23–30 是阶码，0–22 是尾数', () => {
    const f = floatFormat(32);
    expect(fieldOfBit(31, f)).toBe('sign');
    expect(fieldOfBit(30, f)).toBe('exponent');
    expect(fieldOfBit(23, f)).toBe('exponent');
    expect(fieldOfBit(22, f)).toBe('fraction');
    expect(fieldOfBit(0, f)).toBe('fraction');
    expect(() => fieldOfBit(32, f)).toThrow(/越界/);
  });
});

describe('精确十进制', () => {
  it('分母是 2 的幂时给出精确十进制串', () => {
    expect(exactDecimalString(1n, 2n)).toBe('0.5');
    expect(exactDecimalString(-3n, 4n)).toBe('-0.75');
    expect(exactDecimalString(6n, 4n)).toBe('1.5');
    expect(exactDecimalString(7n, 1n)).toBe('7');
    expect(exactDecimalString(0n, 8n)).toBe('0');
  });

  it('分母不是 2 的幂直接报错', () => {
    expect(() => exactDecimalString(1n, 3n)).toThrow(/2 的幂/);
  });

  it('0.1 用单精度存不下，编码时标记为已舍入', () => {
    const f32 = encodeDecimal(0.1, F32);
    expect(f32.bits).toBe(0x3dcccccdn);
    expect(f32.rounded).toBe(true);
    const f64 = encodeDecimal(0.1, F64);
    expect(f64.rounded).toBe(false);
    expect(decodeFloat(f32.bits, F32).exactDecimal).toBe('0.100000001490116119384765625');
  });
});

describe('十六进制输入校验', () => {
  it('接受带或不带 0x 前缀', () => {
    expect(parseHexBits('0x3F800000', F32)).toBe(0x3f800000n);
    expect(parseHexBits('3f800000', F32)).toBe(0x3f800000n);
    expect(parseHexBits('  0X3F800000  ', F32)).toBe(0x3f800000n);
  });

  it('超出位宽报错而不是截断', () => {
    expect(() => parseHexBits('0x13F800000', F32)).toThrow(/超出 32 位/);
    expect(() => parseHexBits('0x3FF0000000000000', F32)).toThrow(/超出 32 位/);
  });

  it('非十六进制、空串、非字符串都报错', () => {
    expect(() => parseHexBits('0xZZ', F32)).toThrow(/不是十六进制数/);
    expect(() => parseHexBits('-1', F32)).toThrow(/不是十六进制数/);
    expect(() => parseHexBits('0x', F32)).toThrow(/没有十六进制数字/);
    expect(() => parseHexBits(1, F32)).toThrow(/必须是字符串/);
  });

  it('decodeFloat 拒绝越界位模式', () => {
    expect(() => decodeFloat(1n << 32n, F32)).toThrow(/超出 32 位/);
    expect(() => decodeFloat(-1n, F32)).toThrow(/超出 32 位/);
  });
});

describe('params 解析（含 replay.init 覆盖）', () => {
  it('width + hex', () => {
    const r = parseIeee754Params({ width: 32, hex: '0x3F800000' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.config.bits).toBe(0x3f800000n);
      expect(r.config.origin).toBe('hex');
      expect(r.config.rounded).toBe(false);
    }
  });

  it('width + decimal', () => {
    const r = parseIeee754Params({ width: 32, decimal: 1 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.config.bits).toBe(0x3f800000n);
      expect(r.config.origin).toBe('decimal');
    }
  });

  it('hex 与 decimal 同时给 → 报错', () => {
    const r = parseIeee754Params({ width: 32, hex: '0x3F800000', decimal: 1 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/只能给一个/);
  });

  it('两个都不给 → 报错，不静默用默认值', () => {
    const r = parseIeee754Params({ width: 32 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/需要 hex/);
  });

  it('缺 width 或 width 不合法 → 报错', () => {
    expect(parseIeee754Params({ hex: '0x3F800000' }).ok).toBe(false);
    const bad = parseIeee754Params({ width: 16, hex: '0x3F800000' });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error).toMatch(/必须是 32 或 64/);
  });

  it('params 不是对象 → 报错', () => {
    expect(parseIeee754Params(null).ok).toBe(false);
    expect(parseIeee754Params([]).ok).toBe(false);
  });

  it('replay.init 覆盖初态；init 里给了 hex 就忽略 params 的 decimal', () => {
    const r = parseIeee754Params({ width: 32, hex: '0x3F800000' }, { hex: '0x40000000' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.config.bits).toBe(0x40000000n);

    const mixed = parseIeee754Params({ width: 32, decimal: 1 }, { hex: '0xBF800000' });
    expect(mixed.ok).toBe(true);
    if (mixed.ok) expect(mixed.config.bits).toBe(0xbf800000n);

    const widthOverride = parseIeee754Params({ width: 32, hex: '0x3F800000' }, { width: 64, hex: '0x3FF0000000000000' });
    expect(widthOverride.ok).toBe(true);
    if (widthOverride.ok) expect(widthOverride.config.width).toBe(64);
  });

  it('replay.init 里 hex 与 decimal 同时给 → 报错', () => {
    const r = parseIeee754Params({ width: 32, hex: '0x3F800000' }, { hex: '0x40000000', decimal: 2 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/只能给一个/);
  });

  it('初态值不合法时把算法层的报错原样带回', () => {
    const r = parseIeee754Params({ width: 32, hex: '0xZZ' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/不是十六进制数/);
  });
});

describe('类别预测由算法判定', () => {
  it('预测正确与错误都由 decodeFloat 决定', () => {
    const d = decodeHex('0x3F800000');
    expect(checkCategoryPrediction(d, 'normal')).toEqual({ correct: true, actual: 'normal', predicted: 'normal' });
    expect(checkCategoryPrediction(d, 'subnormal')).toEqual({
      correct: false,
      actual: 'normal',
      predicted: 'subnormal',
    });
    expect(checkCategoryPrediction(decodeHex('0x7FC00000'), 'nan').correct).toBe(true);
  });
});
