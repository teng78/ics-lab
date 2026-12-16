import { describe, expect, it } from 'vitest';
import {
  PipelineError,
  buildPipeline,
  canonicalOrder,
  chainReport,
  checkOrder,
  moveItem,
  readPipelineParams,
  shuffledOrder,
  stageById,
  stageDetail,
  type PipelineSpec,
} from '../src/core/algorithms/pipeline/stages';

/** 验收数据：教材 1.2.2「从源程序到可执行文件」的四个阶段 */
const SAMPLE_PARAMS = {
  source: 'hello.c（C 源程序）',
  stages: [
    {
      id: 'preprocess',
      name: '预处理',
      input: 'hello.c（C 源程序）',
      output: 'hello.i（预处理后的源程序）',
      adds: '展开 #include、#define 等预处理指令',
    },
    {
      id: 'compile',
      name: '编译',
      input: 'hello.i（预处理后的源程序）',
      output: 'hello.s（汇编语言程序）',
      adds: '把高级语言翻译成汇编语言',
    },
    {
      id: 'assemble',
      name: '汇编',
      input: 'hello.s（汇编语言程序）',
      output: 'hello.o（可重定位目标文件）',
      adds: '把汇编指令翻译成机器指令，生成目标文件',
    },
    {
      id: 'link',
      name: '链接',
      input: 'hello.o（可重定位目标文件）',
      output: 'hello（可执行文件）',
      adds: '合并多个目标文件与库，解析外部符号，重定位',
    },
  ],
};

function sampleSpec(): PipelineSpec {
  return buildPipeline(SAMPLE_PARAMS);
}

describe('参数校验', () => {
  it('合法参数原样读入，顺序以书写顺序为准', () => {
    const parsed = readPipelineParams(SAMPLE_PARAMS);
    expect('error' in parsed).toBe(false);
    if ('error' in parsed) return;
    expect(canonicalOrder(parsed.spec)).toEqual(['preprocess', 'compile', 'assemble', 'link']);
    expect(parsed.spec.source).toBe('hello.c（C 源程序）');
    expect(stageById(parsed.spec, 'compile')?.name).toBe('编译');
    expect(stageById(parsed.spec, 'nope')).toBeNull();
  });

  it('缺字段、重复 id、空数组都报错', () => {
    const cases: { params: unknown; pattern: RegExp }[] = [
      { params: { source: 'a.c', stages: [] }, pattern: /stages 必须是非空数组/ },
      { params: { source: '', stages: SAMPLE_PARAMS.stages }, pattern: /source 必须是非空字符串/ },
      { params: { source: 'a.c', stages: [{ id: 'x' }] }, pattern: /stages\[0\]\.name 必须是非空字符串/ },
      {
        params: { source: 'a.c', stages: [SAMPLE_PARAMS.stages[0], SAMPLE_PARAMS.stages[0]] },
        pattern: /id「preprocess」重复/,
      },
      { params: { source: 'a.c', stages: [SAMPLE_PARAMS.stages[0].id] }, pattern: /stages\[0\] 必须是对象/ },
    ];
    for (const c of cases) {
      const parsed = readPipelineParams(c.params as Record<string, unknown>);
      expect('error' in parsed, JSON.stringify(c.params)).toBe(true);
      if ('error' in parsed) expect(parsed.error).toMatch(c.pattern);
    }
    expect(() => buildPipeline({ source: 'a.c', stages: [] })).toThrow(PipelineError);
  });
});

describe('点击阶段看新增了什么', () => {
  it('每个阶段给出输入来源、产物去向与新增内容', () => {
    const spec = sampleSpec();
    const detail = stageDetail(spec, 'compile');
    expect(detail.position).toBe(2);
    expect(detail.total).toBe(4);
    expect(detail.before?.id).toBe('preprocess');
    expect(detail.after?.id).toBe('assemble');
    expect(detail.inputFrom).toBe('hello.i（预处理后的源程序）');
    expect(detail.outputTo).toBe('hello.s（汇编语言程序）');
    expect(detail.adds).toBe('把高级语言翻译成汇编语言');
    expect(detail.chainOk).toBe(true);
    expect(detail.chainNote).toMatch(/与上一阶段「预处理」的产物一致/);
  });

  it('第一个阶段的输入来自源程序，最后一个阶段的产物就是最终结果', () => {
    const spec = sampleSpec();
    const first = stageDetail(spec, 'preprocess');
    expect(first.before).toBeNull();
    expect(first.inputFrom).toBe(spec.source);
    expect(first.chainNote).toBe('输入就是源程序本身');
    const last = stageDetail(spec, 'link');
    expect(last.after).toBeNull();
    expect(last.outputTo).toBe('hello（可执行文件）');
  });

  it('相邻阶段衔接不上时如实指出，不静默修正', () => {
    const spec = buildPipeline({
      source: 'a.c',
      stages: [
        { id: 'a', name: '甲', input: 'a.c', output: 'a.i', adds: 'x' },
        { id: 'b', name: '乙', input: '别的输入', output: 'b.o', adds: 'y' },
      ],
    });
    const detail = stageDetail(spec, 'b');
    expect(detail.chainOk).toBe(false);
    expect(detail.chainNote).toMatch(/与本阶段输入「别的输入」不一致/);
    expect(chainReport(spec).map((r) => r.chainOk)).toEqual([true, false]);
  });

  it('未知阶段 id 抛错', () => {
    expect(() => stageDetail(sampleSpec(), 'nope')).toThrow(/没有 id 为「nope」的阶段/);
  });
});

