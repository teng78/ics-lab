import { useEffect, useState } from 'react';
import { manifest, unitNeighbours } from '../content';
import { BlockRenderer } from '../components/BlockRenderer';
import { Rail, RailShortcuts } from '../components/Rail';
import { useUnit } from '../components/useUnit';
import {
  getNote,
  getProgress,
  getWrongBook,
  isBookmarked,
  markRead,
  setNote,
  toggleBookmark,
  updateSettings,
  useStoreVersion,
} from '../data/learning';

export function UnitPage({ unitId, query }: { unitId: string; query: Record<string, string> }) {
  useStoreVersion();
  const { unit, loading, error } = useUnit(unitId);
  const meta = manifest.unitById[unitId];
  const [note, setNoteText] = useState(() => getNote(unitId));
  const [showKeys, setShowKeys] = useState(true);

  useEffect(() => {
    setNoteText(getNote(unitId));
  }, [unitId]);

  useEffect(() => {
    if (unit) updateSettings({ lastUnitId: unitId });
  }, [unit, unitId]);

  useEffect(() => {
    const onToggle = () => setShowKeys((s) => !s);
    window.addEventListener('ics-lab:toggle-keys', onToggle);
    return () => window.removeEventListener('ics-lab:toggle-keys', onToggle);
  }, []);

  useEffect(() => {
    const anchor = query.a;
    if (!anchor || !unit) return;
    const el = document.getElementById(anchor);
    if (el) el.scrollIntoView({ block: 'start' });
  }, [query.a, unit]);

  if (!meta) {
    return (
      <div className="page">
        <div className="page__main">
          <h1>没有这个单元</h1>
          <p>
            单元 <code>{unitId}</code> 不在发布清单里。被排除的节点没有路由与索引。
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="page__main">
          <h1>内容加载失败</h1>
          <p role="alert">{error}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page">
        <div className="page__main">
          <p>加载中…</p>
        </div>
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="page">
        <div className="page__main">
          <h1>
            {meta.bookNumber} {meta.title}
          </h1>
          <p>这一节的内容还没有写。单元已在发布清单里（进度分母计入），但正文待补。</p>
        </div>
      </div>
    );
  }

  const progress = getProgress(unitId);
  const bookmarked = isBookmarked(unitId);
  const { prev, next } = unitNeighbours(unitId);
  const replayId = query.replay;
  const wrong = replayId ? getWrongBook().find((w) => w.exerciseId === replayId) : undefined;
  const rawReplay = wrong?.replay;
  const replay =
    rawReplay?.labId === undefined
      ? undefined
      : {
          labId: rawReplay.labId,
          step: rawReplay.step ?? 0,
          init: rawReplay.init as Record<string, unknown> | undefined,
        };
  const pages = meta.pages.length > 1 ? `p${meta.pages[0]}–p${meta.pages[meta.pages.length - 1]}` : `p${meta.page}`;

  return (
    <div className="page">
      <article className="page__main unit">
        <header className="unit__head">
          <p className="unit__crumb">
            第 {meta.chapter} 章 · {meta.sectionNumber} · 教材 {pages}
          </p>
          <h1>
            {meta.bookNumber} {meta.title}
          </h1>
          <p className="unit__opening">{unit.content.opening}</p>
          <div className="unit__actions">
            <button type="button" onClick={() => markRead(unitId, !progress.read)}>
              {progress.read ? '取消已读' : '标记已读'}
            </button>
            <button type="button" onClick={() => toggleBookmark(unitId)}>
              {bookmarked ? '取消书签' : '加书签'}
            </button>
            {prev && <a href={`#/unit/${prev}`}>上一单元</a>}
            {next && <a href={`#/unit/${next}`}>下一单元</a>}
          </div>
        </header>

        {replay && (
          <p className="unit__replay" role="status">
            已按错题记录还原出错现场：实验 {replay.labId}，第 {(replay.step ?? 0) + 1} 步。
          </p>
        )}

        <BlockRenderer blocks={unit.content.blocks} unitId={unitId} replay={replay} />

        <section className="unit__notes">
          <h3>我的笔记（只存本机）</h3>
          <textarea
            value={note}
            rows={6}
            onChange={(e) => {
              setNoteText(e.target.value);
              setNote(unitId, e.target.value);
            }}
            placeholder="记下这一节最容易错的地方…"
          />
        </section>

        <footer className="unit__foot">
          {prev && <a href={`#/unit/${prev}`}>← 上一单元</a>}
          {next && <a href={`#/unit/${next}`}>下一单元 →</a>}
        </footer>
      </article>

      <Rail title="本节">
        <section className="rail__box">
          <h3>进度</h3>
          <p>{progress.read ? '已读' : '未读'}</p>
          <p>
            练习 {unit.exercises.length} 道 · 复习卡 {unit.cards.length} 张 · 实验 {unit.labs.length} 个
          </p>
        </section>
        {unit.requires.length > 0 && (
          <section className="rail__box">
            <h3>先修</h3>
            <ul>
              {unit.requires.map((id) => (
                <li key={id}>
                  <a href={`#/unit/${id}`}>{manifest.unitById[id]?.title ?? id}</a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {unit.usedBy.length > 0 && (
          <section className="rail__box">
            <h3>后续用到</h3>
            <ul>
              {unit.usedBy.map((id) => (
                <li key={id}>
                  <a href={`#/unit/${id}`}>{manifest.unitById[id]?.title ?? id}</a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {unit.terms.length > 0 && (
          <section className="rail__box">
            <h3>术语</h3>
            <ul>
              {unit.terms.map((t) => (
                <li key={t.zh}>
                  {t.zh}
                  {t.en ? `（${t.en}）` : ''}
                  {t.aliases && t.aliases.length > 0 ? `：${t.aliases.join('、')}` : ''}
                </li>
              ))}
            </ul>
          </section>
        )}
        {showKeys && <RailShortcuts />}
        <button type="button" className="rail__toggle" onClick={() => setShowKeys((s) => !s)}>
          {showKeys ? '隐藏键盘提示' : '显示键盘提示'}
        </button>
      </Rail>
    </div>
  );
}
