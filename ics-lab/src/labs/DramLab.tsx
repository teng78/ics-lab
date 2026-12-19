import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LabParamError,
  analyzeDram,
  checkDramPrediction,
  parseDramParams,
  type DramCheck,
  type DramGuess,
} from '../core/algorithms/memory/dram';
import type { LabProps } from './algoRegistry';
import './DramLab.css';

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

const GUESS_FIELDS: { key: keyof DramGuess; label: string; unit: string }[] = [
  { key: 'bitExpansion', label: '位扩展倍数', unit: '片' },
  { key: 'wordExpansion', label: '字扩展倍数', unit: '组' },
  { key: 'chipCount', label: '芯片总数', unit: '片' },
  { key: 'rowIndex', label: '行地址', unit: '' },
  { key: 'colIndex', label: '列地址', unit: '' },
];

const EMPTY_GUESS: Record<keyof DramGuess, string> = {
  bitExpansion: '',
  wordExpansion: '',
  chipCount: '',
  rowIndex: '',
  colIndex: '',
};

export function DramLab({ spec, replay }: LabProps) {
  const [override, setOverride] = useState<Record<string, unknown> | null>(null);
  const parsed = useMemo(() => {
    try {
      const merged = resolveParams(spec.params, replay?.init);
      const effective = override ? { ...merged, ...override } : merged;
      return { params: parseDramParams(effective) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }, [spec.params, replay?.init, override]);

  const derivation = useMemo(() => ('error' in parsed ? null : analyzeDram(parsed.params)), [parsed]);

  const [cursor, setCursor] = useState(0);
  const [guess, setGuess] = useState<Record<keyof DramGuess, string>>(EMPTY_GUESS);
  const [check, setCheck] = useState<DramCheck | null>(null);
  const [addrText, setAddrText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!derivation || appliedReplay.current || replay?.step === undefined) return;
    appliedReplay.current = true;
    const total = derivation.steps.length;
    if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > total) {
      setMessage(`replay.step = ${String(replay.step)} 越界（可选 0–${total}），已停在最后一步。`);
      setCursor(total);
      return;
    }
    setCursor(replay.step);
  }, [derivation, replay?.step]);

  if (!derivation) {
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

  const total = derivation.steps.length;
  const position = Math.min(cursor, total);
  const visibleSteps = derivation.steps.slice(0, position);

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
    const values: DramGuess = {};
    for (const field of GUESS_FIELDS) {
      const text = guess[field.key].trim();
      if (text === '') continue;
      const value = Number(text);
      if (!Number.isFinite(value)) {
        setMessage(`「${text}」不是数字，预测没有提交。`);
        return;
      }
      values[field.key] = value;
    }
    if (Object.keys(values).length === 0) {
      setMessage('至少填一项预测再提交。');
      return;
    }
    setCheck(checkDramPrediction(derivation, values));
    setMessage(null);
  };

  const applyAddress = () => {
    const value = parseAddressText(addrText);
    if (value === null) {
      setMessage(`「${addrText}」不是非负整数字节地址（支持 74565 或 0x12345）。地址未改动。`);
      return;
    }
    try {
      parseDramParams({ ...derivation.params, address: value });
    } catch (error) {
      setMessage(`地址未改动：${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    setOverride({ address: value });
    setCheck(null);
    setAddrText('');
    setMessage(`已改用地址 ${hex(value)}（十进制 ${value}），推导从第 1 步重新开始。`);
  };

  const showChipGrid = derivation.chipCount <= 256;

  return (
    <section className="lab lab--dram" data-lab-kind={spec.kind}>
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

      <div className="dram__facts">
        <span>
          目标模块：{derivation.targetWords} 字 × {derivation.targetWordBits} 位 = {derivation.targetBytes} B
          （{hex(derivation.targetBytes)}）
        </span>
        <span>
          芯片：{derivation.params.chip.capacityBytes} B、字长 {derivation.params.chip.wordBits} 位、片内地址{' '}
          {derivation.params.chip.addressPins} 位，行列复用后需要 {derivation.physicalAddressPins} 根地址引脚
        </span>
        <span>
          当前地址：{hex(derivation.address)}（十进制 {derivation.address}）
        </span>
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
          步（共 {total} 步）
        </label>
      </div>

      {message && <p className="lab__message">{message}</p>}
      {position === total && <p className="lab__done">推导已全部展开。</p>}

      <div className="dram__steps">
        {visibleSteps.map((s, i) => (
          <article key={s.id} className={i === position - 1 ? 'dram__step is-current' : 'dram__step'}>
            <h5>
              第 {i + 1} 步 · {s.title}
            </h5>
            <ul>
              {s.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
        {visibleSteps.length === 0 && <p className="lab__hint">点「下一步」逐步展开推导。</p>}
      </div>

      <div className="dram__predict">
        <h5>先预测：自己填一遍，再由推导结果判定</h5>
        <div className="dram__guess-row">
          {GUESS_FIELDS.map((f) => (
            <label key={f.key}>
              {f.label}
              {f.unit ? `（${f.unit}）` : ''}
              <input
                value={guess[f.key]}
                size={8}
                onChange={(e) => setGuess((prev) => ({ ...prev, [f.key]: e.target.value }))}
              />
            </label>
          ))}
          <button type="button" onClick={submitGuess}>
            提交预测
          </button>
          <button
            type="button"
            onClick={() => {
              setGuess(EMPTY_GUESS);
              setCheck(null);
            }}
          >
            清空
          </button>
        </div>
        {check && (
          <div className={check.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
            <p>{check.correct ? '预测全部正确。' : '预测有出入，期望值如下：'}</p>
            <ul>
              {check.items.map((item) => (
                <li key={item.label}>
                  {item.label}：你填 {item.actual}，期望 {item.expected} → {item.ok ? '正确' : '不正确'}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {showChipGrid && (
        <div className="dram__chips">
          <h5>
            芯片排列：{derivation.wordExpansion} 组（字扩展）× {derivation.bitExpansion} 片（位扩展）={' '}
            {derivation.chipCount} 片
          </h5>
          <div className="dram__chip-grid" style={{ gridTemplateColumns: `repeat(${derivation.bitExpansion}, minmax(0, 1fr))` }}>
            {Array.from({ length: derivation.wordExpansion }, (_, bank) =>
              Array.from({ length: derivation.bitExpansion }, (_, chip) => {
                const selected = bank === derivation.bankIndex;
                const inGroup = selected && derivation.chipInGroup === chip;
                return (
                  <span
                    key={`${bank}-${chip}`}
                    className={[
                      'dram__chip',
                      selected ? 'is-bank' : '',
                      inGroup ? 'is-selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    组{bank}·片{chip}
                  </span>
                );
              }),
            ).flat()}
          </div>
          <p className="lab__hint">
            高亮的一行是地址 {hex(derivation.address)} 选中的第 {derivation.bankIndex} 组；组内按字节内偏移{' '}
            {derivation.byteOffset} 定位到具体芯片
            {derivation.chipInGroup === null ? '（当前芯片字长不是 8 的整数倍，无法按字节定位到片）' : ''}。
          </p>
        </div>
      )}

      <div className="dram__editor">
        <h5>换一个字节地址（越界会报错并保持原地址）</h5>
        <div className="dram__editor-row">
          <label>
            字节地址
            <input
              value={addrText}
              size={12}
              placeholder="74565 或 0x12345"
              onChange={(e) => setAddrText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyAddress();
              }}
            />
          </label>
          <button type="button" onClick={applyAddress}>
            应用地址
          </button>
          {override && (
            <button
              type="button"
              onClick={() => {
                setOverride(null);
                setCheck(null);
                setMessage(null);
              }}
            >
              恢复原地址
            </button>
          )}
        </div>
        <p className="lab__hint">
          合法范围：0 – {hex(derivation.targetBytes - 1)}（十进制 0 – {derivation.targetBytes - 1}）。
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
