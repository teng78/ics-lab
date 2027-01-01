import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildGuide } from '../src/components/PaperGuideDocument';
import { loadAllPapers, paperGuideHref } from '../src/content/papers';
import paper2013 from '../src/content/papers/data/pp-2013ji';
import paper2014 from '../src/content/papers/data/pp-2014ji';
import paper2015 from '../src/content/papers/data/pp-2015ji';
import paper2017 from '../src/content/papers/data/pp-2017ji';
import paper2018 from '../src/content/papers/data/pp-2018ji';
import paper2021 from '../src/content/papers/data/pp-2021';
import { searchPapers } from '../src/content/search';

const cases = [
  {
    year: '2013', paper: paper2013, term: '2014—2015 学年第 1 学期', topic: 'sum=-96',
    tables: 24, code: 25, anchors: 23, sections: [
      'top', 'source', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'q13', 'book',
    ],
    subLinks: [
      ['Q4-1', 'stack'], ['Q6-5', 'answer6'], ['Q7-1', 'layout'],
      ['Q8-2', 'groups'], ['Q9-1', 'symtab'], ['Q12-1', 'answer12'],
    ],
  },
  {
    year: '2014', paper: paper2014, term: '2015—2016 学年第 1 学期', topic: '0x080496E0',
    tables: 44, code: 33, anchors: 35,
    sections: ['top', 'solutions', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'book'],
    subLinks: paper2014.questions.flatMap((q, index) => q.subQuestions.map((_, i) => [
      'Q' + (index + 1) + '-' + (i + 1),
      'q' + (index + 1) + (index === 6 ? 'abc'[i] : i + 1),
    ])),
  },
  {
    year: '2015', paper: paper2015, term: '2016—2017 学年第 1 学期', topic: 'i_max',
    tables: 24, code: 31, anchors: 20, sections: [
      'top', 'source', 'asm', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'practice', 'book',
    ],
    subLinks: [['Q6-1', 'stack'], ['Q9-3', 'bonus'], ['Q10-4', 'blocks']],
  },
  {
    year: '2017', paper: paper2017, term: null, topic: 'bubsort',
    tables: 31, code: 43, anchors: 18,
    sections: ['top', 'solutions', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'book'],
    subLinks: paper2017.questions.flatMap(q => q.subQuestions.map(sub => {
      const id = sub.subId.slice('pp-2017ji-'.length);
      const named: Record<string, string> = { 'Q3-5': 'paging', 'Q9-3': 'arrayblocks', 'Q9-5': 'stackaddr', 'Q9-7': 'hit' };
      return [id, named[id] ?? id.toLowerCase()];
    })),
  },
  {
    year: '2018', paper: paper2018, term: '2019—2020 学年第 1 学期', topic: 'IA-32 + Linux',
    tables: 26, code: 30, anchors: 24, sections: [
      'answers', 'program', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'choices', 'review',
    ],
    subLinks: paper2018.questions[9].subQuestions.map((_, i) => ['Q10-' + (i + 1), 'm' + (i + 1)]),
  },
  {
    year: '2021', paper: paper2021, term: '2021—2022 学年第 1 学期', topic: 'getbyte',
    tables: 31, code: 42, anchors: 16,
    sections: ['top', 'solutions', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'asm'],
    subLinks: paper2021.questions.flatMap(q => q.subQuestions.map(sub => {
      const id = sub.subId.slice('pp-2021-'.length);
      const named: Record<string, string> = {
        'Q1-1': 'a1', 'Q5-1': 'a5', 'Q6-2': 'crosspage', 'Q6-3': 'cachebits',
        'Q6-4': 'lru', 'Q6-5': 'translation', 'Q7-1': 'a7',
      };
      return [id, named[id] ?? id.toLowerCase()];
    })),
  },
];

