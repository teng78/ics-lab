import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { featuredExamples } from '../src/content/examples';
import { searchExamples } from '../src/content/search';

// Run the actual arithmetic used by both the website and the downloaded file.
const html = readFileSync('public/examples/float-bits.html', 'utf8');
const core = html.match(/<script id="ieee-core">([\s\S]*?)<\/script>/)?.[1];
if (!core) throw new Error('例题 04 缺少 IEEE 754 换算模块');
const { encode, raw, decode, preset, fixed, format, split, decimal, operation } =
  runInNewContext(core + '\nIEEE', {}, { timeout: 1000 });

describe('例题 04 · 教材 2.3.3', () => {
  it('第四张卡片保留两道教材题的出处，七个入口可以直接搜索', () => {
    const example = featuredExamples[3];
    expect(example).toMatchObject({
      chapter: 2, exercise: null, textbook: { unitId: 'u-2-3-3', label: '例 2.22、2.23' },
    });
    expect(example.sections.map(s => s.id)).toEqual(['f32-encode', 'f32-decode', 'f64-encode', 'f64-decode']);
    for (const [word, target] of [
      ['例题 04', ''], ['IEEE 754', ''], ['例 2.22', '#f32-encode'], ['例 2.23', '#f32-decode'],
      ['二进制转小数', '#f32-decode'], ['double', '#f64-encode'], ['双精度解码', '#f64-decode'],
      ['阶码全 1', '#special'], ['尾数全0', '#special'], ['sNaN', '#special'],
      ['0.1', '#round'], ['GRS', '#round'], ['浮点数自测', '#quiz'],
    ]) {
      expect(searchExamples(word)).toContainEqual(expect.objectContaining({
        href: example.href + target, title: expect.stringContaining('例 2.22、2.23'),
      }));
    }
    expect(searchExamples('第2章第4题').some(h => h.href.includes('float-bits'))).toBe(false);
    expect(html).toContain('download="' + example.filename + '"');
  });

  it.each([
    [32, '-0.75', 'BF400000', 1, 126, -1, '1'],
    [32, '-5', 'C0A00000', 1, 129, 2, '01'],
    [64, '13.625', '402B400000000000', 0, 1026, 3, '101101'],
    [64, '-9.625', 'C023400000000000', 1, 1026, 3, '001101'],
  ] as const)('双向验算 %i 位 %s ↔ %sH', (w, text, hex, s, e, E, frac) => {
    const { value, round } = encode(text, w);
    expect(value).toMatchObject({ hex, s, e, E, exact: text, kind: 'normal' });
    expect(value.frac).toBe(frac.padEnd(w === 32 ? 23 : 52, '0'));
    expect(round.exact).toBe(true);
    const bits = raw('0b' + s + ' | ' + value.exp + ' | ' + value.frac, w);
    for (const input of [hex + 'H', '0x' + hex.toLowerCase(), value.word]) {
      expect(raw(input, w)).toBe(bits);
    }
    expect(decode(bits, w).exact).toBe(text);
  });

  it('整数倒读余数，小数顺读取整，0.1 从第 2 位开始重复 0011', () => {
    const r = decimal('13.625');
    expect(split(r)).toMatchObject({ integer: '1101', frac: '101', more: false });
    expect([0, 1, 2, 3].map(i => operation(r, i, 'int').bit)).toEqual([1, 0, 1, 1]);
    expect([0, 1, 2].map(i => operation(r, i, 'frac').bit)).toEqual([1, 0, 1]);
    expect(split(decimal('.1'), 13)).toMatchObject({ cycle: 1, period: 4, frac: '0001100110011' });
    expect(encode('0.1', 32)).toMatchObject({
      value: { hex: '3DCCCCCD', exact: '0.100000001490116119384765625' },
      round: { guard: 1, roundBit: 1, sticky: 1, up: true },
    });
    expect(encode('0.1', 64)).toMatchObject({
      value: { hex: '3FB999999999999A', exact: '0.1000000000000000055511151231257827021181583404541015625' },
      round: { guard: 1, roundBit: 0, sticky: 1, up: true },
    });
  });

  it('保留十进制精度到最后一步，避免先转 double 再转 float 造成二次舍入', () => {
    const half = '1.000000059604644775390625';
    expect(encode(half, 32)).toMatchObject({ value: { hex: '3F800000' }, round: { tie: true, up: false } });
    expect(encode(half + '000001', 32).value.hex).toBe('3F800001');
    expect(encode('16777217', 32).value.exact).toBe('16777216');
    expect(encode('16777219', 32).value.exact).toBe('16777220');
    expect(encode('9007199254740993', 64).value.exact).toBe('9007199254740992');
  });

  for (const w of [32, 64]) {
    const f = format(w);
    const inf = w === 32 ? 0x7f800000n : 0x7ff0000000000000n;
    it(w + ' 位判别零、非规格化数、规格化数、无穷及两种 NaN，不丢符号和载荷', () => {
      for (const sign of [0n, f.smask]) {
        expect(decode(sign, w).kind).toBe('zero');
        expect(decode(sign | 1n, w)).toMatchObject({ kind: 'subnormal', E: f.min });
        expect(decode(sign | f.fmask, w).kind).toBe('subnormal');
        expect(decode(sign | f.unit, w)).toMatchObject({ kind: 'normal', f: 0n, E: f.min });
        expect(decode(sign | (inf - 1n), w).E).toBe(f.max);
        expect(decode(sign | inf, w).kind).toBe('infinity');
        for (const [payload, kind] of [[1n, 'snan'], [f.unit / 2n + 73n, 'qnan']] as const) {
          const v = decode(sign | inf | payload, w);
          expect(v).toMatchObject({ s: Number(!!sign), kind, f: payload });
          expect(raw(v.word, w)).toBe(sign | inf | payload);
        }
      }
      expect(encode('−0e341', w).value.bits).toBe(f.smask);
      expect(encode('-Infinity', w).value.bits).toBe(inf | f.smask);
      expect(encode('NaN', w).value.kind).toBe('qnan');
      expect(preset('one', w)).toMatchObject({ exact: '1', e: f.bias, f: 0n });
      expect(preset('minsub', w).exact).toBe(fixed(1n, w === 32 ? -149 : -1074));
    });

    it(w + ' 位跨过零、最小规格化数、2 和溢出边界时的中点取偶', () => {
      const midZero = '2^' + (f.min - f.t - 1);
      expect(encode(midZero, w).value.bits).toBe(0n);
      expect(encode('-' + midZero, w).value.bits).toBe(f.smask);
      expect(encode(fixed(2n * f.unit - 1n, f.min - f.t - 1), w).value.bits).toBe(f.unit);
      expect(encode(fixed(4n * f.unit - 1n, -f.t - 1), w)).toMatchObject({
        value: { exact: '2' }, round: { tie: true, carry: true },
      });
      expect(encode(fixed(4n * f.unit - 1n, f.max - f.t - 1), w).value.bits).toBe(inf);
      expect(encode(preset('maxfinite', w).exact, w).value.bits).toBe(inf - 1n);
    });

    it(w + ' 位抽样与 DataView 对读，并从精确十进制展开恢复原始位串', () => {
      const view = new DataView(new ArrayBuffer(8));
      let seed = 21673;
      const sample = () => BigInt(seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0);
      for (let i = 0; i < 256; i++) {
        const bits = w === 32 ? sample() : (sample() << 32n) | sample();
        const v = decode(bits, w);
        if (!v.finite) continue;
        if (w === 32) view.setUint32(0, Number(bits));
        else view.setBigUint64(0, bits);
        expect(Number(v.exact)).toBe(w === 32 ? view.getFloat32(0) : view.getFloat64(0));
        expect(encode(v.exact, w).value.bits).toBe(bits);
      }
    });
  }

  it('拒绝不完整的机器数和越界输入', () => {
    for (const bad of ['', '.', '1.0.0', '1e2001', '2^-4097', '<b>3</b>']) expect(() => encode(bad, 32)).toThrow();
    for (const bad of ['1', 'c0a0000', 'c0a0000g', '1'.repeat(33), '0b001']) expect(() => raw(bad, 32)).toThrow();
    expect(() => decode(1n << 64n, 64)).toThrow();
  });
});
