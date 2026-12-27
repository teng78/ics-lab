import { describe, expect, it } from 'vitest';
import { ch10 } from '../src/core/algorithms/workbench/ch10';
import { initialValues, type Result } from '../src/core/algorithms/workbench/model';

const compute = (number: string, ...values: number[]) => ch10[number].compute(values);
const read = (r: Result, i: number) => parseFloat(String(r.steps[i][1]));
const values = (r: Result) => r.steps.map(([, value]) => value);

describe('第 10 章交互计算', () => {
  it('11 个单元在默认值和任意端点组合都有有限的中间量及完整图表', () => {
    expect(Object.keys(ch10)).toEqual([
      '10.1.1', '10.1.2', '10.1.3', '10.1.4', '10.1.5',
      '10.2.1', '10.2.2', '10.3.1', '10.3.2', '10.4.1', '10.4.2',
    ]);
    for (const [number, model] of Object.entries(ch10)) {
      const extremes = model.inputs.reduce<number[][]>((sets, input) => {
        const ends = 'choices' in input ? [0, input.choices.length - 1] : [input.min, input.max];
        return sets.flatMap(set => ends.map(end => [...set, end]));
      }, [[]]);
      for (const v of [initialValues(model), ...extremes]) {
        const output = model.compute(v);
        const context = number + ' ' + v.join(',');
        expect(output.steps.length, context).toBeGreaterThanOrEqual(3);
        expect(output.steps.length, context).toBeLessThanOrEqual(4);
        expect(JSON.stringify(output), context).not.toMatch(/NaN|Infinity|undefined|null/);
        expect(output.cells?.length || output.table?.rows.length, context).toBeGreaterThan(0);
        if (output.table) {
          for (const row of output.table.rows) expect(row, context).toHaveLength(output.table.headers.length);
          for (const i of output.table.active ?? []) expect(output.table.rows[i], context).toBeDefined();
        }
      }
    }
  });

  it('按实际完成的最后一轮计算吞吐率，保留首份、平均与整批三个时间', () => {
    const a = compute('10.1.1', 5, 3, 6);
    expect(a.table!.rows.map(row => row[3])).toEqual([6, 6, 6, 12, 12]);
    expect(values(a)).toEqual(['6 s', '12 s', '8.4 s', '0.417 份/s']);
    expect(a.table!.active).toEqual([3, 4]);
    expect(values(compute('10.1.1', 1, 4, 2))).toEqual(['2 s', '2 s', '2 s', '0.5 份/s']);
  });

  it('用条数加权 CPI，正确换算百万条、MHz 和毫秒', () => {
    const a = compute('10.1.2', 50, 20, 6, 2000);
    expect(a.table!.rows[1]).toEqual(['慢', 10, 6, 60, '60%']);
    expect(values(a)).toEqual(['10 百万条', '100 百万', '2', '50 ms']);
    expect(read(compute('10.1.2', 50, 60, 6, 4000), 3)).toBe(50);
    expect(read(compute('10.1.2', 10, 0, 8, 500), 2)).toBe(1);
    expect(read(compute('10.1.2', 10, 100, 8, 500), 2)).toBe(8);
  });

  it('删去两类指令的相同比例可节省相同时间，MIPS 却向相反方向变化', () => {
    const a = compute('10.1.3', 0, 50);
    const b = compute('10.1.3', 1, 50);
    expect(values(a)).toEqual(['50 百万条', '90 百万', '55.56', '0.3 s']);
    expect(values(b)).toEqual(['70 百万条', '90 百万', '77.78', '0.3 s']);
    expect(read(compute('10.1.3', 0, 100), 2)).toBeCloseTo(100 / 3, 2);
    expect(read(compute('10.1.3', 1, 100), 2)).toBe(100);
    expect(read(compute('10.1.3', 1, 0), 3)).toBe(0);
  });

  it('工作量改变时总耗时排序翻转，等权几何分数保持不变', () => {
    const queries = compute('10.1.4', 5, 1);
    const exports = compute('10.1.4', 1, 3);
    expect(values(queries)).toEqual(['22 s', '34 s', '20 s', '甲更省时']);
    expect(values(exports)).toEqual(['38 s', '18 s', '4 s', '乙更省时']);
    expect(compute('10.1.4', 6, 3).table!.active).toEqual([0, 1]);
    for (const output of [queries, exports]) {
      for (const row of output.table!.rows) {
        expect(Number(row[5])).toBeCloseTo(Math.sqrt(12), 3);
      }
    }
  });

  it('区分无法达到、只能逼近、恰好达到以及全部可加速的边界', () => {
    const exact = compute('10.1.5', 80, 16, 4);
    expect(values(exact)).toEqual(['25 s', '4 倍', '5 倍', '25 s']);
    expect(exact.caution).toBe(false);
    expect(compute('10.1.5', 80, 15, 4).caution).toBe(true);
    expect(compute('10.1.5', 80, 20, 5).note).toContain('任何有限');
    expect(compute('10.1.5', 80, 20, 6).note).toContain('超过');
    expect(values(compute('10.1.5', 100, 8, 8))).toEqual(['12.5 s', '8 倍', '无固定上限', '12.5 s']);
    expect(read(compute('10.1.5', 0, 20, 2), 1)).toBe(1);
    for (let p = 0; p <= 100; p += 5) {
      for (let k = 1; k <= 20; ++k) {
        const actual = compute('10.1.5', p, k, 3);
        const seconds = 100 - p + p / k;
        expect(Math.abs(read(actual, 0) - seconds)).toBeLessThanOrEqual(0.0005 + 1e-12);
        expect(Math.abs(read(actual, 1) - 100 / seconds)).toBeLessThanOrEqual(0.0005 + 1e-12);
        expect(actual.caution).toBe(3 * seconds > 100 + 1e-9);
      }
    }
  });

  it('调用次数最多的函数未必是热点，主调含子调用时间只计一次', () => {
    const a = compute('10.2.1', 12, 2, 3, 12);
    expect(a.table!.active).toEqual([2]);
    expect(a.table!.rows[0][5]).toBe('62 ms');
    expect(values(a)).toEqual(['24 ms', '36 ms', '62 ms', '58.06%']);
    expect(compute('10.2.1', 2, 1, 1, 2).table!.active).toEqual([0, 1, 2]);
    expect(compute('10.2.1', 1, 1, 1, 1).table!.active).toEqual([0]);
  });

  it('短写按成功字节数推进，最后主动减少请求量不等于短写', () => {
    const a = compute('10.2.2', 100, 2, 1, 8);
    expect(a.table!.rows.map(row => row.slice(1, 5))).toEqual([
      [0, 64, 32, 68], [32, 64, 32, 36], [64, 36, 32, 4], [96, 4, 4, 0],
    ]);
    expect(a.table!.active).toEqual([0, 1, 2]);
    expect(values(a)).toEqual(['4 次', '32 μs', '12.5 μs', '44.5 μs']);
    const b = compute('10.2.2', 100, 2, 0, 8);
    expect(b.table!.active).toEqual([]);
    expect(values(b)).toEqual(['2 次', '16 μs', '12.5 μs', '28.5 μs']);
  });

  it('按真实首尾字节验证全部访问宽度，区分非对齐和跨块', () => {
    for (let x = 0; x <= 71; ++x) {
      for (let w = 0; w <= 4; ++w) {
        const bytes = 2 ** w;
        const result = compute('10.3.1', x, w);
        const end = x + bytes - 1;
        expect(result.cells).toHaveLength(bytes);
        expect(read(result, 3)).toBe(Math.floor(end / 64) - Math.floor(x / 64) + 1);
        expect(result.steps[1][1]).toBe(x % bytes === 0 ? '满足' : '未满足');
      }
    }
    expect(compute('10.3.1', 56, 3).caution).toBe(false);
    expect(compute('10.3.1', 57, 3).cells![7]).toMatchObject({ value: '块1 · 0', state: 'warn' });
    expect(compute('10.3.1', 13, 3).caution).toBe(false);
    expect(read(compute('10.3.1', 64, 3), 0)).toBe(0);
  });

  it('多通道流水线的第一批走满全部阶段，最后不足一批也占一拍', () => {
    const a = compute('10.3.2', 10, 2, 3, 2);
    expect(a.table!.rows).toEqual([[1, 4, 0, 1, 3], [2, 4, 0, 2, 4], [3, 2, 2, 3, 5]]);
    expect(a.cells!.map(c => c.value)).toEqual(['第 3 批', '第 2 批', '第 1 批']);
    const end = compute('10.3.2', 10, 2, 3, 2, 3);
    expect(end.cells!.map(c => c.value)).toEqual(['空闲', '空闲', '第 3 批']);
    expect(end.table!.active).toEqual([2]);
    expect(values(a)).toEqual(['3 批', '第 3 拍末', '5 拍', '2.5 ns']);
    expect(read(compute('10.3.2', 8, 2, 3, 2), 2)).toBe(4);
    expect(read(compute('10.3.2', 9, 2, 3, 2), 2)).toBe(5);
    expect(read(compute('10.3.2', 1, 3, 6, 4), 2)).toBe(6);
  });

  it('逐轮求长计入失败测试，空串也测试一次。新终止符会改变后续访问', () => {
    for (let n = 0; n <= 12; ++n) {
      const stable = compute('10.4.1', n, 0);
      expect(read(stable, 1)).toBe((n + 1) ** 2);
      expect(read(stable, 2)).toBe(n + 1);
      expect(read(stable, 3)).toBe(0);
      const shortened = compute('10.4.1', n, 1);
      expect(read(shortened, 3)).toBe(Math.floor(n / 2));
    }
    const a = compute('10.4.1', 6, 1);
    expect(a.table!.rows).toEqual([
      ['每轮条件', 4, 24, 3, 'XX∅xxx∅'], ['循环前', 1, 7, 6, 'XX∅XXX∅'],
    ]);
  });

  it('别名按写入顺序改变加数，可以偶然同值。对照独立推导的前缀和', () => {
    const example = compute('10.4.2', 3, 2, 2, 3);
    expect(values(example)).toEqual(['a[1]', 12, 15, '结果不同']);
    expect(example.table!.rows[1]).toEqual([1, 2, 4, 5, 7]);
    expect(values(compute('10.4.2', 3, 1, 3))).toEqual(['a[2]', 6, 6, '结果相同']);
    expect(values(compute('10.4.2', 3, 2, 3))).toEqual(['a[2]', 10, 9, '结果不同']);
    for (let n = 1; n <= 8; ++n) {
      for (let first = 1; first <= 8; ++first) {
        const sum = n * (2 * first + n - 1) / 2;
        for (const [sink, dest] of [-1, 0, Math.floor(n / 2), n - 1].entries()) {
          const r = compute('10.4.2', n, first, sink);
          const prefix = dest * (2 * first + dest - 1) / 2;
          const expected = dest === -1 ? sum : sum - first - dest + prefix;
          expect(read(r, 1)).toBe(expected);
          expect(read(r, 2)).toBe(sum);
          expect(r.caution).toBe(expected !== sum);
        }
      }
    }
  });
});
