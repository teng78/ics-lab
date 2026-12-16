import { useEffect, useMemo, useState } from 'react';
import {
  applyFlips,
  flipBit,
  inspect,
  normalizeValue,
  readBitParams,
  widthLabel,
  type BitInspectorSpec,
} from '../core/algorithms/bits/inspector';
import type { LabProps } from './algoRegistry';
import './BitInspectorLab.css';

interface ReplayInit {
  value?: number;
  flips?: number[];
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function BitInspectorLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => readBitParams(spec.params), [spec]);
  const bitSpec: BitInspectorSpec | null = 'error' in parsed ? null : parsed.spec;
  const replayInit = replay?.init as ReplayInit | undefined;

  const [value, setValue] = useState(0);
  const [flipLog, setFlipLog] = useState<number[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!bitSpec) return;
    let base = bitSpec.value;
    if (replayInit?.value !== undefined) {
      try {
        base = normalizeValue(replayInit.value, bitSpec.width);
      } catch (error) {
        setMessage(`replay.init.value 不合法：${errorText(error)}；已改用 params.value。`);
      }
    }
    let flips: number[] = [];
    if (replayInit?.flips !== undefined) {
      if (!Array.isArray(replayInit.flips)) {
        setMessage('replay.init.flips 必须是位序号数组；已忽略。');
      } else {
        try {
          applyFlips(base, bitSpec.width, replayInit.flips);
          flips = replayInit.flips.slice();
        } catch (error) {
          setMessage(`replay.init.flips 不合法：${errorText(error)}；已忽略全部翻转。`);
        }
      }
    }
    if (replay?.step !== undefined) {
      if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > flips.length) {
        setMessage(`replay.step = ${replay.step} 越界（共 ${flips.length} 次翻转），停在当前状态。`);
      } else {
        flips = flips.slice(0, replay.step);
      }
    }
    setValue(applyFlips(base, bitSpec.width, flips));
    setFlipLog(flips);
  }, [bitSpec, replayInit, replay?.step]);

  if (!bitSpec) {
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

  const view = inspect(value, bitSpec.width, bitSpec.labels);
  const digits = bitSpec.width / 4;

  const flip = (index: number) => {
    try {
      setValue((prev) => flipBit(prev, bitSpec.width, index));
      setFlipLog((prev) => [...prev, index]);
      setMessage(null);
    } catch (error) {
      setMessage(errorText(error));
    }
  };

  const reset = () => {
    setValue(bitSpec.value);
    setFlipLog([]);
    setMessage('已回到 params 给出的初值。');
  };

  return (
    <section className="lab lab--bits" data-lab-kind={spec.kind}>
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
        位宽 {widthLabel(bitSpec.width)}，位序号从最低位 0 数起；点任意一位翻转它。十六进制每 {4} 位对应 1 个数字。
      </p>

      <div className="bi__bits" role="group" aria-label="位串（从高位到低位）">
        {view.rows.map((row) => (
          <div key={row.index} className={['bi__bit', row.isGroupHead ? 'is-head' : '', row.index === bitSpec.width - 1 ? 'is-sign' : ''].filter(Boolean).join(' ')}>
            {row.label && <span className="bi__label">{row.label}</span>}
            <button
              type="button"
              className={row.bit === 1 ? 'bi__toggle is-one' : 'bi__toggle is-zero'}
              onClick={() => flip(row.index)}
              aria-label={`第 ${row.index} 位，当前 ${row.bit}，点击翻转`}
            >
              {row.bit}
            </button>
            <span className="bi__weight">2^{row.index}</span>
            <span className="bi__index">位 {row.index}</span>
          </div>
        ))}
      </div>

      <div className="bi__views">
        <table>
          <tbody>
            <tr>
              <th scope="row">二进制（{bitSpec.width} 位）</th>
              <td className="bi__mono">{view.bits}</td>
            </tr>
            <tr>
              <th scope="row">十六进制（{digits} 个数字）</th>
              <td className="bi__mono">{view.hex}</td>
            </tr>
            <tr>
              <th scope="row">无符号整数</th>
              <td>
                {view.unsigned}
                <span className="bi__note">（十进制，范围 0–{2 ** bitSpec.width - 1}）</span>
              </td>
            </tr>
            <tr>
              <th scope="row">补码（带符号整数）</th>
              <td>
                {view.signed}
                <span className="bi__note">
                  （十进制，范围 {-(2 ** (bitSpec.width - 1))}–{2 ** (bitSpec.width - 1) - 1}）
                </span>
              </td>
            </tr>
            <tr>
              <th scope="row">最高位（符号位）</th>
              <td>
                {view.signBit}
                <span className="bi__note">
                  {view.isNegative
                    ? `为 1：按补码解释为负数，${view.unsigned} − 2^${bitSpec.width} = ${view.signed}`
                    : `为 0：按补码解释为非负数，无符号值与补码值相同（${view.signed}）`}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="bi__nibbles">
        <h5>十六进制数字与 4 位一组</h5>
        <table>
          <thead>
            <tr>
              <th>十六进制数字</th>
              <th>对应的 4 位</th>
              <th>数值</th>
            </tr>
          </thead>
          <tbody>
            {view.nibbles.map((n) => (
              <tr key={n.index}>
                <td className="bi__mono">{n.hex}</td>
                <td className="bi__mono">{n.bits}</td>
                <td>{n.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lab__controls">
        <button type="button" onClick={reset}>
          回到初值
        </button>
        <span className="lab__stats">
          已翻转 {flipLog.length} 次
          {flipLog.length > 0 ? `（位序号：${flipLog.join(' → ')}）` : ''}
        </span>
      </div>

      {message && <p className="lab__message">{message}</p>}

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
