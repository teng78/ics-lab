import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LabParamError,
  analyzeDiskTiming,
  checkRotationPrediction,
  parseDiskParams,
  type RotationPredictionCheck,
} from '../core/algorithms/storage/disk';
import type { LabProps } from './algoRegistry';
import './DiskTimingLab.css';

/** replay.init 用来覆盖初态：与 spec.params 合并后重新校验 */
function resolveParams(base: Record<string, unknown>, init: unknown): Record<string, unknown> {
  if (init === undefined || init === null) return base;
  if (typeof init !== 'object' || Array.isArray(init)) {
    throw new LabParamError('replay.init 必须是对象（用于覆盖 params 的初态）');
  }
  return { ...base, ...(init as Record<string, unknown>) };
}

/** 只接受非负整数；非法返回 null（不做截断） */
function parseTrackText(text: string): number | null {
  const t = text.trim();
  if (!/^\d+$/.test(t)) return null;
  const v = Number(t);
  return Number.isSafeInteger(v) ? v : null;
}

function ms(value: number): string {
  return `${value.toFixed(3)} ms`;
}

export function DiskTimingLab({ spec, replay }: LabProps) {
  const [override, setOverride] = useState<Record<string, unknown> | null>(null);
  const parsed = useMemo(() => {
    try {
      const merged = resolveParams(spec.params, replay?.init);
      const effective = override ? { ...merged, ...override } : merged;
      return { params: parseDiskParams(effective) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }, [spec.params, replay?.init, override]);

  const timing = useMemo(() => ('error' in parsed ? null : analyzeDiskTiming(parsed.params)), [parsed]);

  const [cursor, setCursor] = useState(0);
  const [guessText, setGuessText] = useState('');
  const [check, setCheck] = useState<RotationPredictionCheck | null>(null);
  const [trackText, setTrackText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!timing || appliedReplay.current || replay?.step === undefined) return;
    appliedReplay.current = true;
    const total = timing.requests.length;
    if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > total) {
      setMessage(`replay.step = ${String(replay.step)} 越界（可选 0–${total}），已停在最后一步。`);
      setCursor(total);
      return;
    }
    setCursor(replay.step);
  }, [timing, replay?.step]);

  if (!timing) {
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

  const total = timing.requests.length;
  const position = Math.min(cursor, total);
  const visible = timing.requests.slice(0, position);
  const last = visible.length > 0 ? visible[visible.length - 1] : null;

  const step = (delta: number) => {
    setCursor(Math.min(Math.max(position + delta, 0), total));
    setMessage(null);
  };

  const jump = (value: number) => {
    if (!Number.isInteger(value) || value < 0 || value > total) {
      setMessage(`第 ${value} 步越界：可选 0–${total}，已停在第 ${position} 步。`);
      return;
    }
    setCursor(value);
    setMessage(null);
  };

  const submitGuess = () => {
    const text = guessText.trim();
    if (text === '') {
      setMessage('先填一个平均旋转等待（单位 ms）再提交。');
      return;
    }
    const value = Number(text);
    if (!Number.isFinite(value)) {
      setMessage(`「${text}」不是数字，预测没有提交。`);
      return;
    }
    setCheck(checkRotationPrediction(timing, value));
    setMessage(null);
  };

  const appendTrack = () => {
    const value = parseTrackText(trackText);
    if (value === null) {
      setMessage(`「${trackText}」不是非负整数磁道号（支持 12）。已停在第 ${position} 步，没有追加。`);
      return;
    }
    const nextQueue = [...timing.params.queue, value];
    try {
      parseDiskParams({ ...timing.params, queue: nextQueue });
    } catch (error) {
      setMessage(`追加失败：${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    setOverride({ queue: nextQueue });
    setCursor(nextQueue.length);
    setTrackText('');
    setMessage(`已在队列末尾追加磁道 ${value}，并跳到新的最后一步。`);
  };

  const maxTotal = Math.max(...timing.requests.map((r) => r.totalMs), 1);

  return (
    <section className="lab lab--disk" data-lab-kind={spec.kind}>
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

      <div className="disk__facts">
        <span>转速：{timing.params.rpm} rpm</span>
        <span>旋转一圈：{ms(timing.rotationMs)}</span>
        <span>平均旋转等待：{ms(timing.avgRotationalMs)}</span>
        <span>
          每磁道 {timing.params.sectorsPerTrack} 扇区、每扇区 {timing.params.sectorBytes} B
        </span>
        <span>传输一个扇区：{ms(timing.sectorTransferMs)}</span>
        <span>传输速率：{(timing.transferRateBps / 1e6).toFixed(2)} MB/s</span>
        <span>
          寻道模型：
          {timing.seekModel === 'fixed'
            ? `平均寻道时间 ${timing.params.seekMs} ms（每次请求固定）`
            : `每磁道 ${timing.params.seekMs} ms × 移动磁道数`}
        </span>
        <span>磁头初始磁道：{timing.startTrack}</span>
      </div>

      <div className="lab__controls">
        <button type="button" onClick={() => step(-1)} disabled={position === 0}>
          上一步
        </button>
        <button type="button" onClick={() => step(1)} disabled={position === total}>
          下一步
        </button>
        <button
          type="button"
          onClick={() => {
            setCursor(0);
            setCheck(null);
            setMessage(null);
          }}
        >
          重置
        </button>
        <label className="lab__jump">
          跳到第
          <input
            type="number"
            min={0}
            max={total}
            value={position}
            onChange={(e) => jump(Number.parseInt(e.target.value || '0', 10))}
          />
          步（共 {total} 个请求）
        </label>
      </div>

      {message && <p className="lab__message">{message}</p>}
      {position === total && <p className="lab__done">队列已全部处理完。</p>}

      <div className="disk__predict">
        <h5>先预测：平均旋转等待是多少毫秒？</h5>
        <div className="disk__predict-row">
          <label>
            平均旋转等待（ms）
            <input
              value={guessText}
              size={10}
              placeholder="例如 4.17"
              onChange={(e) => setGuessText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitGuess();
              }}
            />
          </label>
          <button type="button" onClick={submitGuess}>
            提交预测
          </button>
          <button
            type="button"
            onClick={() => {
              setGuessText('');
              setCheck(null);
            }}
          >
            清空
          </button>
        </div>
        {check && (
          <div className={check.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
            {check.actual === null ? (
              <p>没有收到有效的预测值。</p>
            ) : (
              <p>
                你填 {check.actual} ms，按 {timing.params.rpm} rpm 算出的期望值是 {check.expected.toFixed(4)} ms（允许 ±
                {check.tolerance} ms 的舍入误差）→ {check.correct ? '正确' : '不正确'}。
              </p>
            )}
          </div>
        )}
      </div>

      <div className="disk__panel">
        <h5>请求队列（FCFS；已处理 {position} / {total} 个）</h5>
        <div className="disk__scroll">
          <table className="disk__table">
            <thead>
              <tr>
                <th>序号</th>
                <th>磁道</th>
                <th>从</th>
                <th>移动磁道数</th>
                <th>寻道</th>
                <th>旋转等待</th>
                <th>传输</th>
                <th>小计</th>
                <th>累计</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.index} className={r.index === position - 1 ? 'is-current' : ''}>
                  <td>{r.index + 1}</td>
                  <td>{r.track}</td>
                  <td>{r.fromTrack}</td>
                  <td>{r.trackDistance}</td>
                  <td>{ms(r.seekMs)}</td>
                  <td>{ms(r.rotationMs)}</td>
                  <td>{ms(r.transferMs)}</td>
                  <td>{ms(r.totalMs)}</td>
                  <td>{ms(r.cumulativeMs)}</td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={9}>还没有处理任何请求。点「下一步」开始。</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="disk__panel">
        <h5>时间构成（每条按该请求的小计归一）</h5>
        <ul className="disk__bars">
          {timing.requests.map((r) => (
            <li key={r.index} className={r.index < position ? '' : 'is-pending'}>
              <span className="disk__bar-label">
                #{r.index + 1} 磁道 {r.track}
              </span>
              <span className="disk__bar" style={{ width: `${Math.max((r.totalMs / maxTotal) * 100, 2)}%` }}>
                <span
                  className="disk__bar-seg disk__bar-seg--seek"
                  style={{ width: `${(r.seekMs / r.totalMs) * 100}%` }}
                  title={`寻道 ${ms(r.seekMs)}`}
                />
                <span
                  className="disk__bar-seg disk__bar-seg--rot"
                  style={{ width: `${(r.rotationMs / r.totalMs) * 100}%` }}
                  title={`旋转等待 ${ms(r.rotationMs)}`}
                />
                <span
                  className="disk__bar-seg disk__bar-seg--xfer"
                  style={{ width: `${(r.transferMs / r.totalMs) * 100}%` }}
                  title={`传输 ${ms(r.transferMs)}`}
                />
              </span>
              <span className="disk__bar-value">{ms(r.totalMs)}</span>
            </li>
          ))}
        </ul>
        <p className="lab__hint">深色为寻道，中色为旋转等待，浅色为传输；未处理到的请求按灰显示。</p>
      </div>

      <div className="disk__panel">
        <h5>汇总（执行到第 {position} 步为止）</h5>
        {last ? (
          <ul className="disk__stats">
            <li>累计时间：{ms(last.cumulativeMs)}</li>
            <li>已处理请求数：{visible.length}；平均每个请求：{ms(last.cumulativeMs / visible.length)}</li>
            <li>
              累计寻道：{ms(visible.reduce((s, r) => s + r.seekMs, 0))}；累计旋转等待：
              {ms(visible.reduce((s, r) => s + r.rotationMs, 0))}；累计传输：
              {ms(visible.reduce((s, r) => s + r.transferMs, 0))}
            </li>
            <li>累计移动磁道数：{visible.reduce((s, r) => s + r.trackDistance, 0)}</li>
            <li>整个队列全部处理完：{ms(timing.totalMs)}；平均每个请求：{ms(timing.averageMs)}</li>
          </ul>
        ) : (
          <p className="lab__hint">处理完至少一个请求后才有汇总。</p>
        )}
      </div>

      <div className="disk__editor">
        <h5>追加一个请求（改完后从头重新计时）</h5>
        <div className="disk__editor-row">
          <label>
            磁道号
            <input
              value={trackText}
              size={8}
              placeholder="12"
              onChange={(e) => setTrackText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') appendTrack();
              }}
            />
          </label>
          <button type="button" onClick={appendTrack}>
            追加并跳到最后一步
          </button>
          {override && (
            <button
              type="button"
              onClick={() => {
                setOverride(null);
                setCursor(0);
                setCheck(null);
                setMessage(null);
              }}
            >
              恢复原队列
            </button>
          )}
        </div>
        <p className="lab__hint">输入非法时给出提示并停在当前步，不会截断或改写队列。</p>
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
