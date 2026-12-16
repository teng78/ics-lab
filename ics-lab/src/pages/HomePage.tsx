import { useEffect, useState } from 'react';
import { loadReview } from '../content/reviews';
import { manifest, unitsMissingContent, UNIT_TOTAL } from '../content';
import { BlockRenderer } from '../components/BlockRenderer';
import { Rail, RailShortcuts } from '../components/Rail';
import { expectedPaperCount, paperIds } from '../content/papers';
import { getProgress, readUnitIds, useStoreVersion } from '../data/learning';

export function HomePage() {
  useStoreVersion();
  const read = new Set(readUnitIds());
  const missing = unitsMissingContent();
  const entry = manifest.entryUnitId;
  const readCount = manifest.units.filter((u) => read.has(u.unitId)).length;

  return (
    <div className="page">
      <div className="page__main home">
        <h1>ICS Lab · 计算机系统实验室</h1>
        <p className="home__lead">
          《计算机系统：基于 x86+Linux 平台》第 1–9 章非星标内容的复习站：{UNIT_TOTAL} 个学习单元、
          {expectedPaperCount} 套往年卷。每节先给考点速览，再给定义、定理、算法、可操作的实验和原创练习。
        </p>

        <section className="home__start">
          <h2>从哪里开始</h2>
          <p>
            {entry ? (
              <>
                样板单元：<a href={`#/unit/${entry}`}>{manifest.unitById[entry]?.bookNumber} {manifest.unitById[entry]?.title}</a>
                （先看这一节，实验与错题重放都在这里）
              </>
            ) : (
              '发布配置没有指定入口单元。'
            )}
          </p>
          <p>
            已读 {readCount} / {UNIT_TOTAL} 个单元。
            <a href="#/progress"> 打开进度表</a>
          </p>
        </section>

        <section className="home__chapters">
          <h2>教材章节</h2>
          <ul className="home__chapter-list">
            {manifest.chapters.map((chapter) => {
              const done = chapter.unitIds.filter((id) => read.has(id)).length;
              return (
                <li key={chapter.id}>
                  <a href={`#/chapter/${chapter.number}`}>
                    第 {chapter.number} 章 {chapter.title}
                  </a>
                  <span className="home__count">
                    {done} / {chapter.unitIds.length} 单元
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="home__papers">
          <h2>往年卷</h2>
          <p>
            {paperIds.length} 套卷子独立成章，与教材进度分开统计。
            <a href="#/papers"> 进入往年卷总览</a>
          </p>
        </section>

        <section className="home__tools">
          <h2>工具</h2>
          <ul>
            <li>
              <a href="#/cards">复习卡</a>（可导出 Anki TSV）
            </li>
            <li>
              <a href="#/wrong">错题本</a>（可回到出错现场）
            </li>
            <li>
              <a href="#/search">全文搜索</a>
            </li>
            <li>
              <a href="#/graph">知识关系图</a>
            </li>
            <li>
              <a href="#/backup">备份与恢复</a>（版本化 JSON）
            </li>
          </ul>
        </section>

        <section className="home__privacy">
          <h2>数据边界</h2>
          <p>
            阅读、练习、错题、卡片、笔记、书签只存在本机浏览器（IndexedDB，localStorage 只做进度镜像），没有账号、没有网络请求、没有遥测。换机器请用「备份与恢复」导出 JSON。
          </p>
        </section>

        {missing.length > 0 && (
          <section className="home__pending" role="status">
            <h2>待补内容</h2>
            <p>
              还有 {missing.length} 个单元在发布清单里但正文未写（进度分母已计入）：
              {missing.slice(0, 12).join('、')}
              {missing.length > 12 ? ' …' : ''}
            </p>
          </section>
        )}
      </div>

      <Rail title="站点">
        <section className="rail__box">
          <h3>规模</h3>
          <p>
            {manifest.counts.chapters} 章 · {manifest.counts.sections} 节 · {UNIT_TOTAL} 个学习单元
          </p>
          <p>往年卷 {paperIds.length} 套（独立成章）</p>
        </section>
        <section className="rail__box">
          <h3>怎么用</h3>
          <ol>
            <li>先读每节的「考点速览」</li>
            <li>做实验，先预测再执行</li>
            <li>做练习，错题自动进错题本</li>
            <li>考前过一遍复习卡与往年卷</li>
          </ol>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}

export function ChapterPage({ chapterNumber }: { chapterNumber: number }) {
  useStoreVersion();
  const chapter = manifest.chapters.find((c) => c.number === chapterNumber);
  const [review, setReview] = useState<Awaited<ReturnType<typeof loadReview>>>(null);

  useEffect(() => {
    let alive = true;
    loadReview(chapterNumber)
      .then((loaded) => {
        if (alive) setReview(loaded);
      })
      .catch(() => {
        if (alive) setReview(null);
      });
    return () => {
      alive = false;
    };
  }, [chapterNumber]);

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
          {chapter.exercisePages.length > 0 ? ` · 习题 p${chapter.exercisePages.join('、')}` : ''}
        </p>

        <section className="chapter__sections">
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
                            {unit.bookNumber} {unit.title}
                          </a>
                        ) : (
                          <span className="sidebar__pending">
                            {unit.bookNumber} {unit.title}（待补）
                          </span>
                        )}
                        <span className="chapter__pages">p{unit.pages.join('–p')}</span>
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
            <p className="sidebar__pending">本章章末复习尚未撰写（`src/content/reviews/data/ch{chapter.number}.ts`）。</p>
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
            <li>
              <a href={`#/chapter/${chapter.number - 1}`}>上一章</a>
            </li>
            <li>
              <a href={`#/chapter/${chapter.number + 1}`}>下一章</a>
            </li>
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
