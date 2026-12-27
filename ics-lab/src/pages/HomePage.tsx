import { useEffect, useState } from 'react';
import { loadReview } from '../content/reviews';
import { isStarred, loadUnit, manifest, readingLists, type Unit, UNIT_TOTAL } from '../content';
import { ChapterGlossary, ChapterIntro } from '../components/ChapterGuide';
import { BlockRenderer } from '../components/BlockRenderer';
import { Rail, RailShortcuts } from '../components/Rail';
import { paperIds } from '../content/papers';
import { getProgress, getSettings, getWrongBook, getBookmarks, allNotes, allCardRecords, readUnitIds, useStoreVersion } from '../data/learning';
import { Icon, type IconName } from '../components/Icon';
import { studyTools, UnitLinks } from '../components/Sidebar';
import { featuredExamples } from '../content/examples';
import { sheets } from '../content/sheets';
import { trails, trailHref } from '../content/guides/trails';
import { navigate } from '../routes';

const chapterIcons: IconName[] = ['cpu','binary','terminal','code','link','layers','disk','flow','io','speed','network','parallel'];
const offlineGuide = import.meta.env.DEV ? 'https://teng78.github.io/ics-lab/ics-guide.html' : './ics-guide.html';

export function HomePage({scopeKey}:{scopeKey?:string}) {
  useStoreVersion();
  const read = new Set(readUnitIds());
  const readCount = manifest.units.filter(u => read.has(u.unitId)).length;
  const percent = Math.round(readCount / UNIT_TOTAL * 100);
  const lastId = getSettings().lastUnitId;
  const scope=Math.max(0,readingLists.findIndex(g=>g.key===scopeKey&&g.units.length>0));
  const selection = readingLists[scope].units;
  const last = selection.find(u=>u.unitId===lastId&&u.hasContent);
  const entry = last ?? selection.find(u => u.hasContent && !read.has(u.unitId)) ?? selection[0];
  const [expanded, setExpanded] = useState<number[]>([]);
  useEffect(()=>{setExpanded(scope>=2 ? [...new Set(selection.map(u=>u.chapter))] : []);},[scope,selection]);
  const chapters = manifest.chapters.map(ch=>({
    ...ch,unitIds:selection.filter(u=>u.chapter===ch.number).map(u=>u.unitId),
  })).filter(ch=>ch.unitIds.length);
  const counts = {
    cards: allCardRecords().filter(r => r.state === 'mastered').length + ' 张已掌握',
    wrong: getWrongBook().filter(r => !r.resolved).length + ' 道待订正',
    notes: allNotes().length + ' 条',
    bookmarks: getBookmarks().length + ' 个',
    backup: '',
  };

  return <div className="home">
    <section className="course-intro">
      <img className="processor" src="./processor.svg" alt="" width="660" height="272"/>
      <h1>计算机系统</h1>
      <p>基于 x86 + Linux 平台 · 全书含星标内容</p>
      <div className="metadata">
        <span><Icon name="book"/>{manifest.chapters.length} 章</span>
        <span><Icon name="layers"/>{UNIT_TOTAL} 个单元</span>
        <a href="#/papers"><Icon name="paper"/>{paperIds.length} 套往年卷</a>
      </div>
      <div className="home-start">
        <a className="primary" href={'#/unit/' + entry.unitId}>{last ? '继续学习' : '开始学习'}<Icon name="arrow"/></a>
        <span>{entry.bookNumber} {entry.title}</span>
      </div>
    </section>
    <div className="home-body">
      <section className="chapter-index">
        <div className="section-head">
          <h2>课程目录</h2>
          <button type="button" onClick={() => setExpanded(expanded.length ? [] : chapters.map(c => c.number))}>
            {expanded.length ? '全部收起' : '全部展开'}
            <Icon name="right" size={15}/>
          </button>
        </div>
        <div className="book-scopes" role="group" aria-label="筛选课程目录">
          {readingLists.map(({key,name,units},i) => <button key={name} type="button" aria-pressed={scope===i}
            disabled={!units.length} onClick={() => navigate(i?'/?scope='+key:'/')}>
            {i===2 && <span aria-hidden="true">★ </span>}{name} <small>{units.length}</small>
          </button>)}
        </div>
        {scope>0 && <div className="scope-status" role="status">此范围已读 {selection.filter(u=>read.has(u.unitId)).length} / {selection.length}。点章名看全章，点节号进入讲义。</div>}
        <ol>
          {chapters.map(ch => {
            const done = ch.unitIds.filter(id => read.has(id)).length;
            const open = expanded.includes(ch.number);
            const toggle = () => setExpanded(open ? expanded.filter(n => n !== ch.number) : [...expanded,ch.number]);
            return <li key={ch.id}>
              <div className="chapter-row">
                <a href={'#/chapter/' + ch.number}>
                  <span className="chapter-symbol"><Icon name={chapterIcons[ch.number - 1] ?? 'book'} size={22}/></span>
                  <span className="chapter-number">第 {ch.number} 章</span>
                  <strong>{ch.title}</strong>
                </a>
                <button type="button" onClick={toggle} aria-expanded={open}
                  aria-label={(open ? '收起' : '展开') + '第 ' + ch.number + ' 章'}>
                  <span>{done} / {ch.unitIds.length} <span>单元</span></span>
                  <Icon name="right" size={17}/>
                </button>
              </div>
              {open && <UnitLinks ids={ch.unitIds}/>}
            </li>;
          })}
        </ol>
      </section>
      <aside className="study-tools">
        <section className="study-summary">
          <div className="section-head"><h2>学习进度</h2><a href="#/progress">查看详情<Icon name="right" size={15}/></a></div>
          <div className="progress-line"><strong>{percent}%</strong><span>已读 {readCount} / {UNIT_TOTAL} 个单元</span></div>
          <progress aria-label="单元阅读进度" value={readCount} max={UNIT_TOTAL}/>
        </section>
        <section className="tool-list">
          <h2>复习工具</h2>
          <a href={trailHref('hello')}>
            <Icon name="flow" size={19}/>跨章串讲<small>{trails.length} 条路线</small><Icon name="right" size={15}/>
          </a>
          <a href={offlineGuide} download="ICS-全书互动速记.html">
            <Icon name="download" size={19}/>全书互动速记<small>离线 HTML</small><Icon name="right" size={15}/>
          </a>
          <a href="#/examples">
            <Icon name="layers" size={19}/>例题精选<small>{featuredExamples.length} 道互动例题</small><Icon name="right" size={15}/>
          </a>
          <a href="#/sheets">
            <Icon name="sheet" size={19}/>速查表<small>{sheets.length} 份 PDF · GCC、GDB 附录</small><Icon name="right" size={15}/>
          </a>
          {studyTools.map(([id, label, icon]) => <a key={id} href={'#/' + id}>
            <Icon name={icon} size={19}/>{label}<small>{counts[id]}</small><Icon name="right" size={15}/>
          </a>)}
        </section>
      </aside>
    </div>
  </div>;
}

