import { describe, expect, it } from 'vitest';
import {
  checkOrder,
  parseLinkSpec,
  resolveLink,
  type LinkSpec,
  type ResolveResult,
} from '../src/core/algorithms/link/symbols';

/** 静态库顺序问题的样板：libc.a 排在 main.o 之前 */
const ORDER_PARAMS: Record<string, unknown> = {
  modules: [
    {
      name: 'main.o',
      defines: [{ symbol: 'main', value: 0, section: '.text' }],
      refs: ['swap', 'buf', 'printf'],
    },
    {
      name: 'swap.o',
      defines: [
        { symbol: 'swap', value: 0x14, section: '.text' },
        { symbol: 'buf', value: 0, section: '.data' },
      ],
      refs: [],
    },
    {
      name: 'libc.a',
      isStaticLib: true,
      defines: [{ symbol: 'printf', value: 0x100, section: '.text' }],
      refs: [],
    },
    {
      name: 'libm.a',
      isStaticLib: true,
      defines: [{ symbol: 'sqrt', value: 0x200, section: '.text' }],
      refs: [],
    },
  ],
  order: ['libc.a', 'main.o', 'swap.o', 'libm.a'],
};

function specOf(params: Record<string, unknown>): LinkSpec {
  const parsed = parseLinkSpec(params);
  if (!parsed.ok) throw new Error(`参数不合法：${parsed.errors.join('；')}`);
  return parsed.value;
}

function errorsOf(params: Record<string, unknown>): string[] {
  const parsed = parseLinkSpec(params);
  return parsed.ok ? [] : parsed.errors;
}

function resolve(params: Record<string, unknown>, order?: string[]): ResolveResult {
  const spec = specOf(params);
  return resolveLink({ modules: spec.modules, order: order ?? spec.order });
}

describe('5.3 解析顺序由算法决定', () => {
  it('按 order 从左到右扫描，每一步都留下符号表快照', () => {
    const result = resolve(ORDER_PARAMS);
    expect(result.steps.map((s) => s.module)).toEqual(['libc.a', 'main.o', 'swap.o', 'libm.a']);
    expect(result.steps.map((s) => s.action)).toEqual(['skip', 'load', 'load', 'skip']);
    expect(result.steps[0].table).toEqual([]);
    expect(result.steps[1].table.map((e) => e.symbol)).toEqual(['main']);
    expect(result.steps[2].table.map((e) => e.symbol)).toEqual(['main', 'swap', 'buf']);
  });

  it('扫描到静态库时，只有它定义了当前未解析的符号才会被抽取', () => {
    const result = resolve(ORDER_PARAMS);
    expect(result.extracted).toEqual([]);
    expect(result.skipped).toEqual(['libc.a', 'libm.a']);
    expect(result.steps[0].notes.join('')).toMatch(/整个库被跳过/);
  });

  it('目标模块无条件进入链接，引用按出现顺序进入未解析集合', () => {
    const result = resolve(ORDER_PARAMS);
    const mainStep = result.steps[1];
    expect(mainStep.action).toBe('load');
    expect(mainStep.defined.map((d) => d.symbol)).toEqual(['main']);
    expect(mainStep.newRefs).toEqual(['swap', 'buf', 'printf']);
    expect(mainStep.unresolved).toEqual(['swap', 'buf', 'printf']);
  });

  it('后面的目标模块能满足前面模块留下的未解析引用', () => {
    const result = resolve(ORDER_PARAMS);
    const swapStep = result.steps[2];
    expect(swapStep.satisfied).toEqual(['swap', 'buf']);
    expect(swapStep.unresolved).toEqual(['printf']);
  });

  it('把库放到引用它的模块之后，同样的模块集合就能解析成功', () => {
    const result = resolve(ORDER_PARAMS, ['main.o', 'swap.o', 'libc.a', 'libm.a']);
    expect(result.steps.map((s) => s.action)).toEqual(['load', 'load', 'extract', 'skip']);
    expect(result.extracted).toEqual(['libc.a']);
    expect(result.skipped).toEqual(['libm.a']);
    expect(result.unresolved).toEqual([]);
    expect(result.diagnostics).toEqual([]);
    expect(result.ok).toBe(true);
  });
});

