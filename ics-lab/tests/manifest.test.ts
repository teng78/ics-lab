import { describe, expect, it } from 'vitest';
import { manifest as appManifest, UNIT_TOTAL } from '../src/content';
import tocJson from '../src/content/manifest/textbook-toc.json';
import configJson from '../src/content/manifest/publish-config.json';
import {
  resolveManifest,
  type PublishConfig,
  type TextbookToc,
  type TocNode,
} from '../src/content/manifest/resolve';

const toc = tocJson as unknown as TextbookToc;
const complete = configJson as unknown as PublishConfig;
// Continue testing the earlier teaching scope in isolation.
const config: PublishConfig = {
  ...complete, chapters:[1,2,3,4,5,6,7,8,9], excludeStarredAncestorsAndSelf:true,
};

function withConfig(patch: Partial<PublishConfig>): PublishConfig {
  return { ...config, ...patch };
}

describe('教材发布清单（初版 core-1-9-papers-v2）', () => {
  const m = resolveManifest(toc, config);

  it('学习单元共 125 个', () => {
    expect(m.counts.units).toBe(125);
  });

  it('各章单元数为 9 / 22 / 12 / 15 / 15 / 16 / 11 / 7 / 18', () => {
    expect(m.counts.perChapter).toEqual({
      1: 9,
      2: 22,
      3: 12,
      4: 15,
      5: 15,
      6: 16,
      7: 11,
      8: 7,
      9: 18,
    });
  });

  it('正文节 36 个、章 9 个', () => {
    expect(m.counts.chapters).toBe(9);
    expect(m.counts.sections).toBe(36);
  });

  it('边界单元可访问', () => {
    for (const number of ['3.3.4', '4.1.6', '6.3.2', '6.4.4', '7.4', '9.1', '9.5.4']) {
      expect(m.unitByNumber[number], `缺少 ${number}`).toBeDefined();
    }
  });

  it('被排除单元没有任何路由或索引', () => {
    for (const number of [
      '3.3.5', '4.1.7', '5.5.1', '5.6.3', '6.3.3', '6.4.5',
      '7.5.1', '7.6.3', '7.7.4', '8.3.1', '8.4.3', '8.5.4',
    ]) {
      expect(m.unitByNumber[number], `${number} 不应发布`).toBeUndefined();
    }
    const ids = new Set(m.units.map((u) => u.unitId));
    for (const id of ['u-3-3-5', 'u-4-1-7', 'u-5-5-1', 'u-8-3-1']) {
      expect(ids.has(id)).toBe(false);
    }
  });

  it('被排除的星标父节不会把兄弟小节带走', () => {
    expect(m.unitByNumber['7.4']).toBeDefined();
    expect(m.unitByNumber['7.3.3']).toBeDefined();
    expect(m.unitByNumber['7.5.1']).toBeUndefined();
  });

  it('入口单元是 3.2.3', () => {
    expect(m.entryUnitId).toBe('u-3-2-3');
  });

  it('单元页范围落在节阅读页序内', () => {
    const u = m.unitByNumber['1.1.3'];
    expect(u.pages[0]).toBe(23);
    expect(u.pages[u.pages.length - 1]).toBe(26);
    const same = m.unitByNumber['1.1.1'];
    expect(same.pages).toEqual([22]);
  });

  it('同页截断规则被记录', () => {
    expect(m.unitByNumber['3.3.4'].truncateBefore).toEqual({ page: 485, before: '3.3.5' });
    expect(m.unitByNumber['6.4.4'].truncateBefore).toEqual({ page: 1387, before: '6.4.5' });
  });
});

