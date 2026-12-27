/**
 * 由真实数据生成交付文档（不手写数字）：
 *   docs/coverage.md         逐节覆盖表
 *   docs/paper-points.md     考点统计（历史覆盖，不是预测）
 *   docs/papers-checklist.md 逐卷清单
 *
 * 用法：npx vite-node scripts/docs-report.ts
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isStarred, loadAllUnits, manifest, unitsInOrder } from '../src/content';
import { loadAllPapers } from '../src/content/papers';

const docsDir = fileURLToPath(new URL('../docs/', import.meta.url));
mkdirSync(docsDir, { recursive: true });

const units = await loadAllUnits();
const papers = await loadAllPapers();
const unitById = new Map(units.map((u) => [u.unitId, u]));

/* ------------------------------ 考点统计 ------------------------------ */

interface PointStat {
  papers: Set<string>;
  subs: number;
  score: number;
  scoreKnown: boolean;
  hits: string[];
}

const pointStats = new Map<string, PointStat>();
for (const paper of papers) {
  for (const question of paper.questions) {
    for (const sub of question.subQuestions) {
      for (const point of sub.points) {
        const stat = pointStats.get(point.unitId) ?? {
          papers: new Set<string>(),
          subs: 0,
          score: 0,
          scoreKnown: true,
          hits: [],
        };
        stat.papers.add(paper.paperId);
        stat.subs += 1;
        if (typeof sub.score === 'number') stat.score += sub.score;
        else if (typeof question.score === 'number' && question.subQuestions.length === 1) stat.score += question.score;
        else stat.scoreKnown = false;
        stat.hits.push(`${paper.title} · ${question.originalNumber}（${sub.subId}）`);
        pointStats.set(point.unitId, stat);
      }
    }
  }
}

/* ------------------------------ 覆盖表 ------------------------------ */

const coverage: string[] = [];
coverage.push('# 逐节覆盖表（自动生成）');
coverage.push('');
coverage.push(
  `共 ${manifest.counts.chapters} 章、${manifest.counts.sections} 节。已完成 ${units.length} / ${unitsInOrder.length} 个单元，含 ${units.filter(isStarred).length} 个星标单元。` +
    `原创练习 ${units.reduce((s, u) => s + u.exercises.length, 0)} 道 · ` +
    `复习卡 ${units.reduce((s, u) => s + u.cards.length, 0)} 张 · ` +
    `互动 ${units.reduce((s, u) => s + u.labs.length, 0)} 个。`,
);
coverage.push('');

coverage.push('★ 表示本小节或所属节有教材星标。页码是电子版第一份正文的范围。相邻小节可以共用一页。点击节号打开在线讲义。');
coverage.push('');

for (const chapter of manifest.chapters) {
  coverage.push(`## 第 ${chapter.number} 章 ${chapter.title}`);
  coverage.push('');
  coverage.push('| unitId | 节号 | 标题 | 教材页 | 内容 | 练习 | 卡片 | 实验 kind | 真题回链 |');
  coverage.push('| --- | --- | --- | --- | --- | ---: | ---: | --- | ---: |');
  for (const meta of unitsInOrder) {
    if (meta.chapter !== chapter.number) continue;
    const unit = unitById.get(meta.unitId);
    const refs = unit
      ? unit.content.blocks.reduce((s, b) => (b.kind === 'examFocus' ? s + b.refs.length : s), 0)
      : 0;
    coverage.push(
      `| \`${meta.unitId}\` | [${meta.bookNumber}](https://teng78.github.io/ics-lab/#/unit/${meta.unitId}) | ${isStarred(meta)?'★ ':''}${meta.title} | p${meta.pages.join('–')} | ` +
        `${unit ? '已写' : '**未写**'} | ${unit?.exercises.length ?? 0} | ${unit?.cards.length ?? 0} | ` +
        `${unit ? unit.labs.map((l) => `\`${l.kind}\``).join('、') || '—' : '—'} | ${refs} |`,
    );
  }
  coverage.push('');
}
writeFileSync(`${docsDir}coverage.md`, coverage.join('\n'), 'utf8');

/* ------------------------------ 考点统计 ------------------------------ */

const points: string[] = [];
points.push('# 考点统计（自动生成）');
points.push('');
points.push('> 这是**历史覆盖统计**：某节在已收录的往年卷里被考到过几次、出现在哪几套卷的哪一题。');
points.push('> 它不是对下次考试的预测，也不代表考频。');
points.push('');
points.push(`试卷 ${papers.length} 套 · 题目 ${papers.reduce((s, p) => s + p.questions.length, 0)} 道 · ` +
  `小问 ${papers.reduce((s, p) => s + p.questions.reduce((n, q) => n + q.subQuestions.length, 0), 0)} 个。`);
points.push('');
points.push('| unitId | 节号 | 标题 | 涉及卷数 | 小问数 | 分值合计 | 出现位置 |');
points.push('| --- | --- | --- | ---: | ---: | ---: | --- |');

const sorted = [...pointStats.entries()].sort((a, b) => b[1].subs - a[1].subs || a[0].localeCompare(b[0]));
for (const [unitId, stat] of sorted) {
  const meta = manifest.unitById[unitId];
  points.push(
    `| \`${unitId}\` | ${meta?.bookNumber ?? '—'} | ${meta?.title ?? '（不在发布清单）'} | ${stat.papers.size} | ${stat.subs} | ` +
      `${stat.scoreKnown ? stat.score : '部分未标'} | ${stat.hits.join('；')} |`,
  );
}
points.push('');
writeFileSync(`${docsDir}paper-points.md`, points.join('\n'), 'utf8');

/* ------------------------------ 逐卷清单 ------------------------------ */

const checklist: string[] = [];
checklist.push('# 逐卷清单（自动生成）');
checklist.push('');
for (const paper of papers) {
  checklist.push(`## ${paper.title}`);
  checklist.push('');
  checklist.push(`- paperId：\`${paper.paperId}\` · 资料状态：${paper.dataStatus} · 页数：${paper.pages} · 总分：${paper.totalScore ?? '未核实'}`);
  if (paper.limitations.length > 0) {
    checklist.push(`- 资料局限：${paper.limitations.join('；')}`);
  }
  if (paper.gaps.length > 0) {
    checklist.push(`- 题面缺失 / 未核实：${paper.gaps.join('；')}`);
  }
  checklist.push('');
  checklist.push('| 题号 | 题型 | 小问数 | 分值 | 考点单元 | 本题小结 |');
  checklist.push('| --- | --- | ---: | ---: | --- | --- |');
  for (const question of paper.questions) {
    const units = question.subQuestions.flatMap((s) => s.points.map((p) => p.unitId));
    const unique = [...new Set(units)];
    checklist.push(
      `| ${question.originalNumber} | ${question.kind} | ${question.subQuestions.length} | ` +
        `${question.score ?? '未标'} | ${unique.map((u) => `\`${u}\``).join('、') || '—'} | ` +
        `${question.summary ? '已写' : '**缺**'} |`,
    );
  }
  checklist.push('');
}
writeFileSync(`${docsDir}papers-checklist.md`, checklist.join('\n'), 'utf8');

console.log(`已生成：docs/coverage.md · docs/paper-points.md · docs/papers-checklist.md`);
console.log(`单元 ${units.length}/${unitsInOrder.length} · 试卷 ${papers.length} 套 · 考点条目 ${pointStats.size} 个`);
