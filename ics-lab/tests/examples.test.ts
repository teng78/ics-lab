import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { manifest } from '../src/content';
import { featuredExamples } from '../src/content/examples';
import { searchExamples } from '../src/content/search';

describe('例题精选', () => {
  it('第一题是第 7 章习题 4，题目、封面和相关讲义都可访问', () => {
    expect(featuredExamples[0]).toMatchObject({ chapter: 7, exercise: 4, title: '内存图书馆' });
    for (const example of featuredExamples) {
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
});
