import { describe, expect, it } from 'vitest';
import {
  VN_OPCODES,
  VnMachine,
  VnMemoryError,
  buildProgram,
  changedTargets,
  checkPrediction,
  decodeWord,
  parseOpcode,
  readVnParams,
  type VnInit,
  type VnStep,
} from '../src/core/algorithms/vn/stepper';

/** 验收数据：z = x + y，x 在 5 号单元、y 在 6 号单元、z 写回 7 号单元（教材图 1.3 的思路） */
function sampleInit(overrides: Partial<VnInit> = {}): VnInit {
  return {
    instructions: [
      { text: '取数：ACC ← M[5]', opcode: 'load', operand: 5 },
      { text: '加：ACC ← ACC + M[6]', opcode: 'add', operand: 6 },
      { text: '存数：M[7] ← ACC', opcode: 'store', operand: 7 },
    ],
    memory: { base: 0, size: 16, bytes: { '5': [3], '6': [4] } },
    ...overrides,
  };
}

function runAll(m: VnMachine, cap = 50): VnStep[] {
  const traces: VnStep[] = [];
  while (traces.length < cap) {
    const trace = m.step();
    if (!trace || trace.error) break;
    traces.push(trace);
  }
  return traces;
}

describe('参数校验：不合法就报错，不静默兜底', () => {
  it('合法参数得到完整程序描述', () => {
    const parsed = readVnParams(sampleInit() as unknown as Record<string, unknown>);
    expect('error' in parsed).toBe(false);
    if ('error' in parsed) return;
    expect(parsed.program.width).toBe(8);
    expect(parsed.program.unitBytes).toBe(1);
    expect(parsed.program.addrBits).toBe(4);
    expect(parsed.program.endAddress).toBe(3);
    expect(parsed.program.instructions.map((i) => i.address)).toEqual([0, 1, 2]);
  });

  it('缺字段、类型不对、越界都给出可理解的中文错误', () => {
    const cases: { init: unknown; pattern: RegExp }[] = [
      { init: { instructions: [], memory: { base: 0, size: 16 } }, pattern: /instructions 必须是非空数组/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }] }, pattern: /memory 必须是/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }], memory: { base: 0, size: 0 } }, pattern: /size 必须是正整数/ },
      { init: { instructions: [{ text: '', opcode: 'load', operand: 5 }], memory: { base: 0, size: 16 } }, pattern: /text 必须是非空字符串/ },
      { init: { instructions: [{ text: 'x', opcode: 'mul', operand: 5 }], memory: { base: 0, size: 16 } }, pattern: /不支持的操作码/ },
      { init: { instructions: [{ text: 'x', opcode: 'load' }], memory: { base: 0, size: 16 } }, pattern: /需要整数 operand/ },
      { init: { instructions: [{ text: 'x', opcode: 'hlt', operand: 1 }], memory: { base: 0, size: 16 } }, pattern: /不接受 operand/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 0x20 }], memory: { base: 0, size: 16 } }, pattern: /超出 8 位指令字能表示的地址码范围/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }], memory: { base: 0, size: 16 }, acc: 256 }, pattern: /acc 必须是 0–255/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }], memory: { base: 0, size: 16 }, width: 12 }, pattern: /width 只能是 8、16 或 32/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }], memory: { base: 0, size: 16, bytes: { zz: [1] } } }, pattern: /不是十六进制/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }], memory: { base: 0, size: 16, bytes: { '5': [300] } } }, pattern: /0–255 的字节数组/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }], memory: { base: 0, size: 16, bytes: { '20': [1] } } }, pattern: /越出主存范围/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }], memory: { base: 0, size: 16, bytes: { '0': [1] } } }, pattern: /落在指令区内/ },
      { init: { instructions: [{ text: 'x', opcode: 'load', operand: 5 }, { text: 'y', opcode: 'hlt' }], memory: { base: 0, size: 1 } }, pattern: /超出主存/ },
    ];
    for (const c of cases) {
      const parsed = readVnParams(c.init as Record<string, unknown>);
      expect('error' in parsed, JSON.stringify(c.init)).toBe(true);
      if ('error' in parsed) expect(parsed.error).toMatch(c.pattern);
    }
  });

  it('操作码既接受助记符，也接受 4 位二进制串', () => {
    expect(parseOpcode('load').code).toBe(0b1110);
    expect(parseOpcode('LOAD').code).toBe(0b1110);
    expect(parseOpcode('1110').name).toBe('load');
    expect(parseOpcode('1111').name).toBe('store');
    expect(() => parseOpcode('0000')).toThrow(/不支持的操作码/);
    expect(() => parseOpcode(1110)).toThrow(/opcode 必须是非空字符串/);
    expect(VN_OPCODES.map((o) => o.name)).toContain('jmp');
  });

  it('指令字与教材图 1.2 一致：load 5 编码为 1110 0101', () => {
    const program = buildProgram(sampleInit());
    expect(program.instructions[0].word).toBe(0b11100101);
    expect(program.instructions[0].offset).toBe(5);
    expect(program.instructions[1].word).toBe(0b00010110);
    expect(program.instructions[2].word).toBe(0b11110111);
    const decoded = decodeWord(0b11100101, 8, 0);
    expect(decoded.info.name).toBe('load');
    expect(decoded.operand).toBe(5);
  });
});