describe('5.3 辨认未定义符号', () => {
  it('没有任何模块定义的符号报「未定义符号」', () => {
    const result = resolve({
      modules: [
        { name: 'a.o', defines: [{ symbol: 'a', value: 0, section: '.text' }], refs: ['nosuch'] },
      ],
      order: ['a.o'],
    });
    expect(result.ok).toBe(false);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0].kind).toBe('undefined');
    expect(result.diagnostics[0].symbol).toBe('nosuch');
    expect(result.diagnostics[0].modules).toEqual(['a.o']);
    expect(result.diagnostics[0].message).toMatch(/没有任何模块定义它/);
  });

  it('局部符号不进全局符号表，也不能满足别的模块的引用', () => {
    const result = resolve({
      modules: [
        {
          name: 'a.o',
          defines: [{ symbol: 'helper', value: 0, section: '.text', binding: 'local' }],
          refs: [],
        },
        { name: 'b.o', defines: [], refs: ['helper'] },
      ],
      order: ['a.o', 'b.o'],
    });
    expect(result.table).toEqual([]);
    expect(result.steps[0].notes.join('')).toMatch(/局部符号 helper/);
    expect(result.diagnostics[0].kind).toBe('undefined');
  });
});

describe('5.3 辨认重复定义', () => {
  it('两个强符号同名 → 重复定义，并指出两个定义者', () => {
    const result = resolve({
      modules: [
        {
          name: 'a.o',
          defines: [{ symbol: 'foo', value: 0x10, section: '.text' }],
          refs: [],
        },
        {
          name: 'b.o',
          defines: [{ symbol: 'foo', value: 0x20, section: '.text' }],
          refs: [],
        },
      ],
      order: ['a.o', 'b.o'],
    });
    expect(result.ok).toBe(false);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0].kind).toBe('duplicate');
    expect(result.diagnostics[0].modules).toEqual(['a.o', 'b.o']);
    expect(result.diagnostics[0].message).toMatch(/重复定义/);
    // 表里保留先定义的那个
    expect(result.table).toEqual([
      { symbol: 'foo', module: 'a.o', value: 0x10, section: '.text', binding: 'global' },
    ]);
    expect(result.steps[1].diagnostics).toHaveLength(1);
  });

  it('强符号覆盖弱符号；两个弱符号保留先定义的', () => {
    const strong = resolve({
      modules: [
        { name: 'a.o', defines: [{ symbol: 'foo', value: 1, section: '.text', binding: 'weak' }], refs: [] },
        { name: 'b.o', defines: [{ symbol: 'foo', value: 2, section: '.text' }], refs: [] },
      ],
      order: ['a.o', 'b.o'],
    });
    expect(strong.ok).toBe(true);
    expect(strong.table[0]).toMatchObject({ module: 'b.o', value: 2, binding: 'global' });

    const weakFirst = resolve({
      modules: [
        { name: 'a.o', defines: [{ symbol: 'foo', value: 1, section: '.text' }], refs: [] },
        { name: 'b.o', defines: [{ symbol: 'foo', value: 2, section: '.text', binding: 'weak' }], refs: [] },
      ],
      order: ['a.o', 'b.o'],
    });
    expect(weakFirst.ok).toBe(true);
    expect(weakFirst.table[0]).toMatchObject({ module: 'a.o', value: 1 });
  });
});

