import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { manifest } from '../src/content';
import { featuredExamples } from '../src/content/examples';
import { searchExamples } from '../src/content/search';

describe('例题精选', () => {
  it('习题 4 和习题 6 按顺序展示，题目、封面和相关讲义都可访问', () => {
    expect(featuredExamples[0]).toMatchObject({ chapter: 7, exercise: 4, title: '内存图书馆' });
    expect(featuredExamples[1]).toMatchObject({ chapter: 7, exercise: 6, title: 'CPU 的门禁卡' });
    expect(new Set(featuredExamples.map(e => e.href)).size).toBe(featuredExamples.length);
    for (const example of featuredExamples) {
      expect(example.coverAlt.trim()).not.toBe('');
      for (const url of [example.cover, example.href]) {
        expect(url).toMatch(/^\.\/examples\//);
        expect(existsSync(resolve('public', url))).toBe(true);
      }
      for (const id of example.related) expect(manifest.unitById[id]?.hasContent).toBe(true);
    }
  });

  it('搜索保留例题属性，能从地址、书名、术语定位', () => {
    expect(searchExamples('  ')).toEqual([]);
    for (const word of ['第7章第4题', '067ah', 'TLB', '页框', '内存图书馆']) {
      expect(searchExamples(word)).toContainEqual(expect.objectContaining({
        kind: 'example', href: './examples/memory-library.html',
      }));
    }
    expect(searchExamples('二级页表')[0].href).toBe('./examples/memory-library.html#pages');
  });

  it('习题 6 支持题号和术语直达，忽略空白和英文大小写', () => {
    for (const [word, part] of [
      ['第 7 章 第 6 题', ''], ['第七章第六题', ''], ['段描述符 Cache', '#load'], ['ldtr', '#load'],
      ['lDt', '#lab'], ['段选择符', '#lab'], ['指令 TLB', '#walk'], ['a[1200]', '#walk'], ['CR2', '#answers'],
    ]) {
      expect(searchExamples(word)).toContainEqual(expect.objectContaining({
        kind: 'example', href: './examples/segment-pass.html' + part,
      }));
    }
  });
});