describe('星标沿祖先链传播', () => {
  const synthetic: TextbookToc = {
    generatedFrom: 'synthetic',
    pdf: { pages: 1, sha256: '', tocPages: [] },
    reviewTitles: [],
    nodes: [
      { kind: 'chapter', number: '1', title: '测试章', starred: false, firstPage: 1 },
      { kind: 'section', number: '1.1', title: '父节', starred: true, firstPage: 2 },
      { kind: 'subsection', number: '1.1.1', title: '子节', starred: false, firstPage: 2 },
      { kind: 'subsection', number: '1.1.2', title: '子节二', starred: false, firstPage: 3 },
      { kind: 'section', number: '1.2', title: '兄弟节', starred: false, firstPage: 4 },
      { kind: 'subsection', number: '1.2.1', title: '兄弟子节', starred: false, firstPage: 4 },
      { kind: 'section', number: '1.3', title: '三级父节', starred: false, firstPage: 5 },
      { kind: 'subsection', number: '1.3.1', title: '三级子节', starred: true, firstPage: 5 },
      { kind: 'subsection', number: '1.3.1.1', title: '三级孙节', starred: false, firstPage: 6 },
      { kind: 'subsection', number: '1.3.2', title: '三级兄弟', starred: false, firstPage: 7 },
    ],
  };

  it('父节标星时子节全部排除，兄弟节不受影响', () => {
    const m = resolveManifest(synthetic, withConfig({ excludeSubtrees: [], chapters: [1] }));
    expect(m.unitByNumber['1.1.1']).toBeUndefined();
    expect(m.unitByNumber['1.1.2']).toBeUndefined();
    expect(m.unitByNumber['1.2.1']).toBeDefined();
  });

  it('自身标星时后代排除、兄弟保留', () => {
    const m = resolveManifest(synthetic, withConfig({ excludeSubtrees: [], chapters: [1] }));
    expect(m.unitByNumber['1.3.1']).toBeUndefined();
    expect(m.unitByNumber['1.3.1.1']).toBeUndefined();
    expect(m.unitByNumber['1.3.2']).toBeDefined();
  });

  it('全书范围保留自身及继承星标，非叶父节仅用于导航', () => {
    const m = resolveManifest(
      synthetic,
      withConfig({ excludeSubtrees: [], chapters: [1], excludeStarredAncestorsAndSelf: false }),
    );
    expect(m.unitByNumber['1.1.1']).toBeDefined();
    expect(m.unitByNumber['1.3.1']).toBeUndefined();
    expect(m.unitByNumber['1.3.1.1'].inheritedStarred).toBe(true);
    expect(m.excluded).toHaveLength(0);
  });
});

describe('精确覆盖规则（隔离测试配置）', () => {
  it('只额外允许 7.5.1 时共 126 个单元，7.5.2 依旧不可达', () => {
    const m = resolveManifest(toc, withConfig({ includeOverrides: ['7.5.1'] }));
    expect(m.counts.units).toBe(126);
    expect(m.unitByNumber['7.5.1']).toBeDefined();
    expect(m.unitByNumber['7.5.2']).toBeUndefined();
    expect(m.unitByNumber['7.5.1'].parentId).toBe('s-7-5');
  });

  it('加入第 10 章的 10.1.1 与 10.1.2 后共 127 个单元，兄弟不开放', () => {
    const m = resolveManifest(toc, withConfig({ includeOverrides: ['10.1.1', '10.1.2'] }));
    expect(m.counts.units).toBe(127);
    expect(m.unitByNumber['10.1.1']).toBeDefined();
    expect(m.unitByNumber['10.1.2']).toBeDefined();
    expect(m.unitByNumber['10.1.3']).toBeUndefined();
    expect(m.chapters.some((c) => c.number === 10)).toBe(true);
  });

  it('disabled 移除节点及其后代', () => {
    const m = resolveManifest(toc, withConfig({ disabled: ['3.2'] }));
    expect(m.unitByNumber['3.2.3']).toBeUndefined();
    expect(m.counts.units).toBe(125 - 4);
  });

  it('停用入口单元 3.2.3 后共 124 个单元，且不留路由', () => {
    const m = resolveManifest(toc, withConfig({ disabled: ['3.2.3'] }));
    expect(m.counts.units).toBe(124);
    expect(m.unitById['u-3-2-3']).toBeUndefined();
    expect(m.unitByNumber['3.2.3']).toBeUndefined();
    expect(m.units.some((u) => u.unitId === 'u-3-2-3')).toBe(false);
    expect(m.entryUnitId).toBeNull();
  });

  it('进度分母来自清单解析结果，不是写死的数字', () => {
    expect(UNIT_TOTAL).toBe(appManifest.counts.units);
    expect(UNIT_TOTAL).toBe(193);
  });

  it('unitId 由原书编号决定，改标题或重排不影响', () => {
    const renamed: TextbookToc = {
      ...toc,
      nodes: toc.nodes.map((n) => (n.number === '3.2.3' ? { ...n, title: '寻址方式（改标题）' } : n)),
    };
    const m = resolveManifest(renamed, config);
    expect(m.unitByNumber['3.2.3'].unitId).toBe('u-3-2-3');
    expect(m.unitByNumber['3.2.3'].title).toBe('寻址方式（改标题）');
  });
});

