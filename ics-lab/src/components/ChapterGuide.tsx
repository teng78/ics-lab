import { useMemo, useState } from 'react';
import { manifest, type Unit } from '../content';
import { unitForNumber, guideHref } from '../content/guides';
import { overviews } from '../content/guides/overview';
import { DemoButton, RecallQuestion } from './ConceptDemo';
import { ChapterTrailLink } from './CrossChapterTrail';
import { Icon } from './Icon';
import { SourceBadge } from './SourceBadge';
import { visualsFor } from './visuals';
import type { Concept } from '../content/guides/types';

type Chapter = (typeof manifest.chapters)[number];

export function ChapterIntro({ chapter, units }: { chapter: Chapter; units: Unit[] }) {
  const [current, setCurrent] = useState(0);
  const guide = overviews[chapter.number];
  if (!guide) return null;
  const stops = guide.stops.filter(([n]) => manifest.unitById[unitForNumber(n)]?.hasContent);
  if (!stops.length) return null;
  return <section className="workshop" id="overview" aria-labelledby="overview-title">
    <div className="explain-kicker"><span><Icon name="book" size={18}/> 本章讲什么</span>
      <SourceBadge source={{tag:'supplement'}}/></div>
    <h2 id="overview-title">{guide.question}</h2>
    <p>{guide.summary}</p>
    <div className="memory-line"><b>一句话速记</b><span>{guide.remember}</span></div>
    <div className="stop-switch" role="group" aria-label="按节串讲">
      {stops.map(([n, label], i) => <button key={n} type="button"
        onClick={() => setCurrent(i)} aria-pressed={current === i}>
        <span>{n.split('.').slice(0,2).join('.')}</span>{label}
      </button>)}
    </div>
    <div aria-live="polite">
      {stops.map(([number, label, detail], i) => {
        const unit = units.find(u => u.bookNumber === number);
        const section = chapter.sections.find(s => s.number === number.split('.').slice(0,2).join('.'));
        return <div className={'stop-detail' + (i === current ? '' : ' covered')} key={number}>
          <strong>{section?.number} {section?.title ?? label}</strong>
          <p>{detail}</p>
          <div className="stop-tools">
            {unit && <DemoButton unit={unit} text="动手看看"/>}
            <a href={guideHref(number)}>{number} {unit?.title ?? '打开讲义'} <Icon name="arrow" size={15}/></a>
          </div>
        </div>;
      })}
    </div>
    <ChapterTrailLink chapter={chapter.number}/>
  </section>;
}

interface Entry {
  unit: Unit;
  id: string;
  key: string;
  concept: Concept;
  find: string;
}

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');
function catalog(units: Unit[]): Entry[] {
  return units.flatMap(unit => Object.entries(unit.concepts ?? {}).flatMap(([id, concept]) => {
    const block = unit.content.blocks.find(b => b.kind === 'definition' && b.id === (concept.sourceId ?? id));
    if (block?.kind !== 'definition') return [];
    const show = norm([block.label, concept.label, concept.brief, concept.ask, concept.why].join(' '));
    const aliases = unit.terms.filter(t => show.includes(norm(t.zh)))
      .flatMap(t => [t.en ?? '', ...t.aliases ?? []]);
    return [{unit, id, key:unit.unitId + '/' + id, concept,
      find:[show, norm(unit.title), unit.bookNumber, ...aliases.map(norm)].join('\n')}];
  }));
}

function QuickDemos({ units, section }: { units: Unit[]; section: string }) {
  const [all, setAll] = useState(false);
  const shortcuts = new Map<string, { unit:Unit; index:number }>();
  for (const unit of units) {
    if (section && unit.sectionNumber !== section) continue;
    const custom = unit.labs.findIndex(lab=>lab.kind==='workbench');
    if (custom>=0) {
      const name=String(unit.labs[custom].params.shortcut);
      shortcuts.set(name,{unit,index:visualsFor(unit.bookNumber).length+custom});
    }
    visualsFor(unit.bookNumber).forEach(([label], index) => {
      // Prefer the unit where this is the main visual, then the earliest related unit.
      const current = shortcuts.get(label);
      if (!current || index < current.index) shortcuts.set(label, {unit,index});
    });
  }
  if (!shortcuts.size) return null;
  const items = [...shortcuts].sort((a,b)=>a[1].index-b[1].index);
  const compact = items.length > 7;
  const limit = compact && !all ? 4 : items.length;
  return <div className="quick-demos" role="group" aria-label="按难点打开图解">
    <strong>{section || '本章'}图解</strong>
    {items.slice(0, limit).map(([name,{unit,index}]) =>
      <DemoButton key={name} text={name} unit={unit} initialPanel={index}/>)}
    {compact && <button type="button" aria-expanded={all} onClick={()=>setAll(!all)}>
      {all ? '收起' : '再看 '+(items.length-limit)+' 个'}<Icon name={all?'minus':'plus'} size={14}/>
    </button>}
  </div>;
}

