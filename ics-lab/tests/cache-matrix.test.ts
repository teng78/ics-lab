import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync('public/examples/cache-matrix.html', 'utf8');
const core = html.match(/<script id="cache-core">([\s\S]*?)<\/script>/)?.[1];
if (!core) throw new Error('例题 05 缺少 Cache 模拟模块');
const { simulate, locate, resident, decode } = runInNewContext(core + '\nMatrixCache', {}, { timeout: 1000 });

describe('例题 05 · 矩阵求和与 Cache 缺失率', () => {
  it.each([
    // 模式、行、列、访问、冷缺失、替换、总缺失
    ['row64', 64, 64, 8192, 1024, 0, 1024],
    ['row128', 128, 64, 16384, 2048, 1024, 2048],
    ['column96', 64, 96, 12288, 1536, 512, 1536],
    ['contrast', 64, 128, 16384, 2048, 15360, 16384],
  ] as const)('%s 的每次读取、行号与最终统计一致', (id, rows, cols, total, cold, replaces, misses) => {
    const run = simulate(id);
    const byColumn = id === 'column96' || id === 'contrast';
    expect(run).toMatchObject({ rows, cols, total, last: { cold, replaces, misses, occupied: 1024 } });
    expect(run.missesByJ).toEqual(Array.from({ length: cols }, (_, j) =>
      id === 'contrast' || j % 8 === 0 ? rows * 2 : 0));

    // 按 C 循环生成下标，独立用地址位验证访问记录。只在首次不一致时报告具体步骤。
    const lines = new Int32Array(1024).fill(-1);
    let n = 0;
    for (let outer = 0; outer < (byColumn ? cols : rows); outer++) {
      for (let inner = 0; inner < (byColumn ? rows : cols); inner++) {
        const i = byColumn ? inner : outer, j = byColumn ? outer : inner;
        for (const dest of [false, true]) {
          const e = run.events[++n];
          const addr = ((dest ? 2 * rows - 1 - i : i) * cols + j) * 4;
          const block = addr >>> 5, line = block & 1023;
          if (locate(run, i, j, dest) !== n || e.address !== addr || e.block !== block ||
              e.line !== line || e.tag !== addr >>> 15 || e.offset !== (addr & 31) ||
              e.before !== lines[line] || e.hit !== (lines[line] === block)) {
            throw new Error(id + ' 第 ' + n + ' 次读取不符，预期地址 ' + addr + '，实际 ' + JSON.stringify(e));
          }
          lines[line] = block;
        }
      }
    }
    expect(Array.from(resident(run, total))).toEqual(Array.from(lines));
  });

  it('第一问两块各自连续用完 8 个 int，第 8 列开始换块', () => {
    const run = simulate('row64');
    expect(run.events[2]).toMatchObject({ row: 63, block: 1016, line: 1016, first: true });
    expect(run.events[16]).toMatchObject({ offset: 28, hit: true, misses: 2 });
    expect(run.events[17]).toMatchObject({ j: 8, block: 1, offset: 0, misses: 3 });
  });

  it('第二问到 i = 64 才交换行，首次替换的两块都已用完', () => {
    const { events } = simulate('row128');
    expect(events[8192]).toMatchObject({ replaces: 0, occupied: 1024 });
    expect(events[8193]).toMatchObject({ i: 64, line: 512, before: 1536, block: 512, replaces: 1 });
    expect(events[8194]).toMatchObject({ row: 63, line: 504, before: 504, block: 1528, replaces: 2 });
    expect(events[8195]).toMatchObject({ hit: true, loaded: 8193 });
  });

  it('第三问一组 8 列共享 128 个不同的行，第 4098 次才换出块 504', () => {
    const run = simulate('column96');
    const { events } = run;
    expect(events[2]).toMatchObject({ block: 1524, line: 500, tag: 1 });
    expect(events[128]).toMatchObject({ occupied: 128, misses: 128 });
    expect(events[129]).toMatchObject({ i: 0, j: 1, hit: true, loaded: 1 });
    expect(events[1024].misses).toBe(128);
    expect(events[1025]).toMatchObject({ j: 8, block: 1, first: true, misses: 129 });
    expect(events[4097].replaces).toBe(0);
    expect(events[4098]).toMatchObject({ row: 63, j: 32, block: 1528, line: 504, before: 504, replaces: 1 });
    expect(decode(run, 504)).toMatchObject({ dest: false, row: 42, col: 0 });
    expect(decode(run, 1528)).toMatchObject({ dest: true, row: 63, col: 32 });
    expect(run.histories[504].slice(0, 9)).toEqual([85, 213, 341, 469, 597, 725, 853, 981, 4098]);
    expect(resident(run, 4097)[504]).toBe(504);
    expect(resident(run, 4098)[504]).toBe(1528);
    expect(events[4226]).toMatchObject({ hit: true, loaded: 4098 });
  });

  it('对照实验每行 128 列，第 128 次占用第 0 行，下一次产生额外冲突缺失', () => {
    const { events } = simulate('contrast');
    expect(events[128]).toMatchObject({ dest: true, row: 0, line: 0, block: 1024, before: 0 });
    expect(events[129]).toMatchObject({ dest: false, j: 1, line: 0, before: 1024, first: false, hit: false });
  });
});
