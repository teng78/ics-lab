import { useEffect, useMemo, useRef, useState } from 'react';
import {
  addressHex,
  buildMemoryImage,
  endianCells,
  endianSteps,
  normalizeValue,
  parseEndianParams,
  parseValueText,
  readValue,
  toHex,
  type ByteOrder,
  type EndianConfig,
} from '../core/algorithms/memory/endian';
import type { LabProps } from './algoRegistry';
import './EndianViewerLab.css';

const ALL_STEPS = 999;

export function EndianViewerLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => parseEndianParams(spec.params, replay?.init), [spec, replay?.init]);
  const config: EndianConfig | null = parsed.ok ? parsed.config : null;
  const configKey = config
    ? `${config.memory.base}:${config.memory.size}:${config.address}:${config.value}:${config.width}:${config.order}`
    : 'invalid';

  const [order, setOrder] = useState<ByteOrder>(config ? config.order : 'little');
  const [value, setValue] = useState<number>(config ? config.value : 0);
  const [revealed, setRevealed] = useState<number>(ALL_STEPS);
  const [valueText, setValueText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!config) return;
    setOrder(config.order);
    setValue(config.value);
    setRevealed(ALL_STEPS);
    setMessage(null);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey]);

  const current: EndianConfig | null = config ? { ...config, order, value } : null;

  const built = useMemo(() => {
    if (!current) return null;
    try {
      const image = buildMemoryImage(current);
      const normalized = normalizeValue(current.value, current.width);
      const cells = endianCells(normalized.bits, current.width, current.order, current.address);
      const readBack = readValue(image, current.address, current.width, current.order);
      const steps = endianSteps(current, image);
      return { ok: true as const, image, normalized, cells, readBack, steps };
    } catch (e) {
      return { ok: false as const, failure: e instanceof Error ? e.message : String(e) };
    }
  }, [current]);

  useEffect(() => {
    if (!config || appliedReplay.current) return;
    if (replay?.step === undefined) return;
    appliedReplay.current = true;
    const total = built && built.ok ? built.steps.length : 0;
    if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > total) {
      setError(
        `replay.step = ${String(replay.step)} 越界：本题推导共 ${total} 步，` +
          `有效范围是 0（全部收起）到 ${total}（全部展开）。`,
      );
      return;
    }
    setRevealed(replay.step);
  }, [config, replay?.step, built]);

  if (!config || !current) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{parsed.ok ? '未知原因' : parsed.error}
        </p>
      </section>
    );
  }

  if (!built || !built.ok) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{built ? built.failure : '未知原因'}
        </p>
      </section>
    );
  }

  const { image, normalized, cells, readBack, steps } = built;
  const shown = Math.max(0, Math.min(revealed, steps.length));
  const digits = current.width * 2;
  const rowStarts: number[] = [];
  for (let offset = 0; offset < image.size; offset += 16) rowStarts.push(image.base + offset);

  const inValueRange = (addr: number) => addr >= current.address && addr < current.address + current.width;

  const applyValue = () => {
    try {
      const next = parseValueText(valueText);
      normalizeValue(next, current.width);
      setValue(next);
      setError(null);
      setMessage(`已把数值改为 ${next}，内存按新数值重排。`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const reset = () => {
    setOrder(config.order);
    setValue(config.value);
    setRevealed(ALL_STEPS);
    setError(null);
    setMessage('已恢复初态。');
  };

  return (
    <section className="lab lab--endian" data-lab-kind={spec.kind}>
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

      <div className="endian__meta">
        <span>
          数值位宽：{current.width} 字节（{current.width * 8} 位）
        </span>
        <span>
          存放地址：{addressHex(current.address)} 起 {current.width} 字节
        </span>
        <span>
          模拟内存：{addressHex(image.base)}–{addressHex(image.base + image.size - 1)}，共 {image.size} 字节
        </span>
        <span>字节序：{current.order === 'little' ? '小端（little-endian）' : '大端（big-endian）'}</span>
      </div>

      <div className="endian__panels">
        <div className="endian__panel">
          <h5>数值</h5>
          <table>
            <tbody>
              <tr>
                <th scope="row">十六进制（{digits} 位数字）</th>
                <td>
                  <code>{toHex(normalized.bits, digits)}</code>
                </td>
              </tr>
              <tr>
                <th scope="row">无符号十进制</th>
                <td>{normalized.unsigned}</td>
              </tr>
              <tr>
                <th scope="row">补码十进制</th>
                <td>{normalized.signed}</td>
              </tr>
              <tr>
                <th scope="row">按当前字节序读回</th>
                <td>
                  <code>{toHex(readBack, digits)}</code>（无符号 {Number(readBack)}）
                  {readBack === normalized.bits ? '，与原值一致' : '，与原值不一致'}
                </td>
              </tr>
            </tbody>
          </table>
          <div className="lab__controls">
            <button
              type="button"
              className={current.order === 'little' ? 'is-selected' : ''}
              onClick={() => {
                setOrder('little');
                setError(null);
                setMessage('已切换为小端：最低有效字节放在最低地址。');
              }}
            >
              小端
            </button>
            <button
              type="button"
              className={current.order === 'big' ? 'is-selected' : ''}
              onClick={() => {
                setOrder('big');
                setError(null);
                setMessage('已切换为大端：最高有效字节放在最低地址。');
              }}
            >
              大端
            </button>
            <button type="button" onClick={reset}>
              恢复初态
            </button>
          </div>
        </div>

        <div className="endian__panel">
          <h5>从低地址到高地址</h5>
          <table className="endian__cells">
            <thead>
              <tr>
                <th>地址</th>
                <th>该地址上的字节</th>
                <th>是数值的第几个字节</th>
                <th>权位</th>
              </tr>
            </thead>
            <tbody>
              {cells.map((cell) => (
                <tr key={cell.address}>
                  <td>
                    <code>{addressHex(cell.address)}</code>
                  </td>
                  <td>
                    <code>{cell.byte.toString(16).toUpperCase().padStart(2, '0')}</code>（十进制 {cell.byte}）
                  </td>
                  <td>
                    {cell.byteIndexInValue === 0
                      ? '最低有效字节'
                      : cell.byteIndexInValue === current.width - 1
                        ? '最高有效字节'
                        : `第 ${cell.byteIndexInValue} 字节（从低位数）`}
                  </td>
                  <td>{cell.weight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lab__memory endian__memory">
        <h5>
          模拟内存（基址 {addressHex(image.base)}，{image.size} 字节；高亮的是本次写入的 {current.width} 字节）
        </h5>
        <div className="lab__mem">
          {rowStarts.map((rowAddr) => (
            <div className="lab__mem-row" key={rowAddr}>
              <span className="lab__mem-addr">{addressHex(rowAddr)}</span>
              {Array.from({ length: 16 }, (_, i) => rowAddr + i)
                .filter((addr) => addr < image.base + image.size)
                .map((addr) => (
                  <span
                    key={addr}
                    className={['lab__byte', inValueRange(addr) ? 'is-written' : ''].filter(Boolean).join(' ')}
                    title={`${addressHex(addr)} = 0x${image.bytes[addr - image.base]
                      .toString(16)
                      .toUpperCase()
                      .padStart(2, '0')}`}
                  >
                    {image.bytes[addr - image.base].toString(16).toUpperCase().padStart(2, '0')}
                  </span>
                ))}
            </div>
          ))}
        </div>
        {image.overwritten.length > 0 && (
          <p className="lab__hint">
            注意：params.memory.bytes 里 {image.overwritten.map(addressHex).join('、')} 的初值被本次写入的数值覆盖。
          </p>
        )}
      </div>

      <div className="lab__trace">
        <h5>
          逐步推导（当前展开 {shown} / {steps.length} 步）
        </h5>
        <div className="lab__controls">
          <button type="button" onClick={() => setRevealed(0)} disabled={shown === 0}>
            全部收起
          </button>
          <button type="button" onClick={() => setRevealed(Math.max(0, shown - 1))} disabled={shown === 0}>
            上一步
          </button>
          <button
            type="button"
            onClick={() => setRevealed(Math.min(steps.length, shown + 1))}
            disabled={shown === steps.length}
          >
            下一步
          </button>
          <button type="button" onClick={() => setRevealed(ALL_STEPS)} disabled={shown === steps.length}>
            全部展开
          </button>
        </div>
        {shown === 0 && <p className="lab__hint">点「下一步」逐步推导；先自己排一遍再看答案。</p>}
        <ol className="endian__steps">
          {steps.slice(0, shown).map((step) => (
            <li key={step.key}>
              <strong>{step.title}</strong>
              <ul>
                {step.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <div className="lab__editor">
        <h5>换一个数值（位宽固定为 {current.width} 字节）</h5>
        <div className="lab__editor-row">
          <label>
            数值（十进制或 0x 十六进制）
            <input
              value={valueText}
              size={14}
              placeholder="0x12345678"
              onChange={(e) => setValueText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyValue();
              }}
            />
          </label>
          <button type="button" onClick={applyValue}>
            写入内存
          </button>
        </div>
        <p className="lab__hint">
          放不进 {current.width} 字节的数值会报错并停在当前状态，不会被截断。
        </p>
      </div>

      {error && (
        <p className="lab__error" role="alert">
          {error}
        </p>
      )}
      {message && !error && <p className="lab__message">{message}</p>}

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
