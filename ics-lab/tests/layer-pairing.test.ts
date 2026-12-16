import { describe, expect, it } from 'vitest';
import {
  PairingError,
  assignPair,
  buildPairing,
  checkPairing,
  clearPair,
  findPerspective,
  readPairingParams,
  resolvePairId,
  restoreAssignment,
  shuffledRights,
  visiblePairIds,
  type Assignment,
  type PairingSpec,
} from '../src/core/algorithms/layers/pairing';

/** 验收数据：教材 1.3 的抽象层配对 + 程序员 / 系统设计者两个视角 */
const SAMPLE_PARAMS = {
  pairs: [
    { id: 'high', left: '高级语言层', right: 'C 语言语句' },
    { id: 'asm', left: '汇编语言层', right: '汇编指令（助记符）' },
    { id: 'isa', left: '指令集体系结构层', right: '机器指令与寄存器' },
    { id: 'micro', left: '微体系结构层', right: '微操作与控制信号' },
    { id: 'gate', left: '逻辑门层', right: '与或非门电路' },
  ],
  perspectives: [
    { name: '程序员', sees: ['high', 'asm', 'isa'] },
    { name: '系统设计者', sees: ['微体系结构层', '逻辑门层', '机器指令与寄存器'] },
  ],
};

function sampleSpec(): PairingSpec {
  return buildPairing(SAMPLE_PARAMS);
}

describe('参数校验', () => {
  it('合法参数读入，pairs 与 perspectives 都保留', () => {
    const parsed = readPairingParams(SAMPLE_PARAMS);
    expect('error' in parsed).toBe(false);
    if ('error' in parsed) return;
    expect(parsed.spec.pairs).toHaveLength(5);
    expect(parsed.spec.perspectives.map((p) => p.name)).toEqual(['程序员', '系统设计者']);
  });

  it('sees 既可以写 pair id，也可以写 left / right 原文', () => {
    const spec = sampleSpec();
    expect(resolvePairId(spec, 'high')).toBe('high');
    expect(resolvePairId(spec, '汇编语言层')).toBe('asm');
    expect(resolvePairId(spec, '机器指令与寄存器')).toBe('isa');
    expect(resolvePairId(spec, '不存在的东西')).toBeNull();
    // 「系统设计者」用原文写：微体系结构层、逻辑门层、机器指令与寄存器
    expect(visiblePairIds(spec, 1)).toEqual(['isa', 'micro', 'gate']);
    expect(visiblePairIds(spec, 0)).toEqual(['high', 'asm', 'isa']);
  });

  it('sees 里出现无法归一的条目时报错，不静默丢弃', () => {
    const parsed = readPairingParams({
      ...SAMPLE_PARAMS,
      perspectives: [{ name: '程序员', sees: ['high', '编译器'] }],
    });
    expect('error' in parsed).toBe(true);
    if ('error' in parsed) expect(parsed.error).toMatch(/既不是 pair id，也不是任何 left \/ right 原文/);
  });

  it('重复 id、重复左右条目、空数组都报错', () => {
    const cases: { params: unknown; pattern: RegExp }[] = [
      { params: { ...SAMPLE_PARAMS, pairs: [] }, pattern: /pairs 必须是非空数组/ },
      { params: { ...SAMPLE_PARAMS, perspectives: [] }, pattern: /perspectives 必须是非空数组/ },
      {
        params: { ...SAMPLE_PARAMS, pairs: [SAMPLE_PARAMS.pairs[0], SAMPLE_PARAMS.pairs[0]] },
        pattern: /id「high」重复/,
      },
      {
        params: {
          ...SAMPLE_PARAMS,
          pairs: [
            { id: 'a', left: '甲', right: 'A' },
            { id: 'b', left: '乙', right: 'A' },
          ],
        },
        pattern: /右侧条目「A」重复/,
      },
      {
        params: {
          ...SAMPLE_PARAMS,
          pairs: [
            { id: 'a', left: '甲', right: 'A' },
            { id: 'b', left: '甲', right: 'B' },
          ],
        },
        pattern: /左侧条目「甲」重复/,
      },
      { params: { ...SAMPLE_PARAMS, perspectives: [{ name: '程序员' }] }, pattern: /sees 必须是字符串数组/ },
    ];
    for (const c of cases) {
      const parsed = readPairingParams(c.params as Record<string, unknown>);
      expect('error' in parsed, JSON.stringify(c.params)).toBe(true);
      if ('error' in parsed) expect(parsed.error).toMatch(c.pattern);
    }
    expect(() => buildPairing({ ...SAMPLE_PARAMS, pairs: [] })).toThrow(PairingError);
  });

  it('视角可以按名字或序号找，越界返回 null', () => {
    const spec = sampleSpec();
    expect(findPerspective(spec, '程序员')).toBe(0);
    expect(findPerspective(spec, '系统设计者')).toBe(1);
    expect(findPerspective(spec, 1)).toBe(1);
    expect(findPerspective(spec, '架构师')).toBeNull();
    expect(findPerspective(spec, 5)).toBeNull();
    expect(() => visiblePairIds(spec, 9)).toThrow(/视角序号 9 越界/);
  });
});

