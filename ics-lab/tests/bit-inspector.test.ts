import { describe, expect, it } from 'vitest';
import {
  BitError,
  applyFlips,
  bitAt,
  bitTable,
  bitWeight,
  buildBitSpec,
  flipBit,
  inspect,
  maxUnsigned,
  nibbles,
  normalizeValue,
  readBitParams,
  setBit,
  signedValue,
  toBinary,
  toBits,
  toHex,
  unsignedValue,
  widthLabel,
  type BitWidth,
} from '../src/core/algorithms/bits/inspector';

describe('验收数据：8 位 0xFF = 255（无符号）与 −1（补码）', () => {
  it('四种视图同时给出', () => {
    const view = inspect(0xff, 8);
    expect(view.width).toBe(8);
    expect(view.value).toBe(255);
    expect(view.bits).toBe('1111 1111');
    expect(view.hex).toBe('0xFF');
    expect(view.unsigned).toBe(255);
    expect(view.signed).toBe(-1);
    expect(view.signBit).toBe(1);
    expect(view.isNegative).toBe(true);
  });

  it('0x00 与 0x80 的对照', () => {
    expect(inspect(0x00, 8)).toMatchObject({ bits: '0000 0000', hex: '0x00', unsigned: 0, signed: 0, signBit: 0 });
    expect(inspect(0x80, 8)).toMatchObject({ bits: '1000 0000', hex: '0x80', unsigned: 128, signed: -128, signBit: 1 });
    expect(inspect(0x7f, 8)).toMatchObject({ unsigned: 127, signed: 127, isNegative: false });
  });

  it('16 位与 32 位同样成立', () => {
    expect(inspect(0xffff, 16)).toMatchObject({ hex: '0xFFFF', unsigned: 65535, signed: -1 });
    expect(inspect(0xffffffff, 32)).toMatchObject({ hex: '0xFFFFFFFF', unsigned: 4294967295, signed: -1 });
    expect(toBinary(0x1234, 16)).toBe('0001 0010 0011 0100');
    expect(toHex(0x1234, 16)).toBe('0x1234');
    expect(signedValue(0x8000, 16)).toBe(-32768);
    expect(unsignedValue(0x8000, 16)).toBe(32768);
    expect(maxUnsigned(32)).toBe(4294967295);
    expect(widthLabel(16)).toBe('16 位（2 字节）');
  });
});

describe('逐位翻转', () => {
  it('翻转最低位与最高位', () => {
    expect(flipBit(0x00, 8, 0)).toBe(0x01);
    expect(flipBit(0x00, 8, 7)).toBe(0x80);
    expect(flipBit(0xff, 8, 0)).toBe(0xfe);
    expect(flipBit(0xff, 8, 7)).toBe(0x7f);
    expect(flipBit(0x80, 8, 7)).toBe(0x00);
  });

  it('翻转后四种视图同步变化', () => {
    const before = inspect(0x00, 8);
    const after = inspect(flipBit(before.value, 8, 7), 8);
    expect(after.unsigned).toBe(128);
    expect(after.signed).toBe(-128);
    expect(after.hex).toBe('0x80');
    expect(after.bits).toBe('1000 0000');
  });

  it('连续翻转同一两次等于没翻', () => {
    expect(flipBit(flipBit(0x2a, 8, 3), 8, 3)).toBe(0x2a);
  });

  it('setBit 与 applyFlips', () => {
    expect(setBit(0x00, 8, 3, 1)).toBe(0x08);
    expect(setBit(0xff, 8, 3, 0)).toBe(0xf7);
    expect(setBit(0x08, 8, 3, 1)).toBe(0x08);
    expect(applyFlips(0x00, 8, [0, 1, 2])).toBe(0x07);
    expect(applyFlips(0x00, 8, [7, 7])).toBe(0x00);
    expect(applyFlips(0x00, 8, [])).toBe(0x00);
  });

  it('位序号越界报错，不截断、不部分应用', () => {
    expect(() => flipBit(0, 8, 8)).toThrow(BitError);
    expect(() => flipBit(0, 8, -1)).toThrow(/位序号 -1 越界/);
    expect(() => flipBit(0, 8, 1.5)).toThrow(/越界/);
    expect(() => applyFlips(0, 8, [0, 9])).toThrow(/位序号 9 越界/);
  });
});