describe('目录结构自洽', () => {
  const m = resolveManifest(toc, config);

  it('没有重复 unitId', () => {
    const ids = m.units.map((u) => u.unitId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('每个单元的父节点都存在', () => {
    const navIds = new Set(m.nav.map((n) => n.id));
    for (const u of m.units) {
      expect(navIds.has(u.parentId!), `${u.unitId} 的父节点 ${u.parentId} 不存在`).toBe(true);
    }
  });

  it('每个单元都有页码', () => {
    for (const u of m.units) {
      expect(u.page, `${u.unitId} 缺页码`).toBeGreaterThan(0);
      expect(u.pages.length).toBeGreaterThan(0);
    }
  });

  it('章下小节数与任务书一致', () => {
    const expected: Record<number, number> = { 1: 3, 2: 6, 3: 3, 4: 4, 5: 5, 6: 4, 7: 4, 8: 2, 9: 5 };
    for (const c of m.chapters) {
      expect(c.sections.length, `第 ${c.number} 章节数`).toBe(expected[c.number]);
    }
  });

  it('数字分段排序：5.4 的下一节是 5.7', () => {
    const ch5 = m.chapters.find((c) => c.number === 5)!;
    const numbers = ch5.sections.map((s) => s.number);
    expect(numbers).toEqual(['5.1', '5.2', '5.3', '5.4', '5.7']);
  });
});

describe('全书按教材目录开放', () => {
  it('含 12 章、56 节、193 个真实单元，旧范围的 ID 均保持不变', () => {
    expect(appManifest.counts).toEqual({
      chapters:12, sections:56, units:193,
      perChapter:{1:9,2:22,3:15,4:16,5:22,6:20,7:20,8:17,9:18,10:11,11:12,12:11},
    });
    expect(appManifest.excluded).toEqual([]);
    expect(appManifest.units.filter(u=>u.selfStarred||u.inheritedStarred)).toHaveLength(34);
    expect(appManifest.units.filter(u=>!u.hasContent)).toEqual([]);
    for(const unit of resolveManifest(toc,config).units) {
      expect(appManifest.unitByNumber[unit.bookNumber].unitId).toBe(unit.unitId);
    }
  });
  it('星标页面、末章导言、共享边界、复习和习题页都可定位', () => {
    const m=appManifest.unitByNumber;
    expect(m['7.5.1'].inheritedStarred).toBe(true);
    expect(m['3.3.5'].selfStarred).toBe(true);
    expect(m['3.3.4'].pages).toEqual([481,485]);
    expect(m['3.3.5'].pages).toEqual([485,488]);
    expect(m['10.1.1'].pages).toEqual([2148]);
    expect(m['11.3.4'].pages).toEqual([2282,2283]);
    expect(m['12.1'].pages).toEqual([2349]);
    expect(m['12.4.2'].pages).toEqual([2447,2448]);
    for (const chapter of appManifest.chapters) {
      expect(chapter.introPage!).toBeGreaterThan(0);
      expect(chapter.summaryPage!).toBeGreaterThan(chapter.introPage!);
      expect(chapter.exercisePages[0]).toBe(chapter.summaryPage!+1);
    }
  });
  it('相邻小节没有页码空洞，共用一页时明确标记下一小节的位置',()=>{
    const units=appManifest.units;
    expect(units.filter(u=>u.truncateBefore)).toHaveLength(126);
    for(const [i,u] of units.entries()) {
      const next=units[i+1];
      if(!next||next.sectionNumber!==u.sectionNumber)continue;
      const end=u.pages[u.pages.length-1];
      expect(end,u.bookNumber).toBe(next.page-(u.truncateBefore?0:1));
      if(u.truncateBefore)expect(u.truncateBefore).toEqual({page:next.page,before:next.bookNumber});
    }
  });
});

describe('原始目录', () => {
  it('保留被排除节点，供发布配置过滤', () => {
    const numbers = new Set(toc.nodes.map((n) => n.number));
    for (const n of ['3.3.5', '5.5.4', '6.4.6', '7.7.4', '8.5.4', '10.1.1']) {
      expect(numbers.has(n)).toBe(true);
    }
  });

  it('每个小节都有首个正文副本页', () => {
    const missing = toc.nodes
      .filter((n) => (n.kind === 'section' || n.kind === 'subsection') && !n.firstPage)
      .map((n) => n.number);
    expect(missing).toEqual([]);
  });

  it('星标节点共 23 个', () => {
    expect(toc.nodes.filter((n) => n.starred).length).toBe(23);
  });
});

export type { TocNode };
