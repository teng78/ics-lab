import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LabParamError,
  analyzeLocality,
  localityVerdict,
  parseLocalityParams,
  summarizeLocality,
} from '../core/algorithms/memory/locality';
import type { LabProps } from './algoRegistry';
import './LocalityLab.css';

/** replay.init 用来覆盖初态：与 spec.params 合并后重新校验 */
function resolveParams(base: Record<string, unknown>, init: unknown): Record<string, unknown> {
  if (init === undefined || init === null) return base;
  if (typeof init !== 'object' || Array.isArray(init)) {
    throw new LabParamError('replay.init 必须是对象（用于覆盖 params 的初态）');
  }
  return { ...base, ...(init as Record<string, unknown>) };
}

/** 只接受十进制或 0x 十六进制的非负整数；非法返回 null（不做截断） */
function parseAddressText(text: string): number | null {
  const t = text.trim();
  if (/^\d+$/.test(t)) {
    const v = Number(t);
    return Number.isSafeInteger(v) ? v : null;
  }
  if (/^0[xX][0-9a-fA-F]+$/.test(t)) {
    const v = Number.parseInt(t.slice(2), 16);
    return Number.isSafeInteger(v) ? v : null;
  }
  return null;
}

function hex(value: number): string {
  return `0x${value.toString(16).toUpperCase()}`;
}

