import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  LabParamError,
  bestOrder,
  computeLayout,
  describeType,
  parseLayoutParams,
  reorderMembers,
  typeInfo,
  type LayoutParams,
} from '../src/core/algorithms/layout/structLayout';
import { LayoutViewerLab } from '../src/labs/LayoutViewerLab';
import type { LabSpec } from '../src/content/types';

function parse(raw: Record<string, unknown>): LayoutParams {
  return parseLayoutParams(raw);
}

/** 教材 4.3.4 的 SD 结构体：int i; short si; char c; double d */
const SD = parse({
  kind: 'struct',
  members: [
    { name: 'i', type: 'int' },
    { name: 'si', type: 'short' },
    { name: 'c', type: 'char' },
    { name: 'd', type: 'double' },
  ],
});

describe('4.3 参数校验', () => {
  it('合法参数原样通过（含契约外的 packed / model 扩展）', () => {
    const p = parse({
      kind: 'union',
      members: [{ name: 'a', type: 'int', array: 3 }],
      align: 8,
      packed: true,
      model: 'amd64',
    });
    expect(p).toEqual({
      kind: 'union',
      members: [{ name: 'a', type: 'int', array: 3 }],
      align: 8,
      packed: true,
      model: 'amd64',
    });
  });

  it('非法参数抛 LabParamError，不静默兜底', () => {
    expect(() => parse({ kind: 'class', members: [{ name: 'a', type: 'int' }] })).toThrow(/params\.kind/);
    expect(() => parse({ kind: 'struct', members: [] })).toThrow(/params\.members/);
    expect(() => parse({ kind: 'struct', members: [{ name: '', type: 'int' }] })).toThrow(/name/);
    expect(() => parse({ kind: 'struct', members: [{ name: 'a', type: 'int' }, { name: 'a', type: 'char' }] })).toThrow(
      /重复/,
    );
    expect(() => parse({ kind: 'struct', members: [{ name: 'a', type: 'int64' }] })).toThrow(/params\.members\[0\]\.type/);
    expect(() => parse({ kind: 'struct', members: [{ name: 'a', type: 'int', array: 0 }] })).toThrow(/array/);
    expect(() => parse({ kind: 'struct', members: [{ name: 'a', type: 'int' }], align: 3 })).toThrow(/params\.align/);
    expect(() => parse({ kind: 'struct', members: [{ name: 'a', type: 'int' }], packed: 'yes' })).toThrow(/packed/);
    expect(() => parse({ kind: 'struct', members: [{ name: 'a', type: 'int' }], model: 'arm' })).toThrow(/params\.model/);
  });

  it('整体超过 4096 字节时报错而不是截断', () => {
    expect(() => computeLayout(parse({ kind: 'struct', members: [{ name: 'a', type: 'char', array: 5000 }] }))).toThrow(
      LabParamError,
    );
  });
});

describe('4.3 类型表（教材 p866 i386 System V）', () => {
  it('i386：double 8 字节但只按 4 字节对齐', () => {
    expect(typeInfo('char', 'i386')).toEqual({ size: 1, align: 1 });
    expect(typeInfo('short', 'i386')).toEqual({ size: 2, align: 2 });
    expect(typeInfo('int', 'i386')).toEqual({ size: 4, align: 4 });
    expect(typeInfo('long', 'i386')).toEqual({ size: 4, align: 4 });
    expect(typeInfo('float', 'i386')).toEqual({ size: 4, align: 4 });
    expect(typeInfo('double', 'i386')).toEqual({ size: 8, align: 4 });
    expect(typeInfo('ptr', 'i386')).toEqual({ size: 4, align: 4 });
  });

  it('amd64（LP64）：long / double / 指针 8 字节且按 8 字节对齐', () => {
    expect(typeInfo('long', 'amd64')).toEqual({ size: 8, align: 8 });
    expect(typeInfo('double', 'amd64')).toEqual({ size: 8, align: 8 });
    expect(typeInfo('ptr', 'amd64')).toEqual({ size: 8, align: 8 });
    expect(typeInfo('int', 'amd64')).toEqual({ size: 4, align: 4 });
  });

  it('describeType 写清字节数与对齐', () => {
    expect(describeType('double', 'i386')).toBe('double（8 字节，对齐 4）');
  });
});

