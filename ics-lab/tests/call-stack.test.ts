import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  CallMachine,
  LabParamError,
  amd64Convention,
  analyzeProgram,
  createCallStackSession,
  lineExpansion,
  parseCallStackParams,
  type CallStackParams,
} from '../src/core/algorithms/x86/callStack';
import { CallStackLab } from '../src/labs/CallStackLab';
import type { LabSpec } from '../src/content/types';

/**
 * 4.1 样板：main 调用 addone，参数 5 通过栈传递。
 * 栈区放在模拟内存 0x1000–0x103F，ESP 初始指向栈顶 0x1040。
 */
const PROGRAM = [
  'movl $5, %eax',
  'pushl %eax',
  'call addone',
  'movl %eax, %ecx',
  'jmp done',
  'addone:',
  'pushl %ebp',
  'movl %esp, %ebp',
  'movl 8(%ebp), %edx',
  'addl $1, %edx',
  'movl %edx, %eax',
  'popl %ebp',
  'ret',
  'done:',
];

function params(overrides: Partial<CallStackParams> = {}): CallStackParams {
  return {
    program: PROGRAM,
    registers: { ESP: 0x1040, EBP: 0 },
    memory: { base: 0x1000, size: 64 },
    abi: 'ia32',
    ...overrides,
  };
}

function runAll(m: CallMachine, cap = 200): number {
  let n = 0;
  while (n < cap) {
    if (m.step() === null) break;
    n += 1;
  }
  return n;
}

function bytesAt(state: { memory: Uint8Array; memoryBase: number }, addr: number, size: number): number[] {
  const offset = addr - state.memoryBase;
  return Array.from(state.memory.slice(offset, offset + size));
}

describe('4.1 参数校验', () => {
  it('合法参数原样通过', () => {
    const p = parseCallStackParams({
      program: ['ret'],
      registers: { esp: 0x1040 },
      memory: { base: 0x1000, size: 64, bytes: { '1000': [1, 2] } },
      abi: 'ia32',
    });
    expect(p.abi).toBe('ia32');
    expect(p.registers).toEqual({ ESP: 0x1040 });
    expect(p.memory).toEqual({ base: 0x1000, size: 64, bytes: { '1000': [1, 2] } });
  });

  it('非法参数抛 LabParamError，不静默兜底', () => {
    expect(() => parseCallStackParams({ program: [], abi: 'ia32' })).toThrow(LabParamError);
    expect(() => parseCallStackParams({ program: ['ret'] })).toThrow(/params\.abi/);
    expect(() => parseCallStackParams({ program: ['ret'], abi: 'arm' })).toThrow(/params\.abi/);
    expect(() => parseCallStackParams({ program: ['ret'], abi: 'ia32', memory: { base: -1, size: 8 } })).toThrow(
      /memory\.base/,
    );
    expect(() => parseCallStackParams({ program: ['ret'], abi: 'ia32', memory: { base: 0, size: 0 } })).toThrow(
      /memory\.size/,
    );
    expect(() =>
      parseCallStackParams({ program: ['ret'], abi: 'ia32', memory: { base: 0, size: 8, bytes: { zz: [1] } } }),
    ).toThrow(/十六进制/);
    expect(() =>
      parseCallStackParams({ program: ['ret'], abi: 'ia32', memory: { base: 0, size: 8, bytes: { '0': [300] } } }),
    ).toThrow(/0–255/);
    expect(() => parseCallStackParams({ program: ['ret'], abi: 'ia32', registers: { RAX: 1 } })).toThrow(/通用寄存器/);
    expect(() => parseCallStackParams({ program: ['ret'], abi: 'ia32', registers: { EAX: -1 } })).toThrow(/0xFFFFFFFF/);
  });

  it('初始内存越界时报错而不是截断', () => {
    expect(() =>
      createCallStackSession({
        program: ['ret'],
        abi: 'ia32',
        memory: { base: 0x1000, size: 8, bytes: { '1008': [1] } },
      }),
    ).toThrow(LabParamError);
  });
});

