import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  BOUNDS_DEFENSES,
  DEMO_BYTE,
  NEIGHBOR_BYTE,
  memoryAtStep,
  parseBoundsParams,
  simulateBounds,
  type BoundsParams,
} from '../src/core/algorithms/memory/bounds';
import { BoundsDemoLab } from '../src/labs/BoundsDemoLab';
import type { LabSpec } from '../src/content/types';

/** 示意内存 0x1000–0x101F（32 字节），目标对象占前 16 字节 */
const BASE_PARAMS: BoundsParams = parseBoundsParams({
  base: 0x1000,
  size: 32,
  objectSize: 16,
  accesses: [
    { index: 0, width: 4 },
    { index: 3, width: 4 },
    { index: 4, width: 4 },
    { index: -1, width: 4 },
    { index: 5, width: 4 },
  ],
});

describe('4.4 参数校验', () => {
  it('合法参数原样通过（含契约外的 value / objectOffset 扩展）', () => {
    const p = parseBoundsParams({
      base: 0x1000,
      size: 32,
      objectSize: 16,
      objectOffset: 8,
      accesses: [{ index: 0, width: 4, value: 0x12345678 }],
    });
    expect(p).toEqual({
      base: 0x1000,
      size: 32,
      objectSize: 16,
      objectOffset: 8,
      accesses: [{ index: 0, width: 4, value: 0x12345678 }],
    });
  });

  it('非法参数抛 LabParamError，不静默兜底', () => {
    expect(() => parseBoundsParams({ base: -1, size: 8, objectSize: 4, accesses: [{ index: 0, width: 4 }] })).toThrow(
      /params\.base/,
    );
    expect(() => parseBoundsParams({ base: 0, size: 0, objectSize: 4, accesses: [{ index: 0, width: 4 }] })).toThrow(
      /params\.size/,
    );
    expect(() => parseBoundsParams({ base: 0, size: 8, objectSize: 0, accesses: [{ index: 0, width: 4 }] })).toThrow(
      /params\.objectSize/,
    );
    expect(() => parseBoundsParams({ base: 0, size: 8, objectSize: 9, accesses: [{ index: 0, width: 4 }] })).toThrow(
      /不能大于/,
    );
    expect(() => parseBoundsParams({ base: 0, size: 8, objectSize: 4, accesses: [] })).toThrow(/params\.accesses/);
    expect(() => parseBoundsParams({ base: 0, size: 8, objectSize: 4, accesses: [{ index: 0.5, width: 4 }] })).toThrow(
      /index/,
    );
    expect(() => parseBoundsParams({ base: 0, size: 8, objectSize: 4, accesses: [{ index: 0, width: 3 }] })).toThrow(
      /width/,
    );
    expect(() =>
      parseBoundsParams({ base: 0, size: 8, objectSize: 4, accesses: [{ index: 0, width: 4, value: -1 }] }),
    ).toThrow(/value/);
    expect(() =>
      parseBoundsParams({ base: 0, size: 8, objectSize: 4, accesses: [{ index: 0, width: 1, value: 256 }] }),
    ).toThrow(/放不进/);
    expect(() =>
      parseBoundsParams({ base: 0, size: 8, objectSize: 4, objectOffset: 6, accesses: [{ index: 0, width: 4 }] }),
    ).toThrow(/objectOffset/);
  });
});

