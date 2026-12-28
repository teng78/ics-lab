import { useEffect } from 'react';
import { manifest } from '../content';
import { Figure } from '../components/BlockRenderer';
import { RichText } from '../components/Math';
import { Rail, RailShortcuts } from '../components/Rail';
import { SourceBadge } from '../components/SourceBadge';
import { usePaper } from '../components/usePapers';
import { getPaperProgress, markPaperRead, useStoreVersion } from '../data/learning';
import type { Paper, Question, SubQuestion, TableBlock } from '../content/types';
import { PaperGuideLinks, QuestionGuideLink } from '../components/PaperGuideLinks';
import { PaperGuidePage } from './PaperGuidePage';

/** 题面用空行分段。段内换行属于代码、程序输出或选项，按原卷排列。 */
function PaperText({ text, className }: { text: string; className: string }) {
  return <>{text.split(/\r?\n\s*\r?\n/).map((part, i) => (
    <p key={i} className={className}><RichText text={part} /></p>
  ))}</>;
}

function PaperTable({ table }: { table: TableBlock }) {
  return (
    <div className="table-scroll">
      <table className="table">
        {table.caption && <caption>{table.caption}</caption>}
        <thead>
          <tr>
            {table.head.map((h) => (
              <th key={h} scope="col">
                <RichText text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={`r${r}`}>
              {row.map((cell, c) => (
                <td key={`r${r}c${c}`}>
                  <RichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {table.note && <p className="table__note">{table.note}</p>}
    </div>
  );
}

function UnitLink({ unitId }: { unitId: string }) {
  const unit = manifest.unitById[unitId];
  if (!unit) return <span className="paper__badref">{unitId}（不在发布清单）</span>;
  return (
    <a href={`#/unit/${unitId}`}>
      {unit.bookNumber} {unit.title}
    </a>
  );
}

function SubQuestionView({ paper, sub }: { paper: Paper; sub: SubQuestion }) {
  const answers = sub.answer.value.split(/(?:\r?\n)+/);
  return (
    <section className="paper__sub" id={sub.subId}>
      <h4>
        {sub.originalNumber}
        {sub.score !== undefined && <span className="paper__score">（{sub.score} 分）</span>}
        {sub.outOfScope && <span className="paper__flag">超出当前教材范围</span>}
        <QuestionGuideLink paper={paper} id={sub.subId}/>
      </h4>
      <PaperText className="paper__prompt" text={sub.prompt} />
      {sub.dependsOn && <p className="paper__depends">共用中间结果来自：{sub.dependsOn}</p>}
      {sub.missing && <p className="paper__missing">题面缺失 / 未核实：{sub.missing}</p>}

      <p className="block__pre">推导：</p>
      <ol className="paper__analysis">
        {sub.analysis.map((step, i) => (
          <li key={`${sub.subId}-a${i}`}>
            <strong><RichText text={step.title}/></strong>：<RichText text={step.method}/>
            {step.substitution && (
              <span className="paper__subst">
                代入：<RichText text={step.substitution} />
              </span>
            )}
            {step.result && (
              <span className="paper__result">
                得：<RichText text={step.result} />
              </span>
            )}
            {step.basis && <span className="block__basis">依据：<RichText text={step.basis}/></span>}
          </li>
        ))}
      </ol>

      {answers.map((part, i) => (
        <p key={i} className="paper__answer">
          {i === 0 && '答案：'}<RichText text={part} />
          {i === answers.length - 1 && <>
            <span className="paper__status">（{sub.answer.status}）</span>
            {sub.answer.origin && <span className="paper__origin">出处：{sub.answer.origin}</span>}
          </>}
        </p>
      ))}
      {sub.verification && (
        <p className="paper__verify">
          独立核查：<RichText text={sub.verification} />
        </p>
      )}
      {sub.scoring && (
        <p className="paper__scoring">
          评分建议（与原卷评分标准分开）：<RichText text={sub.scoring} />
        </p>
      )}

      <p className="block__pre">易错点：</p>
      <ul>
        {sub.commonErrors.map((err) => (
          <li key={err}>
            <RichText text={err} />
          </li>
        ))}
      </ul>

      <p className="paper__points">
        考点：
        {sub.points.map((p) => (
          <span key={`${sub.subId}-${p.unitId}`} className="paper__point">
            <UnitLink unitId={p.unitId} />
            {p.role === 'secondary' && <span className="paper__role">（次要）</span>}
          </span>
        ))}
      </p>
    </section>
  );
}

function QuestionView({ paper, question }: { paper: Paper; question: Question }) {
  return (
    <section className="paper__question" id={question.questionId}>
      <h3>
        第 {question.originalNumber} 题
        {question.score !== undefined && <span className="paper__score">（{question.score} 分）</span>}
        <span className="paper__kind">{question.kind}</span>
        {question.pdfPage > 0 ? (
          <span className="paper__page">卷面 p{question.pdfPage}</span>
        ) : (
          <span className="paper__page">卷面页码未核实</span>
        )}
        <QuestionGuideLink paper={paper} id={question.questionId}/>
      </h3>

      <div className="paper__part">
        <p className="paper__part-title">一、原题与已知条件</p>
        {question.shared && (
          <p className="paper__shared">
            共用材料：<RichText text={question.shared} />
          </p>
        )}
        <PaperText className="paper__stem" text={question.stem} />
        {question.options && (
          <ol className="paper__options">
            {question.options.map((opt) => (
              <li key={opt.label} value={opt.label.charCodeAt(0) - 64}>
                <span className="paper__opt-label">{opt.label}.</span> <RichText text={opt.text} />
              </li>
            ))}
          </ol>
        )}
        {question.code && (
          <pre className={`code code--${question.code.lang}`}>
            <code>
              {question.code.lines.map((line, i) => (
                <span className="code__line" key={`${question.questionId}-c${i}`}>
                  <span className="code__no">{i + 1}</span>
                  <span className="code__text">{line || ' '}</span>
                </span>
              ))}
            </code>
          </pre>
        )}
        {question.table && <PaperTable table={question.table} />}
        {question.figure && <Figure figure={question.figure} />}
      </div>

      <div className="paper__part">
        <p className="paper__part-title">二、考点和切入点</p>
        <p className="paper__links">
          回链讲义：
          {question.unitLinks.map((id) => (
            <span key={`${question.questionId}-${id}`} className="paper__point">
              <UnitLink unitId={id} />
            </span>
          ))}
        </p>
      </div>

      <div className="paper__part">
        <p className="paper__part-title">三、逐小问推导 / 四、答案与核验</p>
        {question.subQuestions.map((sub) => (
          <SubQuestionView key={sub.subId} paper={paper} sub={sub} />
        ))}
      </div>

      <div className="paper__part">
        <p className="paper__part-title">五、本题小结</p>
        <p className="paper__summary">
          <RichText text={question.summary} />
        </p>
        <p className="block__pre">易失分点：</p>
        <ul>
          {question.pitfalls.map((p) => (
            <li key={p}>
              <RichText text={p} />
            </li>
          ))}
        </ul>
      </div>

      <SourceBadge source={question.source} />
    </section>
  );
}

export function PaperDetailPage({ paperId, query, reader }: {
  paperId: string; query: Record<string, string>; reader?: boolean;
}) {
  useStoreVersion();
  const { paper, loading, error } = usePaper(paperId);

  useEffect(() => {
    if (paper) document.title = (reader && paper.guide ? paper.guide.title : paper.title) + ' · ICS Lab';
    if (reader) return;
    const target = query.q;
    if (!target || !paper) return;
    const el = document.getElementById(target);
    if (el) el.scrollIntoView({ block: 'start' });
  }, [query.q, paper, reader]);

  if (error) {
    return (
      <div className="page">
        <div className="page__main">
          <h1>试卷加载失败</h1>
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

  if (!paper) {
    return (
      <div className="page">
        <div className="page__main">
          <h1>没有这套卷</h1>
          <p>
            试卷 <code>{paperId}</code> 没有数据文件。
          </p>
        </div>
      </div>
    );
  }

  if (reader && paper.guide) {
    return <PaperGuidePage paperId={paperId} guide={paper.guide} anchor={query.at}/>;
  }

  const progress = getPaperProgress(paper.paperId);

  return (
    <div className="page">
      <article className="page__main paper">
        <header className="paper__head">
          <p className="unit__crumb">
            往年卷 · {paper.pages > 0 ? `${paper.pages} 页` : '无卷面页数（回忆稿）'}
          </p>
          <h1>{paper.title}</h1>
          {paper.subtitle && <p className="paper__subtitle">{paper.subtitle}</p>}
          <div className="unit__actions">
            <button type="button" onClick={() => markPaperRead(paper.paperId, !progress.read)}>
              {progress.read ? '取消已读' : '标记已读'}
            </button>
            <a href="#/papers">返回往年卷</a>
          </div>
          <PaperGuideLinks paper={paper} detailed/>
        </header>

        {paper.limitations.length > 0 && (
          <section className="paper__limits">
            <h2>资料局限</h2>
            <ul>
              {paper.limitations.map((item) => (
                <li key={item}>
                  <RichText text={item} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="paper__overview">
          <h2>整卷审阅</h2>
          <h3>结构</h3>
          <p>
            <RichText text={paper.overview.structure} />
          </p>
          <h3>考点分布</h3>
          <p>
            <RichText text={paper.overview.pointDistribution} />
          </p>
          <h3>每题一句话结论</h3>
          <ul>
            {paper.overview.perQuestionOneLine.map((item) => (
              <li key={item.questionId}>
                <a href={`#/papers/${paper.paperId}?q=${encodeURIComponent(item.questionId)}`}>
                  第 {paper.questions.find(q => q.questionId === item.questionId)?.originalNumber ?? item.questionId} 题
                </a>
                ：<RichText text={item.line} />
              </li>
            ))}
          </ul>
          <h3>易失分点</h3>
          <ul>
            {paper.overview.easyLosses.map((item) => (
              <li key={item}>
                <RichText text={item} />
              </li>
            ))}
          </ul>
          <h3>复习路线</h3>
          <ol>
            {paper.overview.reviewRoute.map((item) => (
              <li key={item}>
                <RichText text={item} />
              </li>
            ))}
          </ol>
        </section>

        {paper.gaps.length > 0 && (
          <section className="paper__gaps">
            <h2>题面缺失项</h2>
            <ul>
              {paper.gaps.map((gap) => (
                <li key={gap}>{gap}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="paper__questions">
          <h2>每题精讲</h2>
          {paper.questions.map((question) => (
            <QuestionView key={question.questionId} paper={paper} question={question} />
          ))}
        </section>

        <SourceBadge source={paper.source} />
      </article>

      <Rail title="本卷">
        <section className="rail__box">
          <h3>规模</h3>
          <p>
            {paper.questions.length} 题 ·{' '}
            {paper.questions.reduce((s, q) => s + q.subQuestions.length, 0)} 小问
          </p>
          <p>总分：{paper.totalScore === null ? '未核实' : paper.totalScore}</p>
          <p>资料状态：{paper.dataStatus}</p>
        </section>
        <section className="rail__box">
          <h3>题目导航</h3>
          <ul>
            {paper.questions.map((q) => (
              <li key={q.questionId}>
                <a href={`#/papers/${paper.paperId}?q=${encodeURIComponent(q.questionId)}`}>
                  第 {q.originalNumber} 题
                </a>
              </li>
            ))}
          </ul>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