describe.each(cases)('$year 逐题精讲', ({ paper, year, term, topic, ...expected }) => {
  const { paperId } = paper;
  const guide = paper.guide!;
  const source = readFileSync(resolve('public', guide.file), 'utf8');

  it('学期、卷别与原题匹配，检索年份和文件名只得到对应的精讲', async () => {
    const papers = await loadAllPapers();
    if (year === '2021') {
      expect(paper.subtitle).toContain('2021 年 12 月');
      expect(paper.subtitle).toContain(term);
      expect(paper.title).toContain('A 卷');
      expect(guide.filename).toBe('2021年计算机系统基础期末A卷逐题详解.md');
    } else if (term) {
      expect(paper.title).toContain('A 卷');
      expect(paper.subtitle).toContain(term);
      expect(source).toContain(term);
      expect(guide.filename).toBe(year + '级计算机系统基础A卷逐题' + (['2013', '2014'].includes(year) ? '详解' : '精讲') + '.md');
    } else {
      expect(paper.subtitle).toContain('卷别留空');
      expect(paper.sourceFile).toBe('2017级试题答案.pdf');
      expect(guide.filename).toBe('2017级计算机系统基础逐题详解.md');
    }
    if (year !== '2021') expect(paper.subtitle).toContain(['2014','2017'].includes(year) ? year + ' 级资料（按文件名）' : '年级 ' + year);
    expect(guide.file).toBe('./papers/' + paperId + '-guide.md');
    expect(source).toContain(topic);
    const queries = year === '2021' ? ['2021期末答案', '2021年期末A卷', 'getbyte', 'st_head']
      : [year + ' 级精讲', term ? year + '级A卷' : year + '级详解'];
    for (const query of [...queries, guide.filename]) {
      const results = searchPapers(papers, query).filter(hit => hit.href.endsWith('/guide'));
      expect(results.map(hit => [hit.href, hit.title])).toEqual([[paperGuideHref(paperId), guide.title]]);
    }
    expect(searchPapers(papers, '逐题精讲').some(hit => hit.href === paperGuideHref(paperId))).toBe(true);
  });

  it('按原卷题号双向定位，保留原文全部锚点、表格和代码', () => {
    const doc = buildGuide(source, paperId, guide);
    const html = renderToStaticMarkup(doc.content);
    expect(doc.sections.map(s => s.id)).toEqual(expected.sections);
    const main = paper.questions.map((q, i) => [q.questionId, year === '2018' && i === 9 ? 'choices' : 'q' + (i + 1)]);
    const subs = expected.subLinks.map(([id, anchor]) => [paperId + '-' + id, anchor]);
    const subIds = paper.questions.flatMap(q => q.subQuestions.map(s => s.subId));
    for (const [id] of subs) expect(subIds).toContain(id);
    expect(guide.anchors).toEqual(Object.fromEntries([...main, ...subs]));
    const anchors = Array.from(source.matchAll(/<a id="([\w-]+)"><\/a>/g), m => m[1]);
    expect(anchors).toHaveLength(expected.anchors);
    for (const anchor of [...anchors, ...Object.values(guide.blockAnchors ?? {})]) expect(html.split('id="pg-' + anchor + '"')).toHaveLength(2);
    for (const link of source.matchAll(/\]\(#([\w-]+)\)/g)) {
      expect(anchors).toContain(link[1]);
      expect(html).toContain('href="' + paperGuideHref(paperId, link[1]) + '"');
    }
    for (const [id, anchor] of Object.entries(guide.anchors)) {
      const heading = html.split('id="pg-' + anchor + '"')[1].split('</div>')[0];
      expect(heading).toContain('href="#/papers/' + paperId + '?q=' + id + '"');
    }
    expect(html.match(/<table /g)).toHaveLength(expected.tables);
    expect(html.match(/<pre /g)).toHaveLength(expected.code);
    if (year === '2021') {
      expect(html).toContain('struct Record');
      expect(html.match(/<h4>/g)).toHaveLength(8);
    } else expect(html).toContain('&lt;stdio.h&gt;');
    expect(html).not.toContain('&lt;a id=');
  });
});

it('2013 级保留答案表、两道长答和图表的原始顺序，详解与精讲都可检索', async () => {
  const { paperId, guide } = paper2013;
  const source = readFileSync(resolve('public', guide!.file), 'utf8');
  const doc = buildGuide(source, paperId, guide!);
  const html = renderToStaticMarkup(doc.content);
  expect(html).not.toContain('&lt;span');
  expect(html).toMatch(/>题号<\/th>.*>分值<\/th>.*>最终答案<\/th>/);
  expect(html).toContain('id="pg-stack"');
  expect(html).toMatch(/id="pg-stack"[^]*?<\/div><pre /);
  expect(html).toMatch(/id="pg-symtab"[^]*?<\/div><div class="table-scroll">/);
  const front = html.split('id="pg-source"')[0];
  for (let i = 1; i <= 13; i++) expect(front).toContain('href="' + paperGuideHref(paperId, 'q' + i) + '"');
  for (const n of [6, 12]) expect(front).toContain('id="pg-answer' + n + '"');
  const papers = await loadAllPapers();
  for (const term of ['2013级详解', 'sum 精讲', 'sum=-96', '2015年1月A卷']) {
    const hits = searchPapers(papers, term).filter(hit => hit.href.endsWith('/guide'));
    expect(hits.map(hit => hit.href)).toEqual([paperGuideHref(paperId)]);
  }
});

it('2014 级保留两个第 3 问，答案区可到全部小问，独立图表也能回原题', async () => {
  const { paperId, guide, questions, sourceFile } = paper2014;
  expect(sourceFile).toBe('2014级试题答案.pdf');
  expect(questions[1].subQuestions.slice(2, 4).map(q => q.originalNumber))
    .toEqual(['二、3', '二、3（卷面第二个「3」）']);
  const source = readFileSync(resolve('public', guide!.file), 'utf8');
  const html = renderToStaticMarkup(buildGuide(source, paperId, guide!).content);
  expect(html).not.toContain('&lt;span');
  expect(html.match(/class="pg-origin"/g)).toHaveLength(33);
  const front = html.split('id="pg-solutions"')[0];
  expect(Object.keys(guide!.anchors)).toHaveLength(30);
  for (const anchor of Object.values(guide!.anchors)) {
    expect(front).toContain('href="' + paperGuideHref(paperId, anchor) + '"');
  }
  for (const [anchor, question] of [['addasm', 'Q2'], ['stack', 'Q2-3'], ['relfields', 'Q3-2']]) {
    const heading = html.split('id="pg-' + anchor + '"')[1].split('</div>')[0];
    expect(heading).toContain('href="#/papers/pp-2014ji?q=pp-2014ji-' + question + '"');
  }
  const papers = await loadAllPapers();
  for (const query of ['2014级详解', '2014精讲', 'add 栈帧', 'guess 重定位', 'sum2_matrix']) {
    const hits = searchPapers(papers, query).filter(hit => hit.href.endsWith('/guide'));
    expect(hits.map(hit => hit.href)).toEqual([paperGuideHref(paperId)]);
  }
});

it('2017 级保留原卷卷别和答案顺序，全部小问可定位，额外的程序和简答入口也能回原题', async () => {
  const { paperId, guide } = paper2017;
  const source = readFileSync(resolve('public', guide!.file), 'utf8');
  const html = renderToStaticMarkup(buildGuide(source, paperId, guide!).content);
  expect(Object.keys(guide!.anchors)).toHaveLength(43);
  expect(html.match(/class="pg-origin"/g)).toHaveLength(45);
  const front = html.split('id="pg-solutions"')[0];
  for (let i = 1; i <= 10; i++) expect(front).toContain('href="' + paperGuideHref(paperId, 'q' + i) + '"');
  for (const [anchor, q] of [['ans10', 'Q10-2'], ['source', 'Q1']]) {
    expect(html.split('id="pg-' + anchor + '"')[1].split('</div>')[0]).toContain('href="#/papers/pp-2017ji?q=pp-2017ji-' + q + '"');
  }
  for (const [id, text] of [['q3-4','再看块'], ['q5-3','−164'], ['q7-5','bubsort 的装载段'], ['q8-2','指令条数增加'], ['q9-2','2048 B']]) {
    expect(html.split('id="pg-' + id + '"')[1].split('<div class="pg-heading')[0]).toContain(text);
  }
  const papers = await loadAllPapers();
  for (const query of ['2017级详解', '2017级逐题精讲', 'rec_idx', 'bubsort', '冒泡排序']) {
    const hits = searchPapers(papers, query).filter(hit => hit.href.endsWith('/guide'));
    expect(hits.map(hit => hit.href)).toEqual([paperGuideHref(paperId)]);
  }
});

it('拒绝错误的试卷内容，不把 HTML 或不安全的链接当成可执行代码', () => {
  const { paperId } = paper2018;
  const guide = paper2018.guide!;
  expect(() => buildGuide('# 其他试卷', paperId, guide)).toThrow('精讲标题与试卷不符');
  const doc = buildGuide('# ' + guide.title + '\n\n<script>bad()</script>\n\n[文字](javascript:bad)\n\n[引用](https://example.org)', paperId, guide);
  const html = renderToStaticMarkup(doc.content);
  expect(html).not.toContain('<script');
  expect(html).not.toContain('javascript:');
  expect(html).toContain('文字');
  expect(html).toContain('rel="noopener noreferrer"');
});