export function ChapterGlossary({ chapter, units, entry }: { chapter: Chapter; units: Unit[]; entry?: string }) {
  const cards = useMemo(() => catalog(units), [units]);
  const requested = cards.find(c => c.key === entry);
  const [pinned, setPinned] = useState(requested?.key);
  const [section, setSection] = useState('');
  const [search, setSearch] = useState('');
  const [more, setMore] = useState(false);
  const [blind, setBlind] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const needle = norm(search.trim());
  const selected = cards.filter(c => (!section || c.unit.sectionNumber === section)
    && (!pinned || c.key === pinned) && c.find.includes(needle));
  const words = units.filter(u => !section || u.sectionNumber === section).flatMap(unit => {
    const terms = unit.terms.filter(t => [t.zh,t.en ?? '',...t.aliases ?? []]
      .some(word => norm(word).includes(needle)));
    return terms.length ? [{unit, terms}] : [];
  });
  const totalWords = new Set(words.flatMap(w => w.terms.map(t => t.zh))).size;
  const limit = 6;
  const compact = !more && !needle && !section;
  function reset(nextSection = '', nextSearch = '') {
    if (pinned) window.history.replaceState(null, '', '#/chapter/' + chapter.number + '?a=summary');
    setSearch(nextSearch); setSection(nextSection); setPinned(undefined); setMore(false); setSeen([]);
  }
  if (!cards.length) return null;
  return <section className="chapter-recall" id="summary" aria-labelledby="summary-heading">
    <div className="gloss-top">
      <h2 id="summary-heading">概念速记 <small>{cards.length} 条</small></h2>
      <button type="button" className="blind-toggle" aria-pressed={blind}
        onClick={() => { setBlind(!blind); setSeen([]); }}>{blind ? '显示全部释义' : '遮住释义自测'}</button>
    </div>
    <div className="lookup-bar">
      <label><Icon name="search" size={17}/><input type="search" value={search}
        aria-label="在本章查概念" placeholder="查概念、缩写或例子" onChange={e => reset(section, e.target.value)}/></label>
      <select value={section} aria-label="按小节筛选" onChange={e => reset(e.target.value,search)}>
        <option value="">全部小节</option>
        {chapter.sections.map(s => <option key={s.id} value={s.number}>{s.number} {s.title}</option>)}
      </select>
      {(section || search || pinned) && <button type="button" onClick={() => reset()}>清除筛选</button>}
    </div>
    {!pinned && !needle && <QuickDemos key={section} units={units} section={section}/>}
    <div className="recall-status">
      <span role="status">{pinned ? '已定位到搜索结果' : (section || needle) ? '匹配 ' + selected.length + ' 条速记' : '点问题看解释，点节号回到定义'}</span>
      <SourceBadge source={{tag:'supplement', note:'速记与例子由本站编写。节号链接到原讲义，实验采用各自的示例条件。'}}/>
    </div>
    {!!selected.length && <table className="recall concept-table">
      <caption>第 {chapter.number} 章概念速记</caption>
      <thead><tr><th scope="col">概念</th><th scope="col">一句话理解与小例子</th><th scope="col">互动</th></tr></thead>
      <tbody>{selected.map(({concept, unit, id, key}, i) => {
        const hide = blind && !seen.includes(key);
        return <tr key={key} className={compact && i >= limit ? 'covered' : ''}>
          <th scope="row">{concept.label}
            <a href={'#/unit/' + unit.unitId + '?a=' + encodeURIComponent(concept.sourceId ?? id)}
              aria-label={'回到 ' + unit.bookNumber + ' ' + concept.label + ' 的定义'}>{unit.bookNumber} <Icon name="arrow" size={13}/></a>
          </th>
          <td>
            <div className={hide ? 'covered' : ''}>
              <div>{concept.brief}</div><RecallQuestion concept={concept} open={key === pinned}/>
            </div>
            {hide && <button type="button" className="recall-reveal" onClick={() => setSeen([...seen,key])}
              aria-label={'核对 ' + concept.label}>核对释义</button>}
          </td>
          <td><DemoButton unit={unit} definition={id}/></td>
        </tr>;
      })}</tbody>
    </table>}
    {selected.length === 0 && <div className="no-concept">
      {words.length ? '速记表没有直接匹配。下方术语索引列出了相关讲义。' : '没有匹配的概念，试试更短的名称或清除筛选。'}
    </div>}
    {!needle && !section && selected.length > limit && <button type="button" className="expand-concepts"
      aria-expanded={more} onClick={() => { setMore(!more); if (more) document.getElementById('summary')?.scrollIntoView(); }}>
      {more ? '收起速记表' : '展开本章全部 ' + selected.length + ' 条速记'}<Icon name={more ? 'minus' : 'plus'} size={15}/>
    </button>}
    {words.length > 0 && !pinned && <details className="term-index" open={!!needle}>
      <summary>中英文术语索引 · {totalWords} 个词</summary>
      {words.map(({unit,terms}) => <section key={unit.unitId}>
        <a href={guideHref(unit.bookNumber)}>{unit.bookNumber} {unit.title} <Icon name="arrow" size={14}/></a>
        <ul>{terms.map((t,i) => <li key={i}>
          <b>{t.zh}</b> <span>{[t.en, ...t.aliases ?? []].filter(Boolean).join(' · ')}</span>
        </li>)}</ul>
      </section>)}
    </details>}
  </section>;
}
