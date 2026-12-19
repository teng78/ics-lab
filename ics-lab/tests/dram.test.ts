import { describe, expect, it } from 'vitest';
import {
  LabParamError,
  analyzeDram,
  checkDramPrediction,
  parseDramParams,
} from '../src/core/algorithms/memory/dram';

/** 16K×8 位 DRAM 芯片：片内地址 14 位，行列各 7 位，分时共用 7 根地址引脚。 */
const CHIP = { capacityBytes: 16384, wordBits: 8, addressPins: 14 };

describe('6.2 DRAM 参数校验', () => {
  it('合法参数通过并保留规格', () => {
    const p = parseDramParams({ rows: 65536, cols: 32, address: 0x12345, chip: CHIP });
    expect(p).toEqual({ rows: 65536, cols: 32, address: 0x12345, chip: CHIP });
  });

  it('芯片字数与片内地址位数对不上要报错', () => {
    expect(() =>
      parseDramParams({ rows: 65536, cols: 32, address: 0, chip: { ...CHIP, addressPins: 13 } }),
    ).toThrow(/与片内地址位数 13 不一致/);
  });

  it('目标字长不是 8 的整数倍要报错', () => {
    expect(() => parseDramParams({ rows: 4096, cols: 12, address: 0, chip: CHIP })).toThrow(/8 的整数倍/);
  });

  it('位扩展不能整除要报错', () => {
    // 16384 B × 8 ÷ 32 位 = 4096 字 = 2^12；但目标字长 48 位不是 32 的整数倍
    expect(() =>
      parseDramParams({ rows: 65536, cols: 48, address: 0, chip: { capacityBytes: 16384, wordBits: 32, addressPins: 12 } }),
    ).toThrow(/位扩展/);
  });

  it('芯片容量不能被字长整除要报错', () => {
    expect(() =>
      parseDramParams({ rows: 65536, cols: 32, address: 0, chip: { ...CHIP, wordBits: 12 } }),
    ).toThrow(/芯片字数无法确定/);
  });

  it('字扩展不能整除要报错', () => {
    expect(() => parseDramParams({ rows: 24000, cols: 32, address: 0, chip: CHIP })).toThrow(/字扩展/);
  });

  it('地址越出目标模块要报错而不是截断', () => {
    // 目标容量 65536 × 32 ÷ 8 = 262144 字节
    expect(() => parseDramParams({ rows: 65536, cols: 32, address: 262144, chip: CHIP })).toThrow(/越出目标模块范围/);
    expect(() => parseDramParams({ rows: 65536, cols: 32, address: -1, chip: CHIP })).toThrow(LabParamError);
    expect(() => parseDramParams({ rows: 65536, cols: 32, address: 1.5, chip: CHIP })).toThrow(LabParamError);
  });

  it('缺芯片规格要报错', () => {
    expect(() => parseDramParams({ rows: 65536, cols: 32, address: 0 })).toThrow(/params.chip/);
  });
});

