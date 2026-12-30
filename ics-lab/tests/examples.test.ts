import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildGuide } from '../src/components/PaperGuideDocument';
import { QuestionGuideLink } from '../src/components/PaperGuideLinks';
import { manifest } from '../src/content';
import { featuredExamples } from '../src/content/examples';
import paper2014 from '../src/content/papers/data/pp-2014ji';
import { searchExamples } from '../src/content/search';
import { ExamplesPage } from '../src/pages/ExamplesPage';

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

  it('例题 05 的 2014 级试卷来源、三问和对照表都能检索到', () => {
    const example = featuredExamples[4];
    expect(example).toMatchObject({
      title: '矩阵求和与 Cache 缺失率', chapter: 6, href: './examples/cache-matrix.html',
      paper: { paperId: paper2014.paperId, questionId: paper2014.questions[4].questionId },
    });
    const page = renderToStaticMarkup(createElement(ExamplesPage));
    expect(page).toContain('href="#/papers/pp-2014ji?q=pp-2014ji-Q5">2014 级 A 卷 · 第五题</a>');
    expect(page).toContain('download="矩阵求和与Cache缺失率-例题05.html"');
    for (const id of ['row64', 'row128', 'column96', 'summary']) {
      expect(page).toContain('href="' + example.href + '#' + id + '"');
    }
    for (const [word, part] of [
      ['例题 05', ''], ['2014 级 A 卷第五题', ''], ['Cache 缺失率', ''], ['64×64', '#row64'],
      ['128 × 64', '#row128'], ['SUM2_MATRIX', '#column96'], ['按列访问', '#column96'],
      ['第三问', '#column96'], ['三问对照', '#summary'],
    ]) {
      expect(searchExamples(word)).toContainEqual(expect.objectContaining({
        kind: 'example', href: example.href + part, title: '2014 级 A 卷 · 第五题 · 矩阵求和与 Cache 缺失率',
      }));
    }
  });

  it('2014 级第五题原卷和在线详解的三个小问各自直达对应演示', () => {
    const { paperId, questions } = paper2014;
    const guide = paper2014.guide!;
    const source = readFileSync(resolve('public', guide.file), 'utf8');
    const reader = renderToStaticMarkup(buildGuide(source, paperId, guide).content);
    const q5 = questions[4];
    const ids = [q5.questionId, ...q5.subQuestions.map(s => s.subId)];
    const parts = ['', '#row64', '#row128', '#column96'];
    expect(ids).toHaveLength(parts.length);
    ids.forEach((id, i) => {
      const href = 'href="./examples/cache-matrix.html' + parts[i] + '"';
      const links = renderToStaticMarkup(createElement(QuestionGuideLink, { paper: paper2014, id }));
      expect(links).toContain(href);
      expect(reader.split('id="pg-' + guide.anchors[id] + '"')[1].split('</div>')[0]).toContain(href);
    });
    expect(reader.match(/class="pg-example"/g)).toHaveLength(4);
  });
});
