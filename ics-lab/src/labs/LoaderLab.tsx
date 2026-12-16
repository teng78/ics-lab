import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FETCH_BYTES,
  Loader,
  formatHex,
  parseLoaderSpec,
  readSegmentFlags,
  type LoaderStepRecord,
} from '../core/algorithms/link/loader';
import type { LabProps } from './algoRegistry';
import './LoaderLab.css';

interface LoaderInit {
  /** 覆盖入口地址 */
  entry?: number;
  /** 覆盖可打断的事件列表 */
  events?: unknown[];
}

const ROW_BYTES = 16;
const MAX_ROWS_PER_SEGMENT = 4;

function hexDec(value: number | null): string {
  if (value === null) return '—';
  return `${formatHex(value)}（十进制 ${value}）`;
}

function byteText(bytes: number[]): string {
  return bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
}

function parseNumberText(text: string): number | null {
  const t = text.trim();
  if (/^0[xX][0-9a-fA-F]+$/.test(t)) return Number.parseInt(t.slice(2), 16);
  if (/^\d+$/.test(t)) return Number.parseInt(t, 10);
  return null;
}

export function LoaderLab({ spec, replay }: LabProps) {
  const override = replay?.init as LoaderInit | undefined;

  const parsed = useMemo(() => {
    const base = parseLoaderSpec(spec.params);
    if (!base.ok) return base;
    if (!override || typeof override !== 'object') return base;
    if (override.entry === undefined && override.events === undefined) return base;
    const merged: Record<string, unknown> = { ...spec.params };
    if (override.entry !== undefined) merged.entry = override.entry;
    if (override.events !== undefined) merged.events = override.events;
    return parseLoaderSpec(merged);
  }, [spec, override]);

  const loader = useMemo(() => (parsed.ok ? new Loader(parsed.value) : null), [parsed]);
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);

  const [message, setMessage] = useState<string | null>(null);
  const [fetchText, setFetchText] = useState('');
  const [fetchResult, setFetchResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [lastRecord, setLastRecord] = useState<LoaderStepRecord | null>(null);
  const stepApplied = useRef(false);

  useEffect(() => {
    if (!loader || stepApplied.current || replay?.step === undefined) return;
    stepApplied.current = true;
    if (!Number.isInteger(replay.step) || replay.step < 0) {
      setMessage(`replay.step = ${replay.step} 不是非负整数，已停在初始状态`);
      return;
    }
    try {
      loader.goto(replay.step);
      setLastRecord(loader.history[loader.history.length - 1] ?? null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
    bump();
  }, [loader, replay]);

  if (!loader || !parsed.ok) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：
        </p>
        <ul className="lab__missing">
          {parsed.ok ? <li>未知原因</li> : parsed.errors.map((e) => <li key={e}>{e}</li>)}
        </ul>
      </section>
    );
  }

  const loaderSpec = parsed.value;
  const state = loader.current;
  const nextRecord = loader.halted ? null : loader.peek();
  const nextError = nextRecord?.error ?? null;

  const step = () => {
    const record = loader.step();
    if (!record) return;
    setLastRecord(record);
    if (record.error) setMessage(record.error);
    else setMessage(null);
    bump();
  };

  const stepBack = () => {
    loader.stepBack();
    setLastRecord(loader.history[loader.history.length - 1] ?? null);
    setMessage(null);
    setFetchResult(null);
    bump();
  };

  const reset = () => {
    loader.reset();
    setLastRecord(null);
    setMessage(null);
    setFetchResult(null);
    bump();
  };

  const jumpTo = (index: number) => {
    if (!Number.isInteger(index) || index < 0) {
      setMessage(`步骤 ${index} 不是非负整数`);
      return;
    }
    if (index > loader.length) {
      setMessage(`第 ${index} 步越界：一共只有 ${loader.length} 步，已停在当前步`);
      return;
    }
    try {
      loader.goto(index);
      setLastRecord(loader.history[loader.history.length - 1] ?? null);
      setMessage(null);
      setFetchResult(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
    bump();
  };

  const runFetch = () => {
    const address = parseNumberText(fetchText);
    if (address === null) {
      setFetchResult({ ok: false, text: `「${fetchText}」不是地址（可写 4096 或 0x1000）` });
      return;
    }
    const result = loader.fetchAt(address, FETCH_BYTES);
    if (!result.ok) {
      setFetchResult({ ok: false, text: result.error });
      return;
    }
    setFetchResult({
      ok: true,
      text: `从 ${hexDec(address)}（段 ${result.value.segment.name}）取出 ${byteText(result.value.bytes)}`,
    });
  };

  return (
    <section className="lab lab--loader" data-lab-kind={spec.kind}>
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

      <div className="loadlab__segments">
        <h5>程序头表（要装入的段）</h5>
        <table>
          <thead>
            <tr>
              <th>段名</th>
              <th>虚拟地址</th>
              <th>filesz（字节）</th>
              <th>memsz（字节）</th>
              <th>权限</th>
              <th>文件内容</th>
              <th>当前状态</th>
            </tr>
          </thead>
          <tbody>
            {loaderSpec.segments.map((segment) => {
              const perms = readSegmentFlags(segment.flags);
              const loaded = state.loaded.includes(segment.name);
              const zeroed = state.zeroed.includes(segment.name);
              return (
                <tr key={segment.name}>
                  <th scope="row">{segment.name}</th>
                  <td>{hexDec(segment.vaddr)}</td>
                  <td>{segment.filesz}</td>
                  <td>{segment.memsz}</td>
                  <td>
                    {segment.flags || '（无）'}：{perms.label}
                  </td>
                  <td>
                    {segment.data === null || segment.data.length === 0
                      ? '（无）'
                      : `${byteText(segment.data.slice(0, 8))}${segment.data.length > 8 ? ' …' : ''}`}
                  </td>
                  <td>
                    {!state.mapped
                      ? '尚未建立映射'
                      : [
                          loaded ? '文件内容已装入' : segment.filesz === 0 ? '无文件内容' : '文件内容未装入',
                          zeroed
                            ? '零初始化完成'
                            : segment.memsz > segment.filesz
                              ? '待零初始化'
                              : '无需零初始化',
                        ].join('，')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="loadlab__controls">
        <div className="lab__controls">
          <button type="button" onClick={stepBack} disabled={loader.position === 0}>
            上一步
          </button>
          <button type="button" onClick={step} disabled={loader.halted || Boolean(nextError)}>
            下一步
          </button>
          <button type="button" onClick={reset}>
            重置
          </button>
          <label className="lab__jump">
            跳到第
            <input
              type="number"
              min={0}
              max={loader.length}
              value={loader.position}
              onChange={(e) => jumpTo(Number.parseInt(e.target.value || '0', 10))}
            />
            步
          </label>
        </div>
        <p className="lab__stats">
          第 {loader.position} / {loader.length} 步；入口地址 {hexDec(loaderSpec.entry)}。
        </p>
        {loader.halted && !nextError && <p className="lab__done">全部步骤已执行完。</p>}
        {message && (
          <p className="lab__error" role="alert">
            {message}
          </p>
        )}
        {nextError && (
          <p className="lab__error" role="alert">
            下一步无法执行：{nextError}
          </p>
        )}
      </div>

      <div className="loadlab__state">
        <div className="loadlab__panel">
          <h5>处理器状态</h5>
          <table>
            <tbody>
              <tr>
                <th scope="row">PC（程序计数器）</th>
                <td>{state.pc === null ? '—（还没设置入口地址）' : hexDec(state.pc)}</td>
              </tr>
              <tr>
                <th scope="row">保存的断点</th>
                <td>{state.savedPc === null ? '—' : hexDec(state.savedPc)}</td>
              </tr>
              <tr>
                <th scope="row">IR（取到的指令字节）</th>
                <td>{state.ir === null ? '—（还没取指）' : byteText(state.ir)}</td>
              </tr>
              <tr>
                <th scope="row">正在处理的事件</th>
                <td>{state.activeEvent ?? '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="loadlab__panel">
          <h5>事件表</h5>
          {loaderSpec.events.length === 0 ? (
            <p className="lab__hint">
              params.events 未给出：本实验没有可打断的事件，步骤到「取指」为止。
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>事件</th>
                  <th>类型</th>
                  <th>向量号</th>
                  <th>处理程序入口</th>
                </tr>
              </thead>
              <tbody>
                {loaderSpec.events.map((event) => (
                  <tr key={event.id} className={state.activeEvent === event.id ? 'is-current' : ''}>
                    <th scope="row">{event.name}</th>
                    <td>{event.kind === 'sync' ? '异常（同步）' : '中断（异步）'}</td>
                    <td>{event.vector === null ? '—' : event.vector}</td>
                    <td>{hexDec(event.handler)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {lastRecord && (
        <div className="loadlab__step">
          <h5>
            第 {lastRecord.index + 1} 步：{lastRecord.title}
          </h5>
          {lastRecord.error ? (
            <p className="lab__error" role="alert">
              {lastRecord.error}
            </p>
          ) : (
            <ul className="lab__notes">
              {lastRecord.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="loadlab__memory">
        <h5>内存映像（每段最多显示前 {MAX_ROWS_PER_SEGMENT * ROW_BYTES} 字节）</h5>
        {loaderSpec.segments.map((segment) => {
          const rows = Math.min(Math.ceil(segment.memsz / ROW_BYTES), MAX_ROWS_PER_SEGMENT);
          const loaded = state.loaded.includes(segment.name);
          const zeroed = state.zeroed.includes(segment.name);
          return (
            <div className="loadlab__segment" key={segment.name}>
              <p className="lab__hint">
                段 {segment.name}：{hexDec(segment.vaddr)} 起，{segment.memsz} 字节
                {segment.memsz > rows * ROW_BYTES ? '（只显示前面一部分）' : ''}
              </p>
              <div className="lab__mem">
                {Array.from({ length: rows }, (_, r) => {
                  const rowAddr = segment.vaddr + r * ROW_BYTES;
                  const read = loader.readBytes(rowAddr, Math.min(ROW_BYTES, segment.vaddr + segment.memsz - rowAddr));
                  const bytes = read.ok ? read.value : [];
                  return (
                    <div className="lab__mem-row" key={rowAddr}>
                      <span className="lab__mem-addr">{formatHex(rowAddr)}</span>
                      {bytes.map((b, i) => (
                        <span className="lab__byte" key={`${rowAddr}-${i}`}>
                          {b.toString(16).padStart(2, '0').toUpperCase()}
                        </span>
                      ))}
                      <span className="lab__dec">
                        {rowAddr < segment.vaddr + segment.filesz
                          ? loaded
                            ? '来自文件'
                            : '未装入'
                          : zeroed
                            ? '已清零'
                            : '待清零'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="loadlab__fetch">
        <h5>在任意地址取指（不推进步骤）</h5>
        <div className="loadlab__fetch-row">
          <label>
            取指地址
            <input
              value={fetchText}
              size={12}
              placeholder={formatHex(loaderSpec.entry)}
              onChange={(e) => setFetchText(e.target.value)}
            />
          </label>
          <button type="button" onClick={runFetch}>
            取 {FETCH_BYTES} 字节
          </button>
          {fetchResult && (
            <span className={fetchResult.ok ? 'lab__message' : 'lab__error'} role="status">
              {fetchResult.text}
            </span>
          )}
        </div>
        <p className="lab__hint">
          地址不落在任何段、所在段不可执行、段还没装入，都会报错并停在当前步。
        </p>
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
