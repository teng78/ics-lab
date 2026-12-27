/**
 * 发布清单解析：原始教材目录 + 发布配置 → 当前发布单元清单。
 *
 * 纯函数，不依赖任何运行时状态；测试用隔离配置调用同一个函数。
 *
 * 顺序（任务书第五节）：
 *   基础章节去除星标及排除子树 → 合并 includeOverrides 及其后代 → 移除 disabled → 去重并生成索引
 */

export type TocKind = 'chapter' | 'section' | 'subsection' | 'exercises';

export interface TocNode {
  kind: TocKind;
  number: string;
  title: string;
  starred: boolean;
  firstPage: number | null;
  startPage?: number;
  endPage?: number;
  truncateBefore?: { page: number; before: string };
  introPage?: number;
  summaryPage?: number;
  exercisePages?: number[];
}

export interface TextbookToc {
  generatedFrom: string;
  pdf: { pages: number; sha256: string; tocPages: number[] };
  reviewTitles: string[];
  nodes: TocNode[];
}

export interface PublishConfig {
  schemaVersion: number;
  courseId: string;
  profileId: string;
  pastPapers: {
    id: string;
    title: string;
    expectedPaperCount: number;
    oneSectionPerPaper: boolean;
    retainAllQuestions: boolean;
    separateProgress: boolean;
  };
  entryUnit: string;
  chapters: number[];
  excludeStarredAncestorsAndSelf: boolean;
  excludeSubtrees: string[];
  includeOverrides: string[];
  disabled: string[];
}

export interface ResolvedNav {
  id: string;
  kind: 'chapter' | 'section' | 'summary' | 'exercises';
  number: string;
  title: string;
  chapter: number;
  parentId: string | null;
  sortKey: number[];
  pages: number[];
  /** 章导言 / 节导言的起止页 */
  introPages: number[];
  /** 导航节点自身不是学习单元 */
  isUnit: false;
}

export interface ResolvedSection {
  id: string;
  number: string;
  title: string;
  chapter: number;
  sortKey: number[];
  pages: number[];
  /** 节导言页（无下级的节为空） */
  introPages: number[];
  /** 叶节本身就是一个学习单元 */
  unitId: string | null;
}

export interface ResolvedChapter {
  number: number;
  title: string;
  id: string;
  introPage: number | null;
  summaryPage: number | null;
  exercisePages: number[];
  sections: ResolvedSection[];
  unitIds: string[];
}

export interface ResolvedManifest {
  courseId: string;
  profileId: string;
  entryUnitId: string | null;
  chapters: ResolvedChapter[];
  units: ManifestUnitLite[];
  sections: ResolvedSection[];
  nav: ResolvedNav[];
  excluded: string[];
  counts: {
    chapters: number;
    sections: number;
    units: number;
    perChapter: Record<number, number>;
  };
  unitById: Record<string, ManifestUnitLite>;
  unitByNumber: Record<string, ManifestUnitLite>;
}

export interface ManifestUnitLite {
  unitId: string;
  parentId: string | null;
  bookNumber: string;
  title: string;
  chapter: number;
  sectionNumber: string;
  sortKey: number[];
  page: number;
  pages: number[];
  selfStarred: boolean;
  inheritedStarred: boolean;
  status: 'published';
  hasContent: boolean;
  /** 同页截断：本单元所在节在 page 上必须停在 before 之前 */
  truncateBefore?: { page: number; before: string };
}

function segments(number: string): number[] {
  return number
    .split('.')
    .map((s) => {
      const n = Number.parseInt(s, 10);
      return Number.isFinite(n) ? n : 0;
    });
}

function compareSortKey(a: number[], b: number[]): number {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}

function unitIdOf(number: string): string {
  return `u-${number.replace(/\./g, '-')}`;
}

function sectionIdOf(number: string): string {
  return `s-${number.replace(/\./g, '-')}`;
}

function chapterIdOf(n: number): string {
  return `ch-${n}`;
}

function parentNumberOf(number: string, known: Set<string>): string | null {
  const parts = number.split('.');
  for (let i = parts.length - 1; i > 0; i -= 1) {
    const candidate = parts.slice(0, i).join('.');
    if (known.has(candidate)) return candidate;
  }
  return null;
}

