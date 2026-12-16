import { useMemo } from 'react';
import { manifest } from '../content';
import { Rail, RailShortcuts } from '../components/Rail';
import { useAllUnits } from '../components/useUnit';

interface ChapterEdge {
  from: number;
  to: number;
  count: number;
}

export function GraphPage() {
  const { units, loading } = useAllUnits();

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
  const rowHeight = 62;
  const height = chapters.length * rowHeight + 20;
  const nodeX = 20;
  const nodeW = 240;
  const nodeH = 44;
  const edgeX = nodeX + nodeW + 30;
  const yOf = (chapter: number) => 10 + (chapter - 1) * rowHeight;

  return (
    <div className="page">
      <div className="page__main graph">
        <h1>知识关系图</h1>
        <p className="graph__lead">
          第一张是章级依赖：一条边表示「后一章的某个单元把前一章的某个单元列为先修」，线上数字是这类跨章先修关系的条数。往下是单元级的先修 / 后续清单。
        </p>
        {loading && <p>加载中…</p>}

        <section className="graph__chapter">
          <h2>章级依赖</h2>
          <svg
            className="graph__svg"
            viewBox={`0 0 560 ${height}`}
            role="img"
            aria-label="章级先修关系图"
          >
            {edges.map((edge) => {
              const y1 = yOf(edge.from) + nodeH / 2;
              const y2 = yOf(edge.to) + nodeH / 2;
              const mid = (y1 + y2) / 2;
              return (
                <g key={`${edge.from}-${edge.to}`}>
                  <path
                    d={`M ${edgeX} ${y1} C ${edgeX + 80} ${y1}, ${edgeX + 80} ${y2}, ${edgeX} ${y2}`}
                    className="graph__edge"
                    fill="none"
                  />
                  <text x={edgeX + 88} y={mid + 4} className="graph__edge-label">
                    {edge.from}→{edge.to} ×{edge.count}
                  </text>
                </g>
              );
            })}
            {chapters.map((chapter) => (
              <g key={chapter.id}>
                <rect x={nodeX} y={yOf(chapter.number)} width={nodeW} height={nodeH} rx={6} className="graph__node" />
                <text x={nodeX + 12} y={yOf(chapter.number) + 27} className="graph__node-label">
                  第 {chapter.number} 章 {chapter.title}（{chapter.unitIds.length}）
                </text>
              </g>
            ))}
          </svg>
          {edges.length === 0 && !loading && <p className="graph__empty">当前没有跨章先修关系（单元还没写 `requires`）。</p>}
        </section>

        <section className="graph__units">
          <h2>单元级先修 / 后续</h2>
          {chapters.map((chapter) => (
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
                      {!unit && <span className="sidebar__pending">（待补）</span>}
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
          <p>先修关系来自各单元内容文件里的 `requires` 字段，不是自动推断。</p>
          <p>只画跨章边，章内关系看下方清单。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
