import { useMemo } from 'react';
import { manifest } from '../content';
import { blankPapers, expectedPaperCount, paperIds } from '../content/papers';
import { usePapers } from '../components/usePapers';
import { PaperGuideLinks } from '../components/PaperGuideLinks';
import { Rail, RailShortcuts } from '../components/Rail';
import { getPaperProgress, useStoreVersion } from '../data/learning';
import type { Paper } from '../content/types';

interface PointStat {
  unitId: string;
  papers: Set<string>;
  subs: number;
  score: number;
  hits: { paperId: string; paperTitle: string; questionNumber: string; subId: string }[];
}

function buildStats(papers: Paper[]): PointStat[] {
  const map = new Map<string, PointStat>();
  for (const paper of papers) {
    for (const question of paper.questions) {
      for (const sub of question.subQuestions) {
        for (const point of sub.points) {
          const stat = map.get(point.unitId) ?? {
            unitId: point.unitId,
            papers: new Set<string>(),
            subs: 0,
            score: 0,
            hits: [],
          };
          if (!stat.papers.has(paper.paperId)) stat.papers.add(paper.paperId);
          stat.subs += 1;
          stat.score += sub.score ?? 0;
          stat.hits.push({
            paperId: paper.paperId,
            paperTitle: paper.title,
            questionNumber: question.originalNumber,
            subId: sub.subId,
          });
          map.set(point.unitId, stat);
        }
      }
    }
  }
  return [...map.values()].sort((a, b) => b.papers.size - a.papers.size || b.subs - a.subs);
}

export function PapersPage() {
  useStoreVersion();
  const { papers, loading, error } = usePapers();
  const stats = useMemo(() => buildStats(papers), [papers]);
  const totalSubs = papers.reduce((sum, p) => sum + p.questions.reduce((s, q) => s + q.subQuestions.length, 0), 0);

  return (
    <div className="page">
      <div className="page__main papers">
        <h1>往年卷</h1>
        <p className="papers__lead">
          共 {paperIds.length} 套试卷，其中 {blankPapers.size} 套可下载无答案 Word 版，适合 A4 黑白打印。也可按考点查找真题和讲义。
        </p>
        {paperIds.length !== expectedPaperCount && (
          <p className="papers__warn" role="alert">
            发布配置要求 {expectedPaperCount} 套，当前只有 {paperIds.length} 套数据文件。
          </p>
        )}
        {error && <p role="alert">加载失败：{error}</p>}
        {loading && <p>加载中…</p>}

        <section className="papers__list">
          <h2>按年份选卷</h2>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">卷</th>
                  <th scope="col">页数</th>
                  <th scope="col">总分</th>
                  <th scope="col">题 / 小问</th>
                  <th scope="col">资料状态</th>
                  <th scope="col">已读</th>
                </tr>
              </thead>
              <tbody>
                {papers.map((paper) => {
                  const subs = paper.questions.reduce((s, q) => s + q.subQuestions.length, 0);
                  return (
                    <tr key={paper.paperId}>
                      <td>
                        <a href={`#/papers/${paper.paperId}`}>{paper.title}</a>
                        {paper.subtitle && <span className="papers__sub">{paper.subtitle}</span>}
                        <PaperGuideLinks paper={paper} />
                      </td>
                      <td>{paper.pages > 0 ? paper.pages : '无'}</td>
                      <td>{paper.totalScore === null ? '未核实' : paper.totalScore}</td>
                      <td>
                        {paper.questions.length} / {subs}
                      </td>
                      <td>{paper.dataStatus}</td>
                      <td>{getPaperProgress(paper.paperId).read ? '已读' : '未读'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="papers__stats">
          <h2>考点覆盖统计</h2>
          <p className="papers__note">
            展开考点可以查看卷名和题号。次数只统计已收录的试卷，不能用来预测下一次考试。
          </p>
          <p className="papers__note">
            已录入 {papers.length} 套卷、{totalSubs} 个小问；覆盖 {stats.length} 个学习单元。
          </p>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">考点（讲义单元）</th>
                  <th scope="col">出现卷数</th>
                  <th scope="col">小问数</th>
                  <th scope="col">可归属分值</th>
                  <th scope="col">出处</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((stat) => {
                  const unit = manifest.unitById[stat.unitId];
                  return (
                    <tr key={stat.unitId}>
                      <td>
                        {unit ? (
                          <a href={`#/unit/${stat.unitId}`}>
                            {unit.bookNumber} {unit.title}
                          </a>
                        ) : (
                          <span>{stat.unitId}（不在发布清单）</span>
                        )}
                      </td>
                      <td>{stat.papers.size}</td>
                      <td>{stat.subs}</td>
                      <td>{stat.score > 0 ? stat.score : '—'}</td>
                      <td>
                        <details>
                          <summary>展开 {stat.hits.length} 条</summary>
                          <ul className="papers__hits">
                            {stat.hits.map((hit) => (
                              <li key={`${hit.paperId}-${hit.subId}`}>
                                <a href={`#/papers/${hit.paperId}?q=${encodeURIComponent(hit.subId)}`}>
                                  {hit.paperTitle} · 第{hit.questionNumber}题
                                </a>
                              </li>
                            ))}
                          </ul>
                        </details>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <Rail title="往年卷">
        <section className="rail__box">
          <h3>怎么用</h3>
          <ol>
            <li>先看整卷审阅：结构、考点分布、易失分点</li>
            <li>再做每题精讲，逐小问对答案</li>
            <li>点「考点」回到讲义补概念</li>
          </ol>
        </section>
        <section className="rail__box">
          <h3>答案状态</h3>
          <ul>
            <li>随卷参考答案：卷面附了答案</li>
            <li>独立推导：本站自行推导，附依据</li>
            <li>存在分歧：与随卷答案不一致</li>
            <li>资料不全：题面或答案缺失</li>
          </ul>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
