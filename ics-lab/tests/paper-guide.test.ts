import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildGuide } from '../src/components/PaperGuideDocument';
import { loadAllPapers, paperGuideHref } from '../src/content/papers';
import paper from '../src/content/papers/data/pp-2018ji';
import { searchPapers } from '../src/content/search';

const { paperId } = paper;
const guide = paper.guide!;
const source = readFileSync(resolve('public', guide.file), 'utf8');

describe('2018 级 A 卷逐题精讲', () => {
  it('与 2019—2020 学年第 1 学期原题匹配，检索年级和文件名都能打开精讲', async () => {
    const papers = await loadAllPapers();
    expect(paper.title).toContain('A 卷');
    expect(paper.subtitle).toContain('2019—2020 学年第 1 学期 · 年级 2018');
    expect(guide.filename).toBe('2018级计算机系统基础A卷逐题精讲.md');
    expect(source).toContain('2019—2020 学年第 1 学期 · IA-32 + Linux');
    for (const term of ['2018 级精讲', '2018级A卷', '逐题精讲', guide.filename]) {
      const results = searchPapers(papers, term).filter(hit => hit.href === paperGuideHref(paperId));
      expect(results.map(hit => hit.title)).toEqual([guide.title]);
    }
  });

  it('十道大题和十道选择小题的链接双向对应，保留原文全部锚点和表格', () => {
    const doc = buildGuide(source, paperId, guide);
    const html = renderToStaticMarkup(doc.content);
    const ids = paper.questions.map(q => q.questionId).concat(paper.questions[9].subQuestions.map(s => s.subId));
    expect(Object.keys(guide.anchors)).toEqual(ids);
    expect(ids).toHaveLength(20);
    expect(doc.sections.map(s => s.id)).toEqual([
      'answers', 'program', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'choices', 'review',
    ]);
    const anchors = Array.from(source.matchAll(/<a id="([\w-]+)"><\/a>/g), m => m[1]);
    expect(anchors).toHaveLength(24);
    for (const anchor of anchors) expect(html.split('id="pg-' + anchor + '"')).toHaveLength(2);
    for (const link of source.matchAll(/\]\(#([\w-]+)\)/g)) {
      expect(anchors).toContain(link[1]);
      expect(html).toContain('href="' + paperGuideHref(paperId, link[1]) + '"');
    }
    for (const [id, anchor] of Object.entries(guide.anchors)) {
      const heading = html.split('id="pg-' + anchor + '"')[1].split('</div>')[0];
      expect(heading).toContain('href="#/papers/' + paperId + '?q=' + id + '"');
    }
    expect(html.match(/<table /g)).toHaveLength(26);
    expect(html.match(/<pre /g)).toHaveLength(30);
    expect(html).toContain('&lt;stdio.h&gt;');
    expect(html).not.toContain('&lt;a id=');
  });

  it('拒绝错误的试卷内容，不把 HTML 或不安全的链接当成可执行代码', () => {
    expect(() => buildGuide('# 其他试卷', paperId, guide)).toThrow('精讲标题与试卷不符');
    const doc = buildGuide('# ' + guide.title + '\n\n<script>bad()</script>\n\n[文字](javascript:bad)\n\n[引用](https://example.org)', paperId, guide);
    const html = renderToStaticMarkup(doc.content);
    expect(html).not.toContain('<script');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('文字');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
