/**
 * 内容入口：结构（清单）与内容（单元文件）在此合并。
 *
 * 新增一个单元只需要两件事：
 *   1. 在 `manifest/publish-config.json` 放行该节点（若原本被排除）；
 *   2. 新建 `src/content/units/<unitId>.ts`，默认导出 UnitContent。
 * 路由、侧栏、首页、进度分母、题库与卡片索引都从这里自动推导，不需要另外登记。
 */

import tocJson from './manifest/textbook-toc.json';
import { loadConcepts, loadGuide } from './guides';
import configJson from './manifest/publish-config.json';
import {
  resolveManifest,
  type PublishConfig,
  type ResolvedManifest,
  type TextbookToc,
} from './manifest/resolve';
import type { Card, Exercise, LabSpec, Term, Unit, UnitContent } from './types';

const toc = tocJson as unknown as TextbookToc;
const config = configJson as unknown as PublishConfig;

type UnitModule = { default: UnitContent & Pick<Unit,'guide'|'concepts'> };

/** 按需加载的单元内容；key 形如 `./units/u-3-2-3.ts` */
const unitLoaders = import.meta.glob('./units/*.ts') as Record<string, () => Promise<UnitModule>>;

export function unitIdFromPath(path: string): string {
  return path.replace(/^.*\//, '').replace(/\.ts$/, '');
}

export const contentUnitIds: Set<string> = new Set(Object.keys(unitLoaders).map(unitIdFromPath));

export const manifest: ResolvedManifest = resolveManifest(toc, config, { contentUnitIds });

export const publishConfig: PublishConfig = config;

export const PAST_PAPERS_ID = config.pastPapers.id;

/** 教材学习单元总数（进度分母） */
export const UNIT_TOTAL = manifest.counts.units;

export const unitsInOrder = manifest.units;

export function isStarred(unit:Pick<Unit,'selfStarred'|'inheritedStarred'>) {
  return unit.selfStarred || unit.inheritedStarred;
}

/** Reading lists are views of one manifest. They never fork a learner's saved records. */
export const readingLists = [
  { key:'all',name:'全书', units:unitsInOrder },
  { key:'core',name:'前九章非星标', units:unitsInOrder.filter(u=>u.chapter<=9 && !isStarred(u)) },
  { key:'star',name:'星标内容', units:unitsInOrder.filter(isStarred) },
  { key:'later',name:'第 10–12 章', units:unitsInOrder.filter(u=>u.chapter>=10) },
];

const cache = new Map<string, Unit>();

function collect(content: UnitContent): { labs: LabSpec[]; exercises: Exercise[]; cards: Card[] } {
  const labs: LabSpec[] = [];
  const exercises: Exercise[] = [];
  const cards: Card[] = [];
  for (const block of content.blocks) {
    if (block.kind === 'lab') labs.push(block.lab);
    else if (block.kind === 'exercise') exercises.push(block.exercise);
    else if (block.kind === 'cards') cards.push(...block.cards);
  }
  return { labs, exercises, cards };
}

export function hasContent(unitId: string): boolean {
  return contentUnitIds.has(unitId);
}

export async function loadUnit(unitId: string): Promise<Unit | null> {
  const meta = manifest.unitById[unitId];
  if (!meta) return null;
  const cached = cache.get(unitId);
  if (cached) return cached;
  const loader = unitLoaders[`./units/${unitId}.ts`];
  if (!loader) return null;
  const [mod, guide, concepts] = await Promise.all([
    loader(), loadGuide(meta.chapter, meta.bookNumber), loadConcepts(meta.chapter, meta.bookNumber),
  ]);
  const content = mod.default;
  if (content.unitId !== unitId) {
    throw new Error(`单元文件与 unitId 不一致：文件 ${unitId}.ts 声明的是 ${content.unitId}`);
  }
  const { labs, exercises, cards } = collect(content);
  const unit: Unit = {
    ...meta,
    status: 'published',
    hasContent: true,
    content,
    guide: content.guide ?? guide,
    concepts: content.concepts ?? concepts,
    labs,
    exercises,
    cards,
    requires: content.requires ?? [],
    usedBy: [],
    terms: content.terms ?? [],
  };
  cache.set(unitId, unit);
  return unit;
}

export async function loadAllUnits(): Promise<Unit[]> {
  const units = await Promise.all(unitsInOrder.map((u) => loadUnit(u.unitId)));
  const loaded = units.filter((u): u is Unit => u !== null);
  const byId = new Map(loaded.map((u) => [u.unitId, u]));
  for (const unit of loaded) {
    for (const req of unit.requires) {
      const target = byId.get(req);
      if (target && !target.usedBy.includes(unit.unitId)) target.usedBy.push(unit.unitId);
    }
  }
  return loaded;
}

/** 已发布单元中尚未写内容的 unitId（闸门与首页提示用） */
export function unitsMissingContent(): string[] {
  return unitsInOrder.filter((u) => !u.hasContent).map((u) => u.unitId);
}

export function unitNeighbours(unitId: string): { prev: string | null; next: string | null } {
  const idx = unitsInOrder.findIndex((u) => u.unitId === unitId);
  if (idx < 0) return { prev: null, next: null };
  return {
    prev: idx > 0 ? unitsInOrder[idx - 1].unitId : null,
    next: idx < unitsInOrder.length - 1 ? unitsInOrder[idx + 1].unitId : null,
  };
}

export function chapterOf(unitId: string): number | null {
  return manifest.unitById[unitId]?.chapter ?? null;
}

export function unitsOfChapter(chapter: number) {
  return unitsInOrder.filter((u) => u.chapter === chapter);
}

export function chapterList() {
  return manifest.chapters;
}

export function sectionOf(unitId: string) {
  const unit = manifest.unitById[unitId];
  if (!unit) return null;
  return manifest.sections.find((s) => s.id === unit.parentId) ?? null;
}

export type { Card, Exercise, LabSpec, Term, Unit, UnitContent };
export type { ResolvedManifest };
