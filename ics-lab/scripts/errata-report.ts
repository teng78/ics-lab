/**
 * 闸门：校勘清单。
 *
 * 把内容里所有 ErrataItem 逐条列出，状态只允许 verified / unverified / not-applicable，
 * 并检查每条都写清了「印的是什么」「应为」「影响哪些内容」。条数必须如实，不补写。
 */

import { loadAllUnits } from '../src/content';
import { loadAllPapers } from '../src/content/papers';
import { loadReview, reviewChapters } from '../src/content/reviews';
import type { Block, ErrataItem } from '../src/content/types';

const ALLOWED = new Set(['verified', 'unverified', 'not-applicable']);

function collect(blocks: Block[], out: ErrataItem[]): void {
  for (const block of blocks) {
    if (block.kind === 'errata') out.push(...block.items);
  }
}

async function main(): Promise<void> {
  const items: { where: string; item: ErrataItem }[] = [];

  for (const unit of await loadAllUnits()) {
    const local: ErrataItem[] = [];
    collect(unit.content.blocks, local);
    for (const item of local) items.push({ where: `${unit.unitId}（${unit.bookNumber}）`, item });
  }

  for (const chapter of reviewChapters) {
    const review = await loadReview(chapter);
    if (!review) continue;
    const local: ErrataItem[] = [];
    collect(review.blocks, local);
    for (const item of local) items.push({ where: `章末复习 ch${chapter}`, item });
  }

  for (const paper of await loadAllPapers()) {
    for (const question of paper.questions) {
      for (const sub of question.subQuestions) {
        if (sub.missing) {
          items.push({
            where: `试卷 ${paper.paperId} · ${sub.subId}`,
            item: {
              id: `${sub.subId}-missing`,
              page: question.pdfPage,
              location: sub.originalNumber,
              applicable: true,
              printed: '未核实',
              corrected: '题面缺失，见试卷 gaps',
              affects: [sub.subId],
              status: 'unverified',
            },
          });
        }
      }
    }
  }

  const problems: string[] = [];
  for (const { where, item } of items) {
    if (!ALLOWED.has(item.status)) problems.push(`${where} · ${item.id}：状态「${item.status}」不合法`);
    if (!item.printed.trim()) problems.push(`${where} · ${item.id}：没有写「印的是什么」`);
    if (!item.corrected.trim()) problems.push(`${where} · ${item.id}：没有写「应为」`);
    if (item.affects.length === 0) problems.push(`${where} · ${item.id}：没有写影响范围`);
    if (item.printed.includes('未核实') && item.status === 'verified') {
      problems.push(`${where} · ${item.id}：printed 写「未核实」却标成 verified`);
    }
  }

  const byStatus = new Map<string, number>();
  for (const { item } of items) byStatus.set(item.status, (byStatus.get(item.status) ?? 0) + 1);

  console.log('=== 校勘清单 ===');
  console.log(`勘误条目 ${items.length} 条（其中试卷题面缺失 ${items.filter((i) => i.item.id.endsWith('-missing')).length} 条）`);
  for (const [status, count] of [...byStatus].sort()) console.log(`  ${status}：${count}`);
  console.log(`问题 ${problems.length}`);
  for (const line of problems) console.log(`  ✗ ${line}`);
  if (problems.length > 0) process.exitCode = 1;
}

void main();