export function resolveManifest(
  toc: TextbookToc,
  config: PublishConfig,
  options: { contentUnitIds?: Set<string> } = {},
): ResolvedManifest {
  const nodes = toc.nodes;
  const byNumber = new Map<string, TocNode>();
  for (const n of nodes) byNumber.set(n.number, n);

  const knownNumbers = new Set(byNumber.keys());
  const parentOf = new Map<string, string | null>();
  const childrenOf = new Map<string, string[]>();
  for (const n of nodes) {
    const parent = n.kind === 'chapter' ? null : parentNumberOf(n.number, knownNumbers);
    parentOf.set(n.number, parent);
    if (parent !== null) {
      const list = childrenOf.get(parent) ?? [];
      list.push(n.number);
      childrenOf.set(parent, list);
    }
  }
  // 习题节点挂在章下
  for (const n of nodes) {
    if (n.kind === 'exercises') {
      const chapter = n.number.split('.')[0];
      if (knownNumbers.has(chapter)) {
        parentOf.set(n.number, chapter);
        const list = childrenOf.get(chapter) ?? [];
        if (!list.includes(n.number)) list.push(n.number);
        childrenOf.set(chapter, list);
      }
    }
  }

  const reviewTitles = new Set(toc.reviewTitles);
  const isReview = (n: TocNode) => n.kind === 'exercises' || reviewTitles.has(n.title);

  // 星标沿祖先链传播：继承星标与直接星标效力相同
  const inheritedStarred = new Map<string, boolean>();
  const computeInherited = (number: string): boolean => {
    if (inheritedStarred.has(number)) return inheritedStarred.get(number)!;
    const node = byNumber.get(number)!;
    const parent = parentOf.get(number);
    const parentStarred = parent ? computeInherited(parent) : false;
    const parentSelf = parent ? byNumber.get(parent)!.starred : false;
    const value = parentStarred || parentSelf;
    inheritedStarred.set(number, value);
    void node;
    return value;
  };
  for (const n of nodes) computeInherited(n.number);

  const chapterAllowed = new Set(config.chapters);
  const excludeSubtrees = new Set(config.excludeSubtrees);
  const overrides = new Set(config.includeOverrides);
  const disabled = new Set(config.disabled);

  const descendantsOf = (number: string): string[] => {
    const out: string[] = [];
    const stack = [...(childrenOf.get(number) ?? [])];
    while (stack.length > 0) {
      const cur = stack.pop()!;
      out.push(cur);
      stack.push(...(childrenOf.get(cur) ?? []));
    }
    return out;
  };

  const ancestorsOf = (number: string): string[] => {
    const out: string[] = [];
    let cur = parentOf.get(number) ?? null;
    while (cur !== null) {
      out.push(cur);
      cur = parentOf.get(cur) ?? null;
    }
    return out;
  };

  // 1) 基础范围
  const included = new Set<string>();
  const forceIncluded = new Set<string>();
  const navOnly = new Set<string>();

  for (const n of nodes) {
    const chapter = Number.parseInt(n.number.split('.')[0], 10);
    if (n.kind === 'chapter') {
      if (chapterAllowed.has(chapter)) included.add(n.number);
      continue;
    }
    if (n.kind === 'exercises') {
      if (chapterAllowed.has(chapter)) included.add(n.number);
      continue;
    }
    if (!chapterAllowed.has(chapter)) continue;
    const selfStarred = n.starred;
    const inhStarred = inheritedStarred.get(n.number) ?? false;
    const starExcluded = config.excludeStarredAncestorsAndSelf && (selfStarred || inhStarred);
    if (starExcluded) continue;
    if (excludeSubtrees.has(n.number)) continue;
    // 排除子树的祖先由 excluded 传播处理：祖先被排除时后代必然被排除
    const ancestors = ancestorsOf(n.number);
    if (ancestors.some((a) => excludeSubtrees.has(a))) {
      continue;
    }
    included.add(n.number);
  }

  // 2) includeOverrides：显式允许的单元及其后代；祖先只补导航层
  for (const number of overrides) {
    if (!byNumber.has(number)) continue;
    forceIncluded.add(number);
    included.add(number);
    for (const d of descendantsOf(number)) {
      forceIncluded.add(d);
      included.add(d);
    }
    for (const a of ancestorsOf(number)) {
      if (!included.has(a)) navOnly.add(a);
      included.add(a);
    }
  }

  // 3) disabled：移除节点及其后代
  for (const number of disabled) {
    if (!byNumber.has(number)) continue;
    included.delete(number);
    forceIncluded.delete(number);
    for (const d of descendantsOf(number)) {
      included.delete(d);
      forceIncluded.delete(d);
    }
  }

  // 4) 学习单元 = 原始树上的叶节点（筛选后不得把空父节点变成学习单元）
  const isLeaf = (number: string) => (childrenOf.get(number) ?? []).length === 0;

  const units: ManifestUnitLite[] = [];
  const nav: ResolvedNav[] = [];
  const contentIds = options.contentUnitIds ?? new Set<string>();

  const sorted = nodes
    .filter((n) => included.has(n.number))
    .sort((a, b) => compareSortKey(segments(a.number), segments(b.number)));

  for (const n of sorted) {
    if (n.kind === 'chapter') {
      nav.push({
        id: chapterIdOf(Number.parseInt(n.number, 10)),
        kind: 'chapter',
        number: n.number,
        title: n.title,
        chapter: Number.parseInt(n.number, 10),
        parentId: null,
        sortKey: segments(n.number),
        pages: n.introPage ? [n.introPage] : [],
        introPages: n.introPage ? [n.introPage] : [],
        isUnit: false,
      });
      continue;
    }
    if (n.kind === 'exercises') {
      const chapter = Number.parseInt(n.number.split('.')[0], 10);
      nav.push({
        id: `rev-${chapter}-exercises`,
        kind: 'exercises',
        number: n.number,
        title: n.title,
        chapter,
        parentId: chapterIdOf(chapter),
        sortKey: [...segments(String(chapter)), 999],
        pages: byNumber.get(String(chapter))?.exercisePages ?? [],
        introPages: [],
        isUnit: false,
      });
      continue;
    }
    if (isReview(n)) {
      const chapter = Number.parseInt(n.number.split('.')[0], 10);
      nav.push({
        id: `rev-${chapter}-summary`,
        kind: 'summary',
        number: n.number,
        title: n.title,
        chapter,
        parentId: chapterIdOf(chapter),
        sortKey: segments(n.number),
        pages: n.firstPage ? [n.firstPage] : [],
        introPages: n.firstPage ? [n.firstPage] : [],
        isUnit: false,
      });
      continue;
    }
    if (isLeaf(n.number) && !navOnly.has(n.number)) {
      const chapterNumber = Number.parseInt(n.number.split('.')[0], 10);
      units.push({
        unitId: unitIdOf(n.number),
        parentId: n.kind === 'section' ? chapterIdOf(chapterNumber) : sectionIdOf(n.number.split('.').slice(0, 2).join('.')),
        bookNumber: n.number,
        title: n.title,
        chapter: Number.parseInt(n.number.split('.')[0], 10),
        sectionNumber: n.number.split('.').slice(0, 2).join('.'),
        sortKey: segments(n.number),
        page: n.firstPage ?? n.startPage ?? 0,
        pages: [],
        selfStarred: n.starred,
        inheritedStarred: inheritedStarred.get(n.number) ?? false,
        status: 'published',
        hasContent: contentIds.has(unitIdOf(n.number)),
      });
      continue;
    }
    const parent = parentOf.get(n.number) ?? null;
    nav.push({
      id: n.kind === 'section' ? sectionIdOf(n.number) : unitIdOf(n.number),
      kind: 'section',
      number: n.number,
      title: n.title,
      chapter: Number.parseInt(n.number.split('.')[0], 10),
      parentId: parent === null ? null : parent.includes('.') ? sectionIdOf(parent) : chapterIdOf(Number.parseInt(parent, 10)),
      sortKey: segments(n.number),
      pages: n.startPage ? [n.startPage] : n.firstPage ? [n.firstPage] : [],
      introPages: [],
      isUnit: false,
    });
  }

  // 单元页范围：同节内到下一单元起始页之前；节内最后一个单元到节末页
  const sectionRange = new Map<string, { start: number; end: number; truncate?: { page: number; before: string } }>();
  for (const n of nodes) {
    if (n.kind === 'section' && n.startPage && n.endPage) {
      sectionRange.set(n.number, { start: n.startPage, end: n.endPage, truncate: n.truncateBefore });
    }
  }

  const bySection = new Map<string, ManifestUnitLite[]>();
  for (const u of units) {
    const list = bySection.get(u.sectionNumber) ?? [];
    list.push(u);
    bySection.set(u.sectionNumber, list);
  }
  for (const [sectionNumber, list] of bySection) {
    list.sort((a, b) => compareSortKey(a.sortKey, b.sortKey));
    const range = sectionRange.get(sectionNumber);
    list.forEach((u, idx) => {
      const next = list[idx + 1];
      const start = u.page;
      let end: number;
      if (next) {
        end = next.page > start ? next.page - 1 : start;
      } else {
        end = range ? Math.max(range.end, start) : start;
      }
      // One PDF page may end one unit and begin the next. Keep both references.
      const item = byNumber.get(u.bookNumber);
      if (item?.endPage) end = item.endPage;
      u.pages = start === end ? [start] : [start, end];
      const cutoff = item?.truncateBefore ?? range?.truncate;
      if (cutoff && cutoff.page === end) u.truncateBefore = cutoff;
    });
  }

  // 节列表：包含叶节（叶节本身即学习单元）
  const unitByBookNumber = new Map<string, ManifestUnitLite>();
  for (const u of units) unitByBookNumber.set(u.bookNumber, u);

  const sections: ResolvedSection[] = sorted
    .filter((n) => n.kind === 'section' && !isReview(n))
    .map((n) => {
      const chapterNumber = Number.parseInt(n.number.split('.')[0], 10);
      const own = unitByBookNumber.get(n.number);
      const children = units
        .filter((u) => u.parentId === sectionIdOf(n.number))
        .sort((a, b) => compareSortKey(a.sortKey, b.sortKey));
      const start = n.startPage ?? n.firstPage ?? 0;
      let introPages: number[] = [];
      if (children.length > 0) {
        const first = children[0].page;
        introPages = first > start ? [start, first - 1] : [start];
      }
      return {
        id: sectionIdOf(n.number),
        number: n.number,
        title: n.title,
        chapter: chapterNumber,
        sortKey: segments(n.number),
        pages: start > 0 ? [start] : [],
        introPages,
        unitId: own ? own.unitId : null,
      };
    });

  const chapters: ResolvedChapter[] = nav
    .filter((n) => n.kind === 'chapter')
    .sort((a, b) => compareSortKey(a.sortKey, b.sortKey))
    .map((c) => {
      const node = byNumber.get(c.number)!;
      const chapterNumber = Number.parseInt(c.number, 10);
      return {
        number: chapterNumber,
        title: c.title,
        id: c.id,
        introPage: node.introPage ?? null,
        summaryPage: node.summaryPage ?? null,
        exercisePages: node.exercisePages ?? [],
        sections: sections
          .filter((s) => s.chapter === chapterNumber)
          .sort((a, b) => compareSortKey(a.sortKey, b.sortKey)),
        unitIds: units
          .filter((u) => u.chapter === chapterNumber)
          .sort((a, b) => compareSortKey(a.sortKey, b.sortKey))
          .map((u) => u.unitId),
      };
    });

  const unitById: Record<string, ManifestUnitLite> = {};
  const unitByNumber: Record<string, ManifestUnitLite> = {};
  for (const u of units) {
    unitById[u.unitId] = u;
    unitByNumber[u.bookNumber] = u;
  }

  const perChapter: Record<number, number> = {};
  for (const u of units) perChapter[u.chapter] = (perChapter[u.chapter] ?? 0) + 1;

  const excluded = nodes
    .filter((n) => !included.has(n.number))
    .map((n) => n.number)
    .sort((a, b) => compareSortKey(segments(a), segments(b)));

  return {
    courseId: config.courseId,
    profileId: config.profileId,
    entryUnitId: unitByNumber[config.entryUnit]?.unitId ?? null,
    chapters,
    units,
    sections,
    nav,
    excluded,
    counts: {
      chapters: chapters.length,
      sections: sections.length,
      units: units.length,
      perChapter,
    },
    unitById,
    unitByNumber,
  };
}
