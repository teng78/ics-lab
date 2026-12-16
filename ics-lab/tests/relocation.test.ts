import { describe, expect, it } from 'vitest';
import {
  FIELD_BYTES,
  RELOC_RULES,
  RELOC_TYPES,
  computeAllRelocations,
  computeRelocation,
  formatHex,
  parseRelocSpec,
  toSigned32,
  totalDerivationSteps,
  type RelocSpec,
} from '../src/core/algorithms/link/relocation';

/** 教材 5.4.2 的样板：main.o 的 call swap（PC 相对）与 swap.o 的 bufp0（绝对地址） */
const TEXTBOOK_PARAMS: Record<string, unknown> = {
  entries: [
    { type: 'R_386_PC32', offset: 0x7, symbol: 'swap', addend: -4 },
    { type: 'R_386_32', offset: 0x0, symbol: 'buf', addend: 0 },
  ],
  symbolValues: { swap: 0x8048394, buf: 0x8049620 },
  p: 0x8048380,
};

function specOf(params: Record<string, unknown>): RelocSpec {
  const parsed = parseRelocSpec(params);
  if (!parsed.ok) throw new Error(`参数不合法：${parsed.errors.join('；')}`);
  return parsed.value;
}

function errorsOf(params: Record<string, unknown>): string[] {
  const parsed = parseRelocSpec(params);
  return parsed.ok ? [] : parsed.errors;
}

describe('5.4 R_386_PC32：教材例题（重定位值 = 0x9）', () => {
  it('P = ADDR(.text) + r_offset，PC = P − A，V = S − PC', () => {
    const spec = specOf(TEXTBOOK_PARAMS);
    const c = computeRelocation(spec, 0);
    expect(c.rule).toEqual(RELOC_RULES.R_386_PC32);
    expect(c.symbolValue).toBe(0x8048394);
    expect(c.addend).toBe(-4);
    expect(c.sectionBase).toBe(0x8048380);
    expect(c.place).toBe(0x8048387);
    expect(c.pc).toBe(0x804838b);
    expect(c.raw).toBe(0x9);
    expect(c.value).toBe(0x9);
    expect(c.signed).toBe(9);
    expect(c.bytes).toEqual([0x09, 0x00, 0x00, 0x00]);
    expect(c.overflow).toBe(false);
    expect(c.error).toBeUndefined();
  });

  it('逐步推导里包含「算 PC」这一步，并且最后一步是写回', () => {
    const c = computeRelocation(specOf(TEXTBOOK_PARAMS), 0);
    const titles = c.derivation.map((d) => d.title);
    expect(titles[0]).toMatch(/取符号值/);
    expect(titles[1]).toMatch(/取加数/);
    expect(titles[2]).toMatch(/重定位位置的地址/);
    expect(titles.some((t) => t.includes('算 PC'))).toBe(true);
    expect(titles[titles.length - 1]).toMatch(/小端写回/);
    const pcStep = c.derivation.find((d) => d.title.includes('算 PC'))!;
    expect(pcStep.value).toBe(0x804838b);
    expect(pcStep.substituted).toContain(formatHex(0x804838b));
  });
});

describe('5.4 R_386_32：绝对地址（重定位值 = 0x8049620）', () => {
  it('V = S + A，与重定位位置无关', () => {
    const c = computeRelocation(specOf(TEXTBOOK_PARAMS), 1);
    expect(c.place).toBe(0x8048380);
    expect(c.pc).toBeNull();
    expect(c.raw).toBe(0x8049620);
    expect(c.value).toBe(0x8049620);
    expect(c.bytes).toEqual([0x20, 0x96, 0x04, 0x08]);
  });

  it('加数为负时照样按 V = S + A 计算', () => {
    const spec = specOf({
      entries: [{ type: 'R_386_32', offset: 0, symbol: 'buf', addend: -8 }],
      symbolValues: { buf: 0x8049620 },
      p: 0x8049620,
    });
    const c = computeRelocation(spec, 0);
    expect(c.raw).toBe(0x8049618);
    expect(c.value).toBe(0x8049618);
  });
});

describe('5.4 x86-64 的两种类型', () => {
  it('R_X86_64_32：V = S + A，必须落在 32 位无符号内', () => {
    const spec = specOf({
      entries: [{ type: 'R_X86_64_32', offset: 0x10, symbol: 'x', addend: 0 }],
      symbolValues: { x: 0x400500 },
      p: 0x400000,
    });
    const c = computeRelocation(spec, 0);
    expect(c.rule.range).toBe('u32');
    expect(c.value).toBe(0x400500);
    expect(c.bytes).toEqual([0x00, 0x05, 0x40, 0x00]);
    expect(c.overflow).toBe(false);
  });

  it('R_X86_64_PC32：V = S + A − P，必须落在 32 位补码内', () => {
    const spec = specOf({
      entries: [{ type: 'R_X86_64_PC32', offset: 0xf7, symbol: 'x', addend: -4 }],
      symbolValues: { x: 0x400500 },
      p: 0x400400,
    });
    const c = computeRelocation(spec, 0);
    expect(c.rule.range).toBe('s32');
    expect(c.place).toBe(0x4004f7);
    expect(c.pc).toBe(0x4004fb);
    expect(c.raw).toBe(5);
    expect(c.value).toBe(5);
  });

  it('负的 PC 相对偏移按 32 位补码写回', () => {
    const spec = specOf({
      entries: [{ type: 'R_X86_64_PC32', offset: 0x10, symbol: 'x', addend: -4 }],
      symbolValues: { x: 0x400400 },
      p: 0x400400,
    });
    const c = computeRelocation(spec, 0);
    expect(c.raw).toBe(0x400400 - 4 - 0x400410);
    expect(c.signed).toBe(-20);
    expect(c.value).toBe(4294967276);
    expect(c.bytes).toEqual([0xec, 0xff, 0xff, 0xff]);
  });
});