describe('配对判定由算法层给出', () => {
  it('全部配对正确', () => {
    const spec = sampleSpec();
    const assignment: Assignment = {};
    for (const pair of spec.pairs) assignment[pair.id] = pair.right;
    const check = checkPairing(spec, assignment);
    expect(check.total).toBe(5);
    expect(check.assigned).toBe(5);
    expect(check.correct).toBe(5);
    expect(check.complete).toBe(true);
    expect(check.allCorrect).toBe(true);
    expect(check.wrongIds).toEqual([]);
    expect(check.pendingIds).toEqual([]);
  });

  it('未配对、错配分别报告', () => {
    const spec = sampleSpec();
    const check = checkPairing(spec, { high: 'C 语言语句', asm: '机器指令与寄存器' });
    expect(check.assigned).toBe(2);
    expect(check.correct).toBe(1);
    expect(check.complete).toBe(false);
    expect(check.allCorrect).toBe(false);
    expect(check.wrongIds).toEqual(['asm']);
    expect(check.pendingIds).toEqual(['isa', 'micro', 'gate']);
    expect(check.items.find((i) => i.pairId === 'asm')).toMatchObject({
      expectedRight: '汇编指令（助记符）',
      chosenRight: '机器指令与寄存器',
      status: 'wrong',
    });
  });

  it('不在选项里的右侧条目按未配对处理，不做静默匹配', () => {
    const spec = sampleSpec();
    const check = checkPairing(spec, { high: '随便写的' });
    expect(check.items[0].status).toBe('pending');
    expect(check.items[0].chosenRight).toBeNull();
  });
});

describe('配对操作', () => {
  it('新建、改配、取消都是纯函数，不改原对象', () => {
    const spec = sampleSpec();
    const base: Assignment = {};
    const created = assignPair(spec, base, 'high', 'C 语言语句');
    expect(created.ok).toBe(true);
    expect(created.action).toBe('created');
    expect(created.assignment).toEqual({ high: 'C 语言语句' });
    expect(base).toEqual({});

    const replaced = assignPair(spec, created.assignment, 'high', '汇编指令（助记符）');
    expect(replaced.action).toBe('replaced');
    expect(replaced.assignment).toEqual({ high: '汇编指令（助记符）' });

    const cleared = clearPair(spec, replaced.assignment, 'high');
    expect(cleared.ok).toBe(true);
    expect(cleared.action).toBe('cleared');
    expect(cleared.assignment).toEqual({});
  });

  it('右侧条目已被占用、右侧不在选项里、左侧 id 不存在都拒绝并给出原因', () => {
    const spec = sampleSpec();
    const assignment: Assignment = { high: 'C 语言语句' };
    const occupied = assignPair(spec, assignment, 'asm', 'C 语言语句');
    expect(occupied.ok).toBe(false);
    expect(occupied.action).toBe('rejected');
    expect(occupied.message).toMatch(/已经配给了「高级语言层」/);
    expect(occupied.assignment).toBe(assignment);

    const unknownRight = assignPair(spec, assignment, 'asm', '不存在的选项');
    expect(unknownRight.ok).toBe(false);
    expect(unknownRight.message).toMatch(/不在本题给出的选项里/);

    const unknownLeft = assignPair(spec, assignment, 'ghost', 'C 语言语句');
    expect(unknownLeft.ok).toBe(false);
    expect(unknownLeft.message).toMatch(/没有 id 为「ghost」的左侧条目/);

    expect(clearPair(spec, assignment, 'asm').message).toMatch(/还没有配对/);
  });

  it('同一对重复配同一个右侧条目不算冲突', () => {
    const spec = sampleSpec();
    const first = assignPair(spec, {}, 'high', 'C 语言语句');
    const again = assignPair(spec, first.assignment, 'high', 'C 语言语句');
    expect(again.ok).toBe(true);
    expect(again.action).toBe('replaced');
  });
});

describe('重放：恢复已完成的配对', () => {
  it('按 pairs 顺序取前 limit 条，非法条目被跳过', () => {
    const spec = sampleSpec();
    const full: Assignment = { high: 'C 语言语句', asm: '汇编指令（助记符）', isa: '机器指令与寄存器' };
    expect(restoreAssignment(spec, full, 2)).toEqual({ high: 'C 语言语句', asm: '汇编指令（助记符）' });
    expect(restoreAssignment(spec, full)).toEqual(full);
    expect(restoreAssignment(spec, full, 0)).toEqual({});
    expect(restoreAssignment(spec, { high: 'C 语言语句', asm: '乱写' }, 2)).toEqual({ high: 'C 语言语句' });
  });
});

describe('右侧选项的展示顺序', () => {
  it('给定种子结果确定，且不与左侧顺序一一对齐', () => {
    const spec = sampleSpec();
    const rights = spec.pairs.map((p) => p.right);
    const a = shuffledRights(spec, 1);
    expect(a).toEqual(shuffledRights(spec, 1));
    expect([...a].sort()).toEqual([...rights].sort());
    expect(a).not.toEqual(rights);
    for (let seed = 1; seed <= 20; seed += 1) {
      const order = shuffledRights(spec, seed);
      expect(order, `seed=${seed}`).not.toEqual(rights);
      expect([...order].sort(), `seed=${seed}`).toEqual([...rights].sort());
    }
  });

  it('只有一项时原样返回', () => {
    const spec = buildPairing({
      pairs: [SAMPLE_PARAMS.pairs[0]],
      perspectives: [{ name: '程序员', sees: ['high'] }],
    });
    expect(shuffledRights(spec, 3)).toEqual(['C 语言语句']);
  });
});