describe('4.3 结构体布局', () => {
  it('SD：偏移 0 / 4 / 6 / 8，大小 16 字节，对齐 4，内部填充 1 字节', () => {
    const r = computeLayout(SD);
    expect(r.model).toBe('i386');
    expect(r.kind).toBe('struct');
    expect(r.members.map((m) => [m.name, m.offset, m.size, m.align, m.paddingBefore])).toEqual([
      ['i', 0, 4, 4, 0],
      ['si', 4, 2, 2, 0],
      ['c', 6, 1, 1, 0],
      ['d', 8, 8, 4, 1],
    ]);
    expect(r.size).toBe(16);
    expect(r.align).toBe(4);
    expect(r.naturalAlign).toBe(4);
    expect(r.internalPadding).toBe(1);
    expect(r.tailPadding).toBe(0);
    expect(r.paddingBytes).toBe(1);
  });

  it('逐字节视图：第 7 字节是填充，其余属于成员', () => {
    const r = computeLayout(SD);
    expect(r.bytes).toHaveLength(16);
    expect(r.bytes.map((b) => b.kind)).toEqual([
      'member',
      'member',
      'member',
      'member',
      'member',
      'member',
      'member',
      'padding',
      'member',
      'member',
      'member',
      'member',
      'member',
      'member',
      'member',
      'member',
    ]);
    expect(r.bytes[7]).toEqual({ offset: 7, kind: 'padding', memberIndex: null, memberName: null, byteInMember: null });
    expect(r.bytes[6].memberName).toBe('c');
    expect(r.bytes[8].memberName).toBe('d');
    expect(r.bytes[8].byteInMember).toBe(0);
  });

  it('packed：成员按 1 字节对齐，大小 15 字节', () => {
    const r = computeLayout({ ...SD, packed: true });
    expect(r.members.map((m) => m.offset)).toEqual([0, 4, 6, 7]);
    expect(r.members.every((m) => m.align === 1)).toBe(true);
    expect(r.size).toBe(15);
    expect(r.align).toBe(1);
    expect(r.paddingBytes).toBe(0);
  });

  it('amd64：double 按 8 字节对齐，整体 16 字节、对齐 8', () => {
    const r = computeLayout({ ...SD, model: 'amd64' });
    expect(r.members.map((m) => m.offset)).toEqual([0, 4, 6, 8]);
    expect(r.size).toBe(16);
    expect(r.align).toBe(8);
    expect(r.internalPadding).toBe(1);
  });

  it('成员顺序影响大小：char/int/char 顺序是 12 字节', () => {
    const p = parse({
      kind: 'struct',
      members: [
        { name: 'c', type: 'char' },
        { name: 'i', type: 'int' },
        { name: 'd', type: 'char' },
      ],
    });
    const r = computeLayout(p);
    expect(r.members.map((m) => [m.offset, m.paddingBefore])).toEqual([
      [0, 0],
      [4, 3],
      [8, 0],
    ]);
    expect(r.size).toBe(12);
    expect(r.internalPadding).toBe(3);
    expect(r.tailPadding).toBe(3);
  });

  it('强制对齐 align：整体对齐取 max(自然对齐, align)，尾部补齐', () => {
    const r = computeLayout(parse({ kind: 'struct', members: [{ name: 'c', type: 'char' }], align: 8 }));
    expect(r.naturalAlign).toBe(1);
    expect(r.align).toBe(8);
    expect(r.size).toBe(8);
    expect(r.tailPadding).toBe(7);
  });

  it('数组成员按「元素个数 × 元素大小」占位', () => {
    const r = computeLayout(
      parse({
        kind: 'struct',
        members: [
          { name: 'a', type: 'int', array: 3 },
          { name: 'c', type: 'char' },
        ],
      }),
    );
    expect(r.members[0]).toMatchObject({ elementCount: 3, elementSize: 4, size: 12, offset: 0, align: 4 });
    expect(r.members[1].offset).toBe(12);
    expect(r.size).toBe(16);
  });

  it('notes 说明数据模型与每一处填充', () => {
    const r = computeLayout(SD);
    expect(r.notes.join('\n')).toMatch(/i386 System V/);
    expect(r.notes.join('\n')).toMatch(/成员 d 之前插入 1 字节填充/);
  });
});

