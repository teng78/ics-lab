import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  LabParamError,
  analyzeControlFlow,
  buildBlocks,
  parseControlFlowParams,
  stepBranch,
  type ControlFlowParams,
  type ControlFlowReport,
} from '../src/core/algorithms/x86/controlFlow';
import { analyzeProgram } from '../src/core/algorithms/x86/callStack';
import { ControlFlowLab } from '../src/labs/ControlFlowLab';
import type { LabSpec } from '../src/content/types';

/**
 * 4.2 样板：把 1+2+3 累加到 EAX。
 * 行下标（0 基）：
 *   0 movl $0, %eax
 *   1 movl $1, %ecx
 *   2 loop: cmpl $3, %ecx
 *   3 jg done
 *   4 addl %ecx, %eax
 *   5 incl %ecx
 *   6 jmp loop
 *   7 done: movl %eax, %edx
 */
const PROGRAM = [
  'movl $0, %eax',
  'movl $1, %ecx',
  'loop: cmpl $3, %ecx',
  'jg done',
  'addl %ecx, %eax',
  'incl %ecx',
  'jmp loop',
  'done: movl %eax, %edx',
];

function params(overrides: Partial<ControlFlowParams> = {}): ControlFlowParams {
  return { program: PROGRAM, ...overrides };
}

function report(overrides: Partial<ControlFlowParams> = {}, maxSteps = 2000): ControlFlowReport {
  return analyzeControlFlow(params(overrides), { maxSteps });
}

describe('4.2 参数校验', () => {
  it('合法参数原样通过', () => {
    const p = parseControlFlowParams({
      program: PROGRAM,
      registers: { EAX: 1 },
      memory: { base: 0x1000, size: 32 },
    });
    expect(p.program).toEqual(PROGRAM);
    expect(p.registers).toEqual({ EAX: 1 });
    expect(p.memory).toEqual({ base: 0x1000, size: 32 });
  });

  it('不接受 abi（过程调用约定属于 call-stack 实验）', () => {
    expect(() => parseControlFlowParams({ program: PROGRAM, abi: 'ia32' })).toThrow(LabParamError);
    expect(() => parseControlFlowParams({ program: PROGRAM, abi: 'amd64' })).toThrow(/params\.abi/);
  });

  it('非法 program / memory 抛 LabParamError，不静默兜底', () => {
    expect(() => parseControlFlowParams({ program: [] })).toThrow(/params\.program/);
    expect(() => parseControlFlowParams({ program: [1, 2] })).toThrow(/params\.program/);
    expect(() => parseControlFlowParams({ program: PROGRAM, memory: { base: -1, size: 8 } })).toThrow(
      /memory\.base/,
    );
    expect(() => parseControlFlowParams({ program: PROGRAM, registers: { RAX: 1 } })).toThrow(/通用寄存器/);
  });

  it('初始内存越界时报错而不是截断', () => {
    expect(() =>
      analyzeControlFlow({
        program: ['movl $1, %eax'],
        memory: { base: 0x1000, size: 8, bytes: { '1008': [1] } },
      }),
    ).toThrow(LabParamError);
  });
});

describe('4.2 基本块（静态）', () => {
  const image = analyzeProgram(PROGRAM);
  const { blocks, blockOfLine } = buildBlocks(image);

  it('按「首条可执行行 / 跳转目标 / 终止指令之后一行」切块', () => {
    expect(blocks.map((b) => b.lines)).toEqual([
      [0, 1],
      [2, 3],
      [4, 5, 6],
      [7],
    ]);
    expect(blocks.map((b) => [b.start, b.end])).toEqual([
      [0, 1],
      [2, 3],
      [4, 6],
      [7, 7],
    ]);
    expect(blockOfLine).toEqual([0, 0, 1, 1, 2, 2, 2, 3]);
  });

  it('块终结符与后继', () => {
    expect(blocks[0].terminator).toMatchObject({ kind: 'fallthrough', line: 1, target: 2 });
    expect(blocks[1].terminator).toMatchObject({ kind: 'jcc', line: 3, target: 7 });
    expect(blocks[2].terminator).toMatchObject({ kind: 'jmp', line: 6, target: 2 });
    expect(blocks[3].terminator).toMatchObject({ kind: 'end', line: 7, target: null });
    expect(blocks[0].successors).toEqual([1]);
    expect(blocks[1].successors).toEqual([3, 2]);
    expect(blocks[2].successors).toEqual([1]);
    expect(blocks[3].successors).toEqual([]);
  });

  it('call 不切块、ret 切块', () => {
    const img = analyzeProgram(['movl $1, %eax', 'call f', 'movl $2, %ebx', 'f:', 'ret', 'movl $3, %ecx']);
    const built = buildBlocks(img);
    expect(built.blocks.map((b) => b.lines)).toEqual([
      [0, 1, 2],
      [4],
      [5],
    ]);
    expect(built.blocks[1].terminator.kind).toBe('ret');
    expect(built.blocks[1].successors).toEqual([]);
  });
});

