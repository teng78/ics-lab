import { useMemo, useState } from 'react';
import {
  CLASS_OPTIONS,
  ROLE_LABEL,
  analyzeTimeline,
  checkEventCard,
  checkTimeline,
  eventQuestions,
  labTasks,
  parseEventCardsParams,
  shuffledOrder,
  taskAt,
  type Dimension,
  type EventCardResult,
  type EventCardsParams,
  type LabTask,
  type TimelineAnalysis,
  type TimelineAnswers,
  type TimelineCheck,
} from '../core/algorithms/process/events';
import type { LabProps } from './algoRegistry';
import './EventCardsLab.css';

function mergeParams(base: Record<string, unknown>, init: unknown): Record<string, unknown> {
  if (init && typeof init === 'object' && !Array.isArray(init)) {
    return { ...base, ...(init as Record<string, unknown>) };
  }
  return base;
}

export function EventCardsLab({ spec, replay }: LabProps) {
  const rawParams = useMemo(() => mergeParams(spec.params, replay?.init), [spec.params, replay?.init]);
  const parsed = useMemo(() => parseEventCardsParams(rawParams), [rawParams]);
  const params: EventCardsParams | null = parsed.ok ? parsed.value : null;

  const tasks = useMemo(() => (params ? labTasks(params) : []), [params]);
  const questions = useMemo(() => (params ? eventQuestions(params) : []), [params]);
  const analyses = useMemo(() => {
    if (!params) return [] as (TimelineAnalysis | null)[];
    return params.timelines.map((t) => {
      const a = analyzeTimeline(params, t.id);
      return a.ok ? a.value : null;
    });
  }, [params]);

  const replayStep = useMemo(() => {
    if (!params || replay?.step === undefined) return { step: 0, error: null as string | null };
    const r = taskAt(params, replay.step);
    return r.ok ? { step: r.value.step, error: null } : { step: 0, error: `重放失败：${r.error}` };
  }, [params, replay?.step]);

  const [step, setStep] = useState(replayStep.step);
  const [message, setMessage] = useState<string | null>(replayStep.error);
  const [jumpText, setJumpText] = useState(String(replayStep.step));
  const [seed, setSeed] = useState(1);
  const [eventAnswers, setEventAnswers] = useState<Record<string, Partial<Record<Dimension, string>>>>({});
  const [eventResults, setEventResults] = useState<Record<string, EventCardResult>>({});
  const [orders, setOrders] = useState<Record<string, number[]>>({});
  const [timelineAnswers, setTimelineAnswers] = useState<Record<string, TimelineAnswers>>({});
  const [timelineResults, setTimelineResults] = useState<Record<string, TimelineCheck>>({});

  const defaultOrders = useMemo(() => {
    const out: Record<string, number[]> = {};
    if (!params) return out;
    params.timelines.forEach((t, i) => {
      out[t.id] = shuffledOrder(t.steps.length, seed + i);
    });
    return out;
  }, [params, seed]);

  if (!parsed.ok || !params) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{parsed.ok ? '未知原因' : parsed.error}
        </p>
      </section>
    );
  }

  const task: LabTask | undefined = tasks[step];
  const orderFor = (id: string): number[] => orders[id] ?? defaultOrders[id] ?? [];

  const gotoStep = (target: number) => {
    const r = taskAt(params, target);
    if (!r.ok) {
      setMessage(r.error);
      return;
    }
    setStep(r.value.step);
    setJumpText(String(r.value.step));
    setMessage(null);
  };

  const setAnswer = (eventId: string, dimension: Dimension, value: string) => {
    setEventAnswers((prev) => ({ ...prev, [eventId]: { ...(prev[eventId] ?? {}), [dimension]: value } }));
    setEventResults((prev) => {
      if (!(eventId in prev)) return prev;
      const next = { ...prev };
      delete next[eventId];
      return next;
    });
  };

  const submitEvent = (eventId: string) => {
    const r = checkEventCard(params, eventId, eventAnswers[eventId] ?? {});
    if (!r.ok) {
      setMessage(r.error);
      return;
    }
    setEventResults((prev) => ({ ...prev, [eventId]: r.value }));
    setMessage(null);
  };

  const clearEvent = (eventId: string) => {
    setEventAnswers((prev) => {
      const next = { ...prev };
      delete next[eventId];
      return next;
    });
    setEventResults((prev) => {
      const next = { ...prev };
      delete next[eventId];
      return next;
    });
    setMessage(null);
  };

  const setTimelineAnswer = (id: string, patch: TimelineAnswers) => {
    setTimelineAnswers((prev) => ({ ...prev, [id]: { ...(prev[id] ?? {}), ...patch } }));
    setTimelineResults((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const move = (id: string, pos: number, delta: number) => {
    const order = orderFor(id).slice();
    const target = pos + delta;
    if (target < 0 || target >= order.length) return;
    const tmp = order[pos];
    order[pos] = order[target];
    order[target] = tmp;
    setOrders((prev) => ({ ...prev, [id]: order }));
    setTimelineResults((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const reshuffle = (id: string) => {
    setOrders((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setSeed((s) => s + 1);
    setTimelineResults((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const submitTimeline = (id: string) => {
    const r = checkTimeline(params, id, orderFor(id), timelineAnswers[id] ?? {});
    if (!r.ok) {
      setMessage(r.error);
      return;
    }
    setTimelineResults((prev) => ({ ...prev, [id]: r.value }));
    setMessage(null);
  };

  const renderEventCard = (t: LabTask) => {
    const question = questions[t.index];
    const answers = eventAnswers[question.eventId] ?? {};
    const result = eventResults[question.eventId];
    return (
      <div className="evc__card">
        <h5>
          事件 {t.index + 1} / {params.events.length}：{question.name}
        </h5>
        <p className="lab__hint">对每张卡片判断类型、发生原因、响应时机与恢复位置，提交后由引擎判定。</p>
        {question.questions.map((q) => (
          <fieldset className="evc__group" key={q.dimension}>
            <legend>{q.label}</legend>
            {q.options.map((o) => (
              <label key={o.value} className={answers[q.dimension] === o.value ? 'is-selected' : ''}>
                <input
                  type="radio"
                  name={`${question.eventId}-${q.dimension}`}
                  value={o.value}
                  checked={answers[q.dimension] === o.value}
                  onChange={() => setAnswer(question.eventId, q.dimension, o.value)}
                />
                {o.label}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="lab__controls">
          <button type="button" onClick={() => submitEvent(question.eventId)}>
            提交判定
          </button>
          <button type="button" onClick={() => clearEvent(question.eventId)}>
            清空重做
          </button>
        </div>
        {result && (
          <div className={result.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
            <p className="evc__verdict">{result.correct ? '四项全部正确' : '有判断不对'}</p>
            <ul>
              {result.results.map((r) => (
                <li key={r.dimension} className={r.correct ? 'evc__ok' : 'evc__bad'}>
                  {r.label}：{r.note}
                  {r.correct ? '' : `（你选的是「${r.selected ?? '未作答'}」）`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  const renderTimeline = (t: LabTask) => {
    const analysis = analyses[t.index];
    if (!analysis) {
      return <p className="lab__error">这条时间线无法分析。</p>;
    }
    const order = orderFor(analysis.id);
    const answers = timelineAnswers[analysis.id] ?? {};
    const result = timelineResults[analysis.id];
    const revealed = Boolean(result);

    return (
      <div className="evc__card">
        <h5>
          时间线 {t.index + 1} / {params.timelines.length}：{analysis.title}
        </h5>
        <p className="lab__hint">
          先把步骤按时间顺序排好，再指出「响应时刻」（CPU 转入内核 / 调度的那一步）、「恢复位置」（处理完回到的那一步）以及这条时间线属于哪一类。
        </p>

        {analysis.notes.length > 0 && (
          <ul className="evc__notes">
            {analysis.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}

        <div className="evc__table-wrap">
          <table className="evc__table">
            <thead>
              <tr>
                <th>位置</th>
                <th>步骤</th>
                <th>执行者</th>
                {revealed && <th>t</th>}
                <th>响应时刻</th>
                <th>恢复位置</th>
                <th>调整顺序</th>
              </tr>
            </thead>
            <tbody>
              {order.map((origIndex, pos) => {
                const s = analysis.steps[origIndex];
                return (
                  <tr key={origIndex}>
                    <td>{pos + 1}</td>
                    <td>
                      {s.text}
                      {revealed && (
                        <span className="evc__role">{s.role ? ROLE_LABEL[s.role] : '角色未知'}</span>
                      )}
                    </td>
                    <td>{s.actor}</td>
                    {revealed && <td className="evc__dec">{s.t}</td>}
                    <td>
                      <input
                        type="radio"
                        name={`${analysis.id}-response`}
                        value={origIndex}
                        checked={answers.responseStep === origIndex}
                        disabled={analysis.responseStep === null}
                        onChange={() => setTimelineAnswer(analysis.id, { responseStep: origIndex })}
                      />
                    </td>
                    <td>
                      <input
                        type="radio"
                        name={`${analysis.id}-resume`}
                        value={origIndex}
                        checked={answers.resumeStep === origIndex}
                        disabled={analysis.resumeStep === null}
                        onChange={() => setTimelineAnswer(analysis.id, { resumeStep: origIndex })}
                      />
                    </td>
                    <td>
                      <button type="button" onClick={() => move(analysis.id, pos, -1)} disabled={pos === 0}>
                        上移
                      </button>
                      <button
                        type="button"
                        onClick={() => move(analysis.id, pos, 1)}
                        disabled={pos === order.length - 1}
                      >
                        下移
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <fieldset className="evc__group">
          <legend>时间线类型</legend>
          {CLASS_OPTIONS.map((o) => (
            <label key={o.value} className={answers.classification === o.value ? 'is-selected' : ''}>
              <input
                type="radio"
                name={`${analysis.id}-class`}
                value={o.value}
                checked={answers.classification === o.value}
                disabled={analysis.classification === null}
                onChange={() => setTimelineAnswer(analysis.id, { classification: o.value })}
              />
              {o.label}
            </label>
          ))}
        </fieldset>

        <div className="lab__controls">
          <button type="button" onClick={() => submitTimeline(analysis.id)}>
            提交判定
          </button>
          <button type="button" onClick={() => reshuffle(analysis.id)}>
            重新打乱
          </button>
        </div>

        {result && (
          <div className={result.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
            <p className="evc__verdict">{result.correct ? '这条时间线全部判对' : '有判断不对'}</p>
            <ul>
              <li className={result.order.correct ? 'evc__ok' : 'evc__bad'}>步骤顺序：{result.order.note}</li>
              {[result.response, result.resume, result.classification].map((c) => (
                <li key={c.label} className={c.correct === false ? 'evc__bad' : 'evc__ok'}>
                  {c.label}：{c.note}
                  {c.available && c.correct === false && c.selected ? `（你选的是「${c.selected}」）` : ''}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="lab lab--evc" data-lab-kind={spec.kind}>
      <header className="lab__head">
        <h4>{spec.title}</h4>
        <p className="lab__question">{spec.question}</p>
        {spec.tasks && spec.tasks.length > 0 && (
          <ol className="lab__tasks">
            {spec.tasks.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        )}
      </header>

      <div className="lab__controls">
        <button type="button" onClick={() => gotoStep(step - 1)} disabled={step === 0}>
          上一张
        </button>
        <button type="button" onClick={() => gotoStep(step + 1)} disabled={step >= tasks.length - 1}>
          下一张
        </button>
        <label className="lab__jump">
          跳到第
          <input
            type="number"
            min={0}
            max={Math.max(0, tasks.length - 1)}
            value={jumpText}
            onChange={(e) => setJumpText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const target = Number.parseInt(jumpText.trim(), 10);
                if (!Number.isInteger(target)) setMessage(`「${jumpText}」不是整数序号`);
                else gotoStep(target);
              }
            }}
          />
          张（0–{Math.max(0, tasks.length - 1)}）
        </label>
        <button
          type="button"
          onClick={() => {
            const target = Number.parseInt(jumpText.trim(), 10);
            if (!Number.isInteger(target)) setMessage(`「${jumpText}」不是整数序号`);
            else gotoStep(target);
          }}
        >
          跳转
        </button>
        <span className="lab__stats">
          第 {step} / {Math.max(0, tasks.length - 1)} 张 · 共 {params.events.length} 个事件、
          {params.timelines.length} 条时间线
        </span>
      </div>

      {message && (
        <p className="lab__error" role="alert">
          {message}
        </p>
      )}

      {task ? (task.type === 'event' ? renderEventCard(task) : renderTimeline(task)) : null}

      <ul className="lab__assumptions">
        <li>事件卡片的选项来自全部事件取值的并集，判定就是与 params 里的真值比较。</li>
        <li>时间线的正确顺序由 t 排序得到；角色优先用 params 里的 role，否则按 actor 名称推断并在界面上标出。</li>
        <li>响应时刻 = 第一条内核 / 调度步骤；恢复位置 = 响应之后第一条用户态步骤。</li>
        {spec.notes?.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </section>
  );
}
