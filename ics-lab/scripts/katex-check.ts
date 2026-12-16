/**
 * 闸门：公式渲染。
 *
 * 用与 `src/components/Math.tsx` 完全相同的切分规则（`src/core/math/segments.ts`），
 * 把全站内容（单元、章末复习、往年卷）里的每一段 LaTeX 用 KaTeX 严格渲染一遍，
 * 任何一条渲染失败都算问题。
 */

import katex from 'katex';
import { loadAllUnits } from '../src/content';
import { loadAllPapers } from '../src/content/papers';
import { loadReview, reviewChapters } from '../src/content/reviews';
import { splitMathSegments } from '../src/core/math/segments';
import type { Block } from '../src/content/types';

interface TexItem {
  where: string;
  tex: string;
  display: boolean;
}

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
    return out;
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value as Record<string, unknown>)) collectStrings(item, out);
  }
  return out;
}

function inlineItems(where: string, root: unknown): TexItem[] {
  const items: TexItem[] = [];
  for (const text of collectStrings(root)) {
    for (const segment of splitMathSegments(text)) {
      if (segment.kind === 'math') items.push({ where, tex: segment.value, display: segment.display });
    }
  }
  return items;
}

function formulaItems(where: string, blocks: Block[]): TexItem[] {
  const items: TexItem[] = [];
  for (const block of blocks) {
    if (block.kind === 'formula') items.push({ where: `${where} · formula`, tex: block.tex, display: true });
  }
  return items;
}

async function main(): Promise<void> {
  const items: TexItem[] = [];

  const units = await loadAllUnits();
  for (const unit of units) {
    const where = `${unit.unitId}（${unit.bookNumber} ${unit.title}）`;
    items.push(...inlineItems(where, unit.content));
    items.push(...formulaItems(where, unit.content.blocks));
  }

  for (const chapter of reviewChapters) {
    const review = await loadReview(chapter);
    if (!review) continue;
    const where = `章末复习 ch${chapter}`;
    items.push(...inlineItems(where, review));
    items.push(...formulaItems(where, review.blocks));
  }

  const papers = await loadAllPapers();
  for (const paper of papers) {
    items.push(...inlineItems(`试卷 ${paper.paperId}`, paper));
  }

  const problems: string[] = [];
  for (const item of items) {
    try {
      katex.renderToString(item.tex, { displayMode: item.display, throwOnError: true, strict: 'ignore' });
    } catch (error) {
      problems.push(`${item.where}：${item.tex} → ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  console.log(`公式片段总数：${items.length}`);
  console.log(`渲染失败：${problems.length}`);
  for (const problem of problems) console.log(`  ✗ ${problem}`);
  if (problems.length > 0) process.exitCode = 1;
}

void main();
