import { describe, expect, it } from 'vitest';
import { looksLikeMath, splitMathSegments } from '../src/core/math/segments';

describe('splitMathSegments', () => {
  it('切分普通行内与块级公式', () => {
    expect(splitMathSegments('当 $n=8$ 时，$2^{n-1}$ 是最大值')).toEqual([
      { kind: 'text', value: '当 ', display: false },
      { kind: 'math', value: 'n=8', display: false },
      { kind: 'text', value: ' 时，', display: false },
      { kind: 'math', value: '2^{n-1}', display: false },
      { kind: 'text', value: ' 是最大值', display: false },
    ]);
    expect(splitMathSegments('$$\\sum_{i=0}^{n} i$$')).toEqual([
      { kind: 'math', value: '\\sum_{i=0}^{n} i', display: true },
    ]);
  });

  it('AT&T 立即数不会被误判成公式', () => {
    // 两个立即数之间的文字必须原样保留，否则会被 LaTeX 的 % 注释吞掉
    expect(splitMathSegments('`movl $1, %eax` 与 `shrl $2` 都要先取操作数')).toEqual([
      { kind: 'text', value: '`movl $1, %eax` 与 `shrl $2` 都要先取操作数', display: false },
    ]);
    expect(splitMathSegments('立即数 $20 与 $20 来源不同')).toEqual([
      { kind: 'text', value: '立即数 $20 与 $20 来源不同', display: false },
    ]);
  });

  it('未配对的 $ 按字面文本处理', () => {
    expect(splitMathSegments('立即数 $20 只有一个')).toEqual([
      { kind: 'text', value: '立即数 $20 只有一个', display: false },
    ]);
  });

  it('转义百分号仍是公式', () => {
    expect(splitMathSegments('$50\\%$ 的占比')).toEqual([
      { kind: 'math', value: '50\\%', display: false },
      { kind: 'text', value: ' 的占比', display: false },
    ]);
  });

  it('looksLikeMath 判据', () => {
    expect(looksLikeMath('n=8')).toBe(true);
    expect(looksLikeMath('2^{n-1}')).toBe(true);
    expect(looksLikeMath('')).toBe(false);
    expect(looksLikeMath('  ')).toBe(false);
    expect(looksLikeMath('1, %eax` 与 `shrl ')).toBe(false);
    expect(looksLikeMath('20 和 ')).toBe(false);
  });
});