describe('4.1 静态分析', () => {
  const image = analyzeProgram(PROGRAM);

  it('识别标号、可执行行与 call / ret', () => {
    expect(image.lines[2].role).toBe('call');
    expect(image.lines[2].targetLabel).toBe('addone');
    expect(image.lines[2].target).toBe(6);
    expect(image.lines[12].role).toBe('ret');
    expect(image.lines[5].role).toBe('blank');
    expect(image.executable[5]).toBe(false);
    expect(image.labels.get('addone')).toBe(5);
    expect(image.firstExecutable()).toBe(0);
    expect(image.parseIssues).toEqual([]);
  });

  it('call 的展开说明给出返回地址（行下标）', () => {
    expect(lineExpansion(image, 2)[0]).toMatch(/pushl \$0x3/);
    expect(lineExpansion(image, 12)[0]).toMatch(/leal 4\(%esp\), %esp/);
    expect(lineExpansion(image, 0)).toEqual([]);
  });

  it('不支持的 call 形式与未知标号会登记为解析问题', () => {
    const bad = analyzeProgram(['call *%eax', 'call nowhere', 'ret $4', 'movl %eax, %eax']);
    expect(bad.parseIssues.map((p) => p.line)).toEqual([0, 1, 2]);
    expect(bad.parseIssues[0].message).toMatch(/只支持 call 到标号/);
    expect(bad.parseIssues[1].message).toMatch(/未知标号/);
    expect(bad.parseIssues[2].message).toMatch(/不带立即数的 ret/);
  });
});

describe('4.1 IA-32 逐步执行（真实 Machine）', () => {
  it('call 压入返回地址、ret 弹出并返回，共 14 步', () => {
    const m = new CallMachine(params());
    expect(runAll(m)).toBe(14);
    expect(m.error).toBeNull();
    expect(m.halted).toBe(true);
    expect(m.history.map((s) => s.kind)).toEqual([
      'other',
      'other',
      'call-push',
      'call-jump',
      'other',
      'other',
      'other',
      'other',
      'other',
      'other',
      'ret-pop',
      'ret-jump',
      'other',
      'other',
    ]);
  });

  it('第 3 步把返回地址 0x00000003（第 4 行）压栈，ESP 0x103C → 0x1038', () => {
    const m = new CallMachine(params());
    m.step();
    m.step();
    const push = m.step()!;
    expect(push.kind).toBe('call-push');
    expect(push.executed).toBe('pushl $0x3');
    expect(push.espBefore).toBe(0x103c);
    expect(push.espAfter).toBe(0x1038);
    // 参数 5 在 0x103C，返回地址 3 在 0x1038（小端）
    expect(bytesAt(push.trace.stateAfter, 0x1038, 4)).toEqual([0x03, 0x00, 0x00, 0x00]);
    expect(bytesAt(push.trace.stateAfter, 0x103c, 4)).toEqual([0x05, 0x00, 0x00, 0x00]);
  });

  it('栈帧：调用时压入第 1 层，返回时销毁', () => {
    const m = new CallMachine(params());
    runAll(m);
    const push = m.history[2];
    expect(push.framesAfter).toHaveLength(2);
    expect(push.framesAfter[1]).toMatchObject({
      depth: 1,
      callLine: 2,
      entryLine: 6,
      returnLine: 3,
      espAtEntry: 0x1038,
    });
    const pop = m.history.find((s) => s.kind === 'ret-pop')!;
    expect(pop.framesAfter).toHaveLength(1);
    expect(m.frames).toHaveLength(1);
  });

  it('被调用过程按 EBP 访问参数：8(%ebp) = 0x103C 处读到 5，返回 EAX = 6', () => {
    const m = new CallMachine(params());
    runAll(m);
    const s = m.currentState;
    expect(s.regs.EAX).toBe(6);
    expect(s.regs.ECX).toBe(6);
    expect(s.regs.EDX).toBe(6);
    expect(s.regs.ESP).toBe(0x103c);
    expect(s.regs.EBP).toBe(0);
    expect(m.history[6].executed).toBe('movl 8(%ebp), %edx');
    expect(m.history[6].trace.operands[0].addr).toBe(0x103c);
  });

  it('ret 之后控制回到 call 的下一行（第 4 行）', () => {
    const m = new CallMachine(params());
    runAll(m);
    const jump = m.history.find((s) => s.kind === 'ret-jump')!;
    expect(jump.nextLine).toBe(3);
    expect(jump.espAfter).toBe(0x103c);
    expect(m.history[12].line).toBe(3);
  });

  it('栈槽视图标出返回地址槽与所属栈帧', () => {
    const m = new CallMachine(params());
    runAll(m);
    const slots = m.stackSlots();
    expect(slots.map((s) => s.addr)).toEqual([0x103c]);
    expect(slots[0].value).toBe(5);
    expect(slots[0].isReturnAddress).toBe(false);
    expect(slots[0].frameDepth).toBe(0);

    const m2 = new CallMachine(params());
    for (let i = 0; i < 6; i += 1) m2.step();
    const inCall = m2.stackSlots();
    expect(inCall.map((s) => s.addr)).toEqual([0x1034, 0x1038, 0x103c]);
    expect(inCall[1].value).toBe(3);
    expect(inCall[1].isReturnAddress).toBe(true);
    expect(inCall[1].frameDepth).toBe(1);
  });

  it('goto / stepBack 与逐步执行结果一致', () => {
    const m = new CallMachine(params());
    runAll(m);
    const final = m.currentState.regs;
    m.goto(6);
    expect(m.position).toBe(6);
    expect(m.currentState.regs.EBP).toBe(0x1034);
    m.stepBack();
    expect(m.position).toBe(5);
    expect(m.currentState.regs.EBP).toBe(0);
    runAll(m);
    expect(m.currentState.regs).toEqual(final);
  });
});

