import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FIELD_LABEL,
  TimelineCursor,
  buildTimeline,
  checkFieldAnswer,
  parseTimelineParams,
  type FieldCheck,
  type NormalizedTimelineParams,
  type Timeline,
  type TimelineField,
  type TimelineNode,
} from '../core/algorithms/io/helloTimeline';
import type { LabProps } from './algoRegistry';
import './HelloTimelineLab.css';

type Parsed = { config: NormalizedTimelineParams } | { error: string };

function readParams(params: Record<string, unknown>, replayInit: unknown): Parsed {
  let raw = params;
  if (replayInit !== undefined) {
    if (typeof replayInit !== 'object' || replayInit === null || Array.isArray(replayInit)) {
      return { error: 'replay.init 必须是参数对象（可覆盖 steps）' };
    }
    raw = { ...params, ...(replayInit as Record<string, unknown>) };
  }
  try {
    return { config: parseTimelineParams(raw) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

const FIELDS: TimelineField[] = ['cpu', 'data', 'trigger'];

type StepResults = Partial<Record<TimelineField, FieldCheck>>;

export function HelloTimelineLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => readParams(spec.params, replay?.init), [spec, replay?.init]);
  const config = 'error' in parsed ? null : parsed.config;
  const timeline: Timeline | null = useMemo(() => (config ? buildTimeline(config) : null), [config]);
  const timelineKey = timeline ? JSON.stringify(config) : 'invalid';
  const cursor = useMemo(() => (timeline ? new TimelineCursor(timeline) : null), [timelineKey]);
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);

  const [quizOn, setQuizOn] = useState(false);
  const [inputs, setInputs] = useState<Record<TimelineField, string>>({ cpu: '', data: '', trigger: '' });
  const [results, setResults] = useState<Record<string, StepResults>>({});
  const [error, setError] = useState<string | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!cursor) return;
    if (replay?.step !== undefined && !appliedReplay.current) {
      appliedReplay.current = true;
      const res = cursor.goto(replay.step);
      if (!res.ok) setError(res.error ?? '重放步骤越界，停在第 1 步');
    }
    bump();
  }, [cursor, replay?.step]);

  useEffect(() => {
    setInputs({ cpu: '', data: '', trigger: '' });
  }, [cursor?.position]);

  if (!cursor || !timeline) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__question">{spec.question}</p>
        <p className="lab__missing" role="alert">
          实验参数不合法：{'error' in parsed ? parsed.error : '未知原因'}
        </p>
      </section>
    );
  }

  const node: TimelineNode = cursor.node;
  const stepResults = results[node.step.id] ?? {};
  const sequentialNext = cursor.sequentialNext;

  const move = (action: () => { ok: boolean; error?: string } | null) => {
    const res = action();
    if (res && !res.ok) {
      setError(res.error ?? '操作失败');
      return;
    }
    setError(null);
    bump();
  };

  const submitQuiz = () => {
    const next: StepResults = {};
    for (const field of FIELDS) {
      next[field] = checkFieldAnswer(node.step, field, inputs[field]);
    }
    setResults((prev) => ({ ...prev, [node.step.id]: next }));
  };

  const jumpText = (text: string) => {
    if (text.trim() === '') {
      setError('请输入要跳到的步骤序号（从 1 开始）。');
      return;
    }
    const value = Number.parseInt(text, 10);
    if (!Number.isInteger(value)) {
      setError(`「${text}」不是整数步骤序号。`);
      return;
    }
    move(() => cursor.goto(value - 1));
  };

  return (
    <section className="lab lab--timeline" data-lab-kind={spec.kind}>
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

      <p className="lab__stats">
        共 {timeline.nodes.length} 步 · 终点 {timeline.terminals.length} 步 · 回边 {timeline.backEdgeCount} 条 · 最大深度{' '}
        {timeline.maxDepth}
        {timeline.orphans.length > 0 ? ` · 从第 1 步走不到 ${timeline.orphans.length} 步` : ''}
      </p>

      <div className="tl__controls">
        <button type="button" onClick={() => move(() => cursor.stepBack() && { ok: true })} disabled={cursor.position === 0}>
          上一步
        </button>
        <button
          type="button"
          onClick={() => move(() => cursor.stepForward() && { ok: true })}
          disabled={sequentialNext === null}
        >
          下一步（按顺序）
        </button>
        <button
          type="button"
          onClick={() => {
            cursor.reset();
            setError(null);
            bump();
          }}
        >
          重置
        </button>
        <label className="tl__jump">
          跳到第
          <input
            type="number"
            min={1}
            max={cursor.length}
            value={cursor.position + 1}
            onChange={(e) => jumpText(e.target.value)}
          />
          步（共 {cursor.length} 步）
        </label>
        <label className="tl__quiz-toggle">
          <input type="checkbox" checked={quizOn} onChange={(e) => setQuizOn(e.target.checked)} />
          自测模式（先自己答，再判定）
        </label>
      </div>

      {error && (
        <p className="lab__error" role="alert">
          {error}
        </p>
      )}

      <ol className="tl__rail">
        {timeline.nodes.map((n) => {
          const checked = results[n.step.id];
          const allCorrect = checked !== undefined && FIELDS.every((f) => checked[f]?.correct === true);
          return (
            <li
              key={n.step.id}
              className={[
                'tl__node',
                n.index === cursor.position ? 'is-current' : '',
                n.isTerminal ? 'is-terminal' : '',
                n.reachable ? '' : 'is-unreachable',
                allCorrect ? 'is-checked' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <button type="button" onClick={() => move(() => cursor.goto(n.index))}>
                <span className="tl__node-no">{n.index + 1}</span>
                <span className="tl__node-title">{n.step.title}</span>
                {n.isTerminal && <span className="tl__tag">终点</span>}
                {!n.reachable && <span className="tl__tag is-warn">走不到</span>}
                {allCorrect && <span className="tl__tag is-ok">已答对</span>}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="tl__card">
        <h5>
          第 {node.index + 1} 步 · {node.step.title}
          <span className="tl__id">（id：{node.step.id}）</span>
        </h5>

        <div className="tl__fields">
          {FIELDS.map((field) => {
            const check = stepResults[field];
            return (
              <div key={field} className="tl__field">
                <span className="tl__field-label">{FIELD_LABEL[field]}</span>
                {quizOn ? (
                  <>
                    <input
                      value={inputs[field]}
                      onChange={(e) => setInputs((prev) => ({ ...prev, [field]: e.target.value }))}
                      aria-label={FIELD_LABEL[field]}
                    />
                    {check && (
                      <p className={check.correct ? 'tl__check is-correct' : check.close ? 'tl__check is-close' : 'tl__check is-wrong'}>
                        {check.message}
                      </p>
                    )}
                  </>
                ) : (
                  <span className="tl__field-value">{node.step[field]}</span>
                )}
              </div>
            );
          })}
        </div>

        {quizOn && (
          <div className="tl__quiz-actions">
            <button type="button" onClick={submitQuiz}>
              提交这一页的三栏答案并判定
            </button>
            <button
              type="button"
              onClick={() => setInputs({ cpu: node.step.cpu, data: node.step.data, trigger: node.step.trigger })}
            >
              填入标准答案
            </button>
          </div>
        )}

        <div className="tl__links">
          <span className="tl__links-label">这一步可能跳到：</span>
          {node.nextIds.length === 0 && <span className="tl__hint">没有出边，这是时间线的终点。</span>}
          {node.nextIds.map((id) => {
            const target = timeline.nodes.find((n) => n.step.id === id);
            const isBack = node.backEdges.includes(id);
            return (
              <button
                key={id}
                type="button"
                className={isBack ? 'is-back' : ''}
                onClick={() => move(() => cursor.followLink(id))}
              >
                {target ? `${target.index + 1}. ${target.step.title}` : id}
                {isBack ? '（回退到更早的一步）' : ''}
              </button>
            );
          })}
        </div>

        <p className="tl__hint">
          入边 {node.inDegree} 条 · 出边 {node.outDegree} 条 · 从第 1 步出发{' '}
          {node.depth === null ? '走不到' : `最短 ${node.depth} 步`}
        </p>
      </div>

      <div className="tl__summary">
        <h5>由 links 推出的结构</h5>
        <ul className="tl__summary-list">
          <li>
            终点步骤：
            {timeline.terminals.length === 0
              ? '无'
              : timeline.terminals.map((i) => `${i + 1}. ${timeline.nodes[i].step.title}`).join('、')}
          </li>
          <li>回边：{timeline.backEdgeCount} 条{timeline.backEdgeCount > 0 ? '（指向自身或更早的步骤，例如中断返回）' : ''}</li>
          <li>
            从第 1 步走不到的步骤：
            {timeline.orphans.length === 0
              ? '无'
              : timeline.orphans.map((i) => `${i + 1}. ${timeline.nodes[i].step.title}`).join('、')}
          </li>
        </ul>
      </div>

      {spec.notes && spec.notes.length > 0 && (
        <ul className="lab__assumptions">
          {spec.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