describe('打乱顺序再复原：判定由算法层给出', () => {
  it('打乱结果确定、与正确顺序不同，且不丢阶段', () => {
    const spec = sampleSpec();
    const a = shuffledOrder(spec, 1);
    const b = shuffledOrder(spec, 1);
    expect(a).toEqual(b);
    expect(a).not.toEqual(canonicalOrder(spec));
    expect([...a].sort()).toEqual([...canonicalOrder(spec)].sort());
    expect(shuffledOrder(spec, 7)).toHaveLength(4);
    for (let seed = 1; seed <= 20; seed += 1) {
      const order = shuffledOrder(spec, seed);
      expect(order, `seed=${seed}`).not.toEqual(canonicalOrder(spec));
      expect([...order].sort(), `seed=${seed}`).toEqual([...canonicalOrder(spec)].sort());
    }
  });

  it('只有一个阶段时无法打乱，原样返回', () => {
    const spec = buildPipeline({ source: 'a.c', stages: [SAMPLE_PARAMS.stages[0]] });
    expect(shuffledOrder(spec, 3)).toEqual(['preprocess']);
  });

  it('正确顺序判定为全部到位', () => {
    const spec = sampleSpec();
    const check = checkOrder(spec, canonicalOrder(spec));
    expect(check.correct).toBe(true);
    expect(check.placed).toBe(4);
    expect(check.total).toBe(4);
    expect(check.items.every((i) => i.status === 'ok')).toBe(true);
    expect(check.message).toMatch(/顺序正确/);
  });

  it('错位、缺项、重复、未知 id 都如实报告', () => {
    const spec = sampleSpec();
    const wrong = checkOrder(spec, ['compile', 'preprocess', 'assemble', 'link']);
    expect(wrong.correct).toBe(false);
    expect(wrong.items.find((i) => i.id === 'preprocess')?.status).toBe('misplaced');
    expect(wrong.items.find((i) => i.id === 'preprocess')?.expected).toBe(1);
    expect(wrong.items.find((i) => i.id === 'preprocess')?.actual).toBe(2);
    expect(wrong.message).toMatch(/还有 2 个阶段位置不对/);

    const missing = checkOrder(spec, ['preprocess', 'compile', 'assemble']);
    expect(missing.items.find((i) => i.id === 'link')?.status).toBe('missing');
    expect(missing.items.find((i) => i.id === 'link')?.actual).toBeNull();
    expect(missing.placed).toBe(3);

    const duplicated = checkOrder(spec, ['preprocess', 'preprocess', 'assemble', 'link']);
    expect(duplicated.items.find((i) => i.id === 'preprocess')?.status).toBe('duplicate');
    expect(duplicated.correct).toBe(false);

    const unknown = checkOrder(spec, ['preprocess', 'compile', 'assemble', 'link', 'ghost']);
    expect(unknown.items.some((i) => i.status === 'unknown' && i.id === 'ghost')).toBe(true);
    expect(unknown.correct).toBe(false);
  });

  it('移动条目是纯函数，越界抛错', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(moveItem(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'b', 'c']);
    const original = ['a', 'b', 'c'];
    moveItem(original, 0, 2);
    expect(original).toEqual(['a', 'b', 'c']);
    expect(() => moveItem(['a'], 0, 1)).toThrow(RangeError);
    expect(() => moveItem(['a'], -1, 0)).toThrow(RangeError);
  });

  it('把打乱的顺序一步步移回去可以复原', () => {
    const spec = sampleSpec();
    let order = shuffledOrder(spec, 5);
    const target = canonicalOrder(spec);
    for (let i = 0; i < target.length; i += 1) {
      const from = order.indexOf(target[i]);
      order = moveItem(order, from, i);
    }
    expect(checkOrder(spec, order).correct).toBe(true);
  });
});