describe('4.1 错误与边界', () => {
  it('没有活动调用时执行 ret：报错并停在当前步', () => {
    const m = new CallMachine({
      program: ['movl $1, %eax', 'ret'],
      registers: { ESP: 0x1040 },
      memory: { base: 0x1000, size: 64 },
      abi: 'ia32',
    });
    m.step();
    expect(m.peekNext().error).toMatch(/没有活动调用/);
    expect(m.step()).toBeNull();
    expect(m.position).toBe(1);
    expect(m.error).toMatch(/没有活动调用/);
  });

  it('返回地址不是可执行行：报错而不是跳到非法位置', () => {
    const m = new CallMachine({
      program: ['call f', 'movl $1, %eax', 'f:', 'pushl $0x99', 'ret'],
      registers: { ESP: 0x1040 },
      memory: { base: 0x1000, size: 64 },
      abi: 'ia32',
    });
    // call f 压入返回地址 1（第 2 行）；被调用过程自己再压一个 0x99，ret 时弹出它
    m.step();
    m.step();
    m.step();
    const before = m.position;
    expect(m.step()).toBeNull();
    expect(m.position).toBe(before);
    expect(m.error).toMatch(/返回地址/);
  });

  it('递归耗尽模拟内存时报出越界错误，不截断', () => {
    const m = new CallMachine({
      program: ['f:', 'call f', 'ret'],
      registers: { ESP: 0x1010 },
      memory: { base: 0x1000, size: 16 },
      abi: 'ia32',
    });
    runAll(m, 50);
    expect(m.error).toMatch(/越出模拟内存范围/);
  });

  it('程序末尾仍有未返回的调用时报错', () => {
    const m = new CallMachine({
      program: ['call f', 'f:', 'movl $1, %eax'],
      registers: { ESP: 0x1040 },
      memory: { base: 0x1000, size: 64 },
      abi: 'ia32',
    });
    runAll(m);
    expect(m.error).toMatch(/未返回的调用/);
  });

  it('未给出 ESP 时给出警告而不是静默兜底', () => {
    const m = new CallMachine({ program: ['movl $1, %eax'], abi: 'ia32' });
    expect(m.warnings.join('')).toMatch(/ESP/);
  });
});