describe('5.3 辨认静态库顺序问题', () => {
  it('库排在引用者之前 → 未定义符号被归因于顺序问题，而不是「没人定义」', () => {
    const result = resolve(ORDER_PARAMS);
    expect(result.ok).toBe(false);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0].kind).toBe('order');
    expect(result.diagnostics[0].symbol).toBe('printf');
    expect(result.diagnostics[0].modules).toEqual(['main.o', 'libc.a']);
    expect(result.diagnostics[0].message).toMatch(/静态库顺序问题/);
  });

  it('库定义了一个从头到尾都没人引用的符号：跳过它不算错误', () => {
    const result = resolve(ORDER_PARAMS, ['main.o', 'swap.o', 'libm.a']);
    // libm.a 里的 sqrt 没人引用，跳过；printf 没人定义 → 未定义
    expect(result.skipped).toEqual(['libm.a']);
    expect(result.diagnostics.map((d) => d.kind)).toEqual(['undefined']);
  });

  it('库之间也有顺序问题：被抽取的库引入的新引用只能由排在它后面的库满足', () => {
    const params: Record<string, unknown> = {
      modules: [
        { name: 'main.o', defines: [{ symbol: 'main', value: 0, section: '.text' }], refs: ['x'] },
        { name: 'libx.a', isStaticLib: true, defines: [{ symbol: 'x', value: 0, section: '.text' }], refs: ['y'] },
        { name: 'liby.a', isStaticLib: true, defines: [{ symbol: 'y', value: 0, section: '.text' }], refs: [] },
      ],
      order: ['main.o', 'liby.a', 'libx.a'],
    };
    const bad = resolve(params);
    expect(bad.extracted).toEqual(['libx.a']);
    expect(bad.skipped).toEqual(['liby.a']);
    expect(bad.diagnostics[0].kind).toBe('order');
    expect(bad.diagnostics[0].symbol).toBe('y');

    const good = resolve(params, ['main.o', 'libx.a', 'liby.a']);
    expect(good.ok).toBe(true);
    expect(good.extracted).toEqual(['libx.a', 'liby.a']);
  });
});

describe('5.3 参数校验：非法输入必须报错', () => {
  it('order 必须是全部模块的一个排列', () => {
    const spec = specOf(ORDER_PARAMS);
    const missing = checkOrder(['main.o'], spec.modules);
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.error).toMatch(/漏掉的模块/);

    const unknown = checkOrder(['main.o', 'swap.o', 'libc.a', 'libm.a', 'ghost.o'], spec.modules);
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.error).toMatch(/未定义的模块/);

    const duplicated = checkOrder(['main.o', 'main.o', 'swap.o', 'libc.a', 'libm.a'], spec.modules);
    expect(duplicated.ok).toBe(false);
    if (!duplicated.ok) expect(duplicated.error).toMatch(/重复出现的模块/);
  });

  it('模块名重复、defines / refs 类型不对都报错', () => {
    expect(
      errorsOf({
        modules: [
          { name: 'a.o', defines: [], refs: [] },
          { name: 'a.o', defines: [], refs: [] },
        ],
        order: ['a.o'],
      }).some((e) => e.includes('重复出现')),
    ).toBe(true);

    expect(
      errorsOf({
        modules: [{ name: 'a.o', defines: 'nope', refs: [] }],
        order: ['a.o'],
      }).some((e) => e.includes('defines 必须是数组')),
    ).toBe(true);

    expect(
      errorsOf({
        modules: [{ name: 'a.o', defines: [], refs: [1] }],
        order: ['a.o'],
      }).some((e) => e.includes('refs[0]')),
    ).toBe(true);
  });

  it('binding 只能是 global / local / weak', () => {
    expect(
      errorsOf({
        modules: [
          {
            name: 'a.o',
            defines: [{ symbol: 'x', value: 0, section: '.text', binding: 'strong' }],
            refs: [],
          },
        ],
        order: ['a.o'],
      }).some((e) => e.includes('binding')),
    ).toBe(true);
  });

  it('缺少 modules 时报错', () => {
    expect(errorsOf({ order: [] }).some((e) => e.includes('params.modules'))).toBe(true);
  });
});