describe('4.2 动态统计（全部来自真实执行轨迹）', () => {
  const r = report();

  it('程序正常跑完，共 20 步', () => {
    expect(r.error).toBeNull();
    expect(r.completed).toBe(true);
    expect(r.totalSteps).toBe(20);
    expect(r.steps).toHaveLength(20);
  });

  it('每个基本块的执行次数由轨迹统计得到：1 / 4 / 3 / 1', () => {
    expect(r.blocks.map((b) => b.executions)).toEqual([1, 4, 3, 1]);
    expect(r.lineExecutions).toEqual([1, 1, 4, 4, 3, 3, 3, 1]);
  });

  it('jg done：跳转 1 次、不跳转 3 次，并记录每一步的标志位', () => {
    const jg = r.branches.find((b) => b.line === 3)!;
    expect(jg.conditional).toBe(true);
    expect(jg.mnemonic).toBe('jg');
    expect(jg.target).toBe(7);
    expect(jg.isBackEdge).toBe(false);
    expect(jg.taken).toBe(1);
    expect(jg.notTaken).toBe(3);
    expect(jg.events).toHaveLength(4);
    expect(jg.events.map((e) => e.taken)).toEqual([false, false, false, true]);
    expect(jg.events.map((e) => e.nextLine)).toEqual([4, 4, 4, 7]);
    // 跳转那一次 ECX=4：4-3=1，ZF=0、SF=0、OF=0
    expect(jg.events[3].flags).toEqual({ ZF: 0, SF: 0, OF: 0, CF: 0 });
    // 不跳转的第一次 ECX=1：1-3=-2，SF=1
    expect(jg.events[0].flags.SF).toBe(1);
    expect(jg.events[0].flags.ZF).toBe(0);
  });

  it('jmp loop 是回边，共跳转 3 次', () => {
    const jmp = r.branches.find((b) => b.line === 6)!;
    expect(jmp.conditional).toBe(false);
    expect(jmp.target).toBe(2);
    expect(jmp.isBackEdge).toBe(true);
    expect(jmp.taken).toBe(3);
    expect(jmp.notTaken).toBe(0);
  });

  it('循环：迭代次数 = 回边源所在基本块的执行次数 = 3', () => {
    expect(r.loops).toHaveLength(1);
    const loop = r.loops[0];
    expect(loop.backEdgeLine).toBe(6);
    expect(loop.targetLine).toBe(2);
    expect(loop.sourceBlock).toBe(2);
    expect(loop.headerBlock).toBe(1);
    expect(loop.bodyBlocks).toEqual([1, 2]);
    expect(loop.iterations).toBe(3);
    expect(loop.backEdgeTaken).toBe(3);
    expect(loop.headerExecutions).toBe(4);
  });

  it('变量变化：EAX 0→6（3 次）、ECX 0→4（4 次）、EDX 0→6（1 次）', () => {
    expect(r.variables.map((v) => v.label)).toEqual(['EAX', 'ECX', 'EDX']);
    const [eax, ecx, edx] = r.variables;
    expect(eax).toMatchObject({ kind: 'reg', reg: 'EAX', size: 4, initial: 0, final: 6 });
    expect(eax.changes.map((c) => [c.before, c.after])).toEqual([
      [0, 1],
      [1, 3],
      [3, 6],
    ]);
    expect(ecx).toMatchObject({ kind: 'reg', reg: 'ECX', initial: 0, final: 4 });
    expect(ecx.changes.map((c) => [c.before, c.after])).toEqual([
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    expect(edx).toMatchObject({ kind: 'reg', reg: 'EDX', initial: 0, final: 6 });
    expect(edx.changes).toHaveLength(1);
    expect(edx.changes[0]).toMatchObject({ line: 7, before: 0, after: 6 });
  });

  it('stepBranch 给出每一步的分支方向', () => {
    const img = analyzeProgram(PROGRAM);
    const first = r.steps.find((s) => s.line === 3)!;
    expect(stepBranch(img, first)).toEqual({ taken: false, target: 7 });
    const last = r.steps.filter((s) => s.line === 3)[3];
    expect(stepBranch(img, last)).toEqual({ taken: true, target: 7 });
    expect(stepBranch(img, r.steps[0])).toBeNull();
  });
});

describe('4.2 内存变量的变化', () => {
  it('内存写入也按真实轨迹统计', () => {
    const r = analyzeControlFlow({
      program: ['movl $0x1000, %ebx', 'movl $7, %eax', 'movl %eax, (%ebx)', 'addl $1, (%ebx)'],
      memory: { base: 0x1000, size: 16 },
    });
    expect(r.completed).toBe(true);
    const mem = r.variables.find((v) => v.kind === 'mem')!;
    expect(mem).toMatchObject({ label: 'M[0x00001000]', addr: 0x1000, size: 4, initial: 0, final: 8 });
    expect(mem.changes.map((c) => [c.before, c.after])).toEqual([
      [0, 7],
      [7, 8],
    ]);
  });
});

describe('4.2 错误与边界', () => {
  it('死循环：到达步数上限时报错并停止，不截断成「完成」', () => {
    const r = analyzeControlFlow({ program: ['loop:', 'jmp loop'] }, { maxSteps: 50 });
    expect(r.completed).toBe(false);
    expect(r.error).toMatch(/死循环/);
    expect(r.totalSteps).toBe(50);
    expect(r.loops[0].iterations).toBe(50);
    expect(r.branches[0].taken).toBe(50);
  });

  it('无法解析的行：停在出错那一步，不继续往下算', () => {
    const r = analyzeControlFlow({ program: ['movl $1, %eax', 'foobar %eax', 'movl $2, %ebx'] });
    expect(r.completed).toBe(false);
    expect(r.error).toMatch(/第 2 行/);
    expect(r.totalSteps).toBe(1);
    expect(r.variables.map((v) => v.label)).toEqual(['EAX']);
  });

  it('未知标号同样报错停止', () => {
    const r = analyzeControlFlow({ program: ['movl $1, %eax', 'jmp nowhere'] });
    expect(r.completed).toBe(false);
    expect(r.error).toMatch(/第 2 行/);
    expect(r.totalSteps).toBe(1);
  });
});

/* ------------------------------------------------------------------ */
/* 组件渲染冒烟（node 环境用 renderToStaticMarkup，不跑 effect）        */
/* ------------------------------------------------------------------ */

function labSpec(params: Record<string, unknown>): LabSpec {
  return {
    id: 'test-control-flow',
    kind: 'control-flow',
    title: '4.2 选择与循环',
    question: '这个循环跑几轮？',
    params,
    source: { tag: 'original' },
  };
}

describe('4.2 组件渲染', () => {
  it('合法参数能渲染基本块、分支与循环统计', () => {
    const html = renderToStaticMarkup(createElement(ControlFlowLab, { spec: labSpec({ program: PROGRAM }) }));
    expect(html).toContain('4.2 选择与循环');
    expect(html).toContain('基本块');
    expect(html).toContain('迭代次数');
    expect(html).not.toContain('实验参数不合法');
  });

  it('参数不合法时显示中文错误', () => {
    const html = renderToStaticMarkup(
      createElement(ControlFlowLab, { spec: labSpec({ program: PROGRAM, abi: 'ia32' }) }),
    );
    expect(html).toContain('实验参数不合法');
    expect(html).toContain('params.abi');
  });

  it('replay.init 覆盖 params；带 replay.step 也能渲染', () => {
    const html = renderToStaticMarkup(
      createElement(ControlFlowLab, {
        spec: labSpec({ program: PROGRAM }),
        replay: { init: { program: ['movl $1, %eax'] }, step: 1 },
      }),
    );
    expect(html).toContain('4.2 选择与循环');
    expect(html).not.toContain('实验参数不合法');
  });
});
