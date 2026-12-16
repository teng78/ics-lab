import { useEffect, useMemo, useRef, useState } from 'react';
import {
  IoBufferSim,
  checkStatusPrediction,
  checkSyscallPrediction,
  formatBytes,
  parseBufferParams,
  statusLabel,
  type BufferFrame,
  type BufferSnapshot,
  type CallResult,
  type CallStatus,
  type NormalizedBufferParams,
  type StatusPrediction,
  type SyscallPrediction,
} from '../core/algorithms/io/buffer';
import type { LabProps } from './algoRegistry';
import './IoBufferLab.css';

type Parsed = { config: NormalizedBufferParams } | { error: string };

function readParams(params: Record<string, unknown>, replayInit: unknown): Parsed {
  let raw = params;
  if (replayInit !== undefined) {
    if (typeof replayInit !== 'object' || replayInit === null || Array.isArray(replayInit)) {
      return { error: 'replay.init 必须是参数对象（可覆盖 bufferSize / ops / chunk / deviceBytes）' };
    }
    raw = { ...params, ...(replayInit as Record<string, unknown>) };
  }
  try {
    return { config: parseBufferParams(raw) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

const STATUS_OPTIONS: CallStatus[] = ['complete', 'short', 'eof', 'error'];

function frameBadge(frame: BufferFrame): string {
  if (frame.isSyscall) return frame.isShort ? '底层 I/O · 短' : '底层 I/O';
  if (frame.kind === 'lib-call') return '库函数调用';
  if (frame.kind === 'result') return '库函数返回';
  if (frame.kind === 'device') return '设备事件';
  return '库函数内部';
}

export function IoBufferLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => readParams(spec.params, replay?.init), [spec, replay?.init]);
  const config = 'error' in parsed ? null : parsed.config;
  const configKey = config ? JSON.stringify(config) : 'invalid';
  const sim = useMemo(() => (config ? new IoBufferSim(config) : null), [configKey]);
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guessText, setGuessText] = useState('');
  const [guessStatus, setGuessStatus] = useState<CallStatus>('complete');
  const [prediction, setPrediction] = useState<{
    opIndex: number;
    syscall: SyscallPrediction;
    status: StatusPrediction;
  } | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!sim) return;
    if (replay?.step !== undefined && !appliedReplay.current) {
      appliedReplay.current = true;
      const res = sim.goto(replay.step);
      if (!res.ok) setError(res.error ?? '重放步骤越界，停在初始状态');
    }
    bump();
  }, [sim, replay?.step]);

  if (!sim || !config) {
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

  const snapshot: BufferSnapshot = sim.snapshot;
  const frame = sim.currentFrame;
  const nextFrame = sim.nextFrame;
  const nextCallOpIndex = sim.nextCallOpIndex;
  const nextCallOp = nextCallOpIndex !== null ? config.ops[nextCallOpIndex] : null;
  const nextCallResult = nextCallOpIndex !== null ? sim.callResultOf(nextCallOpIndex) : null;

  const cells = Array.from({ length: snapshot.capacity }, (_, i) => snapshot.buffer[i]);
  const takenRange = frame && (frame.kind === 'copy' || frame.kind === 'flush') ? frame.range : undefined;
  const newRange = frame && frame.kind === 'fill' ? frame.range : undefined;

  const resultFrameIndex = (opIndex: number): number =>
    sim.frames.find((f) => f.opIndex === opIndex && f.kind === 'result')?.index ?? -1;

  const callOps = config.ops
    .map((op, opIndex) => ({ op, opIndex }))
    .filter((item) => item.op.kind === 'read' || item.op.kind === 'write');

  const stepForward = () => {
    const moved = sim.step();
    if (!moved) {
      setError('已经播到最后一帧，没有下一步了。');
      return;
    }
    setError(null);
    setMessage(null);
    bump();
  };

  const stepBack = () => {
    if (sim.position === 0) {
      setError('已经在初始状态，没有上一步。');
      return;
    }
    sim.stepBack();
    setPrediction(null);
    setError(null);
    bump();
  };

  const reset = () => {
    sim.reset();
    setPrediction(null);
    setError(null);
    setMessage(null);
    setGuessText('');
    bump();
  };

  const jumpTo = (text: string) => {
    if (text.trim() === '') {
      setError('请输入要跳到的帧号（0 表示初始状态）。');
      return;
    }
    const value = Number.parseInt(text, 10);
    if (!Number.isInteger(value)) {
      setError(`「${text}」不是整数帧号。`);
      return;
    }
    const res = sim.goto(value);
    if (!res.ok) {
      setError(res.error ?? '帧号越界');
      return;
    }
    setPrediction(null);
    setError(null);
    bump();
  };

  const runCall = (opIndex: number, withPrediction: boolean) => {
    const range = sim.framesOfOp(opIndex);
    const result = sim.callResultOf(opIndex);
    if (!range || !result) {
      setError('找不到这次库函数调用的模拟结果。');
      return;
    }
    const res = sim.goto(range.to + 1);
    if (!res.ok) {
      setError(res.error ?? '跳转失败');
      return;
    }
    if (withPrediction) {
      const guess = Number.parseInt(guessText, 10);
      if (guessText.trim() === '' || !Number.isInteger(guess) || guess < 0) {
        sim.goto(range.from);
        setError('请先填一个非负整数：这次库函数调用会触发几次底层 I/O。');
        bump();
        return;
      }
      setPrediction({
        opIndex,
        syscall: checkSyscallPrediction(result, guess),
        status: checkStatusPrediction(result, guessStatus),
      });
    } else {
      setPrediction(null);
    }
    setError(null);
    setMessage(null);
    bump();
  };

  return (
    <section className="lab lab--iobuffer" data-lab-kind={spec.kind}>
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

      <div className="iobuf__controls">
        <button type="button" onClick={stepBack} disabled={sim.position === 0}>
          上一步
        </button>
        <button type="button" onClick={stepForward} disabled={sim.done}>
          下一步
        </button>
        <button type="button" onClick={reset}>
          重置
        </button>
        <label className="iobuf__jump">
          跳到第
          <input
            type="number"
            min={0}
            max={sim.length}
            value={sim.position}
            onChange={(e) => jumpTo(e.target.value)}
          />
          帧（共 {sim.length} 帧，0 = 初始状态）
        </label>
      </div>

      {error && (
        <p className="lab__error" role="alert">
          {error}
        </p>
      )}
      {message && <p className="lab__message">{message}</p>}

      <div className="iobuf__grid">
        <div className="iobuf__panel">
          <h5>
            用户空间缓冲区（容量 {snapshot.capacity} 字节，现有 {snapshot.buffer.length} 字节）
          </h5>
          <div className="iobuf__cells">
            {cells.map((byte, i) => {
              const isNew = newRange !== undefined && i >= newRange.from && i < newRange.to;
              const isTaken = takenRange !== undefined && i >= takenRange.from && i < takenRange.to;
              return (
                <span
                  key={i}
                  className={[
                    'iobuf__cell',
                    byte === undefined ? 'is-empty' : 'is-filled',
                    isNew ? 'is-new' : '',
                    isTaken ? 'is-taken' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  title={byte === undefined ? `第 ${i} 格：空` : `第 ${i} 格：0x${byte.toString(16).toUpperCase()}`}
                >
                  {byte === undefined ? '·' : String.fromCharCode(byte)}
                </span>
              );
            })}
          </div>
          <p className="lab__hint">
            设备已交付 {Number.isFinite(snapshot.deviceBytes)
              ? `${snapshot.devicePos} / ${snapshot.deviceBytes} 字节`
              : `${snapshot.devicePos} 字节（设备数据量不限）`}
            ；单次底层 I/O 上限 {config.chunk} 字节。
          </p>

          <h5>当前帧（第 {sim.position} / {sim.length} 帧）</h5>
          {frame ? (
            <div className="iobuf__frame">
              <p className="iobuf__frame-title">
                <span className={frame.isSyscall ? 'iobuf__badge is-syscall' : 'iobuf__badge'}>{frameBadge(frame)}</span>
                {frame.title}
              </p>
              <p className="lab__hint">
                所属操作：第 {frame.opIndex + 1} 条「{frame.opLabel}」
                {frame.requested !== undefined && frame.returned !== undefined
                  ? `；请求 ${frame.requested} 字节，${
                      frame.returned < 0 ? '系统调用返回 -1（错误）' : `实际 ${frame.returned} 字节`
                    }`
                  : ''}
              </p>
              {frame.bytes && frame.bytes.length > 0 && (
                <p className="iobuf__bytes">
                  搬动的字节：<code>{formatBytes(frame.bytes)}</code>（{frame.bytes.length} 字节）
                </p>
              )}
              <ul className="lab__notes">
                {frame.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="lab__hint">还没有播放任何帧。点「下一步」开始，或先预测下一次库函数调用会触发几次底层 I/O。</p>
          )}
        </div>

        <div className="iobuf__panel">
          <h5>计数器（由模拟逐帧累计）</h5>
          <table className="iobuf__table">
            <tbody>
              <tr>
                <th scope="row">库函数调用</th>
                <td>{snapshot.libCalls} 次</td>
              </tr>
              <tr>
                <th scope="row">底层 I/O 总数</th>
                <td>
                  {snapshot.syscalls} 次（read {snapshot.readSyscalls} 次 / write {snapshot.writeSyscalls} 次）
                </td>
              </tr>
              <tr>
                <th scope="row">短读 / 短写</th>
                <td>
                  {snapshot.shortReads} 次 / {snapshot.shortWrites} 次
                </td>
              </tr>
              <tr>
                <th scope="row">用户拿到的字节</th>
                <td>{snapshot.bytesRead} 字节</td>
              </tr>
              <tr>
                <th scope="row">用户写出的字节</th>
                <td>
                  {snapshot.bytesWritten} 字节（已刷到底层 {snapshot.bytesFlushed} 字节，留在缓冲区{' '}
                  {snapshot.buffer.length} 字节）
                </td>
              </tr>
              <tr>
                <th scope="row">设备事件排队</th>
                <td>
                  EOF {snapshot.eofPending ? '待生效' : '无'}；错误 {snapshot.errorPending ? '待生效' : '无'}；已见 EOF{' '}
                  {snapshot.eofSeen ? '是' : '否'}；底层读失败 {snapshot.errors} 次
                </td>
              </tr>
            </tbody>
          </table>

          <h5>库函数调用与底层 I/O 的对应关系</h5>
          <table className="iobuf__table">
            <thead>
              <tr>
                <th>操作</th>
                <th>请求</th>
                <th>返回</th>
                <th>底层 I/O</th>
                <th>结束方式</th>
              </tr>
            </thead>
            <tbody>
              {callOps.map(({ op, opIndex }) => {
                const result: CallResult | null = sim.callResultOf(opIndex);
                const played = resultFrameIndex(opIndex) < sim.position;
                return (
                  <tr key={`${opIndex}-${op.label}`} className={played ? 'is-done' : ''}>
                    <td>
                      第 {opIndex + 1} 条「{op.label}」
                    </td>
                    <td>{op.n} 字节</td>
                    <td>{played && result ? `${result.returned} 字节` : '未执行'}</td>
                    <td>{played && result ? `${result.syscalls} 次` : '未执行'}</td>
                    <td>{played && result ? statusLabel(result.status) : '未执行'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {nextCallOp && nextCallOpIndex !== null && (
        <div className="iobuf__predict">
          <h5>先预测：下一次库函数调用会触发几次底层 I/O？</h5>
          <p className="lab__hint">
            下一条操作是「{nextCallOp.label}」（{nextCallOp.kind === 'read' ? '读' : '写'} {nextCallOp.n} 字节）。
            提交后由模拟器跑完这次调用并判定。
          </p>
          <div className="iobuf__predict-row">
            <label>
              底层 I/O 次数
              <input
                type="number"
                min={0}
                value={guessText}
                onChange={(e) => setGuessText(e.target.value)}
                size={6}
              />
              次
            </label>
            <label>
              结束方式
              <select value={guessStatus} onChange={(e) => setGuessStatus(e.target.value as CallStatus)}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel(s)}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => runCall(nextCallOpIndex, true)}>
              提交预测并执行这次调用
            </button>
            <button type="button" onClick={() => runCall(nextCallOpIndex, false)}>
              不预测直接执行这次调用
            </button>
          </div>
          {nextCallResult === null && <p className="lab__hint">这次调用的模拟结果不可用。</p>}
        </div>
      )}

      {prediction && (
        <div
          className={prediction.syscall.correct && prediction.status.correct ? 'lab__check is-correct' : 'lab__check is-wrong'}
          role="status"
        >
          <p>{prediction.syscall.message}</p>
          <p>{prediction.status.message}</p>
        </div>
      )}

      <div className="iobuf__log">
        <h5>全部帧（点任意一帧可跳过去）</h5>
        <ol className="iobuf__log-list">
          {sim.frames.map((f) => (
            <li key={f.index} className={f.index === sim.position - 1 ? 'is-current' : ''}>
              <button type="button" onClick={() => jumpTo(String(f.index + 1))}>
                <span className={f.isSyscall ? 'iobuf__badge is-syscall' : 'iobuf__badge'}>{frameBadge(f)}</span>
                <span className="iobuf__log-no">{f.index + 1}</span>
                <span className="iobuf__log-title">{f.title}</span>
              </button>
            </li>
          ))}
        </ol>
        {nextFrame === null && <p className="lab__done">序列已播完。</p>}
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