describe('单步展示 PC / IR / ACC / 主存 / 控制器（验收数据 z = x + y）', () => {
  it('初始状态：PC 指向第 0 号单元，指令与数据同处一个主存', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    const s = m.currentState;
    expect(s.pc).toBe(0);
    expect(s.ir).toBeNull();
    expect(s.mar).toBeNull();
    expect(s.mdr).toBeNull();
    expect(s.acc).toBe(0);
    expect(Array.from(s.memory.slice(0, 3))).toEqual([0b11100101, 0b00010110, 0b11110111]);
    expect(s.memory[5]).toBe(3);
    expect(s.memory[6]).toBe(4);
    expect(s.memory[7]).toBe(0);
  });

  it('第 1 步 load：先按 PC 取指，再按地址码取数，ACC = 3', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    const t = m.step()!;
    expect(t.error).toBeUndefined();
    expect(t.instructionIndex).toBe(0);
    expect(t.instructionAddress).toBe(0);
    expect(t.microOps.map((o) => o.phase)).toEqual(['fetch', 'fetch', 'fetch', 'fetch', 'decode', 'execute', 'execute', 'execute']);
    expect(t.microOps[0].text).toBe('MAR ← PC');
    expect(t.microOps[1].signals).toEqual(['Read']);
    expect(t.microOps[4].detail).toMatch(/操作数地址 0x0005/);

    // 指令地址 / 操作数地址 / 数据 三者分得清
    const instructionBus = t.microOps.filter((o) => o.bus?.role === 'instruction');
    const operandBus = t.microOps.filter((o) => o.bus?.role === 'operand');
    expect(instructionBus).toHaveLength(1);
    expect(instructionBus[0].bus).toMatchObject({ kind: 'read', addr: 0, size: 1, value: 0b11100101 });
    expect(operandBus).toHaveLength(1);
    expect(operandBus[0].bus).toMatchObject({ kind: 'read', addr: 5, size: 1, value: 3 });

    const s = m.currentState;
    expect(s.pc).toBe(1);
    expect(s.ir).toBe(0b11100101);
    expect(s.mar).toBe(5);
    expect(s.mdr).toBe(3);
    expect(s.acc).toBe(3);
  });

  it('第 2 步 add：ACC ← ACC + M[6] = 7，PC 已指向下一条指令', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    m.step();
    const t = m.step()!;
    expect(t.instructionIndex).toBe(1);
    expect(t.instructionAddress).toBe(1);
    expect(t.microOps.find((o) => o.text.startsWith('ACC ← ACC'))).toBeTruthy();
    const operandBus = t.microOps.filter((o) => o.bus?.role === 'operand');
    expect(operandBus[0].bus).toMatchObject({ kind: 'read', addr: 6, value: 4 });
    expect(m.currentState.acc).toBe(7);
    expect(m.currentState.pc).toBe(2);
  });

  it('第 3 步 store：把 ACC 写到 7 号单元，写的是数据而不是指令', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    m.step();
    m.step();
    const t = m.step()!;
    expect(t.instructionIndex).toBe(2);
    const writeOp = t.microOps.find((o) => o.bus?.kind === 'write')!;
    expect(writeOp.bus).toMatchObject({ role: 'operand', kind: 'write', addr: 7, value: 7 });
    expect(writeOp.signals).toEqual(['Write']);
    expect(m.currentState.memory[7]).toBe(7);
    expect(m.currentState.acc).toBe(7);
  });

  it('三步跑完后程序自然结束，step() 返回 null', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    const traces = runAll(m);
    expect(traces).toHaveLength(3);
    expect(m.position).toBe(3);
    expect(m.halted).toBe(true);
    expect(m.failed).toBe(false);
    expect(m.currentState.pc).toBe(3);
    expect(m.step()).toBeNull();
  });

  it('指令区与数据区不重叠：取指只读指令地址，取数只读数据地址', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    const traces = runAll(m);
    const instructionAddrs = traces.flatMap((t) => t.microOps.filter((o) => o.bus?.role === 'instruction').map((o) => o.bus!.addr));
    const operandAddrs = traces.flatMap((t) => t.microOps.filter((o) => o.bus?.role === 'operand').map((o) => o.bus!.addr));
    expect(instructionAddrs).toEqual([0, 1, 2]);
    expect(operandAddrs).toEqual([5, 6, 7]);
    for (const addr of instructionAddrs) expect(operandAddrs).not.toContain(addr);
  });
});

