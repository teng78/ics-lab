import type { Block } from './types';

export function blockAnchor(block: Block, index: number): string {
  switch (block.kind) {
    case 'exercise': return block.exercise.id;
    case 'lab': return block.lab.id;
    case 'figure':
    case 'example':
    case 'theorem':
    case 'algorithm':
    case 'definition': return block.id;
    case 'heading': if (block.anchor) return block.anchor;
  }
  return 'section-' + (index + 1);
}

export const blockNames: Record<Block['kind'], string> = {
  callout:'要点', definition:'定义', theorem:'定理', algorithm:'算法', example:'例题',
  p:'正文', heading:'小节', list:'要点', lab:'互动实验', exercise:'随堂练习', cards:'复习卡',
  errata:'勘误', examFocus:'考法与易错点', cheatsheet:'速查表', table:'表格', formula:'公式', figure:'图解', code:'代码',
};