describe('4.4 越界访问的后果（隔离示意内存）', () => {
  const report = simulateBounds(BASE_PARAMS);

  it('内存分区：对象在前 16 字节，其余是相邻数据', () => {
    expect(report.memoryStart).toBe(0x1000);
    expect(report.memoryEnd).toBe(0x1020);
    expect(report.objectStart).toBe(0x1000);
    expect(report.objectEnd).toBe(0x1010);
    expect(report.steps[0].memory.slice(4, 16).every((b) => b === 0x00)).toBe(true);
    expect(report.steps[0].memory.slice(16).every((b) => b === NEIGHBOR_BYTE)).toBe(true);
  });

  it('界内访问：地址 = 对象起始 + index × width，全部落在对象内', () => {
    const s0 = report.steps[0];
    expect(s0).toMatchObject({ elementIndex: 0, width: 4, offset: 0, addr: 0x1000, inBounds: true, direction: null });
    expect(s0.insideBytes).toBe(4);
    expect(s0.outsideBytes).toBe(0);
    expect(s0.clobbered).toEqual([]);
    expect(s0.touched.map((t) => t.addr)).toEqual([0x1000, 0x1001, 0x1002, 0x1003]);
    expect(s0.touched.every((t) => t.region === 'object')).toBe(true);
    expect(s0.touched.every((t) => t.before === 0x00 && t.after === DEMO_BYTE)).toBe(true);

    const s1 = report.steps[1];
    expect(s1).toMatchObject({ elementIndex: 3, addr: 0x100c, inBounds: true });
    expect(s1.outsideBytes).toBe(0);
  });

  it('越界访问：覆盖相邻数据并逐字节记录', () => {
    const s2 = report.steps[2];
    expect(s2).toMatchObject({ elementIndex: 4, addr: 0x1010, inBounds: false, direction: 'high' });
    expect(s2.insideBytes).toBe(0);
    expect(s2.outsideBytes).toBe(4);
    expect(s2.clobbered).toEqual([0x1010, 0x1011, 0x1012, 0x1013]);
    expect(s2.touched.every((t) => t.region === 'neighbor')).toBe(true);
    expect(s2.touched.every((t) => t.before === NEIGHBOR_BYTE && t.after === DEMO_BYTE)).toBe(true);
    expect(report.outOfBounds).toBe(1);
  });

  it('越出示意内存：报错并停在这一步，后面的访问不再执行', () => {
    expect(report.stopped).toBe(true);
    expect(report.steps).toHaveLength(4);
    const bad = report.steps[3];
    expect(bad.elementIndex).toBe(-1);
    expect(bad.addr).toBe(0xffc);
    expect(bad.inBounds).toBe(false);
    expect(bad.error).toMatch(/越出示意内存范围/);
    expect(bad.error).toMatch(/已停在这一步/);
    expect(bad.touched).toEqual([]);
    expect(report.error).toBe(bad.error);
    // 第 5 次访问没有被执行
    expect(report.steps.some((s) => s.elementIndex === 5)).toBe(false);
  });

  it('最终内存只包含前 3 次访问的效果', () => {
    expect(report.finalMemory.slice(0, 4)).toEqual([DEMO_BYTE, DEMO_BYTE, DEMO_BYTE, DEMO_BYTE]);
    expect(report.finalMemory.slice(4, 12)).toEqual(new Array<number>(8).fill(0x00));
    expect(report.finalMemory.slice(12, 20)).toEqual(new Array<number>(8).fill(DEMO_BYTE));
    expect(report.finalMemory.slice(20)).toEqual(new Array<number>(12).fill(NEIGHBOR_BYTE));
  });

  it('memoryAtStep 给出已执行 n 次访问后的内存，n = 0 是初始内存', () => {
    expect(report.initialMemory.slice(0, 16).every((b) => b === 0x00)).toBe(true);
    expect(memoryAtStep(report, 0)).toEqual(report.initialMemory);
    expect(memoryAtStep(report, 1).slice(0, 4)).toEqual([DEMO_BYTE, DEMO_BYTE, DEMO_BYTE, DEMO_BYTE]);
    expect(memoryAtStep(report, 1).slice(4, 16).every((b) => b === 0)).toBe(true);
    expect(memoryAtStep(report, 99)).toEqual(memoryAtStep(report, report.steps.length));
  });
});