describe('6.2 位扩展与字扩展由芯片规格推导', () => {
  const d = analyzeDram(parseDramParams({ rows: 65536, cols: 32, address: 0x12345, chip: CHIP }));

  it('目标模块规模', () => {
    expect(d.targetWords).toBe(65536);
    expect(d.targetWordBits).toBe(32);
    expect(d.targetBits).toBe(65536 * 32);
    expect(d.targetBytes).toBe(262144);
    expect(d.bytesPerWord).toBe(4);
  });

  it('芯片规格：字数与行列地址位数', () => {
    expect(d.chipBits).toBe(16384 * 8);
    expect(d.chipWords).toBe(16384);
    expect(d.chipRowBits).toBe(7);
    expect(d.chipColBits).toBe(7);
    expect(d.chipRows).toBe(128);
    expect(d.chipCols).toBe(128);
  });

  it('14 位片内地址分两次发送，行列共用 7 根地址引脚', () => {
    expect(d.params.chip.addressPins).toBe(14);
    expect(d.physicalAddressPins).toBe(7);
    expect(d.steps[1].lines.join('')).toContain('复用后需要 7 根地址引脚');
  });

  it('位扩展 32 ÷ 8 = 4，字扩展 64K ÷ 16K = 4，共 16 片', () => {
    expect(d.bitExpansion).toBe(4);
    expect(d.wordExpansion).toBe(4);
    expect(d.chipCount).toBe(16);
    expect(d.bankBits).toBe(2);
    expect(d.chipCount * CHIP.capacityBytes).toBe(d.targetBytes);
  });

  it('地址 0x12345 分解：字地址、片选、行列选通', () => {
    expect(d.byteOffset).toBe(1);
    expect(d.wordAddr).toBe(18641);
    expect(d.bankIndex).toBe(1);
    expect(d.chipWordAddr).toBe(2257);
    expect(d.rowIndex).toBe(17);
    expect(d.colIndex).toBe(81);
    expect(d.chipInGroup).toBe(1);
  });

  it('推导步骤覆盖规模 / 芯片 / 位扩展 / 字扩展 / 芯片数 / 地址分解 / 片选 / 行列选通', () => {
    expect(d.steps.map((s) => s.id)).toEqual(['target', 'chip', 'bit', 'word', 'count', 'addr', 'bank', 'rowcol']);
    expect(d.steps[7].lines.join('')).toMatch(/行地址 = 2257 ÷ 128 = 17/);
    expect(d.steps[7].lines.join('')).toMatch(/列地址 = 2257 mod 128 = 81/);
    expect(d.steps[3].lines.join('')).toMatch(/65536 ÷ 芯片字数 16384 = 4/);
  });

  it('1 位字长芯片：位扩展按位并联，字节内偏移不能直接定位到片', () => {
    const narrow = analyzeDram(
      parseDramParams({
        rows: 131072,
        cols: 32,
        address: 0x12345,
        chip: { capacityBytes: 16384, wordBits: 1, addressPins: 17 },
      }),
    );
    expect(narrow.chipWords).toBe(131072);
    expect(narrow.chipRowBits).toBe(9);
    expect(narrow.chipColBits).toBe(8);
    expect(narrow.physicalAddressPins).toBe(9);
    expect(narrow.bitExpansion).toBe(32);
    expect(narrow.wordExpansion).toBe(1);
    expect(narrow.chipCount).toBe(32);
    expect(narrow.chipInGroup).toBeNull();
  });

  it('字扩展倍数不是 2 的幂时片选位数不给值', () => {
    const d2 = analyzeDram(parseDramParams({ rows: 49152, cols: 8, address: 0, chip: CHIP }));
    expect(d2.wordExpansion).toBe(3);
    expect(d2.bankBits).toBeNull();
  });
});

describe('6.2 预测校验由推导结果判定', () => {
  const d = analyzeDram(parseDramParams({ rows: 65536, cols: 32, address: 0x12345, chip: CHIP }));

  it('全部猜对', () => {
    const check = checkDramPrediction(d, {
      bitExpansion: 4,
      wordExpansion: 4,
      chipCount: 16,
      rowIndex: 17,
      colIndex: 81,
    });
    expect(check.correct).toBe(true);
    expect(check.items.every((i) => i.ok)).toBe(true);
  });

  it('猜错时逐项给出期望值', () => {
    const check = checkDramPrediction(d, { bitExpansion: 2, chipCount: 16 });
    expect(check.correct).toBe(false);
    expect(check.items).toEqual([
      { label: '位扩展倍数', expected: 4, actual: 2, ok: false },
      { label: '芯片总数', expected: 16, actual: 16, ok: true },
    ]);
  });

  it('一个都没填时不算通过', () => {
    expect(checkDramPrediction(d, {}).correct).toBe(false);
  });
});
