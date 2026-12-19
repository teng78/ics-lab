import { RichText } from '../components/Math';
import { useMemo, useState } from 'react';
import { manifest } from '../content';
import { Rail, RailShortcuts } from '../components/Rail';
import { useAllUnits } from '../components/useUnit';
import type { Exercise } from '../content/types';

const DEFAULT_SEED = 20260101;
const QUESTION_COUNT = 20;

/** 固定种子的伪随机数：同一份题库 + 同一个种子永远抽到同一份卷 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Item {
  exercise: Exercise;
  unitId: string;
  head: string;
}

function pickExam(items: Item[], seed: number, count: number): Item[] {
  const rand = mulberry32(seed);
  const byChapter = new Map<number, Item[]>();
  for (const item of items) {
    const chapter = manifest.unitById[item.unitId]?.chapter ?? 0;
    const list = byChapter.get(chapter) ?? [];
    list.push(item);
    byChapter.set(chapter, list);
  }
  const chapters = [...byChapter.keys()].sort((a, b) => a - b);
  const shuffled = new Map<number, Item[]>();
  for (const chapter of chapters) {
    const list = [...(byChapter.get(chapter) ?? [])];
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    shuffled.set(chapter, list);
  }
  const total = items.length;
  const quota = new Map<number, number>();
  let assigned = 0;
  for (const chapter of chapters) {
    const size = shuffled.get(chapter)?.length ?? 0;
    const share = Math.max(1, Math.round((size / total) * count));
    quota.set(chapter, Math.min(share, size));
    assigned += Math.min(share, size);
  }
  const picked: Item[] = [];
  for (const chapter of chapters) {
    const list = shuffled.get(chapter) ?? [];
    picked.push(...list.slice(0, quota.get(chapter) ?? 0));
  }
  return picked.slice(0, Math.min(count, assigned));
}

export function MockExamPage() {
  const { units, loading } = useAllUnits();
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [showAnswers, setShowAnswers] = useState(false);

  const items = useMemo(() => {
    const out: Item[] = [];
    for (const unit of units) {
      const head = `${unit.bookNumber} ${unit.title}`;
      for (const exercise of unit.exercises) out.push({ exercise, unitId: unit.unitId, head });
    }
    return out;
  }, [units]);

  const exam = useMemo(() => pickExam(items, seed, QUESTION_COUNT), [items, seed]);

  return (
    <div className="page">
      <div className="page__main mock">
        <h1>模拟卷</h1>
        <p className="mock__lead">
          从各章练习中抽取 {QUESTION_COUNT} 道题。记下组卷编号，下次输入相同编号就能重做这份试卷。
        </p>
        <div className="mock__controls">
          <label htmlFor="mock-seed">组卷编号</label>
          <input
            id="mock-seed"
            type="number"
            value={seed}
            onChange={(e) => setSeed(Number.parseInt(e.target.value, 10) || DEFAULT_SEED)}
          />
          <button type="button" onClick={() => setShowAnswers((s) => !s)}>
            {showAnswers ? '隐藏答案' : '显示答案与解析'}
          </button>
          <button type="button" onClick={() => window.print()}>
            打印
          </button>
        </div>
        {loading && <p>加载中…</p>}
        <p className="mock__count">
          题库 {items.length} 道 · 本卷 {exam.length} 道 · 编号 {seed}
        </p>

        <ol className="mock__questions">
          {exam.map((item) => (
            <li key={item.exercise.id}>
              <p className="mock__head">
                <a href={`#/unit/${item.unitId}`}>{item.head}</a>
                <span className="mock__level">难度 {item.exercise.level}</span>
              </p>
              <p className="mock__prompt"><RichText text={item.exercise.prompt}/></p>
              {item.exercise.options && (
                <ol className="mock__options">
                  {item.exercise.options.map((opt) => (
                    <li key={opt.label} value={opt.label.charCodeAt(0) - 64}>
                      <span className="paper__opt-label">{opt.label}.</span> <RichText text={opt.text}/>
                    </li>
                  ))}
                </ol>
              )}
              {showAnswers && (
                <div className="mock__answer">
                  <p>
                    答案：{item.exercise.answer ?? '见解析'}
                    {item.exercise.accepted && item.exercise.accepted.length > 0
                      ? `（等价写法：${item.exercise.accepted.join(' / ')}）`
                      : ''}
                  </p>
                  <ol>
                    {item.exercise.solution.map((line) => (
                      <li key={line}><RichText text={line}/></li>
                    ))}
                  </ol>
                </div>
              )}
            </li>
          ))}
        </ol>
        {!loading && exam.length === 0 && <p>暂时没有可用的练习。请刷新后重试。</p>}
      </div>

      <Rail title="模拟卷">
        <section className="rail__box">
          <h3>说明</h3>
          <p>题目全部来自各单元的原创练习，不含教材原题。</p>
          <p>打印样式下会隐藏导航与答案开关。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
