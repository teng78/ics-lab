/**
 * 章末复习入口：每章一个数据文件，自动发现。
 * 数据文件放在 `src/content/reviews/data/ch<N>.ts`，默认导出 ChapterReview。
 */

import type { ChapterReview } from '../types';

type ReviewModule = { default: ChapterReview };

const loaders = import.meta.glob('./data/*.ts') as Record<string, () => Promise<ReviewModule>>;

function chapterFromPath(path: string): number {
  const name = path.replace(/^.*\//, '').replace(/\.ts$/, '');
  return Number.parseInt(name.replace(/^ch/, ''), 10);
}

export const reviewChapters: number[] = Object.keys(loaders).map(chapterFromPath).sort((a, b) => a - b);

const cache = new Map<number, ChapterReview>();

export async function loadReview(chapter: number): Promise<ChapterReview | null> {
  const cached = cache.get(chapter);
  if (cached) return cached;
  const loader = loaders[`./data/ch${chapter}.ts`];
  if (!loader) return null;
  const mod = await loader();
  const review = mod.default;
  if (review.chapter !== chapter) {
    throw new Error(`章末复习文件与章号不一致：ch${chapter}.ts 声明的是 ${review.chapter}`);
  }
  cache.set(chapter, review);
  return review;
}
