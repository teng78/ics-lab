import { describe, expect, it } from 'vitest';
import {
  EndianError,
  addressHex,
  buildMemoryImage,
  decodeBytes,
  encodeBytes,
  endianCells,
  endianSteps,
  normalizeValue,
  parseEndianParams,
  parseValueText,
  readValue,
  toHex,
  widthMask,
  type EndianConfig,
} from '../src/core/algorithms/memory/endian';

function config(overrides: Partial<EndianConfig> = {}): EndianConfig {
  return {
    memory: { base: 0x1000, size: 16, bytes: {} },
    address: 0x1000,
    value: 0x12345678,
    width: 4,
    order: 'little',
    ...overrides,
  };
}

function bytesAt(image: { base: number; bytes: Uint8Array }, addr: number, size: number): number[] {
  const offset = addr - image.base;
  return Array.from(image.bytes.slice(offset, offset + size));
}

describe('验收数据：0x12345678 小端从低地址到高地址为 78 56 34 12', () => {
  it('小端 4 字节：低地址放最低有效字节', () => {
    const image = buildMemoryImage(config());
    expect(bytesAt(image, 0x1000, 4)).toEqual([0x78, 0x56, 0x34, 0x12]);
  });

  it('大端 4 字节：低地址放最高有效字节', () => {
    const image = buildMemoryImage(config({ order: 'big' }));
    expect(bytesAt(image, 0x1000, 4)).toEqual([0x12, 0x34, 0x56, 0x78]);
  });

  it('按同样的字节序读回得到原值', () => {
    const little = buildMemoryImage(config());
    expect(readValue(little, 0x1000, 4, 'little')).toBe(0x12345678n);
    expect(readValue(little, 0x1000, 4, 'big')).toBe(0x78563412n);
    const big = buildMemoryImage(config({ order: 'big' }));
    expect(readValue(big, 0x1000, 4, 'big')).toBe(0x12345678n);
  });

  it('params 解析后直接得到同一布局', () => {
    const parsed = parseEndianParams({
      memory: { base: 0x1000, size: 16 },
      value: 0x12345678,
      width: 4,
      order: 'little',
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const image = buildMemoryImage(parsed.config);
    expect(bytesAt(image, 0x1000, 4)).toEqual([0x78, 0x56, 0x34, 0x12]);
    expect(parsed.config.address).toBe(0x1000);
  });
});

describe('位宽与字节序', () => {
  it('1 字节与 2 字节', () => {
    expect(encodeBytes(0x78n, 1, 'little')).toEqual([0x78]);
    expect(encodeBytes(0x1234n, 2, 'little')).toEqual([0x34, 0x12]);
    expect(encodeBytes(0x1234n, 2, 'big')).toEqual([0x12, 0x34]);
  });

  it('encodeBytes / decodeBytes 互逆', () => {
    for (const width of [1, 2, 4] as const) {
      for (const order of ['little', 'big'] as const) {
        const bits = 0x12345678n & widthMask(width);
        expect(decodeBytes(encodeBytes(bits, width, order), order)).toBe(bits);
      }
    }
  });

  it('decodeBytes 对长度与字节值报错', () => {
    expect(() => decodeBytes([1, 2, 3], 'little')).toThrow(/长度只能是 1、2 或 4/);
    expect(() => decodeBytes([256], 'little')).toThrow(/必须是 0–255/);
    expect(() => decodeBytes([1.5], 'little')).toThrow(/必须是 0–255/);
  });

  it('补码负数按位模式存放', () => {
    const n = normalizeValue(-1, 4);
    expect(n.bits).toBe(0xffffffffn);
    expect(n.unsigned).toBe(4294967295);
    expect(n.signed).toBe(-1);
    const image = buildMemoryImage(config({ value: -1 }));
    expect(bytesAt(image, 0x1000, 4)).toEqual([0xff, 0xff, 0xff, 0xff]);
  });

  it('每个地址上的字节属于数值的第几个字节', () => {
    const bits = normalizeValue(0x12345678, 4).bits;
    const cells = endianCells(bits, 4, 'little', 0x1000);
    expect(cells.map((c) => c.address)).toEqual([0x1000, 0x1001, 0x1002, 0x1003]);
    expect(cells.map((c) => c.byte)).toEqual([0x78, 0x56, 0x34, 0x12]);
    expect(cells.map((c) => c.byteIndexInValue)).toEqual([0, 1, 2, 3]);
    expect(cells[0].weight).toBe('2^0');
    expect(cells[3].weight).toBe('2^24');
  });
});

describe('越界与非法输入必须报错，不截断', () => {
  it('数值放不进位宽', () => {
    expect(() => normalizeValue(0x12345678, 2)).toThrow(/放不进 2 字节/);
    expect(() => normalizeValue(256, 1)).toThrow(/放不进 1 字节/);
    expect(() => normalizeValue(-129, 1)).toThrow(/放不进 1 字节/);
    expect(() => normalizeValue(1.5, 4)).toThrow(/必须是整数/);
    expect(() => normalizeValue('1', 4)).toThrow(/必须是整数/);
  });

  it('存放地址越出模拟内存', () => {
    expect(() => buildMemoryImage(config({ address: 0x100d }))).toThrow(/越出模拟内存范围/);
    expect(() => buildMemoryImage(config({ address: 0x0fff }))).toThrow(/越出模拟内存范围/);
    expect(() => buildMemoryImage(config({ address: 0x2000 }))).toThrow(/越出模拟内存范围/);
  });

  it('读取越界同样报错', () => {
    const image = buildMemoryImage(config());
    expect(() => readValue(image, 0x100d, 4, 'little')).toThrow(/越出模拟内存范围/);
    expect(() => readValue(image, 0x0fff, 4, 'little')).toThrow(/越出模拟内存范围/);
  });

  it('初值字节越界或不是字节数组', () => {
    expect(() =>
      buildMemoryImage(config({ memory: { base: 0x1000, size: 8, bytes: { '1008': [1] } } })),
    ).toThrow(EndianError);
    expect(() =>
      buildMemoryImage(config({ memory: { base: 0x1000, size: 16, bytes: { 'zz': [1] } } })),
    ).toThrow(/不是十六进制/);
    expect(() =>
      buildMemoryImage(config({ memory: { base: 0x1000, size: 16, bytes: { '1000': [999] } } })),
    ).toThrow(/必须是 0–255/);
  });

  it('params 不合法时返回中文错误', () => {
    const noOrder = parseEndianParams({ memory: { base: 0x1000, size: 16 }, value: 1, width: 4 });
    expect(noOrder.ok).toBe(false);
    if (!noOrder.ok) expect(noOrder.error).toMatch(/order/);

    const badWidth = parseEndianParams({
      memory: { base: 0x1000, size: 16 },
      value: 1,
      width: 3,
      order: 'little',
    });
    expect(badWidth.ok).toBe(false);
    if (!badWidth.ok) expect(badWidth.error).toMatch(/必须是 1、2 或 4/);

    const badValue = parseEndianParams({
      memory: { base: 0x1000, size: 16 },
      value: 0x12345678,
      width: 2,
      order: 'little',
    });
    expect(badValue.ok).toBe(false);
    if (!badValue.ok) expect(badValue.error).toMatch(/放不进 2 字节/);

    const noMemory = parseEndianParams({ value: 1, width: 4, order: 'little' });
    expect(noMemory.ok).toBe(false);

    expect(parseEndianParams(null).ok).toBe(false);
  });

  it('越界在 params 阶段就报出来，不会等到界面渲染', () => {
    const r = parseEndianParams({
      memory: { base: 0x1000, size: 4 },
      value: 1,
      width: 4,
      order: 'little',
      address: 0x1002,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/越出模拟内存范围/);
  });
});

describe('初值与被覆盖的字节', () => {
  it('未写入的地址保持初值', () => {
    const image = buildMemoryImage(
      config({ memory: { base: 0x1000, size: 16, bytes: { '1008': [0xaa, 0xbb] } } }),
    );
    expect(bytesAt(image, 0x1008, 2)).toEqual([0xaa, 0xbb]);
    expect(image.overwritten).toEqual([]);
  });

  it('初值与写入地址重叠时把被覆盖的地址列出来（界面要提示）', () => {
    const image = buildMemoryImage(
      config({ memory: { base: 0x1000, size: 16, bytes: { '1000': [0xaa, 0xbb, 0xcc] } } }),
    );
    expect(image.overwritten).toEqual([0x1000, 0x1001, 0x1002]);
    expect(bytesAt(image, 0x1000, 4)).toEqual([0x78, 0x56, 0x34, 0x12]);
  });
});

describe('输入框解析', () => {
  it('十进制与 0x 十六进制', () => {
    expect(parseValueText('305419896')).toBe(0x12345678);
    expect(parseValueText('0x12345678')).toBe(0x12345678);
    expect(parseValueText('-1')).toBe(-1);
    expect(parseValueText('  42  ')).toBe(42);
  });

  it('非法输入报错', () => {
    expect(() => parseValueText('')).toThrow(/不是整数/);
    expect(() => parseValueText('1.5')).toThrow(/不是整数/);
    expect(() => parseValueText('abc')).toThrow(/不是整数/);
    expect(() => parseValueText(1)).toThrow(/必须是字符串/);
  });
});

describe('replay.init 覆盖与扩展字段', () => {
  it('init 逐项覆盖 value / order / width', () => {
    const r = parseEndianParams(
      { memory: { base: 0x1000, size: 16 }, value: 0x12345678, width: 4, order: 'little' },
      { value: 0x11223344, order: 'big' },
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.config.value).toBe(0x11223344);
    expect(r.config.order).toBe('big');
    expect(bytesAt(buildMemoryImage(r.config), 0x1000, 4)).toEqual([0x11, 0x22, 0x33, 0x44]);
  });

  it('init 里的 memory 整体替换 params 的 memory', () => {
    const r = parseEndianParams(
      { memory: { base: 0x1000, size: 16 }, value: 1, width: 4, order: 'little' },
      { memory: { base: 0x2000, size: 32 }, address: 0x2010 },
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.config.memory.base).toBe(0x2000);
    expect(r.config.address).toBe(0x2010);
    expect(bytesAt(buildMemoryImage(r.config), 0x2010, 4)).toEqual([1, 0, 0, 0]);
  });

  it('address 是契约外的可选扩展，默认取 memory.base', () => {
    const withAddress = parseEndianParams({
      memory: { base: 0x1000, size: 16 },
      value: 0x12345678,
      width: 4,
      order: 'little',
      address: 0x1004,
    });
    expect(withAddress.ok).toBe(true);
    if (!withAddress.ok) return;
    expect(bytesAt(buildMemoryImage(withAddress.config), 0x1004, 4)).toEqual([0x78, 0x56, 0x34, 0x12]);
  });
});

describe('逐步推导与格式', () => {
  it('三步：拆字节 → 摆地址 → 读回', () => {
    const cfg = config();
    const image = buildMemoryImage(cfg);
    const steps = endianSteps(cfg, image);
    expect(steps.map((s) => s.key)).toEqual(['split', 'place', 'readback']);
    expect(steps[1].lines.join('')).toContain('0x00001000=0x78');
    expect(steps[1].lines.join('')).toContain('0x00001003=0x12');
    expect(steps[2].lines.join('')).toContain('一致');
  });

  it('地址与数值的十六进制写法', () => {
    expect(addressHex(0x1000)).toBe('0x00001000');
    expect(toHex(0x12345678n, 8)).toBe('0x12345678');
    expect(toHex(0x78n, 2)).toBe('0x78');
  });
});
