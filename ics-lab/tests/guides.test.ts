import { describe, expect, it } from 'vitest';
import { loadAllUnits, manifest } from '../src/content';
import { blockAnchor } from '../src/content/anchors';
import { guideHref, guideId, unitForNumber } from '../src/content/guides';
import { overviews } from '../src/content/guides/overview';
import { trailForChapter, trails, trailHref } from '../src/content/guides/trails';
import { searchUnits } from '../src/content/search';
import { parseHash } from '../src/routes';
import { visualsFor } from '../src/components/visuals';
import { workbenchFor, workbenchNumbers } from '../src/core/algorithms/workbench';

const all = await loadAllUnits();
const byNumber = new Map(all.map(unit=>[unit.bookNumber,unit]));

describe('章节提要、原创讲解与互动入口', () => {
  it('公开目录的每一节至少有一站，并能接入跨章串讲', () => {
    expect(Object.keys(overviews).length).toBe(manifest.chapters.length);
    for (const chapter of manifest.chapters) {
      const summary = overviews[chapter.number];
      expect(summary.question.endsWith('？')).toBe(true);
      expect(summary.remember.length).toBeGreaterThan(12);
      expect(summary.summary.length).toBeGreaterThan(50);
      expect(summary.stops.map(([n])=>byNumber.get(n)?.sectionNumber))
        .toEqual(chapter.sections.map(section => section.number));
      for (const [n] of summary.stops) expect(byNumber.get(n)?.labs.length).toBeGreaterThan(0);
      const path = trailForChapter(chapter.number)!;
      expect(byNumber.get(path.trail.steps[path.step][0])?.chapter).toBe(chapter.number);
    }
  });

  it('每个单元都有速记、带解答的变式、同章对照及跨章应用', () => {
    const titles = new Set<string>();
    for (const unit of all) {
      const guide = unit.guide!;
      expect(guide,unit.bookNumber).toBeDefined();
      titles.add(guide.title);
      expect(guide.story.length).toBeGreaterThan(32);
      expect(guide.rows.length).toBeGreaterThanOrEqual(2);
      expect(guide.check[0]).toMatch(/？$/);
      expect(guide.check[1].length).toBeGreaterThan(8);
      expect(unit.content.blocks[0].kind).toBe('callout');
      expect(unit.content.blocks.map(blockAnchor)).not.toContain(guideId);
      for (const [number, reason] of [guide.near,guide.far]) {
        const target = byNumber.get(number);
        expect(target?.guide,unit.bookNumber+' → '+number).toBeDefined();
        expect(target?.unitId).not.toEqual(unit.unitId);
        expect(target?.unitId).toBe(unitForNumber(number));
        expect(target?.chapter === unit.chapter).toBe(guide.near[0] === number);
        expect(reason.length).toBeGreaterThan(9);
        expect(parseHash(guideHref(number)).query.a).toBe(guideId);
      }
    }
    expect(titles.size).toBe(all.length);
  });

  it('定义和速记一一对应，补充条目可以返回原始定义，问题不能用模板重复', () => {
    const questions = new Set<string>();
    let total = 0;
    for (const unit of all) {
      const definitions = unit.content.blocks.filter(b=>b.kind==='definition').map(b=>b.id);
      const entries = Object.entries(unit.concepts!);
      expect(entries.filter(([,c])=>!c.sourceId).map(([id])=>id),unit.bookNumber).toEqual(definitions);
      for(const [id,c] of entries) {
        expect(definitions).toContain(c.sourceId ?? id);
        expect(c.ask).toMatch(/？$/);
        expect(c.why.length).toBeGreaterThan(7);
        expect(c.brief.length).toBeGreaterThan(10);
        questions.add(c.ask);
        total++;
      }
      expect(unit.labs.length).toBeGreaterThan(0);
    }
    expect(questions.size).toBe(total);
    expect(total).toBeGreaterThanOrEqual(425+68*3);
  });

  it('跨章串讲、专用图解所需的章节、原实验与分享参数齐全', () => {
    const chapters = new Set<number>();
    const views = new Set();
    const modelViews:string[] = [];
    for (const u of all) {
      if (u.labs.some(lab => lab.kind === 'workbench')) {
        expect(workbenchFor(u.bookNumber),u.bookNumber).toBeDefined();
        chapters.add(u.chapter);
        modelViews.push(u.bookNumber);
      }
      for (const [,visual] of visualsFor(u.bookNumber)) {
        chapters.add(u.chapter);
        views.add(visual);
      }
    }
    expect(chapters.size).toBe(manifest.chapters.length);
    expect(views.size).toBeGreaterThanOrEqual(40);
    expect(modelViews.sort()).toEqual(workbenchNumbers().sort());
    expect(modelViews).toHaveLength(68);
    expect(new Set(trails.map(t=>t.slug)).size).toBe(trails.length);
    for(const trail of trails) {
      expect(new Set(trail.steps.map(([n])=>byNumber.get(n)?.chapter)).size).toBeGreaterThan(1);
      trail.steps.forEach(([number,,,explanation,question],i)=>{
        expect(byNumber.get(number)?.labs.length).toBeGreaterThan(0);
        expect(explanation.length).toBeGreaterThan(19);
        expect(question).toMatch(/？$/);
        expect(parseHash(trailHref(trail.slug,i+1)).query).toEqual({path:trail.slug,step:String(i+1)});
      });
    }
  });

  it('全站搜索直接定位速记，涵盖段寄存器和页表', () => {
    for (const query of ['GDT','TI 位','隐藏部分','段表项地址','PTE','80H','二级页表','写时复制']) {
      const hits = searchUnits(all,query).filter(h=>h.kind==='concept' && h.href.startsWith('#/chapter/7?'));
      expect(hits.length,query).toBeGreaterThan(0);
      for (const h of hits) {
        const {a,entry}=parseHash(h.href).query;
        expect(a).toBe('summary');
        const [unitId,id]=entry.split('/');
        expect(all.find(u=>u.unitId===unitId)?.concepts?.[id]).toBeTruthy();
      }
    }
  });
});
