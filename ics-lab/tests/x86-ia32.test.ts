import { describe, expect, it } from 'vitest';
import {
  Machine,
  MemoryAccessError,
  UnsupportedInstructionError,
  checkPrediction,
  changedTargets,
  formatHex,
  formatSigned,
  initialState,
  parseInstruction,
  predictionTargets,
  type MachineInit,
  type StepTrace,
} from '../src/core/algorithms/x86/ia32';

/** 任务书第二节的 3.2.3 样板：ECX = 2，EBX = 0x1000，64 字节教学内存 */
const SAMPLE_PROGRAM = [
  'leal  (%ebx,%ecx,4), %eax',
  'movl  %eax, %edx',
  'movl  (%eax), %edx',
  'movl  $20, %edx',
  'movl  $0, %edx',
  'movl  %edx, (%eax)',
];

function sampleInit(overrides: Partial<MachineInit> = {}): MachineInit {
  return {
    program: SAMPLE_PROGRAM,
    registers: { ECX: 2, EBX: 0x1000 },
    memory: { base: 0x1000, size: 64, bytes: { '1008': [0x14, 0x00, 0x00, 0x00] } },
    ...overrides,
  };
}

function bytesAt(state: { memory: Uint8Array; memoryBase: number }, addr: number, size: number): number[] {
  const offset = addr - state.memoryBase;
  return Array.from(state.memory.slice(offset, offset + size));
}

function runAll(m: Machine, cap = 200): StepTrace[] {
  const traces: StepTrace[] = [];
  while (traces.length < cap) {
    const trace = m.step();
    if (!trace || trace.error) break;
    traces.push(trace);
  }
  return traces;
}