export function LocalityLab({ spec, replay }: LabProps) {
  const [override, setOverride] = useState<Record<string, unknown> | null>(null);
  const parsed = useMemo(() => {
    try {
      const merged = resolveParams(spec.params, replay?.init);
      const effective = override ? { ...merged, ...override } : merged;
      return { params: parseLocalityParams(effective) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }, [spec.params, replay?.init, override]);

  const report = useMemo(() => ('error' in parsed ? null : analyzeLocality(parsed.params)), [parsed]);

  const [cursor, setCursor] = useState(0);
  const [addrText, setAddrText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!report || appliedReplay.current || replay?.step === undefined) return;
    appliedReplay.current = true;
    const total = report.accesses.length;
    if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > total) {
      setMessage(`replay.step = ${String(replay.step)} 越界（可选 0–${total}），已停在最后一步。`);
      setCursor(total);
      return;
    }
    setCursor(replay.step);
  }, [report, replay?.step]);

  if (!report) {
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

  const total = report.accesses.length;
  const position = Math.min(cursor, total);
  const visible = report.accesses.slice(0, position);
  const summary = summarizeLocality(visible);
  const verdict = localityVerdict(summary);
  const blockSize = report.params.blockSize;

  const step = (delta: number) => {
    const next = Math.min(Math.max(position + delta, 0), total);
    setCursor(next);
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

  const appendAddress = () => {
    const value = parseAddressText(addrText);
    if (value === null) {
      setMessage(`「${addrText}」不是非负整数地址（支持 12 或 0x10）。已停在第 ${position} 步，没有追加。`);
      return;
    }
    const nextTrace = [...report.params.trace, value];
    try {
      parseLocalityParams({ ...report.params, trace: nextTrace });
    } catch (error) {
      setMessage(`追加失败：${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    setOverride({ trace: nextTrace });
    setCursor(nextTrace.length);
    setAddrText('');
    setMessage(`已在序列末尾追加地址 ${hex(value)}（十进制 ${value}），并跳到新的最后一步。`);
  };

  return (
    <section className="lab lab--locality" data-lab-kind={spec.kind}>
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
          步（共 {total} 步）
        </label>
      </div>

      {message && <p className="lab__message">{message}</p>}
      {position === total && <p className="lab__done">访问序列已全部执行完。</p>}

      <div className="locality__layout">
        <div className="locality__panel">
          <h5>
            访问序列（块大小 {blockSize} B；已执行 {position} / {total} 次）
          </h5>
          <div className="locality__scroll">
            <table className="locality__table">
              <thead>
                <tr>
                  <th>序号</th>
                  <th>地址（字节）</th>
                  <th>块号</th>
                  <th>块内偏移（B）</th>
                  <th>步长（B）</th>
                  <th>复用距离（块个数）</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((a) => (
                  <tr key={a.index} className={a.index === position - 1 ? 'is-current' : ''}>
                    <td>{a.index + 1}</td>
                    <td>
                      {hex(a.addr)}
                      <span className="locality__dec">（{a.addr}）</span>
                    </td>
                    <td>{a.block}</td>
                    <td>{a.offset}</td>
                    <td>{a.stride === null ? '—' : a.stride}</td>
                    <td>{a.reuseDistance === null ? '冷访问（∞）' : a.reuseDistance}</td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={6}>还没有执行任何访问。点「下一步」开始。</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="locality__panel">
          <h5>局部性指标（执行到第 {position} 步为止）</h5>
          <ul className="locality__stats">
            <li>
              访问次数：{summary.accesses}；不同块数：{summary.distinctBlocks}
            </li>
            <li>
              冷访问（首次访问某块）：{summary.coldAccesses} 次；有前驱的复用：{summary.reuses} 次
            </li>
            <li>
              平均复用距离：
              {summary.meanReuseDistance === null ? '—' : `${summary.meanReuseDistance.toFixed(2)} 个块`}
              {summary.minReuseDistance !== null &&
                `（最小 ${summary.minReuseDistance}，最大 ${summary.maxReuseDistance}）`}
            </li>
            <li>
              相邻访问同块比例：
              {summary.spatialRatio === null ? '—' : `${(summary.spatialRatio * 100).toFixed(1)}%`}
            </li>
            <li>
              步长绝对值平均：
              {summary.meanAbsStride === null ? '—' : `${summary.meanAbsStride.toFixed(2)} B`}
            </li>
            <li>
              主导步长：
              {summary.dominantStride === null
                ? '—'
                : `${summary.dominantStride.value} B（${summary.dominantStride.count} 次，占 ${(
                    summary.dominantStride.ratio * 100
                  ).toFixed(1)}%）`}
            </li>
          </ul>

          <h5>复用距离分布（分母：有前驱的 {summary.reuses} 次访问）</h5>
          {summary.reuseHistogram.length === 0 ? (
            <p className="lab__hint">目前还没有重复访问同一块。</p>
          ) : (
            <ul className="locality__bars">
              {summary.reuseHistogram.map((b) => (
                <li key={`reuse-${b.value}`}>
                  <span className="locality__bar-label">{b.value} 个块</span>
                  <span className="locality__bar">
                    <span className="locality__bar-fill" style={{ width: `${Math.round(b.ratio * 100)}%` }} />
                  </span>
                  <span className="locality__bar-value">
                    {b.count} 次（{(b.ratio * 100).toFixed(1)}%）
                  </span>
                </li>
              ))}
            </ul>
          )}

          <h5>步长分布（分母：{Math.max(summary.accesses - 1, 0)} 次相邻访问）</h5>
          {summary.strideHistogram.length === 0 ? (
            <p className="lab__hint">至少要有两次访问才有步长。</p>
          ) : (
            <ul className="locality__bars">
              {summary.strideHistogram.map((b) => (
                <li key={`stride-${b.value}`}>
                  <span className="locality__bar-label">{b.value} B</span>
                  <span className="locality__bar">
                    <span className="locality__bar-fill" style={{ width: `${Math.round(b.ratio * 100)}%` }} />
                  </span>
                  <span className="locality__bar-value">
                    {b.count} 次（{(b.ratio * 100).toFixed(1)}%）
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="locality__verdict">
            <p>{verdict.temporal}</p>
            <p>{verdict.spatial}</p>
            <p className="locality__verdict-main">{verdict.overall}</p>
          </div>
        </div>
      </div>

      <div className="locality__editor">
        <h5>追加一次访问（改完后从头重新统计）</h5>
        <div className="locality__editor-row">
          <label>
            字节地址
            <input
              value={addrText}
              size={10}
              placeholder="12 或 0x10"
              onChange={(e) => setAddrText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') appendAddress();
              }}
            />
          </label>
          <button type="button" onClick={appendAddress}>
            追加并跳到最后一步
          </button>
          {override && (
            <button type="button" onClick={() => { setOverride(null); setCursor(0); setMessage(null); }}>
              恢复原序列
            </button>
          )}
        </div>
        <p className="lab__hint">输入非法时给出提示并停在当前步，不会截断或改写序列。</p>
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
