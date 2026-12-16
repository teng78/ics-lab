import { useState } from 'react';
import type { Exercise } from '../content/types';
import { getAttempt, recordAttempt } from '../data/learning';
import { RichText } from './Math';
import { SourceBadge } from './SourceBadge';

function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, '');
}

function numericEqual(a: string, b: string): boolean {
  const na = Number(a);
  const nb = Number(b);
  if (Number.isFinite(na) && Number.isFinite(nb) && a.trim() !== '' && b.trim() !== '') return na === nb;
  return normalize(a) === normalize(b);
}

function judgeAnswer(exercise: Exercise, answer: string): boolean | null {
  switch (exercise.kind) {
    case 'choice':
    case 'judge':
      return exercise.answer !== undefined && normalize(answer) === normalize(exercise.answer);
    case 'multi': {
      if (!exercise.answer) return null;
      const expected = exercise.answer.split(',').map((s) => normalize(s)).sort();
      const given = answer.split(',').map((s) => normalize(s)).filter(Boolean).sort();
      return expected.length === given.length && expected.every((v, i) => v === given[i]);
    }
    case 'numeric': {
      const accepted = exercise.accepted ?? (exercise.answer ? [exercise.answer] : []);
      return accepted.some((candidate) => numericEqual(answer, candidate));
    }
    default:
      return null;
  }
}

export function ExerciseView({ exercise, unitId }: { exercise: Exercise; unitId: string }) {
  const previous = getAttempt(exercise.id);
  const [choice, setChoice] = useState<string>('');
  const [multi, setMulti] = useState<string[]>([]);
  const [text, setText] = useState<string>('');
  const [hintsShown, setHintsShown] = useState(0);
  const [result, setResult] = useState<'unsubmitted' | 'correct' | 'wrong' | 'self'>('unsubmitted');
  const [showSolution, setShowSolution] = useState(false);

  const currentAnswer = (): string => {
    if (exercise.kind === 'choice' || exercise.kind === 'judge') return choice;
    if (exercise.kind === 'multi') return multi.join(',');
    return text;
  };

  const submit = () => {
    const answer = currentAnswer();
    if (!answer.trim()) return;
    const verdict = judgeAnswer(exercise, answer);
    if (verdict === null) {
      setResult('self');
      return;
    }
    recordAttempt(exercise.id, unitId, answer, verdict, exercise.replay);
    setResult(verdict ? 'correct' : 'wrong');
    setShowSolution(true);
  };

  const selfMark = (correct: boolean) => {
    recordAttempt(exercise.id, unitId, text, correct, exercise.replay);
    setResult(correct ? 'correct' : 'wrong');
    setShowSolution(true);
  };

  const retry = () => {
    setResult('unsubmitted');
    setShowSolution(false);
    setChoice('');
    setMulti([]);
    setText('');
  };

  return (
    <section className="exercise" id={exercise.id}>
      <header className="exercise__head">
        <span className="exercise__level">难度 {exercise.level}</span>
        <span className="exercise__kind">{exercise.kind}</span>
        <SourceBadge source={exercise.source} />
        {previous && (
          <span className={previous.correct ? 'exercise__prev is-correct' : 'exercise__prev is-wrong'}>
            上次{previous.correct ? '答对' : '答错'}
          </span>
        )}
      </header>

      <p className="exercise__prompt">
        <RichText text={exercise.prompt} />
      </p>

      {exercise.options && (
        <ul className="exercise__options">
          {exercise.options.map((opt) => {
            const checked = exercise.kind === 'multi' ? multi.includes(opt.label) : choice === opt.label;
            return (
              <li key={opt.label}>
                <label>
                  <input
                    type={exercise.kind === 'multi' ? 'checkbox' : 'radio'}
                    name={exercise.id}
                    checked={checked}
                    onChange={() => {
                      if (exercise.kind === 'multi') {
                        setMulti((prev) =>
                          prev.includes(opt.label) ? prev.filter((l) => l !== opt.label) : [...prev, opt.label],
                        );
                      } else {
                        setChoice(opt.label);
                      }
                    }}
                  />
                  <span className="exercise__label">{opt.label}</span>
                  <RichText text={opt.text} />
                </label>
              </li>
            );
          })}
        </ul>
      )}

      {exercise.kind === 'judge' && !exercise.options && (
        <ul className="exercise__options">
          {[
            { label: 'true', text: '正确' },
            { label: 'false', text: '错误' },
          ].map((opt) => (
            <li key={opt.label}>
              <label>
                <input
                  type="radio"
                  name={exercise.id}
                  checked={choice === opt.label}
                  onChange={() => setChoice(opt.label)}
                />
                <span className="exercise__label">{opt.label === 'true' ? '对' : '错'}</span>
                {opt.text}
              </label>
            </li>
          ))}
        </ul>
      )}

      {!exercise.options && exercise.kind !== 'judge' && (
        <label className="exercise__input">
          {exercise.kind === 'numeric' ? '答案' : '你的作答'}
          <textarea
            value={text}
            rows={exercise.kind === 'numeric' ? 1 : 4}
            onChange={(e) => setText(e.target.value)}
            placeholder={exercise.unit ? `单位：${exercise.unit}` : undefined}
          />
        </label>
      )}

      <div className="exercise__actions">
        {result === 'unsubmitted' && (
          <button type="button" onClick={submit}>
            提交
          </button>
        )}
        {result === 'self' && (
          <>
            <button type="button" onClick={() => selfMark(true)}>
              对照后自评：答对了
            </button>
            <button type="button" onClick={() => selfMark(false)}>
              对照后自评：没答对
            </button>
          </>
        )}
        {(result === 'correct' || result === 'wrong') && (
          <button type="button" onClick={retry}>
            再做一次
          </button>
        )}
        {exercise.hints.length > 0 && hintsShown < exercise.hints.length && (
          <button type="button" onClick={() => setHintsShown((n) => n + 1)}>
            看提示 {hintsShown + 1}/{exercise.hints.length}
          </button>
        )}
        {!showSolution && (
          <button type="button" onClick={() => setShowSolution(true)}>
            看解答
          </button>
        )}
      </div>

      {hintsShown > 0 && (
        <ol className="exercise__hints">
          {exercise.hints.slice(0, hintsShown).map((h) => (
            <li key={h}>
              <RichText text={h} />
            </li>
          ))}
        </ol>
      )}

      {result === 'correct' && <p className="exercise__result is-correct">回答正确。</p>}
      {result === 'wrong' && (
        <p className="exercise__result is-wrong">
          回答有误，已记入错题本。
          {exercise.replay && (
            <>
              {' '}
              <a href={`#/unit/${unitId}?replay=${encodeURIComponent(exercise.id)}`}>回到出错现场</a>
            </>
          )}
        </p>
      )}

      {showSolution && (
        <div className="exercise__solution">
          <p className="exercise__pre">解答：</p>
          <ol>
            {exercise.solution.map((s) => (
              <li key={s}>
                <RichText text={s} />
              </li>
            ))}
          </ol>
          {exercise.selfCheck && exercise.selfCheck.length > 0 && (
            <>
              <p className="exercise__pre">自评要点：</p>
              <ul>
                {exercise.selfCheck.map((s) => (
                  <li key={s}>
                    <RichText text={s} />
                  </li>
                ))}
              </ul>
            </>
          )}
          {exercise.keyStep && <p className="exercise__keystep">关键步骤：{exercise.keyStep}</p>}
        </div>
      )}
    </section>
  );
}
