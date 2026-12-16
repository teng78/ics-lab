/**
 * 脚手架：为一个已发布单元生成内容文件骨架。
 *
 * 用法：npx vite-node scripts/scaffold-unit.ts <教材节号> [--kind <lab kind>]
 * 例：  npx vite-node scripts/scaffold-unit.ts 3.2.4 --kind x86-stepper
 *
 * 生成的骨架 `contentVersion: 0`，覆盖闸门会把它判为问题，必须填完才能过闸门。
 */

import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { manifest, unitsInOrder } from '../src/content';

const DEFAULT_KIND: Record<number, string> = {
  1: 'vn-stepper',
  2: 'bit-inspector',
  3: 'x86-stepper',
  4: 'call-stack',
  5: 'elf-viewer',
  6: 'cache-sim',
  7: 'paging',
  8: 'context-switch',
  9: 'io-buffer',
};

const args = process.argv.slice(2);
const bookNumber = args.find((a) => !a.startsWith('--'));
const kindFlag = args.indexOf('--kind');
const kindArg = kindFlag >= 0 ? args[kindFlag + 1] : undefined;

if (!bookNumber) {
  console.error('用法：npx vite-node scripts/scaffold-unit.ts <教材节号> [--kind <lab kind>]');
  process.exit(1);
}

const unit = unitsInOrder.find((u) => u.bookNumber === bookNumber);
if (!unit) {
  console.error(`教材节号 ${bookNumber} 不在发布清单里（已发布 ${unitsInOrder.length} 个单元）。`);
  process.exit(1);
}
if (!manifest.unitById[unit.unitId]) {
  console.error(`单元 ${unit.unitId} 不在发布清单里。`);
  process.exit(1);
}

const target = fileURLToPath(new URL(`../src/content/units/${unit.unitId}.ts`, import.meta.url));
if (existsSync(target)) {
  console.error(`已存在：${target}（不覆盖）`);
  process.exit(1);
}

const kind = kindArg ?? DEFAULT_KIND[unit.chapter] ?? 'x86-stepper';
const prefix = unit.unitId;

const source = `import type { UnitContent } from '../types';

const content: UnitContent = {
  unitId: '${unit.unitId}',
  contentVersion: 0,
  opening: 'TODO：写一个具体问题（本节最容易被问住的那一个）',
  requires: [],
  source: { tag: 'textbook', page: ${unit.page} },
  terms: [],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        'TODO：判据 1',
        'TODO：判据 2',
        'TODO：最容易错的地方',
      ],
    },
    {
      kind: 'p',
      text: 'TODO：正文（自己的语言重写，注明来源页）',
      source: { tag: 'textbook', page: ${unit.page} },
    },
    {
      kind: 'definition',
      id: '${prefix}-def-1',
      label: 'TODO：定义名',
      text: 'TODO：定义',
      source: { tag: 'textbook', page: ${unit.page} },
    },
    {
      kind: 'lab',
      lab: {
        id: '${prefix}-lab-1',
        kind: '${kind}',
        title: 'TODO：实验标题',
        question: 'TODO：让学生预测 / 操作什么',
        tasks: ['TODO：任务 1'],
        // params 必须按 materials/notes/LAB-CONTRACTS.md 里「${kind}」的契约填写
        params: {},
        notes: ['TODO：教学假设与支持范围'],
        source: { tag: 'supplement', note: '图形或数据取自教材，问句为本站自撰' },
      },
    },
    {
      kind: 'example',
      id: '${prefix}-example-1',
      label: '例',
      text: 'TODO：完整例题',
      steps: ['TODO：第 1 步'],
      source: { tag: 'textbook', page: ${unit.page} },
    },
    {
      kind: 'exercise',
      exercise: {
        id: '${prefix}-x1',
        kind: 'choice',
        level: 1,
        prompt: 'TODO：题干',
        options: [
          { label: 'A', text: 'TODO' },
          { label: 'B', text: 'TODO' },
        ],
        answer: 'A',
        hints: ['TODO：提示'],
        solution: ['TODO：解答'],
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: '${prefix}-x2',
        kind: 'numeric',
        level: 2,
        prompt: 'TODO：手算题',
        accepted: ['0'],
        hints: ['TODO：提示'],
        solution: ['TODO：解答'],
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: '${prefix}-x3',
        kind: 'choice',
        level: 3,
        prompt: 'TODO：迁移题',
        options: [
          { label: 'A', text: 'TODO' },
          { label: 'B', text: 'TODO' },
        ],
        answer: 'B',
        hints: ['TODO：提示'],
        solution: ['TODO：解答'],
        source: { tag: 'original' },
      },
    },
    {
      kind: 'cards',
      cards: [
        { id: '${prefix}-c1', front: 'TODO：正面', back: 'TODO：背面', oneLine: 'TODO：一句话', source: { tag: 'original' } },
        { id: '${prefix}-c2', front: 'TODO：正面', back: 'TODO：背面', oneLine: 'TODO：一句话', source: { tag: 'original' } },
        { id: '${prefix}-c3', front: 'TODO：正面', back: 'TODO：背面', oneLine: 'TODO：一句话', source: { tag: 'original' } },
      ],
    },
  ],
};

export default content;
`;

writeFileSync(target, source, 'utf8');
console.log(`已生成 ${target}`);
console.log(`单元 ${unit.unitId}（${unit.bookNumber} ${unit.title}，教材 p${unit.page}）`);
console.log(`默认实验 kind：${kind}（可用 --kind 覆盖）`);
console.log('下一步：填掉所有 TODO，把 contentVersion 改成 1，然后跑 npm run gates。');