describe('4.1 AMD64 侧只做约定对照', () => {
  it('会话不建立 Machine，界面必须标注未逐步执行', () => {
    const session = createCallStackSession({ program: PROGRAM, abi: 'amd64' });
    expect(session.abi).toBe('amd64');
    expect(session.executed).toBe(false);
    expect(session.machine).toBeNull();
    if (session.abi !== 'amd64') throw new Error('应当得到 AMD64 会话');
    expect(session.convention.banner).toMatch(/未逐步执行/);
  });

  it('给出 6 个参数寄存器、返回寄存器与保存约定（教材 4.1.6）', () => {
    const c = amd64Convention();
    expect(c.parameterRegisters.map((r) => r.register)).toEqual(['RDI', 'RSI', 'RDX', 'RCX', 'R8', 'R9']);
    expect(c.returnRegister).toMatch(/RAX/);
    expect(c.callerSaved).toEqual(['R10', 'R11']);
    expect(c.calleeSaved).toEqual(['RBX', 'RBP', 'R12', 'R13', 'R14', 'R15']);
    expect(c.pages).toContain(663);
  });

  it('CallMachine 拒绝 AMD64', () => {
    expect(() => new CallMachine({ program: PROGRAM, abi: 'amd64' })).toThrow(LabParamError);
  });
});

/* ------------------------------------------------------------------ */
/* 组件渲染冒烟（node 环境用 renderToStaticMarkup，不跑 effect）        */
/* ------------------------------------------------------------------ */

function labSpec(params: Record<string, unknown>): LabSpec {
  return {
    id: 'test-call-stack',
    kind: 'call-stack',
    title: '4.1 过程调用',
    question: 'call 之后栈里多了什么？',
    params,
    source: { tag: 'original' },
  };
}

describe('4.1 组件渲染', () => {
  it('IA-32：能渲染程序、栈帧与栈槽', () => {
    const html = renderToStaticMarkup(createElement(CallStackLab, { spec: labSpec({ ...params() }) }));
    expect(html).toContain('4.1 过程调用');
    expect(html).toContain('栈帧');
    expect(html).toContain('movl $5, %eax');
    expect(html).not.toContain('实验参数不合法');
  });

  it('AMD64：界面必须写出「未逐步执行」', () => {
    const html = renderToStaticMarkup(
      createElement(CallStackLab, { spec: labSpec({ program: PROGRAM, abi: 'amd64' }) }),
    );
    expect(html).toContain('AMD64 侧仅做调用约定对照，未逐步执行');
    expect(html).toContain('RDI');
    expect(html).not.toContain('栈槽');
  });

  it('参数不合法时显示可理解的中文错误，不静默兜底', () => {
    const html = renderToStaticMarkup(
      createElement(CallStackLab, { spec: labSpec({ program: PROGRAM, abi: 'arm' }) }),
    );
    expect(html).toContain('实验参数不合法');
    expect(html).toContain('params.abi');
  });

  it('replay.init 覆盖 params（合并后重新校验）', () => {
    const html = renderToStaticMarkup(
      createElement(CallStackLab, {
        spec: labSpec({ ...params() }),
        replay: { init: { abi: 'amd64' } },
      }),
    );
    expect(html).toContain('AMD64 侧仅做调用约定对照，未逐步执行');
    const bad = renderToStaticMarkup(
      createElement(CallStackLab, {
        spec: labSpec({ ...params() }),
        replay: { init: { abi: 'mips' } },
      }),
    );
    expect(bad).toContain('实验参数不合法');
  });

  it('带 replay.step 也能正常渲染', () => {
    const html = renderToStaticMarkup(
      createElement(CallStackLab, { spec: labSpec({ ...params() }), replay: { step: 3 } }),
    );
    expect(html).toContain('4.1 过程调用');
    expect(html).not.toContain('实验参数不合法');
  });
});
