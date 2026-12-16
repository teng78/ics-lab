/**
 * 把已解析的发布清单导出成给子代理看的清单（写到 materials/notes/UNITS.md，materials 不进版本库）。
 * 用法：npx vite-node scripts/dump-units.ts
 */

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { manifest, unitsInOrder } from '../src/content';

const out = fileURLToPath(new URL('../../materials/notes/UNITS.md', import.meta.url));

const lines: string[] = [];
lines.push('# 已发布单元清单（自动生成，勿手改）');
lines.push('');
lines.push(`共 ${manifest.counts.units} 个单元、${manifest.counts.chapters} 章。`);
lines.push('');
lines.push('每行：`unitId` | 教材节号 | 标题 | PDF 起始页 | 所属章');
lines.push('');

for (const chapter of manifest.chapters) {
  lines.push(`## 第 ${chapter.number} 章 ${chapter.title}`);
  lines.push('');
  for (const unit of unitsInOrder) {
    if (unit.chapter !== chapter.number) continue;
    lines.push(
      `- \`${unit.unitId}\` | ${unit.bookNumber} | ${unit.title} | p${unit.page} | ch${chapter.number}`,
    );
  }
  lines.push('');
}

writeFileSync(out, lines.join('\n'), 'utf8');
console.log(`已写出 ${out}（${unitsInOrder.length} 个单元）`);
