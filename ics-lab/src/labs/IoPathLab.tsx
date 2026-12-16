import { useEffect, useMemo, useRef, useState } from 'react';
import {
  UNASSIGNED,
  buildPathTrace,
  checkKindPrediction,
  checkLayerPrediction,
  directionLabel,
  kindLabel,
  parsePathParams,
  type KindPrediction,
  type LayerPrediction,
  type NormalizedPathParams,
  type PathEventKind,
  type PathStep,
  type PathTrace,
} from '../core/algorithms/io/path';
import type { LabProps } from './algoRegistry';
import './IoPathLab.css';

type Parsed = { config: NormalizedPathParams } | { error: string };

function readParams(params: Record<string, unknown>, replayInit: unknown): Parsed {
  let raw = params;
  if (replayInit !== undefined) {
    if (typeof replayInit !== 'object' || replayInit === null || Array.isArray(replayInit)) {
      return { error: 'replay.init 必须是参数对象（可覆盖 layers / events）' };
    }
    raw = { ...params, ...(replayInit as Record<string, unknown>) };
  }
  try {
    return { config: parsePathParams(raw) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

type Filter = 'all' | PathEventKind;

export function IoPathLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => readParams(spec.params, replay?.init), [spec, replay?.init]);
  const config = 'error' in parsed ? null : parsed.config;
  const trace: PathTrace | null = useMemo(() => (config ? buildPathTrace(config) : null), [config]);

  const [position, setPosition] = useState(0);
  const [filter, setFilter] = useState<Filter>('all');
  const [error, setError] = useState<string | null>(null);
  const [guessKind, setGuessKind] = useState<PathEventKind>('software');
  const [guessLayer, setGuessLayer] = useState<number>(0);
  const [prediction, setPrediction] = useState<{
    stepIndex: number;
    kind: KindPrediction;
    layer: LayerPrediction;
  } | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!trace) return;
    if (replay?.step !== undefined && !appliedReplay.current) {
      appliedReplay.current = true;
      if (Number.isInteger(replay.step) && replay.step >= 0 && replay.step < trace.steps.length) {
        setPosition(replay.step);
      } else {
        setError(
          `重放步骤越界：第 ${replay.step + 1} 步不存在，可回退范围是第 1–${trace.steps.length} 步；停在第 1 步`,
        );
      }
    }
  }, [trace, replay?.step]);

  if (!trace || !config) {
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

  const steps = trace.steps;
  const current: PathStep = steps[position];
  const next: PathStep | null = position + 1 < steps.length ? steps[position + 1] : null;

  const goto = (index: number) => {
    if (!Number.isInteger(index) || index < 0 || index >= steps.length) {
      setError(`第 ${index + 1} 步越界：可回退范围是第 1–${steps.length} 步`);
      return;
    }
    setPosition(index);
    setPrediction(null);
    setError(null);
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
    goto(value - 1);
  };

  const submitPrediction = () => {
    if (!next) return;
    setPrediction({
      stepIndex: next.index,
      kind: checkKindPrediction(next, guessKind),
      layer: checkLayerPrediction(next, guessLayer, config.layers),
    });
    setPosition(next.index);
    setError(null);
  };

  const visibleSteps = steps.filter((s) => filter === 'all' || s.kind === filter);

  return (
    <section className="lab lab--iopath" data-lab-kind={spec.kind}>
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
        共 {steps.length} 步 · 软件调用 {trace.softwareCount} 步 · 硬件事件 {trace.hardwareCount} 步 · 层切换{' '}
        {trace.transitions} 次
        {trace.unassigned.length > 0 ? ` · 未归属层 ${trace.unassigned.length} 步` : ''}
      </p>

      <div className="iopath__controls">
        <button type="button" onClick={() => goto(position - 1)} disabled={position === 0}>
          上一步
        </button>
        <button type="button" onClick={() => goto(position + 1)} disabled={position + 1 >= steps.length}>
          下一步
        </button>
        <button
          type="button"
          onClick={() => {
            setPosition(0);
            setPrediction(null);
            setError(null);
          }}
        >
          重置
        </button>
        <label className="iopath__jump">
          跳到第
          <input
            type="number"
            min={1}
            max={steps.length}
            value={position + 1}
            onChange={(e) => jumpText(e.target.value)}
          />
          步（共 {steps.length} 步）
        </label>
        <span className="iopath__filter" role="group" aria-label="按事件类型筛选">
          <button type="button" className={filter === 'all' ? 'is-on' : ''} onClick={() => setFilter('all')}>
            全部
          </button>
          <button
            type="button"
            className={filter === 'software' ? 'is-on' : ''}
            onClick={() => setFilter('software')}
          >
            只看软件调用
          </button>
          <button
            type="button"
            className={filter === 'hardware' ? 'is-on' : ''}
            onClick={() => setFilter('hardware')}
          >
            只看硬件事件
          </button>
        </span>
      </div>

      {error && (
        <p className="lab__error" role="alert">
          {error}
        </p>
      )}

      <div className="iopath__grid">
        <div className="iopath__panel">
          <h5>层次（自上而下：离用户最近 → 离硬件最近）</h5>
          <ol className="iopath__layers">
            {config.layers.map((layer, i) => {
              const isCurrent = current.layerIndex === i;
              return (
                <li
                  key={layer.name}
                  className={[
                    'iopath__layer',
                    isCurrent ? 'is-current' : '',
                    isCurrent ? (current.kind === 'software' ? 'is-software' : 'is-hardware') : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span className="iopath__layer-name">
                    {i + 1}. {layer.name}
                  </span>
                  <span className="iopath__layer-role">{layer.role}</span>
                  <span className="iopath__layer-hits">命中 {trace.layerHits[i]} 步</span>
                </li>
              );
            })}
          </ol>
          <p className="lab__hint">
            高亮色：软件调用用蓝色，硬件事件用橙色；未归属层的事件不会高亮任何一层。
          </p>
        </div>

        <div className="iopath__panel">
          <h5>事件时间线</h5>
          <ol className="iopath__events">
            {visibleSteps.map((step) => (
              <li
                key={`${step.index}-${step.t}`}
                className={[
                  'iopath__event',
                  step.index === position ? 'is-current' : '',
                  step.kind === 'software' ? 'is-software' : 'is-hardware',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <button type="button" onClick={() => goto(step.index)}>
                  <span className="iopath__t">t = {step.t}</span>
                  <span className={step.kind === 'software' ? 'iopath__badge is-software' : 'iopath__badge is-hardware'}>
                    {kindLabel(step.kind)}
                  </span>
                  <span className="iopath__text">{step.text}</span>
                  <span className="iopath__where">{step.layerName ?? '未归属'}</span>
                </button>
              </li>
            ))}
          </ol>
          {visibleSteps.length === 0 && <p className="lab__hint">当前筛选条件下没有事件。</p>}
        </div>
      </div>

      <div className="iopath__current">
        <h5>
          第 {current.index + 1} 步 · t = {current.t} · {kindLabel(current.kind)}
        </h5>
        <p className="iopath__current-text">{current.text}</p>
        <p className="lab__hint">
          所在层：{current.layerName ?? '未归属'}；方向：{directionLabel(current.direction)}
          {current.layerDelta !== null && current.layerDelta !== 0
            ? `（层号变化 ${current.layerDelta > 0 ? '+' : ''}${current.layerDelta}）`
            : ''}
        </p>
        <ul className="lab__notes">
          {current.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>

      {next && (
        <div className="iopath__predict">
          <h5>先预测：下一步（t = {next.t}）是什么？</h5>
          <p className="lab__hint">提交后由追踪结果判定，答案不写在界面里。</p>
          <div className="iopath__predict-row">
            <label>
              事件类型
              <select value={guessKind} onChange={(e) => setGuessKind(e.target.value as PathEventKind)}>
                <option value="software">软件调用</option>
                <option value="hardware">硬件事件</option>
              </select>
            </label>
            <label>
              所在层
              <select value={guessLayer} onChange={(e) => setGuessLayer(Number.parseInt(e.target.value, 10))}>
                {config.layers.map((layer, i) => (
                  <option key={layer.name} value={i}>
                    {i + 1}. {layer.name}
                  </option>
                ))}
                <option value={UNASSIGNED}>未归属任何层</option>
              </select>
            </label>
            <button type="button" onClick={submitPrediction}>
              提交预测并前进一步
            </button>
          </div>
        </div>
      )}

      {prediction && (
        <div
          className={prediction.kind.correct && prediction.layer.correct ? 'lab__check is-correct' : 'lab__check is-wrong'}
          role="status"
        >
          <p>{prediction.kind.message}</p>
          <p>{prediction.layer.message}</p>
        </div>
      )}

      <div className="iopath__segments">
        <h5>软件 / 硬件分段</h5>
        <ul className="iopath__segment-list">
          {trace.segments.map((seg) => (
            <li key={`${seg.kind}-${seg.from}`} className={seg.kind === 'software' ? 'is-software' : 'is-hardware'}>
              {kindLabel(seg.kind)}：第 {seg.from + 1}–{seg.to + 1} 步（{seg.count} 步）
            </li>
          ))}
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
