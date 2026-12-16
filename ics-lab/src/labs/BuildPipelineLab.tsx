import { useEffect, useMemo, useRef, useState } from 'react';
import {
  canonicalOrder,
  chainReport,
  checkOrder,
  moveItem,
  readPipelineParams,
  shuffledOrder,
  stageById,
  stageDetail,
  type PipelineSpec,
} from '../core/algorithms/pipeline/stages';
import type { LabProps } from './algoRegistry';
import './BuildPipelineLab.css';

interface ReplayInit {
  order?: string[];
  checked?: boolean;
  selected?: string;
}

const STATUS_TEXT: Record<string, string> = {
  ok: '位置正确',
  misplaced: '位置不对',
  missing: '还没放回来',
  duplicate: '重复出现',
  unknown: '未知阶段',
};

function validateOrder(spec: PipelineSpec, order: unknown): { order: string[] } | { error: string } {
  if (!Array.isArray(order)) return { error: 'replay.init.order 必须是阶段 id 数组' };
  const known = new Set(canonicalOrder(spec));
  const unknown = order.filter((id) => typeof id !== 'string' || !known.has(id));
  if (unknown.length > 0) {
    return { error: `replay.init.order 含有未知阶段 id：${unknown.map((x) => String(x)).join('、')}` };
  }
  return { order: order.slice() };
}

export function BuildPipelineLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => readPipelineParams(spec.params), [spec]);
  const replayInit = replay?.init as ReplayInit | undefined;

  const [order, setOrder] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [seed, setSeed] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const stepApplied = useRef(false);

  const pipeline: PipelineSpec | null = 'error' in parsed ? null : parsed.spec;

  useEffect(() => {
    if (!pipeline) return;
    const canonical = canonicalOrder(pipeline);
    let next = canonical;
    if (replayInit?.order !== undefined) {
      const validated = validateOrder(pipeline, replayInit.order);
      if ('error' in validated) {
        setMessage(`${validated.error}；已改用 params 给出的正确顺序。`);
      } else {
        next = validated.order;
      }
    }
    setOrder(next);
    setSelectedId(replayInit?.selected ?? next[0] ?? null);
    setChecked(replayInit?.checked === true);
  }, [pipeline, replayInit]);

  useEffect(() => {
    if (!pipeline || order.length === 0 || stepApplied.current) return;
    stepApplied.current = true;
    if (replay?.step === undefined) return;
    if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step >= order.length) {
      setMessage(`replay.step = ${replay.step} 越界（共 ${order.length} 个阶段），停在当前状态。`);
      return;
    }
    setSelectedId(order[replay.step]);
  }, [pipeline, order, replay?.step]);

  if (!pipeline) {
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

  const effectiveOrder = order.length > 0 ? order : canonicalOrder(pipeline);
  const detail = selectedId && stageById(pipeline, selectedId) ? stageDetail(pipeline, selectedId) : null;
  const check = checkOrder(pipeline, effectiveOrder);
  const chain = chainReport(pipeline);

  const shuffle = () => {
    setOrder(shuffledOrder(pipeline, seed));
    setSeed((s) => s + 1);
    setChecked(false);
    setMessage('已打乱顺序，请用「上移 / 下移」复原，再点「提交判定」。');
  };

  const move = (from: number, to: number) => {
    try {
      setOrder(moveItem(effectiveOrder, from, to));
      setChecked(false);
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  };

  const reset = () => {
    setOrder(canonicalOrder(pipeline));
    setChecked(false);
    setMessage('已回到 params 给出的顺序。');
  };

  return (
    <section className="lab lab--pipeline" data-lab-kind={spec.kind}>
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

      <p className="lab__hint">
        源程序：<code>{pipeline.source}</code> · 共 {pipeline.stages.length} 个阶段。点阶段名看它新增了什么；可以打乱顺序再复原。
      </p>

      <div className="bp__grid">
        <div className="bp__stages">
          <h5>阶段顺序（当前排列）</h5>
          <ol className="bp__list">
            {effectiveOrder.map((id, i) => {
              const stage = stageById(pipeline, id);
              const item = check.items.find((x) => x.id === id);
              const status = checked && item ? item.status : null;
              return (
                <li key={`${id}-${i}`} className={['bp__item', selectedId === id ? 'is-selected' : '', status ? `is-${status}` : ''].filter(Boolean).join(' ')}>
                  <button type="button" className="bp__name" onClick={() => setSelectedId(id)}>
                    <span className="bp__no">{i + 1}</span>
                    {stage ? stage.name : `未知阶段「${id}」`}
                  </button>
                  <span className="bp__moves">
                    <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`把「${stage?.name ?? id}」上移`}>
                      上移
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, i + 1)}
                      disabled={i === effectiveOrder.length - 1}
                      aria-label={`把「${stage?.name ?? id}」下移`}
                    >
                      下移
                    </button>
                  </span>
                  {checked && item && <span className="bp__status">{STATUS_TEXT[item.status] ?? item.status}</span>}
                </li>
              );
            })}
          </ol>

          <div className="lab__controls">
            <button type="button" onClick={shuffle} disabled={pipeline.stages.length < 2}>
              打乱顺序
            </button>
            <button type="button" onClick={() => setChecked(true)}>
              提交判定
            </button>
            <button type="button" onClick={() => setChecked(false)} disabled={!checked}>
              隐藏判定
            </button>
            <button type="button" onClick={reset}>
              回到正确顺序
            </button>
          </div>
          {message && <p className="lab__message">{message}</p>}
          {pipeline.stages.length < 2 && <p className="lab__hint">只有一个阶段，无法打乱。</p>}
        </div>

        <div className="bp__detail">
          <h5>这个阶段新增了什么</h5>
          {detail ? (
            <>
              <p className="bp__title">
                第 {detail.position} / {detail.total} 步 · <strong>{detail.stage.name}</strong>
              </p>
              <dl className="bp__dl">
                <dt>输入</dt>
                <dd>
                  <code>{detail.stage.input}</code>
                  <span className="bp__from">来自：{detail.inputFrom}</span>
                </dd>
                <dt>新增</dt>
                <dd className="bp__adds">{detail.adds}</dd>
                <dt>输出</dt>
                <dd>
                  <code>{detail.stage.output}</code>
                  <span className="bp__from">交给：{detail.outputTo}</span>
                </dd>
              </dl>
              <p className={detail.chainOk ? 'bp__chain is-ok' : 'bp__chain is-bad'}>{detail.chainNote}</p>
            </>
          ) : (
            <p className="lab__hint">点左侧的阶段名查看详情。</p>
          )}
        </div>
      </div>

      {checked && (
        <div className={check.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
          <p>{check.message}</p>
          <p>
            已放回 {check.placed} / {check.total} 个阶段
            {check.correct ? '，顺序与 params 给出的完全一致。' : '，继续调整。'}
          </p>
        </div>
      )}

      <details className="bp__chain-report">
        <summary>相邻阶段是否衔接得上（按正确顺序）</summary>
        <ul>
          {chain.map((c) => (
            <li key={c.id} className={c.chainOk ? 'is-ok' : 'is-bad'}>
              {c.name}：{c.chainNote}
            </li>
          ))}
        </ul>
      </details>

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