describe('回退、重置与跳步（重放用）', () => {
  it('stepBack 撤销写回，reset 回到初态', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    runAll(m);
    expect(m.currentState.memory[7]).toBe(7);
    m.stepBack();
    expect(m.position).toBe(2);
    expect(m.currentState.memory[7]).toBe(0);
    expect(m.currentState.acc).toBe(7);
    m.reset();
    expect(m.position).toBe(0);
    expect(m.currentState.acc).toBe(0);
    expect(m.currentState.memory[7]).toBe(0);
    expect(m.halted).toBe(false);
  });

  it('goto 可以前跳也可以回跳，越界抛 RangeError', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    m.goto(2);
    expect(m.position).toBe(2);
    expect(m.currentState.acc).toBe(7);
    m.goto(1);
    expect(m.position).toBe(1);
    expect(m.currentState.acc).toBe(3);
    expect(() => m.goto(-1)).toThrow(RangeError);
    expect(() => m.goto(4)).toThrow(/越界/);
    expect(() => m.goto(1.5)).toThrow(RangeError);
  });

  it('peek 预览不改变状态', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    const preview = m.peek(2);
    expect(preview.stateAfter.acc).toBe(7);
    expect(m.position).toBe(0);
    expect(m.currentState.acc).toBe(0);
  });
});

describe('越界与非法输入：报错并停在当前步', () => {
  it('操作数地址越出主存范围：报错、不推进、不截断', () => {
    // 16 位机：单元 2 字节，从 0x000F 读 2 字节会越过主存末尾
    const wide = buildProgram({
      instructions: [{ text: '越界取数', opcode: 'load', operand: 15 }],
      memory: { base: 0, size: 16 },
      width: 16,
    });
    const m = new VnMachine(wide);
    const t = m.step()!;
    expect(t.error).toMatch(/操作数地址 0x000F（2 字节）越出主存范围/);
    expect(t.errorAt).toBe(6);
    expect(t.microOps.at(-1)!.failed).toBe(true);
    expect(m.position).toBe(0);
    expect(m.failed).toBe(true);
    expect(m.currentState.acc).toBe(0);
    expect(m.currentState.pc).toBe(0);
    expect(m.step()).toBeNull();
  });

  it('初始内存本身越界时 buildProgram 直接抛 VnMemoryError', () => {
    expect(() =>
      buildProgram({
        instructions: [{ text: 'x', opcode: 'load', operand: 5 }],
        memory: { base: 0, size: 8, bytes: { '9': [1] } },
      }),
    ).toThrow(VnMemoryError);
  });

  it('跳转到非指令地址：报错并停在当前步', () => {
    const m = new VnMachine(
      buildProgram({
        instructions: [
          { text: '跳到数据区', opcode: 'jmp', operand: 9 },
          { text: '取数', opcode: 'load', operand: 5 },
        ],
        memory: { base: 0, size: 16, bytes: { '5': [7] } },
      }),
    );
    const t = m.step()!;
    expect(t.error).toMatch(/跳转目标 0x0009 不是指令地址/);
    expect(m.position).toBe(0);
    expect(m.failed).toBe(true);
  });

  it('跳到指令区末尾之后：程序正常结束，不再取指', () => {
    const m = new VnMachine(
      buildProgram({
        instructions: [
          { text: '跳到末尾', opcode: 'jmp', operand: 2 },
          { text: '被跳过', opcode: 'load', operand: 5 },
        ],
        memory: { base: 0, size: 16, bytes: { '5': [1] } },
      }),
    );
    const first = m.step()!;
    expect(first.error).toBeUndefined();
    expect(m.currentState.pc).toBe(2);
    expect(m.halted).toBe(true);
    expect(m.failed).toBe(false);
    expect(m.step()).toBeNull();
  });

  it('死循环由步数上限拦住，不无限执行', () => {
    const m = new VnMachine(
      buildProgram({
        instructions: [
          { text: '跳回自己', opcode: 'jmp', operand: 0 },
          { text: '取数', opcode: 'load', operand: 4 },
        ],
        memory: { base: 0, size: 16, bytes: { '4': [1] } },
      }),
      { maxSteps: 8 },
    );
    const traces: VnStep[] = [];
    let failure: VnStep | null = null;
    for (let i = 0; i < 20; i += 1) {
      const t = m.step();
      if (!t) break;
      if (t.error) {
        failure = t;
        break;
      }
      traces.push(t);
    }
    expect(traces).toHaveLength(8);
    expect(failure?.error).toMatch(/疑似死循环/);
    expect(m.failed).toBe(true);
    expect(m.position).toBe(8);
    expect(m.step()).toBeNull();
  });
});

