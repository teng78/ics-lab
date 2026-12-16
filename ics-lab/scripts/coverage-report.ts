/**
 * 闸门：逐节覆盖。
 *
 * 判定「问题 0 / 提示 0」才算通过。抓的是：
 *   - 缺考点速览（首块不是 tone:'tip' 且标题含「考点速览」的 callout）
 *   - 开场不是具体问题
 *   - 缺定义 / 互动 / 例题 / 练习 / 卡片
 *   - 互动 kind 未注册（会渲染成「尚未实现」）
 *   - 坏引用：requires、examFocus.refs、试卷 unitLinks / points 指向不存在的单元或题目
 *   - 已发布但没写内容的单元
 *   - 试卷数量、结构、解析完整性
 *
 * 豁免：必须显式写在这里，并在报告里可见。当前没有任何豁免。
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadAllUnits, manifest, unitsMissingContent } from '../src/content';
import { expectedPaperCount, loadAllPapers, paperIds } from '../src/content/papers';
import { loadReview, reviewChapters } from '../src/content/reviews';
import type { Paper, Unit } from '../src/content/types';

const problems: string[] = [];
const hints: string[] = [];
const stats: string[] = [];

function problem(message: string): void {
  problems.push(message);
}

function hint(message: string): void {
  hints.push(message);
}

function registeredLabKinds(): Set<string> {
  const path = fileURLToPath(new URL('../src/labs/algoRegistry.ts', import.meta.url));
  const source = readFileSync(path, 'utf8');
  const block = source.match(/const registry[^=]*=\s*\{([\s\S]*?)\n\};/);
  const kinds = new Set<string>();
  if (block) {
    for (const match of block[1].matchAll(/['"]([^'"]+)['"]\s*:/g)) kinds.add(match[1]);
  }
  return kinds;
}

function checkUnit(unit: Unit, kinds: Set<string>, paperIndex: Map<string, Set<string>>): void {
  const label = `${unit.unitId}（${unit.bookNumber} ${unit.title}）`;
  const blocks = unit.content.blocks;
  const first = blocks[0];

  if (!first || first.kind !== 'callout' || first.tone !== 'tip' || !first.title.includes('考点速览')) {
    problem(`${label}：首块不是「考点速览」callout`);
  } else if (!first.items || first.items.length < 3) {
    problem(`${label}：考点速览少于 3 条`);
  }

  if (unit.content.contentVersion === 0) {
    problem(`${label}：contentVersion 仍为 0（脚手架骨架未填内容）`);
  }

  const opening = unit.content.opening.trim();
  if (!opening) problem(`${label}：缺少开场问题`);
  else if (opening.startsWith('本节介绍') || opening.startsWith('本节将')) problem(`${label}：开场是「本节介绍…」式套话`);

  const definitions = blocks.filter((b) => b.kind === 'definition').length;
  if (definitions < 1) problem(`${label}：缺少定义块`);

  if (unit.labs.length < 1) problem(`${label}：缺少互动实验`);
  for (const lab of unit.labs) {
    if (!kinds.has(lab.kind)) problem(`${label}：实验 ${lab.id} 的 kind「${lab.kind}」未注册，会渲染成「尚未实现」`);
    if (!lab.question.trim()) problem(`${label}：实验 ${lab.id} 没有 question`);
  }

  const examples = blocks.filter((b) => b.kind === 'example').length;
  if (examples < 1) problem(`${label}：缺少完整例题`);

  if (unit.exercises.length < 3) problem(`${label}：原创练习只有 ${unit.exercises.length} 道（要求 ≥3）`);
  if (unit.exercises.length >= 3 && unit.exercises.every((e) => e.level === 1)) {
    hint(`${label}：练习全是难度 1，缺少手算 / 迁移题`);
  }
  for (const exercise of unit.exercises) {
    if (exercise.source.tag !== 'original') problem(`${label}：练习 ${exercise.id} 的来源不是 original`);
    if (exercise.hints.length < 1) problem(`${label}：练习 ${exercise.id} 没有提示`);
    if (exercise.solution.length < 1) problem(`${label}：练习 ${exercise.id} 没有解答`);
    if (exercise.replay && !unit.labs.some((l) => l.id === exercise.replay?.labId)) {
      problem(`${label}：练习 ${exercise.id} 的 replay.labId「${exercise.replay.labId}」在本单元找不到`);
    }
  }

  if (unit.cards.length < 3) problem(`${label}：复习卡只有 ${unit.cards.length} 张（要求 ≥3）`);

  for (const req of unit.requires) {
    if (!manifest.unitById[req]) problem(`${label}：先修 ${req} 不在发布清单里`);
  }

  for (const block of blocks) {
    if (block.kind !== 'examFocus') continue;
    for (const ref of block.refs) {
      const paperId = ref.split('-Q')[0];
      const targets = paperIndex.get(paperId);
      if (!targets) problem(`${label}：真题回链 ${ref} 指向不存在的试卷 ${paperId}`);
      else if (!targets.has(ref)) problem(`${label}：真题回链 ${ref} 在试卷 ${paperId} 里找不到对应题目或小问`);
    }
  }
}

function checkPaper(paper: Paper): void {
  const label = `试卷 ${paper.paperId}`;
  if (paper.questions.length === 0) problem(`${label}：没有任何题目`);
  const seen = new Set<string>();
  for (const question of paper.questions) {
    if (seen.has(question.questionId)) problem(`${label}：questionId ${question.questionId} 重复`);
    seen.add(question.questionId);
    if (question.subQuestions.length === 0) problem(`${label}：题目 ${question.questionId} 没有小问`);
    if (!question.summary.trim()) problem(`${label}：题目 ${question.questionId} 缺少本题小结`);
    for (const id of question.unitLinks) {
      if (!manifest.unitById[id]) problem(`${label}：题目 ${question.questionId} 的 unitLinks 指向不存在的单元 ${id}`);
    }
    for (const sub of question.subQuestions) {
      if (sub.analysis.length === 0) problem(`${label}：小问 ${sub.subId} 没有推导步骤`);
      if (!sub.answer.value.trim()) problem(`${label}：小问 ${sub.subId} 没有答案`);
      if (sub.points.length === 0) problem(`${label}：小问 ${sub.subId} 没有考点映射`);
      for (const point of sub.points) {
        if (!manifest.unitById[point.unitId]) {
          problem(`${label}：小问 ${sub.subId} 的考点 ${point.unitId} 不在发布清单里`);
        }
      }
      if (sub.missing && !paper.gaps.some((g) => g.includes(sub.subId) || g.includes(sub.originalNumber))) {
        problem(`${label}：小问 ${sub.subId} 标了 missing，但试卷 gaps 里没有对应条目`);
      }
    }
  }
  if (paper.dataStatus !== 'complete' && paper.limitations.length === 0) {
    problem(`${label}：dataStatus 为 ${paper.dataStatus} 但没有写资料局限`);
  }
}

async function main(): Promise<void> {
  const kinds = registeredLabKinds();
  const units = await loadAllUnits();
  const papers = await loadAllPapers();

  const paperIndex = new Map<string, Set<string>>();
  for (const paper of papers) {
    const targets = new Set<string>();
    for (const question of paper.questions) {
      targets.add(question.questionId);
      for (const sub of question.subQuestions) targets.add(sub.subId);
    }
    paperIndex.set(paper.paperId, targets);
  }

  for (const unit of units) checkUnit(unit, kinds, paperIndex);

  const missing = unitsMissingContent();
  if (missing.length > 0) {
    problem(`已发布但没有内容的单元 ${missing.length} 个：${missing.join('、')}`);
  }

  if (paperIds.length !== expectedPaperCount) {
    problem(`试卷数据文件 ${paperIds.length} 个，发布配置要求 ${expectedPaperCount} 个`);
  }
  for (const paper of papers) checkPaper(paper);

  const reviews = [];
  for (const chapter of reviewChapters) {
    const review = await loadReview(chapter);
    if (!review) continue;
    reviews.push(review);
    const hasCheat = review.blocks.some((b) => b.kind === 'cheatsheet');
    if (!hasCheat) problem(`章末复习 ch${chapter}：缺少速查表`);
  }
  const chaptersWithReview = new Set(reviews.map((r) => r.chapter));
  for (const chapter of manifest.chapters) {
    if (!chaptersWithReview.has(chapter.number)) problem(`第 ${chapter.number} 章没有章末复习`);
  }

  const exerciseTotal = units.reduce((sum, u) => sum + u.exercises.length, 0);
  const cardTotal = units.reduce((sum, u) => sum + u.cards.length, 0);
  const labTotal = units.reduce((sum, u) => sum + u.labs.length, 0);
  const subTotal = papers.reduce((sum, p) => sum + p.questions.reduce((s, q) => s + q.subQuestions.length, 0), 0);

  stats.push(`已写单元 ${units.length} / ${manifest.counts.units}`);
  stats.push(`原创练习 ${exerciseTotal} 道 · 复习卡 ${cardTotal} 张 · 互动 ${labTotal} 个`);
  stats.push(`已注册实验 kind：${[...kinds].sort().join('、') || '（无）'}`);
  stats.push(`试卷 ${papers.length} 套 · 题目 ${papers.reduce((s, p) => s + p.questions.length, 0)} 道 · 小问 ${subTotal} 个`);
  stats.push(`章末复习 ${reviews.length} / ${manifest.counts.chapters} 章`);
  stats.push('统计（不计入问题 / 提示）：定理块与算法块只在教材确有定理 / 算法的单元出现，本闸门不强制。');

  console.log('=== 覆盖报告 ===');
  for (const line of stats) console.log(line);
  console.log(`问题 ${problems.length} · 提示 ${hints.length}`);
  for (const line of problems) console.log(`  ✗ ${line}`);
  for (const line of hints) console.log(`  ! ${line}`);
  if (problems.length > 0 || hints.length > 0) process.exitCode = 1;
}

void main();
