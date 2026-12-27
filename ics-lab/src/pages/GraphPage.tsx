import { useMemo, useState } from 'react';
import { manifest } from '../content';
import { Rail, RailShortcuts } from '../components/Rail';
import { useAllUnits } from '../components/useUnit';
import { CrossChapterTrail } from '../components/CrossChapterTrail';

interface ChapterEdge {
  from: number;
  to: number;
  count: number;
}

export function GraphPage({query}: {query: Record<string,string>}) {
  const { units, loading, error } = useAllUnits();

  const edges = useMemo(() => {
    const byId = new Map(units.map((u) => [u.unitId, u]));
    const map = new Map<string, ChapterEdge>();
    for (const unit of units) {
      for (const req of unit.requires) {
        const source = byId.get(req);
        if (!source || source.chapter === unit.chapter) continue;
        const key = `${source.chapter}->${unit.chapter}`;
        const edge = map.get(key) ?? { from: source.chapter, to: unit.chapter, count: 0 };
        edge.count += 1;
        map.set(key, edge);
      }
    }
    return [...map.values()].sort((a, b) => a.from - b.from || a.to - b.to);
  }, [units]);

  const chapters = manifest.chapters;
  const [focus, setFocus] = useState<number | null>(null);
  const related = edges.filter(e => focus === null || e.from === focus || e.to === focus);
  const y = (chapter:number) => (chapter - .5) * 54;
  return (
    <div className="page">
      <div className="page__main graph">
        <h1>知识关系图</h1>
        <CrossChapterTrail query={query}/>
        <h2>章节先修关系</h2>
        <p className="graph__lead">选一章，看看需要先复习哪些内容，以及哪些章节会继续用到它。</p>
        {loading && <p>正在整理各章的先修关系…</p>}
        {error && <p role="alert">关系图加载失败，请刷新后重试。</p>}
        <section className="graph__chapter">
          <div className="map-chooser">
            <div>
              {chapters.map(ch =>
                <button key={ch.id} type="button" aria-pressed={ch.number === focus}
                  onClick={() => setFocus(ch.number === focus ? null : ch.number)}>
                  第 {ch.number} 章 {ch.title}
                </button>)}
            </div>
            <svg viewBox={'0 0 160 ' + chapters.length*54} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <marker id="next-chapter" viewBox="0 0 10 10" refX="9" refY="5"
                  markerWidth="9" markerHeight="9" orient="auto" markerUnits="userSpaceOnUse">
                  <path d="M0 0 L10 5 L0 10 Z" fill="var(--accent)" />
                </marker>
              </defs>
              {[...edges].sort((a, b) => Number(related.includes(a)) - Number(related.includes(b))).map(edge => {
                const start = y(edge.from) + 5;
                const end = y(edge.to) - 5;
                const bend = 40 + Math.abs(edge.from - edge.to)*19;
                return <path key={edge.from + '-' + edge.to}
                  d={'M0 ' + start + ' C' + bend + ' ' + start + ' ' + bend + ' ' + end + ' 2 ' + end}
                  markerEnd={related.includes(edge) ? 'url(#next-chapter)' : undefined}
                  stroke={related.includes(edge) ? 'var(--accent)' : 'var(--border)'}
                  strokeWidth={related.includes(edge) ? 2 : 1} fill="none" />;
              })}
            </svg>
          </div>
          <div className="graph__links" aria-live="polite">
            <div className="map-head"><h3>{focus ? '第 ' + focus + ' 章的先修与后续' : '全部跨章关系'}</h3>
              {focus && <button type="button" onClick={() => setFocus(null)}>查看全部章节</button>}
            </div>
            {related.map(({from,to,count}) => <p key={from+'-'+to}>
              <a href={'#/chapter/'+from}>第 {from} 章</a>
              <span> → </span>
              <a href={'#/chapter/'+to}>第 {to} 章</a>
              <span>{count} 条先修关系</span>
            </p>)}
            {!loading && !error && related.length === 0 && <p>没有跨章节的先修要求。</p>}
          </div>
        </section>

        <section className="graph__units">
          <h2>单元之间的关系</h2>
          {chapters.filter(ch => focus === null || ch.number === focus).map((chapter) => (
            <section key={chapter.id} className="graph__chapter-block">
              <h3>
                <a href={`#/chapter/${chapter.number}`}>
                  第 {chapter.number} 章 {chapter.title}
                </a>
              </h3>
              <ul className="graph__unit-list">
                {chapter.unitIds.map((unitId) => {
                  const meta = manifest.unitById[unitId];
                  const unit = units.find((u) => u.unitId === unitId);
                  return (
                    <li key={unitId}>
                      <a href={`#/unit/${unitId}`}>
                        {meta.bookNumber} {meta.title}
                      </a>
                      {unit && unit.requires.length > 0 && (
                        <span className="graph__rel">
                          先修：
                          {unit.requires.map((req) => {
                            const target = manifest.unitById[req];
                            return (
                              <a key={req} href={`#/unit/${req}`}>
                                {target ? target.bookNumber : req}
                              </a>
                            );
                          })}
                        </span>
                      )}
                      {unit && unit.usedBy.length > 0 && (
                        <span className="graph__rel">
                          后续：
                          {unit.usedBy.map((id) => {
                            const target = manifest.unitById[id];
                            return (
                              <a key={id} href={`#/unit/${id}`}>
                                {target ? target.bookNumber : id}
                              </a>
                            );
                          })}
                        </span>
                      )}
                      {!unit && loading && <span className="sidebar__pending">（加载中）</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </section>
      </div>

      <Rail title="关系图">
        <section className="rail__box">
          <h3>说明</h3>
          <p>箭头指向后学的章节。比如第 1 章 → 第 3 章，表示第 3 章有单元需要用到第 1 章的知识。</p>
          <p>点章节号打开对应讲义，单元旁的编号可直接跳到先修或后续内容。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
