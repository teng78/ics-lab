import { useEffect, useMemo, useRef, useState } from 'react';
import {
  memoryAtStep,
  parseBoundsParams,
  simulateBounds,
  type BoundsParams,
  type BoundsReport,
  type BoundsStep,
} from '../core/algorithms/memory/bounds';
import type { LabProps } from './algoRegistry';
import './BoundsDemoLab.css';

const DIRECTION_LABEL: Record<string, string> = {
  low: '向低地址一侧越界',
  high: '向高地址一侧越界',
  both: '同时越过对象两侧',
};

function mergeParams(
  params: Record<string, unknown>,
  init: unknown,
): { ok: true; value: Record<string, unknown> } | { ok: false; error: string } {
  if (init === undefined || init === null) return { ok: true, value: { ...params } };
  if (typeof init !== 'object' || Array.isArray(init)) {
    return { ok: false, error: 'replay.init 必须是对象（对 params 的局部覆盖）' };
  }
  const merged: Record<string, unknown> = { ...params };
  for (const [key, value] of Object.entries(init as Record<string, unknown>)) {
    if (value !== undefined) merged[key] = value;
  }
  return { ok: true, value: merged };
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function hex(value: number, digits = 8): string {
  return `0x${(value >>> 0).toString(16).toUpperCase().padStart(digits, '0')}`;
}

function addr(value: number): string {
  return `${hex(value)}（十进制 ${value}）`;
}

export function BoundsDemoLab({ spec, replay }: LabProps) {
  const paramsKey = JSON.stringify([spec.params, replay?.init ?? null]);

  const built = useMemo(() => {
    const merged = mergeParams(spec.params, replay?.init);
    if (!merged.ok) return { ok: false as const, error: merged.error };
    let params: BoundsParams;
    try {
      params = parseBoundsParams(merged.value);
    } catch (error) {
      return { ok: false as const, error: errorText(error) };
    }
    try {
      return { ok: true as const, params, report: simulateBounds(params) };
    } catch (error) {
      return { ok: false as const, error: errorText(error) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  const report: BoundsReport | null = built.ok ? built.report : null;
  const total = report ? report.steps.length : 0;

  const [executed, setExecuted] = useState(total);
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef<string | null>(null);

  useEffect(() => {
    setExecuted(total);
    setMessage(null);
  }, [paramsKey, total]);

  useEffect(() => {
    if (!report || replay?.step === undefined) return;
    const key = `${paramsKey}#${String(replay.step)}`;
    if (appliedReplay.current === key) return;
    appliedReplay.current = key;
    if (!Number.isInteger(replay.step) || replay.step < 0) {
      setMessage(`replay.step = ${String(replay.step)} 不是合法的步数（应为 0 起的非负整数），已停在初始状态。`);
      setExecuted(0);
      return;
    }
    if (replay.step > total) {
      setMessage(`replay.step = ${replay.step} 超出访问次数 ${total}，已停在最后一步。`);
      setExecuted(total);
      return;
    }
    setMessage(null);
    setExecuted(replay.step);
  }, [paramsKey, replay?.step, report, total]);

  if (!built.ok || !report) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{built.ok ? '未知原因' : built.error}
        </p>
      </section>
    );
  }

  const memory = memoryAtStep(report, executed);
  const current: BoundsStep | null = executed > 0 ? report.steps[executed - 1] : null;
  const touchedAddrs = new Set(current ? current.touched.map((t) => t.addr) : []);
  const clobberedAddrs = new Set(current ? current.clobbered : []);

  const jump = (value: number) => {
    if (!Number.isInteger(value) || value < 0) {
      setMessage(`「${String(value)}」不是合法的步数（应为 0 起的非负整数）。`);
      return;
    }
    if (value > total) {
      setMessage(`第 ${value} 步超出访问次数 ${total}，已停在最后一步。`);
      setExecuted(total);
      return;
    }
    setMessage(null);
    setExecuted(value);
  };

  const rows: number[] = [];
  for (let offset = 0; offset < report.params.size; offset += 16) rows.push(report.memoryStart + offset);

  return (
    <section className="lab lab--bounds" data-lab-kind={spec.kind}>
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

      <p className="bounds__banner">
        这里是一段<strong>隔离的示意内存</strong>，与真实内存无关，实验不会读写任何真实地址；
        每次访问写入的是中性的演示值。本实验只讲越界的风险原理与防御，不构造攻击载荷，也不给出利用步骤。
      </p>

      <div className="bounds__meta">
        <span>
          示意内存：{hex(report.memoryStart)}–{hex(report.memoryEnd - 1)}，共 {report.params.size} 字节
        </span>
        <span>
          目标对象：{hex(report.objectStart)}–{hex(report.objectEnd - 1)}，共 {report.params.objectSize} 字节
        </span>
        <span>其余字节是「相邻数据」，初始值 0xAA</span>
        <span>访问地址 = 对象起始地址 + 下标 × 元素字节数</span>
      </div>

      <div className="lab__controls">
        <button type="button" onClick={() => jump(Math.max(0, executed - 1))} disabled={executed === 0}>
          上一步
        </button>
        <button type="button" onClick={() => jump(Math.min(total, executed + 1))} disabled={executed === total}>
          下一步
        </button>
        <button type="button" onClick={() => jump(0)} disabled={executed === 0}>
          回到初始内存
        </button>
        <button type="button" onClick={() => jump(total)} disabled={executed === total}>
          执行全部访问
        </button>
        <label className="lab__jump">
          跳到第
          <input
            type="number"
            min={0}
            max={total}
            value={executed}
            onChange={(e) => jump(Number.parseInt(e.target.value || '0', 10))}
          />
          步
        </label>
      </div>

      <p className="lab__stats">
        已执行 {executed} / {total} 次访问 · 已执行的访问中有 {report.outOfBounds} 次越界
        {report.stopped ? ' · 因越出示意内存而停止' : ''}
      </p>
      {current && current.error && (
        <p className="lab__error" role="alert">
          {current.error}
        </p>
      )}
      {message && <p className="lab__message">{message}</p>}

      <div className="lab__memory bounds__memory">
        <h5>示意内存（每格 1 字节；虚线框是对象外的相邻数据，红色是本次被覆盖的相邻数据）</h5>
        <div className="lab__mem">
          {rows.map((rowAddr) => (
            <div className="lab__mem-row" key={rowAddr}>
              <span className="lab__mem-addr">{hex(rowAddr)}</span>
              {Array.from({ length: 16 }, (_, i) => rowAddr + i)
                .filter((a) => a < report.memoryEnd)
                .map((a) => {
                  const inObject = a >= report.objectStart && a < report.objectEnd;
                  return (
                    <span
                      key={a}
                      className={[
                        'lab__byte',
                        inObject ? 'bounds__byte--object' : 'bounds__byte--neighbor',
                        clobberedAddrs.has(a) ? 'bounds__byte--clobbered' : '',
                        touchedAddrs.has(a) ? 'is-written' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      title={`${addr(a)} = ${hex(memory[a - report.memoryStart], 2)}`}
                    >
                      {memory[a - report.memoryStart].toString(16).toUpperCase().padStart(2, '0')}
                    </span>
                  );
                })}
            </div>
          ))}
        </div>
      </div>

      {current && (
        <div className="lab__trace">
          <h5>
            第 {current.index + 1} 次访问：下标 {current.elementIndex}，元素大小 {current.width} 字节（
            {current.width * 8} 位）
          </h5>
          <p>
            相对对象起始的偏移：{hex(current.offset)}（十进制 {current.offset}） · 访问地址：{addr(current.addr)} 起{' '}
            {current.width} 字节
          </p>
          <p>
            判定：{current.inBounds ? '界内访问' : '越界访问'}
            {current.direction ? `（${DIRECTION_LABEL[current.direction] ?? current.direction}）` : ''} · 落在对象内{' '}
            {current.insideBytes} 字节、对象外 {current.outsideBytes} 字节
          </p>
          {current.clobbered.length > 0 && (
            <p className="lab__error">
              被覆盖的相邻数据地址：{current.clobbered.map((a) => hex(a)).join('、')}
            </p>
          )}
          {current.touched.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th>地址</th>
                  <th>区域</th>
                  <th>访问前</th>
                  <th>访问后</th>
                </tr>
              </thead>
              <tbody>
                {current.touched.map((t) => (
                  <tr key={t.addr}>
                    <td>{addr(t.addr)}</td>
                    <td>{t.region === 'object' ? '目标对象' : '相邻数据'}</td>
                    <td>{hex(t.before, 2)}（十进制 {t.before}）</td>
                    <td>{hex(t.after, 2)}（十进制 {t.after}）</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="bounds__panel">
        <h5>全部访问</h5>
        <table>
          <thead>
            <tr>
              <th>次序</th>
              <th>下标</th>
              <th>元素大小</th>
              <th>访问地址</th>
              <th>判定</th>
              <th>对象内 / 外</th>
              <th>被覆盖的相邻数据</th>
            </tr>
          </thead>
          <tbody>
            {report.steps.map((s) => (
              <tr key={s.index} className={s.index < executed ? '' : 'bounds__row--pending'}>
                <td>{s.index + 1}</td>
                <td>{s.elementIndex}</td>
                <td>
                  {s.width} 字节（{s.width * 8} 位）
                </td>
                <td>{addr(s.addr)}</td>
                <td>{s.error ? '越出示意内存（已停止）' : s.inBounds ? '界内' : '越界'}</td>
                <td>
                  {s.insideBytes} / {s.outsideBytes} 字节
                </td>
                <td>{s.clobbered.length === 0 ? '—' : s.clobbered.map((a) => hex(a)).join('、')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bounds__panel">
        <h5>越界的风险与防御</h5>
        <ul className="bounds__defenses">
          {report.defenses.map((d) => (
            <li key={d.title}>
              <strong>{d.title}</strong>：{d.detail}
            </li>
          ))}
        </ul>
        <ul className="lab__notes">
          {report.notes.map((n) => (
            <li key={n}>{n}</li>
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