describe('4.3 改成员顺序比较大小', () => {
  it('reorderMembers 重排并校验排列', () => {
    const members = SD.members;
    expect(reorderMembers(members, [2, 0, 1, 3]).map((m) => m.name)).toEqual(['c', 'i', 'si', 'd']);
    expect(() => reorderMembers(members, [0, 1, 2])).toThrow(/长度/);
    expect(() => reorderMembers(members, [0, 1, 2, 2])).toThrow(/排列/);
  });

  it('char/int/char：穷举得到最小 8 字节的顺序', () => {
    const p = parse({
      kind: 'struct',
      members: [
        { name: 'c', type: 'char' },
        { name: 'i', type: 'int' },
        { name: 'd', type: 'char' },
      ],
    });
    const { exhaustive, best } = bestOrder(p);
    expect(exhaustive).toBe(true);
    expect(best).not.toBeNull();
    // 原顺序 12 字节，最优顺序 8 字节
    expect(computeLayout(p).size).toBe(12);
    expect(best!.size).toBe(8);
    expect([...best!.names].sort()).toEqual(['c', 'd', 'i']);
    expect(best!.order).toHaveLength(3);
    expect(computeLayout({ ...p, members: reorderMembers(p.members, best!.order) }).size).toBe(8);
  });

  it('SD 本身已是 16 字节，最优顺序不会更大', () => {
    const { best } = bestOrder(SD);
    expect(best!.size).toBeLessThanOrEqual(16);
  });

  it('成员超过 7 个时改用启发式并标注非穷举', () => {
    const p = parse({
      kind: 'struct',
      members: [
        { name: 'a', type: 'char' },
        { name: 'b', type: 'char' },
        { name: 'c', type: 'char' },
        { name: 'd', type: 'char' },
        { name: 'e', type: 'int' },
        { name: 'f', type: 'int' },
        { name: 'g', type: 'short' },
        { name: 'h', type: 'short' },
      ],
    });
    const { exhaustive, best } = bestOrder(p);
    expect(exhaustive).toBe(false);
    expect(best!.names[0]).toBe('e');
    expect(best!.size).toBe(16);
  });

  it('联合体没有顺序可比', () => {
    expect(bestOrder(parse({ kind: 'union', members: [{ name: 'a', type: 'int' }] }))).toEqual({
      exhaustive: true,
      best: null,
    });
  });
});

describe('4.3 联合体布局', () => {
  it('所有成员偏移 0，大小取最大成员并按整体对齐补齐', () => {
    const r = computeLayout(
      parse({
        kind: 'union',
        members: [
          { name: 'i', type: 'int' },
          { name: 'd', type: 'double' },
          { name: 'c', type: 'char' },
        ],
      }),
    );
    expect(r.members.map((m) => [m.name, m.offset, m.paddingBefore])).toEqual([
      ['i', 0, 0],
      ['d', 0, 0],
      ['c', 0, 0],
    ]);
    expect(r.size).toBe(8);
    expect(r.align).toBe(4);
    expect(r.internalPadding).toBe(0);
    expect(r.tailPadding).toBe(0);
    // 逐字节视图按最大成员标注
    expect(r.bytes.every((b) => b.memberName === 'd')).toBe(true);
  });

  it('最大成员不是对齐的整数倍时尾部补齐', () => {
    const r = computeLayout(
      parse({
        kind: 'union',
        members: [
          { name: 'a', type: 'char', array: 5 },
          { name: 'i', type: 'int' },
        ],
      }),
    );
    expect(r.size).toBe(8);
    expect(r.tailPadding).toBe(3);
    expect(r.bytes.slice(5).every((b) => b.kind === 'padding')).toBe(true);
  });
});

/* ------------------------------------------------------------------ */
/* 组件渲染冒烟（node 环境用 renderToStaticMarkup，不跑 effect）        */
/* ------------------------------------------------------------------ */

function labSpec(params: Record<string, unknown>): LabSpec {
  return {
    id: 'test-layout-viewer',
    kind: 'layout-viewer',
    title: '4.3 结构体布局',
    question: '这个结构体占多少字节？',
    params,
    source: { tag: 'original' },
  };
}

describe('4.3 组件渲染', () => {
  it('合法参数能渲染成员表、逐字节视图与顺序比较', () => {
    const html = renderToStaticMarkup(
      createElement(LayoutViewerLab, {
        spec: labSpec({
          kind: 'struct',
          members: [
            { name: 'i', type: 'int' },
            { name: 'si', type: 'short' },
            { name: 'c', type: 'char' },
            { name: 'd', type: 'double' },
          ],
        }),
      }),
    );
    expect(html).toContain('4.3 结构体布局');
    expect(html).toContain('逐字节视图');
    expect(html).toContain('顺序比较');
    expect(html).not.toContain('实验参数不合法');
  });

  it('参数不合法时显示中文错误', () => {
    const html = renderToStaticMarkup(
      createElement(LayoutViewerLab, { spec: labSpec({ kind: 'struct', members: [] }) }),
    );
    expect(html).toContain('实验参数不合法');
    expect(html).toContain('params.members');
  });

  it('replay.init 覆盖 params；带 replay.step 也能渲染', () => {
    const html = renderToStaticMarkup(
      createElement(LayoutViewerLab, {
        spec: labSpec({ kind: 'struct', members: [{ name: 'a', type: 'char' }] }),
        replay: { init: { members: [{ name: 'a', type: 'int' }] }, step: 1 },
      }),
    );
    expect(html).toContain('4.3 结构体布局');
    expect(html).not.toContain('实验参数不合法');
  });
});