describe('4.4 扩展字段', () => {
  it('value 按小端写入，不构成任何载荷', () => {
    const report = simulateBounds(
      parseBoundsParams({
        base: 0x1000,
        size: 16,
        objectSize: 8,
        accesses: [{ index: 1, width: 4, value: 0x12345678 }],
      }),
    );
    const step = report.steps[0];
    expect(step.addr).toBe(0x1004);
    expect(step.memory.slice(4, 8)).toEqual([0x78, 0x56, 0x34, 0x12]);
    expect(step.touched.map((t) => t.after)).toEqual([0x78, 0x56, 0x34, 0x12]);
  });

  it('objectOffset 让对象不占内存起点，可以观察向低地址方向的越界', () => {
    const report = simulateBounds(
      parseBoundsParams({
        base: 0x1000,
        size: 32,
        objectSize: 8,
        objectOffset: 16,
        accesses: [
          { index: -1, width: 4 },
          { index: 2, width: 4 },
        ],
      }),
    );
    expect(report.objectStart).toBe(0x1010);
    expect(report.objectEnd).toBe(0x1018);
    const low = report.steps[0];
    expect(low).toMatchObject({ addr: 0x100c, inBounds: false, direction: 'low' });
    expect(low.clobbered).toEqual([0x100c, 0x100d, 0x100e, 0x100f]);
    // 下标 2 → 0x1010 + 8 = 0x1018，正好越出对象尾部
    const high = report.steps[1];
    expect(high).toMatchObject({ addr: 0x1018, inBounds: false, direction: 'high' });
    expect(report.stopped).toBe(false);
    expect(report.outOfBounds).toBe(2);
  });

  it('对象整体落在内存里时，越界只会向高地址一侧发生', () => {
    // 访问地址 = 对象起始 + index × width：index < 0 时末地址恰为对象起始，不会跨过对象两侧
    const report = simulateBounds(
      parseBoundsParams({
        base: 0x1000,
        size: 32,
        objectSize: 4,
        objectOffset: 16,
        accesses: [{ index: 0, width: 8 }],
      }),
    );
    expect(report.steps[0].direction).toBe('high');
    expect(report.steps[0].inBounds).toBe(false);
  });
});

describe('4.4 只讲风险与防御', () => {
  it('给出防御要点，且不含攻击步骤', () => {
    expect(BOUNDS_DEFENSES.length).toBeGreaterThanOrEqual(4);
    const text = BOUNDS_DEFENSES.map((d) => `${d.title}${d.detail}`).join('\n');
    expect(text).toMatch(/边界检查/);
    expect(text).toMatch(/sizeof/);
    expect(text).not.toMatch(/shellcode|ROP|攻击载荷|利用步骤/);
    expect(DEMO_BYTE).toBe(0x5a);
  });

  it('报告里写清这是独立模拟的示意内存', () => {
    const report = simulateBounds(BASE_PARAMS);
    expect(report.notes.join('\n')).toMatch(/独立模拟/);
    expect(report.notes.join('\n')).toMatch(/不构成任何攻击载荷/);
    expect(report.defenses).toBe(BOUNDS_DEFENSES);
  });
});

/* ------------------------------------------------------------------ */
/* 组件渲染冒烟（node 环境用 renderToStaticMarkup，不跑 effect）        */
/* ------------------------------------------------------------------ */

function labSpec(params: Record<string, unknown>): LabSpec {
  return {
    id: 'test-bounds-demo',
    kind: 'bounds-demo',
    title: '4.4 数组越界',
    question: '写下标 4 会发生什么？',
    params,
    source: { tag: 'original' },
  };
}

describe('4.4 组件渲染', () => {
  it('合法参数能渲染示意内存、访问明细与防御要点', () => {
    const html = renderToStaticMarkup(
      createElement(BoundsDemoLab, {
        spec: labSpec({
          base: 0x1000,
          size: 32,
          objectSize: 16,
          accesses: [
            { index: 0, width: 4 },
            { index: 4, width: 4 },
          ],
        }),
      }),
    );
    expect(html).toContain('4.4 数组越界');
    expect(html).toContain('隔离的示意内存');
    expect(html).toContain('越界的风险与防御');
    expect(html).not.toContain('实验参数不合法');
  });

  it('参数不合法时显示中文错误', () => {
    const html = renderToStaticMarkup(
      createElement(BoundsDemoLab, { spec: labSpec({ base: 0x1000, size: 32, objectSize: 64, accesses: [] }) }),
    );
    expect(html).toContain('实验参数不合法');
  });

  it('replay.init 覆盖 params；带 replay.step 也能渲染', () => {
    const html = renderToStaticMarkup(
      createElement(BoundsDemoLab, {
        spec: labSpec({ base: 0x1000, size: 32, objectSize: 16, accesses: [{ index: 0, width: 4 }] }),
        replay: { init: { objectSize: 8 }, step: 1 },
      }),
    );
    expect(html).toContain('4.4 数组越界');
    expect(html).not.toContain('实验参数不合法');
  });
});