describe('3.2.3 寻址方式样板（任务书第二节）', () => {
  it('初始状态：ECX = 2、EBX = 0x1000，0x1008 处为小端 14 00 00 00', () => {
    const m = new Machine(sampleInit());
    const s = m.currentState;
    expect(s.regs.ECX).toBe(2);
    expect(s.regs.EBX).toBe(0x1000);
    expect(s.regs.EAX).toBe(0);
    expect(bytesAt(s, 0x1008, 4)).toEqual([0x14, 0x00, 0x00, 0x00]);
    expect(bytesAt(s, 0x1000, 8)).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('第 1 步 leal 只算地址，不读内存：EAX = 0x1000 + 2×4 = 0x1008', () => {
    const m = new Machine(sampleInit());
    const t = m.step()!;
    expect(t.mnemonic).toBe('leal');
    expect(t.stateAfter.regs.EAX).toBe(0x1008);
    expect(t.operands[0].source).toBe('address');
    expect(t.operands[0].touchedMemory).toBe(false);
    expect(t.reads.filter((r) => r.kind === 'mem')).toEqual([]);
    expect(m.dataReads).toBe(0);
    expect(m.dataWrites).toBe(0);
  });

  it('第 2 步 movl %eax, %edx：只有寄存器间传送，EDX = 0x1008', () => {
    const m = new Machine(sampleInit());
    m.step();
    const t = m.step()!;
    expect(t.stateAfter.regs.EDX).toBe(0x1008);
    expect(t.operands[0].source).toBe('register');
    expect(t.reads.filter((r) => r.kind === 'mem')).toEqual([]);
    expect(m.dataReads).toBe(0);
  });

  it('第 3 步 movl (%eax), %edx：从 0x1008 读 4 字节，EDX = 20，EAX 仍为 0x1008', () => {
    const m = new Machine(sampleInit());
    m.step();
    m.step();
    const t = m.step()!;
    expect(t.stateAfter.regs.EDX).toBe(20);
    expect(t.stateAfter.regs.EAX).toBe(0x1008);
    expect(t.operands[0].source).toBe('memory');
    expect(t.operands[0].addr).toBe(0x1008);
    expect(t.operands[0].touchedMemory).toBe(true);
    expect(t.reads.filter((r) => r.kind === 'mem')).toEqual([
      { kind: 'mem', addr: 0x1008, size: 4, before: 20, after: 20 },
    ]);
    expect(m.dataReads).toBe(1);
  });

  it('第 4 步 movl $20, %edx：数值与第 3 步相同，但来源是立即数，不读数据内存', () => {
    const m = new Machine(sampleInit());
    m.step();
    m.step();
    m.step();
    const t = m.step()!;
    expect(t.stateAfter.regs.EDX).toBe(20);
    expect(t.operands[0].source).toBe('immediate');
    expect(t.reads.filter((r) => r.kind === 'mem')).toEqual([]);
    expect(m.dataReads).toBe(1);
  });

  it('第 5 步 movl $0, %edx：清零寄存器不影响内存，0x1008 仍是 20', () => {
    const m = new Machine(sampleInit());
    for (let i = 0; i < 4; i += 1) m.step();
    const t = m.step()!;
    expect(t.stateAfter.regs.EDX).toBe(0);
    expect(bytesAt(t.stateAfter, 0x1008, 4)).toEqual([0x14, 0x00, 0x00, 0x00]);
    expect(t.writes.filter((w) => w.kind === 'mem')).toEqual([]);
    expect(m.dataWrites).toBe(0);
  });

  it('第 6 步 movl %edx, (%eax)：向 0x1008 写 4 个零字节，EAX 不变', () => {
    const m = new Machine(sampleInit());
    for (let i = 0; i < 5; i += 1) m.step();
    const t = m.step()!;
    expect(bytesAt(t.stateAfter, 0x1008, 4)).toEqual([0x00, 0x00, 0x00, 0x00]);
    expect(t.stateAfter.regs.EAX).toBe(0x1008);
    expect(t.writes.filter((w) => w.kind === 'mem')).toEqual([
      { kind: 'mem', addr: 0x1008, size: 4, before: 20, after: 0 },
    ]);
    expect(m.dataWrites).toBe(1);
    expect(m.dataReads).toBe(1);
  });

  it('整段跑完的数据访存统计：1 次读、1 次写，且不含取指', () => {
    const m = new Machine(sampleInit());
    const traces = runAll(m);
    expect(traces).toHaveLength(6);
    expect(m.dataReads).toBe(1);
    expect(m.dataWrites).toBe(1);
    expect(m.position).toBe(6);
    expect(m.step()).toBeNull();
  });

  it('把内存首字节改成 2A：第 3 步得 42，第 4 步仍为 20', () => {
    const m = new Machine(
      sampleInit({ memory: { base: 0x1000, size: 64, bytes: { '1008': [0x2a, 0x00, 0x00, 0x00] } } }),
    );
    const traces = runAll(m);
    expect(traces[2].stateAfter.regs.EDX).toBe(42);
    expect(traces[2].operands[0].source).toBe('memory');
    expect(traces[3].stateAfter.regs.EDX).toBe(20);
    expect(traces[3].operands[0].source).toBe('immediate');
  });

  it('回退到第 5 步可恢复被写掉的四字节', () => {
    const m = new Machine(sampleInit());
    runAll(m);
    expect(bytesAt(m.currentState, 0x1008, 4)).toEqual([0, 0, 0, 0]);
    m.goto(5);
    expect(m.position).toBe(5);
    expect(bytesAt(m.currentState, 0x1008, 4)).toEqual([0x14, 0x00, 0x00, 0x00]);
    expect(m.currentState.regs.EDX).toBe(0);
    expect(m.dataWrites).toBe(0);
  });

  it('stepBack 逐步撤销读写计数，reset 回到初始态', () => {
    const m = new Machine(sampleInit());
    runAll(m);
    m.stepBack();
    expect(m.dataWrites).toBe(0);
    m.stepBack();
    m.stepBack();
    expect(m.position).toBe(3);
    expect(m.currentState.regs.EDX).toBe(20);
    m.reset();
    expect(m.position).toBe(0);
    expect(m.dataReads).toBe(0);
    expect(m.dataWrites).toBe(0);
    expect(m.currentState.regs.EAX).toBe(0);
    expect(bytesAt(m.currentState, 0x1008, 4)).toEqual([0x14, 0x00, 0x00, 0x00]);
  });

  it('每一步都保留完整快照，可从任意步骤重放', () => {
    const m = new Machine(sampleInit());
    const traces = runAll(m);
    expect(traces.map((t) => t.index)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(traces.map((t) => t.line)).toEqual([0, 1, 2, 3, 4, 5]);
    for (let i = 1; i < traces.length; i += 1) {
      expect(traces[i].stateBefore.regs).toEqual(traces[i - 1].stateAfter.regs);
      expect(bytesAt(traces[i].stateBefore, 0x1008, 4)).toEqual(
        bytesAt(traces[i - 1].stateAfter, 0x1008, 4),
      );
    }
    expect(traces[5].stateBefore.regs.EDX).toBe(0);
    expect(traces[5].stateAfter.regs.EDX).toBe(0);
  });
});

describe('预测校验由引擎判定，答案不写死在界面', () => {
  it('第 3 步实际只改 EDX；预测 EDX 正确，预测 EAX 被判错并提示漏选', () => {
    const m = new Machine(sampleInit());
    m.step();
    m.step();
    const t = m.step()!;
    const targets = predictionTargets(t.stateBefore, t);
    expect(targets.some((x) => x.id === 'mem:1008')).toBe(true);
    expect(targets.filter((x) => x.kind === 'reg')).toHaveLength(8);

    expect(changedTargets(t)).toEqual(new Set(['reg:EDX']));
    const ok = checkPrediction(t, ['reg:EDX']);
    expect(ok.correct).toBe(true);
    expect(ok.missed).toEqual([]);
    expect(ok.wrong).toEqual([]);

    const bad = checkPrediction(t, ['reg:EAX']);
    expect(bad.correct).toBe(false);
    expect(bad.missed).toEqual(['reg:EDX']);
    expect(bad.wrong).toEqual(['reg:EAX']);
    expect(bad.actual).toEqual([{ id: 'reg:EDX', label: 'EDX', before: 0x1008, after: 20 }]);
  });

  it('第 1 步 leal 不触碰内存：选中内存目标会被判错', () => {
    const m = new Machine(sampleInit());
    const t = m.step()!;
    expect(changedTargets(t)).toEqual(new Set(['reg:EAX']));
    const check = checkPrediction(t, ['reg:EAX', 'mem:1008']);
    expect(check.correct).toBe(false);
    expect(check.wrong).toEqual(['mem:1008']);
  });

  it('值未变化的写入不算「被改变」', () => {
    const m = new Machine(
      sampleInit({ program: ['movl %eax, %eax', 'movl $0, %edx'] }),
    );
    const t = m.step()!;
    expect(t.writes).toHaveLength(1);
    expect(changedTargets(t).size).toBe(0);
    expect(checkPrediction(t, ['reg:EAX']).correct).toBe(false);
    expect(checkPrediction(t, []).correct).toBe(true);
  });

  it('第 6 步同时改内存，预测必须包含内存目标', () => {
    const m = new Machine(sampleInit());
    for (let i = 0; i < 5; i += 1) m.step();
    const t = m.step()!;
    expect(changedTargets(t)).toEqual(new Set(['mem:1008']));
    expect(checkPrediction(t, ['mem:1008']).correct).toBe(true);
    expect(checkPrediction(t, ['reg:EDX']).correct).toBe(false);
  });
});

describe('地址表达式可改：基址 / 下标 / 比例 / 位移', () => {
  it('比例只允许 1、2、4、8', () => {
    for (const scale of ['1', '2', '4', '8']) {
      const ins = parseInstruction(`leal (%ebx,%ecx,${scale}), %eax`);
      expect(ins.operands[0]).toMatchObject({ kind: 'mem', scale: Number(scale) });
    }
    expect(() => parseInstruction('leal (%ebx,%ecx,3), %eax')).toThrow(UnsupportedInstructionError);
    expect(() => parseInstruction('leal (%ebx,%ecx,0), %eax')).toThrow(/比例只能是 1、2、4、8/);
  });

  it('改基址、下标、位移后有效地址随之改变', () => {
    const cases: { program: string; regs: Record<string, number>; expected: number }[] = [
      { program: 'leal (%ebx), %eax', regs: { EBX: 0x1000 }, expected: 0x1000 },
      { program: 'leal 8(%ebx), %eax', regs: { EBX: 0x1000 }, expected: 0x1008 },
      { program: 'leal (%ebx,%ecx,8), %eax', regs: { EBX: 0x1000, ECX: 2 }, expected: 0x1010 },
      { program: 'leal -8(%ebx,%ecx,2), %eax', regs: { EBX: 0x1000, ECX: 2 }, expected: 0x0ffc },
      { program: 'leal 0x10(,%ecx,4), %eax', regs: { ECX: 2 }, expected: 0x18 },
    ];
    for (const c of cases) {
      const m = new Machine({ program: [c.program], registers: c.regs });
      const t = m.step()!;
      expect(t.stateAfter.regs.EAX, c.program).toBe(c.expected);
      expect(t.operands[0].addressExpr).toBeTruthy();
    }
  });

  it('越出模拟内存给出可理解的提示，且不推进状态', () => {
    const m = new Machine({
      program: ['movl (%ebx), %eax'],
      registers: { EBX: 0x2000 },
      memory: { base: 0x1000, size: 64 },
    });
    const t = m.step()!;
    expect(t.error).toMatch(/越出模拟内存范围/);
    expect(t.error).toMatch(/0x1000/);
    expect(t.error).toMatch(/0x103F/);
    expect(m.position).toBe(0);
    expect(m.currentState.regs.EAX).toBe(0);
  });

  it('初始内存本身越界时直接抛 MemoryAccessError', () => {
    expect(() =>
      initialState({ program: [], memory: { base: 0x1000, size: 8, bytes: { '1008': [1] } } }),
    ).toThrow(MemoryAccessError);
  });

  it('尾部越界（只差 1 字节）同样报错', () => {
    const m = new Machine({
      program: ['movl %eax, (%ebx)'],
      registers: { EBX: 0x103d, EAX: 1 },
      memory: { base: 0x1000, size: 64 },
    });
    const t = m.step()!;
    expect(t.error).toMatch(/越出模拟内存范围/);
    expect(m.position).toBe(0);
  });
});

describe('不支持的指令必须提示，不得静默', () => {
  it('未知助记符抛 UnsupportedInstructionError', () => {
    expect(() => parseInstruction('cpuid')).toThrow(UnsupportedInstructionError);
    expect(() => parseInstruction('rep movsb')).toThrow(/尚未实现指令/);
  });

  it('不支持的寄存器、位宽组合与立即数目的操作数都会报错', () => {
    expect(() => parseInstruction('movl %eax, %r8d')).toThrow(/不支持的寄存器/);
    expect(() => parseInstruction('movl %ax, %eax')).toThrow(/位宽不一致/);
    expect(() => parseInstruction('movl $1, $2')).toThrow(UnsupportedInstructionError);
    expect(() => parseInstruction('leal %eax, %edx')).toThrow(/源操作数必须是内存形式/);
  });

  it('程序里的坏指令被登记，出错步骤不推进', () => {
    const m = new Machine({
      program: ['movl %eax, %edx', 'cpuid', 'movl %edx, %eax'],
      registers: { EAX: 7 },
      memory: { base: 0x1000, size: 64 },
    });
    expect(m.instructionErrors).toEqual([{ line: 1, message: expect.stringContaining('cpuid') }]);
    expect(m.parseErrorAt(1)).toMatch(/尚未实现指令/);
    expect(m.parseErrorAt(0)).toBeNull();
    m.step();
    const t = m.step()!;
    expect(t.error).toMatch(/尚未实现指令/);
    expect(m.position).toBe(1);
    expect(m.currentState.regs.EDX).toBe(7);
  });

  it('peek 预览不改变状态', () => {
    const m = new Machine(sampleInit());
    const before = m.currentState;
    const preview = m.peek(2);
    expect(preview.stateAfter.regs.EDX).toBe(20);
    expect(m.position).toBe(0);
    expect(m.currentState.regs).toEqual(before.regs);
    expect(bytesAt(m.currentState, 0x1008, 4)).toEqual([0x14, 0x00, 0x00, 0x00]);
  });
});

describe('标志位（任务书 2.6）', () => {
  it('8 位 0x7F + 1 → OF = 1、CF = 0', () => {
    const m = new Machine({ program: ['addb $1, %al'], registers: { EAX: 0x7f } });
    const t = m.step()!;
    expect(t.stateAfter.regs.EAX & 0xff).toBe(0x80);
    expect(t.flagsAfter.OF).toBe(1);
    expect(t.flagsAfter.CF).toBe(0);
    expect(t.flagsAfter.SF).toBe(1);
    expect(t.flagsAfter.ZF).toBe(0);
  });

  it('8 位 0xFF + 1 → OF = 0、CF = 1', () => {
    const m = new Machine({ program: ['addb $1, %al'], registers: { EAX: 0xff } });
    const t = m.step()!;
    expect(t.stateAfter.regs.EAX & 0xff).toBe(0x00);
    expect(t.flagsAfter.OF).toBe(0);
    expect(t.flagsAfter.CF).toBe(1);
    expect(t.flagsAfter.ZF).toBe(1);
  });

  it('mov 不改标志位', () => {
    const m = new Machine({
      program: ['addb $1, %al', 'movl $0, %edx'],
      registers: { EAX: 0xff },
    });
    const first = m.step()!;
    const second = m.step()!;
    expect(second.flagsAfter).toEqual(first.flagsAfter);
  });

  it('cmp 的标志位等同 dst − src，且不写回', () => {
    const m = new Machine({
      program: ['cmpl $5, %eax'],
      registers: { EAX: 3 },
    });
    const t = m.step()!;
    expect(t.stateAfter.regs.EAX).toBe(3);
    expect(t.flagsAfter.CF).toBe(1);
    expect(t.flagsAfter.SF).toBe(1);
    expect(t.flagsAfter.ZF).toBe(0);
    expect(t.writes).toEqual([]);
  });

  it('有符号与无符号条件跳转对同一对位模式给出不同结论', () => {
    const program = ['cmpl %ecx, %eax', 'jl  1f', 'movl $100, %edx', 'jmp 2f', '1:', 'movl $200, %edx', '2:'];
    const signed = new Machine({ program, registers: { EAX: 0xffffffff, ECX: 1 } });
    expect(runAll(signed).at(-1)!.stateAfter.regs.EDX).toBe(200);

    const unsigned = new Machine({ program: program.map((l) => l.replace('jl', 'jb')), registers: { EAX: 0xffffffff, ECX: 1 } });
    expect(runAll(unsigned).at(-1)!.stateAfter.regs.EDX).toBe(100);
  });

  it('inc / dec 不修改 CF', () => {
    const m = new Machine({
      program: ['addb $1, %al', 'incb %al'],
      registers: { EAX: 0xff },
    });
    m.step();
    const t = m.step()!;
    expect(t.stateAfter.regs.EAX & 0xff).toBe(0x01);
    expect(t.flagsAfter.CF).toBe(1);
    expect(t.flagsAfter.OF).toBe(0);
    expect(t.flagsAfter.ZF).toBe(0);
  });

  it('移位位数不小于位宽时结果被移空，sar 按符号填充', () => {
    const m = new Machine({
      program: ['shlb $8, %al', 'sarb $9, %cl'],
      registers: { EAX: 0x5a, ECX: 0x81 },
    });
    const shl = m.step()!;
    expect(shl.stateAfter.regs.EAX & 0xff).toBe(0x00);
    expect(shl.flagsAfter.CF).toBe(0);
    expect(shl.notes.join('')).toMatch(/移空/);
    const sar = m.step()!;
    expect(sar.stateAfter.regs.ECX & 0xff).toBe(0xff);
  });

  it('imul 的 CF/OF 由精确乘积判定（大乘积不会因浮点精度误判）', () => {
    const fits = new Machine({ program: ['imull $3, %eax'], registers: { EAX: 4 } });
    const a = fits.step()!;
    expect(a.stateAfter.regs.EAX).toBe(12);
    expect(a.flagsAfter.CF).toBe(0);
    expect(a.flagsAfter.OF).toBe(0);

    // (2^31 − 1)^2 = 2^62 − 2^32 + 1，截断后为 1；double 精度下会算错
    const big = new Machine({ program: ['imull %eax, %eax'], registers: { EAX: 0x7fffffff } });
    const b = big.step()!;
    expect(b.stateAfter.regs.EAX).toBe(1);
    expect(b.flagsAfter.CF).toBe(1);
    expect(b.flagsAfter.OF).toBe(1);
  });
});

describe('字节序与寄存器别名', () => {
  it('小端：0x12345678 从低地址到高地址为 78 56 34 12', () => {
    const m = new Machine({
      program: ['movl $0x12345678, (%ebx)'],
      registers: { EBX: 0x1000 },
      memory: { base: 0x1000, size: 64 },
    });
    const t = m.step()!;
    expect(bytesAt(t.stateAfter, 0x1000, 4)).toEqual([0x78, 0x56, 0x34, 0x12]);
  });

  it('写 8 位 / 16 位寄存器只覆盖对应位，AH 写高字节', () => {
    const m = new Machine({
      program: ['movb $0x11, %al', 'movb $0x22, %ah', 'movw $0x3344, %ax'],
      registers: { EAX: 0xffffffff },
    });
    runAll(m);
    expect(m.currentState.regs.EAX).toBe(0xffff3344);
    expect(formatHex(m.currentState.regs.EAX)).toBe('0xFFFF3344');
  });

  it('formatSigned 按位宽解释补码', () => {
    expect(formatSigned(0xff, 8)).toBe(-1);
    expect(formatSigned(0x7f, 8)).toBe(127);
    expect(formatSigned(0xffffffff, 32)).toBe(-1);
    expect(formatHex(0x1008, 32)).toBe('0x00001008');
  });
});

describe('栈操作', () => {
  it('push / pop 维护 ESP 与内存', () => {
    const m = new Machine({
      program: ['pushl %eax', 'popl %edx'],
      registers: { EAX: 0xdeadbeef, ESP: 0x1020 },
      memory: { base: 0x1000, size: 64 },
    });
    const push = m.step()!;
    expect(push.stateAfter.regs.ESP).toBe(0x101c);
    expect(bytesAt(push.stateAfter, 0x101c, 4)).toEqual([0xef, 0xbe, 0xad, 0xde]);
    const pop = m.step()!;
    expect(pop.stateAfter.regs.EDX).toBe(0xdeadbeef);
    expect(pop.stateAfter.regs.ESP).toBe(0x1020);
  });
});
