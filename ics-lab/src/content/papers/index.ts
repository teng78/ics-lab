/**
 * 往年卷入口：每套卷一个数据文件，自动发现，不手工登记。
 * 数据文件放在 `src/content/papers/data/<paperId>.ts`，默认导出 Paper。
 */

import { publishConfig } from '../index';
import type { Paper } from '../types';

type PaperModule = { default: Paper };

const loaders = import.meta.glob('./data/*.ts') as Record<string, () => Promise<PaperModule>>;

function idFromPath(path: string): string {
  return path.replace(/^.*\//, '').replace(/\.ts$/, '');
}

export const paperIds: string[] = Object.keys(loaders).map(idFromPath).sort();

export const expectedPaperCount = publishConfig.pastPapers.expectedPaperCount;

export function paperGuideHref(paperId: string, anchor?: string) {
  return '#/papers/' + paperId + '/guide' + (anchor ? '?at=' + encodeURIComponent(anchor) : '');
}

const cache = new Map<string, Paper>();

export async function loadPaper(paperId: string): Promise<Paper | null> {
  const cached = cache.get(paperId);
  if (cached) return cached;
  const loader = loaders[`./data/${paperId}.ts`];
  if (!loader) return null;
  const mod = await loader();
  const paper = mod.default;
  if (paper.paperId !== paperId) {
    throw new Error(`试卷文件与 paperId 不一致：${paperId}.ts 声明的是 ${paper.paperId}`);
  }
  cache.set(paperId, paper);
  return paper;
}

export async function loadAllPapers(): Promise<Paper[]> {
  const papers = await Promise.all(paperIds.map((id) => loadPaper(id)));
  return papers.filter((p): p is Paper => p !== null);
}