export function ChapterPage({ chapterNumber, query }: { chapterNumber: number; query: Record<string, string> }) {
  useStoreVersion();
  const chapter = manifest.chapters.find((c) => c.number === chapterNumber);
  const [units, setUnits] = useState<Unit[]>([]);
  const [unitError, setUnitError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState<Awaited<ReturnType<typeof loadReview>>>(null);

  useEffect(() => {
    let alive = true;
    const unitLoad = Promise.all((chapter?.unitIds ?? []).map(loadUnit))
      .then(list => { if (alive) setUnits(list.filter((u): u is Unit => u !== null)); })
      .catch(() => { if (alive) setUnitError(true); });
    const reviewLoad = loadReview(chapterNumber)
      .then((loaded) => {
        if (alive) setReview(loaded);
      })
      .catch(() => {
        if (alive) setReview(null);
      });
    void Promise.all([unitLoad, reviewLoad])
      .finally(() => { if (alive) setLoading(false); });
    return () => {
      alive = false;
    };
  }, [chapterNumber, chapter]);

  const anchor = query.a;
  useEffect(() => {
    if (loading || !anchor) return;
    document.getElementById(anchor)?.scrollIntoView({block:'start'});
  }, [anchor, query.entry, loading]);
  const sectionLink = (id: string, title: string) =>
    <a href={'#/chapter/' + chapterNumber + '?a=' + id} aria-current={anchor === id ? 'location' : undefined}
      onClick={() => { if (anchor === id) document.getElementById(id)?.scrollIntoView(); }}>{title}</a>;

  if (!chapter) {
    return (
      <div className="page">
        <div className="page__main">
          <h1>没有这一章</h1>
          <p>第 {chapterNumber} 章不在发布清单里。</p>
        </div>
      </div>
    );
  }

  const unitsByParent = new Map<string, typeof manifest.units>();
  for (const unit of manifest.units) {
    const key = unit.parentId ?? '';
    const list = unitsByParent.get(key) ?? [];
    list.push(unit);
    unitsByParent.set(key, list);
  }
  const readCount = chapter.unitIds.filter((id) => getProgress(id).read).length;
  const examples = featuredExamples.filter(example => example.chapter === chapter.number);

  return (
    <div className="page">
      <div className="page__main chapter">
        <p className="unit__crumb">第 {chapter.number} 章</p>
        <h1>
          第 {chapter.number} 章 {chapter.title}
        </h1>
        <p className="chapter__meta">
          {chapter.unitIds.length} 个学习单元
          {chapter.introPage ? ` · 章导言 p${chapter.introPage}` : ''}
          {chapter.summaryPage ? ` · 小结 p${chapter.summaryPage}` : ''}
          {chapter.exercisePages.length > 0 ? ` · 习题 p${chapter.exercisePages.join('–')}` : ''}
        </p>

        <nav className="chapter-nav" aria-label="章内跳转">
          {sectionLink('overview', '本章讲什么')}
          {sectionLink('summary', '概念速记')}
          {sectionLink('chapter-units', '章节目录')}
          {sectionLink('rev-' + chapterNumber + '-summary', '章末复习')}
          <a href={offlineGuide} download="ICS-全书互动速记.html">下载全书离线版</a>
        </nav>
        <ChapterIntro chapter={chapter} units={units}/>
        {examples.length > 0 && <section className="chapter-examples">
          <a href="#/examples"><Icon name="layers" size={17}/>例题精选</a>
          {examples.map(example => <a href={example.href} key={example.href}>
            第 {example.exercise} 题 · {example.title}<Icon name="arrow" size={16}/>
          </a>)}
        </section>}
        {unitError && <p role="alert">本章概念和实验加载失败，请刷新重试。</p>}
        {!!units.length && <ChapterGlossary key={query.entry ?? 'all'} units={units} chapter={chapter} entry={query.entry}/>}
        <section className="chapter__sections" id="chapter-units">
          <h2>本章内容</h2>
          {chapter.sections.map((section) => {
            const children = unitsByParent.get(section.id) ?? [];
            const own = section.unitId ? manifest.unitById[section.unitId] : null;
            return (
              <section key={section.id} className="chapter__section">
                <h3>
                  {section.number} {section.title}
                </h3>
                {own ? (
                  <p>
                    <a href={`#/unit/${own.unitId}`} className={getProgress(own.unitId).read ? 'is-read' : ''}>
                      {own.bookNumber} {own.title}
                    </a>
                    {!own.hasContent && <span className="sidebar__pending">（待补）</span>}
                  </p>
                ) : (
                  <ul className="chapter__units">
                    {children.map((unit) => (
                      <li key={unit.unitId}>
                        {unit.hasContent ? (
                          <a href={`#/unit/${unit.unitId}`} className={getProgress(unit.unitId).read ? 'is-read' : ''}>
                            {unit.bookNumber} {unit.title}{isStarred(unit) && <sup className="book-star" aria-label="教材星标">★</sup>}
                          </a>
                        ) : (
                          <span className="sidebar__pending">
                            {unit.bookNumber} {unit.title}（待补）
                          </span>
                        )}
                        <span className="chapter__pages">p{unit.pages[0]}{unit.pages.length > 1 && '–' + unit.pages[unit.pages.length-1]}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </section>

        <section className="chapter__review" id={`rev-${chapter.number}-summary`}>
          <h2>章末复习</h2>
          {review ? (
            <BlockRenderer blocks={review.blocks} unitId={`rev-${chapter.number}-summary`} />
          ) : (
            <p role="status">{loading ? "正在加载章末复习…" : "章末复习加载失败，请刷新重试。"}</p>
          )}
        </section>
      </div>

      <Rail title={`第 ${chapter.number} 章`}>
        <section className="rail__box">
          <h3>进度</h3>
          <p>
            已读 {readCount} / {chapter.unitIds.length}
          </p>
        </section>
        <section className="rail__box">
          <h3>跳转</h3>
          <ul>
            <li>{sectionLink('overview', '本章讲什么')}</li>
            <li>{sectionLink('summary', '概念速记与演示')}</li>
            <li>{sectionLink('chapter-units', '章节目录')}</li>
            <li>{sectionLink('rev-' + chapterNumber + '-summary', '章末复习')}</li>
            {chapter.number > 1 && <li><a href={`#/chapter/${chapter.number - 1}`}>上一章</a></li>}
            {chapter.number < manifest.chapters.length && <li><a href={`#/chapter/${chapter.number + 1}`}>下一章</a></li>}
            <li>
              <a href="#/papers">往年卷</a>
            </li>
          </ul>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
