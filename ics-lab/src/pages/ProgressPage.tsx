import { useMemo } from 'react';
import { manifest, UNIT_TOTAL } from '../content';
import { paperIds } from '../content/papers';
import { Rail, RailShortcuts } from '../components/Rail';
import { useAllUnits } from '../components/useUnit';
import { usePapers } from '../components/usePapers';
import { allCardRecords, getAttempt, getPaperProgress, getProgress, markRead, useStoreVersion } from '../data/learning';

export function ProgressPage() {
  useStoreVersion();
  const { units, loading } = useAllUnits();
  const { papers } = usePapers();
  const cardRecords = allCardRecords();
  const mastered = cardRecords.filter((c) => c.state === 'mastered').length;

  const byUnit = useMemo(() => new Map(units.map((u) => [u.unitId, u])), [units]);
  const readCount = manifest.units.filter((u) => getProgress(u.unitId).read).length;

  return (
    <div className="page">
      <div className="page__main progress">
        <h1>进度表</h1>
        <p className="progress__lead">
          勾选读过的单元，首页进度会同步更新。往年卷单独统计。
        </p>
        <p className="progress__summary">
          已读 {readCount} / {UNIT_TOTAL} · 已复习 {cardRecords.length} 张卡，其中 {mastered} 张已掌握
        </p>
        {loading && <p>加载中…</p>}

        {manifest.chapters.map((chapter) => (
          <section key={chapter.id} className="progress__chapter">
            <h2>
              <a href={`#/chapter/${chapter.number}`}>
                第 {chapter.number} 章 {chapter.title}
              </a>
              <span className="progress__count">
                {chapter.unitIds.filter((id) => getProgress(id).read).length} / {chapter.unitIds.length}
              </span>
            </h2>
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">单元</th>
                    <th scope="col">已读</th>
                    <th scope="col">练习（对 / 总）</th>
                    <th scope="col">复习卡（掌握 / 总）</th>
                    <th scope="col">实验</th>
                  </tr>
                </thead>
                <tbody>
                  {chapter.unitIds.map((unitId) => {
                    const meta = manifest.unitById[unitId];
                    const unit = byUnit.get(unitId);
                    const progress = getProgress(unitId);
                    const exercises = unit?.exercises ?? [];
                    const correct = exercises.filter((e) => getAttempt(e.id)?.correct).length;
                    const cards = unit?.cards ?? [];
                    const cardsMastered = cards.filter((c) => cardRecords.some((r) => r.cardId === c.id && r.state === 'mastered')).length;
                    return (
                      <tr key={unitId}>
                        <td>
                          <a href={`#/unit/${unitId}`}>
                            {meta.bookNumber} {meta.title}{(meta.selfStarred || meta.inheritedStarred) && <sup className="book-star" aria-label="教材星标">★</sup>}
                          </a>
                          {!meta.hasContent && <span className="sidebar__pending">（待补）</span>}
                        </td>
                        <td>
                          <label className="progress__check">
                            <input
                              type="checkbox"
                              checked={progress.read}
                              onChange={(e) => markRead(unitId, e.target.checked)}
                              aria-label={`标记 ${meta.bookNumber} 已读`}
                            />
                            {progress.read ? '已读' : '未读'}
                          </label>
                        </td>
                        <td>
                          {correct} / {exercises.length}
                        </td>
                        <td>
                          {cardsMastered} / {cards.length}
                        </td>
                        <td>{unit?.labs.length ?? 0}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        <section className="progress__papers">
          <h2>往年卷（单独统计）</h2>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">卷</th>
                  <th scope="col">已读</th>
                </tr>
              </thead>
              <tbody>
                {papers.map((paper) => (
                  <tr key={paper.paperId}>
                    <td>
                      <a href={`#/papers/${paper.paperId}`}>{paper.title}</a>
                    </td>
                    <td>{getPaperProgress(paper.paperId).read ? '已读' : '未读'}</td>
                  </tr>
                ))}
                {papers.length === 0 && (
                  <tr>
                    <td colSpan={2}>尚未录入试卷数据（{paperIds.length} 个数据文件）。</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <Rail title="进度">
        <section className="rail__box">
          <h3>说明</h3>
          <p>勾选「已读」只改本机记录，不会同步到任何服务器。</p>
          <p>换机器或清浏览器数据前，请到「备份与恢复」导出 JSON。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