describe('逐位表格与十六进制分组', () => {
  it('表格从高位到低位排列，权重正确', () => {
    const rows = bitTable(0b1010_0101, 8);
    expect(rows.map((r) => r.index)).toEqual([7, 6, 5, 4, 3, 2, 1, 0]);
    expect(rows.map((r) => r.bit)).toEqual([1, 0, 1, 0, 0, 1, 0, 1]);
    expect(rows.map((r) => r.weight)).toEqual([128, 64, 32, 16, 8, 4, 2, 1]);
    expect(rows[0].isGroupHead).toBe(true);
    expect(rows[1].isGroupHead).toBe(false);
    expect(rows[4].isGroupHead).toBe(true);
    expect(bitWeight(0)).toBe(1);
  });

  it('置位权重之和等于无符号值', () => {
    for (const value of [0x00, 0x01, 0x2a, 0x7f, 0x80, 0xff]) {
      const rows = bitTable(value, 8);
      const sum = rows.filter((r) => r.bit === 1).reduce((acc, r) => acc + r.weight, 0);
      expect(sum).toBe(unsignedValue(value, 8));
    }
  });

  it('标签按从高位到低位对应', () => {
    const rows = bitTable(0x80, 8, ['符号位', '数值位']);
    expect(rows[0].label).toBe('符号位');
    expect(rows[1].label).toBe('数值位');
    expect(rows[2].label).toBeUndefined();
  });

  it('十六进制数字与 4 位一组对应', () => {
    const groups = nibbles(0x2a, 8);
    expect(groups).toEqual([
      { index: 0, bits: '0010', hex: '2', value: 2 },
      { index: 1, bits: '1010', hex: 'A', value: 10 },
    ]);
    expect(nibbles(0x1234, 16).map((n) => n.hex).join('')).toBe('1234');
  });

  it('toBits 与 bitAt 一致', () => {
    expect(toBits(0x05, 8)).toEqual([0, 0, 0, 0, 0, 1, 0, 1]);
    expect(bitAt(0x05, 8, 0)).toBe(1);
    expect(bitAt(0x05, 8, 1)).toBe(0);
    expect(bitAt(0x05, 8, 2)).toBe(1);
    expect(bitAt(0xffffffff, 32, 31)).toBe(1);
  });
});

describe('参数校验：非法输入报错，不静默兜底', () => {
  it('合法参数', () => {
    const parsed = readBitParams({ width: 8, value: 0xff, labels: ['符号位'] });
    expect('error' in parsed).toBe(false);
    if ('error' in parsed) return;
    expect(parsed.spec).toEqual({ width: 8, value: 255, labels: ['符号位'] });
  });

  it('位宽、数值、标签非法都报错', () => {
    const cases: { params: unknown; pattern: RegExp }[] = [
      { params: { width: 12, value: 0 }, pattern: /width 只能是 8、16 或 32/ },
      { params: { width: 8, value: 256 }, pattern: /0–255 的整数/ },
      { params: { width: 8, value: -1 }, pattern: /0–255 的整数/ },
      { params: { width: 8, value: 1.5 }, pattern: /必须是整数/ },
      { params: { width: 8, value: '255' }, pattern: /必须是整数/ },
      { params: { width: 16, value: 65536 }, pattern: /0–65535/ },
      { params: { width: 8, value: 0, labels: 'x' }, pattern: /labels 必须是非空字符串数组/ },
      { params: { width: 8, value: 0, labels: [''] }, pattern: /labels 必须是非空字符串数组/ },
      { params: { width: 8, value: 0, labels: new Array(9).fill('位') }, pattern: /最多 8 个/ },
    ];
    for (const c of cases) {
      const parsed = readBitParams(c.params as Record<string, unknown>);
      expect('error' in parsed, JSON.stringify(c.params)).toBe(true);
      if ('error' in parsed) expect(parsed.error).toMatch(c.pattern);
    }
    expect(() => buildBitSpec({ width: 8, value: 256 })).toThrow(BitError);
  });

  it('normalizeValue 同样拒绝越界值', () => {
    expect(normalizeValue(255, 8)).toBe(255);
    expect(() => normalizeValue(256, 8)).toThrow(/0–255/);
    expect(() => normalizeValue('12', 8 as BitWidth)).toThrow(/必须是整数/);
  });
});