describe('5.4 重定位溢出：报错并停在当前步，不截断', () => {
  it('R_X86_64_32 超出 32 位无符号', () => {
    const spec = specOf({
      entries: [{ type: 'R_X86_64_32', offset: 0, symbol: 'x', addend: 0 }],
      symbolValues: { x: 0x100000000 },
      p: 0x400000,
    });
    const c = computeRelocation(spec, 0);
    expect(c.overflow).toBe(true);
    expect(c.value).toBeNull();
    expect(c.signed).toBeNull();
    expect(c.bytes).toBeNull();
    expect(c.error).toMatch(/重定位溢出/);
    expect(c.derivation[c.derivation.length - 1].isError).toBe(true);
  });

  it('R_386_32 的结果为负同样溢出', () => {
    const spec = specOf({
      entries: [{ type: 'R_386_32', offset: 0, symbol: 'x', addend: 0 }],
      symbolValues: { x: -1 },
      p: 0x400000,
    });
    expect(computeRelocation(spec, 0).overflow).toBe(true);
  });

  it('PC 相对超出 32 位补码', () => {
    const spec = specOf({
      entries: [{ type: 'R_X86_64_PC32', offset: 0, symbol: 'x', addend: 0 }],
      symbolValues: { x: 0x80000000 },
      p: 0x400000,
    });
    const c = computeRelocation(spec, 0);
    expect(c.raw).toBe(0x80000000 - 0x400000);
    expect(c.overflow).toBe(false);

    const far = specOf({
      entries: [{ type: 'R_X86_64_PC32', offset: 0, symbol: 'x', addend: 0 }],
      symbolValues: { x: 0x900000000 },
      p: 0x400000,
    });
    const overflowed = computeRelocation(far, 0);
    expect(overflowed.overflow).toBe(true);
    expect(overflowed.bytes).toBeNull();
  });

  it('表项自带 p 时用它作为重定位位置', () => {
    const spec = specOf({
      entries: [{ type: 'R_386_PC32', offset: 0x7, symbol: 'swap', addend: -4, p: 0x8048387 }],
      symbolValues: { swap: 0x8048394 },
      p: 0,
    });
    const c = computeRelocation(spec, 0);
    expect(c.place).toBe(0x8048387);
    expect(c.raw).toBe(0x9);
  });
});

describe('5.4 参数校验：非法输入必须报错', () => {
  it('不支持的重定位类型报错', () => {
    const errors = errorsOf({
      entries: [{ type: 'R_X86_64_64', offset: 0, symbol: 'x', addend: 0 }],
      symbolValues: { x: 1 },
      p: 0,
    });
    expect(errors.some((e) => e.includes('R_386_32'))).toBe(true);
  });

  it('负的 r_offset、非整数加数都报错', () => {
    const errors = errorsOf({
      entries: [{ type: 'R_386_32', offset: -1, symbol: 'x', addend: 1.5 }],
      symbolValues: { x: 1 },
      p: 0,
    });
    expect(errors.some((e) => e.includes('offset'))).toBe(true);
    expect(errors.some((e) => e.includes('addend'))).toBe(true);
  });

  it('符号值缺失时报错，不静默当成 0', () => {
    const errors = errorsOf({
      entries: [{ type: 'R_386_32', offset: 0, symbol: 'ghost', addend: 0 }],
      symbolValues: { x: 1 },
      p: 0,
    });
    expect(errors.some((e) => e.includes('缺少这些符号的值：ghost'))).toBe(true);
  });

  it('p 必须是地址', () => {
    expect(
      errorsOf({ entries: TEXTBOOK_PARAMS.entries, symbolValues: TEXTBOOK_PARAMS.symbolValues }).some(
        (e) => e.includes('params.p'),
      ),
    ).toBe(true);
  });

  it('空表项数组报错', () => {
    expect(errorsOf({ entries: [], symbolValues: {}, p: 0 }).some((e) => e.includes('entries'))).toBe(true);
  });
});

describe('5.4 辅助函数', () => {
  it('四种类型都写回 4 字节', () => {
    expect(FIELD_BYTES).toBe(4);
    expect([...RELOC_TYPES]).toEqual(['R_386_32', 'R_386_PC32', 'R_X86_64_32', 'R_X86_64_PC32']);
  });

  it('computeAllRelocations 与逐步推导的步数一致', () => {
    const spec = specOf(TEXTBOOK_PARAMS);
    const all = computeAllRelocations(spec);
    expect(all).toHaveLength(2);
    expect(totalDerivationSteps(spec)).toBe(all.reduce((n, c) => n + c.derivation.length, 0));
  });

  it('下标越界抛 RangeError', () => {
    expect(() => computeRelocation(specOf(TEXTBOOK_PARAMS), 5)).toThrow(RangeError);
  });

  it('toSigned32 按 32 位补码解释', () => {
    expect(toSigned32(0xffffffff)).toBe(-1);
    expect(toSigned32(0x7fffffff)).toBe(2147483647);
    expect(formatHex(0x8048394)).toBe('0x08048394');
  });
});