describe('控制器与控制信号', () => {
  it('取指阶段发出 Read，存数阶段发出 Write，停机发出 Halt', () => {
    const m = new VnMachine(
      buildProgram({
        instructions: [
          { text: '取数', opcode: 'load', operand: 5 },
          { text: '存数', opcode: 'store', operand: 6 },
          { text: '停机', opcode: 'hlt' },
        ],
        memory: { base: 0, size: 16, bytes: { '5': [9] } },
      }),
    );
    const traces = runAll(m);
    expect(traces[0].microOps.filter((o) => o.signals.includes('Read'))).toHaveLength(2);
    expect(traces[1].microOps.filter((o) => o.signals.includes('Write'))).toHaveLength(1);
    expect(traces[2].microOps.at(-1)!.signals).toEqual(['Halt']);
    expect(m.currentState.halted).toBe(true);
    expect(m.halted).toBe(true);
    expect(m.currentState.memory[6]).toBe(9);
  });

  it('跳转指令覆盖取指阶段的 PC 增量', () => {
    const m = new VnMachine(
      buildProgram({
        instructions: [
          { text: '跳到第 3 条', opcode: 'jmp', operand: 2 },
          { text: '被跳过', opcode: 'load', operand: 5 },
          { text: '取数', opcode: 'load', operand: 5 },
        ],
        memory: { base: 0, size: 16, bytes: { '5': [11] } },
      }),
    );
    const first = m.step()!;
    expect(first.microOps[3].changes[0]).toMatchObject({ target: 'PC', before: 0, after: 1 });
    expect(first.microOps.at(-1)!.changes[0]).toMatchObject({ target: 'PC', before: 1, after: 2 });
    const second = m.step()!;
    expect(second.instructionIndex).toBe(2);
    expect(m.currentState.acc).toBe(11);
  });

  it('ALU 支持减、与、或、异或，并按位宽回绕', () => {
    const m = new VnMachine(
      buildProgram({
        instructions: [
          { text: '取数', opcode: 'load', operand: 5 },
          { text: '减', opcode: 'sub', operand: 6 },
          { text: '与', opcode: 'and', operand: 7 },
          { text: '或', opcode: 'or', operand: 8 },
          { text: '异或', opcode: 'xor', operand: 9 },
        ],
        memory: { base: 0, size: 16, bytes: { '5': [10], '6': [3], '7': [0x0f], '8': [0x30], '9': [0xff] } },
      }),
    );
    runAll(m);
    // ((10 − 3) & 0x0F) | 0x30 = 0x37；0x37 ^ 0xFF = 0xC8
    expect(m.currentState.acc).toBe(0xc8);
  });

  it('减法下溢按位宽回绕，不出现负数', () => {
    const m = new VnMachine(
      buildProgram({
        instructions: [
          { text: '取数', opcode: 'load', operand: 5 },
          { text: '减', opcode: 'sub', operand: 6 },
        ],
        memory: { base: 0, size: 16, bytes: { '5': [1], '6': [2] } },
      }),
    );
    runAll(m);
    expect(m.currentState.acc).toBe(255);
  });
});

describe('预测校验由算法层判定', () => {
  it('第 1 步实际改变 MAR / MDR / IR / PC / ACC', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    const t = m.step()!;
    expect(changedTargets(t)).toEqual(new Set(['MAR', 'MDR', 'IR', 'PC', 'ACC']));
    const ok = checkPrediction(t, ['MAR', 'MDR', 'IR', 'PC', 'ACC']);
    expect(ok.correct).toBe(true);
    const bad = checkPrediction(t, ['ACC']);
    expect(bad.correct).toBe(false);
    expect(bad.missed.sort()).toEqual(['IR', 'MAR', 'MDR', 'PC'].sort());
    expect(bad.wrong).toEqual([]);
  });

  it('第 3 步才第一次改主存，预测漏掉 M 会被判错', () => {
    const m = new VnMachine(buildProgram(sampleInit()));
    m.step();
    m.step();
    const t = m.step()!;
    expect(changedTargets(t)).toEqual(new Set(['MAR', 'MDR', 'IR', 'PC', 'M']));
    expect(checkPrediction(t, ['MAR', 'MDR', 'IR', 'PC', 'M']).correct).toBe(true);
    const bad = checkPrediction(t, ['MAR', 'MDR', 'IR', 'PC', 'ACC']);
    expect(bad.correct).toBe(false);
    expect(bad.missed).toEqual(['M']);
    expect(bad.wrong).toEqual(['ACC']);
  });
});
