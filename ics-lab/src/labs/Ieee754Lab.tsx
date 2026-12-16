import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORY_LABEL,
  checkCategoryPrediction,
  decodeFloat,
  encodeDecimal,
  floatFormat,
  floatSteps,
  getBit,
  parseHexBits,
  parseIeee754Params,
  toggleBit,
  type CategoryCheck,
  type FloatCategory,
  type FloatField,
  type FloatWidth,
} from '../core/algorithms/float/ieee754';
import type { LabProps } from './algoRegistry';
import './Ieee754Lab.css';

const CATEGORIES: FloatCategory[] = ['normal', 'subnormal', 'zero', 'infinity', 'nan'];
const ALL_STEPS = 999;

function fieldRange(from: number, to: number): string {
  return from === to ? `第 ${from} 位` : `第 ${to}–${from} 位`;
}

export function Ieee754Lab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => parseIeee754Params(spec.params, replay?.init), [spec, replay?.init]);
  const config = parsed.ok ? parsed.config : null;
  const width: FloatWidth | null = config ? config.width : null;
  const configKey = config ? `${config.width}:${config.bits.toString(16)}` : 'invalid';

  const [bits, setBits] = useState<bigint>(config ? config.bits : 0n);
  const [revealed, setRevealed] = useState<number>(ALL_STEPS);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hexText, setHexText] = useState('');
  const [decText, setDecText] = useState('');
  const [predicted, setPredicted] = useState<FloatCategory | null>(null);
  const [check, setCheck] = useState<CategoryCheck | null>(null);
  const appliedReplay = useRef(false);

  const decoded = useMemo(() => (width === null ? null : decodeFloat(bits, width)), [bits, width]);
  const steps = useMemo(() => (decoded ? floatSteps(decoded) : []), [decoded]);
  const shown = Math.max(0, Math.min(revealed, steps.length));

  useEffect(() => {
    if (!config) return;
    setBits(config.bits);
    setRevealed(ALL_STEPS);
    setPredicted(null);
    setCheck(null);
    setMessage(null);
    setError(null);
    // configKey 变了才重置，避免每次渲染都把学生的操作抹掉
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey]);

  useEffect(() => {
    if (!config || appliedReplay.current) return;
    if (replay?.step === undefined) return;
    appliedReplay.current = true;
    if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > steps.length) {
      setError(
        `replay.step = ${String(replay.step)} 越界：本题推导共 ${steps.length} 步，` +
          `有效范围是 0（全部收起）到 ${steps.length}（全部展开）。`,
      );
      return;
    }
    setRevealed(replay.step);
  }, [config, replay?.step, steps.length]);

  if (!config || !decoded || width === null) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{parsed.ok ? '未知原因' : parsed.error}
        </p>
      </section>
    );
  }

  const format = floatFormat(width);
  const signIndices = [width - 1];
  const exponentIndices: number[] = [];
  for (let i = width - 2; i >= format.fractionBits; i -= 1) exponentIndices.push(i);
  const fractionIndices: number[] = [];
  for (let i = format.fractionBits - 1; i >= 0; i -= 1) fractionIndices.push(i);

  const toggle = (index: number) => {
    try {
      setBits((prev) => toggleBit(prev, width, index));
      setCheck(null);
      setError(null);
      setMessage(`已翻转第 ${index} 位，字段与数值都按新位模式重新计算。`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const applyHex = () => {
    try {
      const next = parseHexBits(hexText, width);
      setBits(next);
      setCheck(null);
      setError(null);
      setMessage(`已载入十六进制位模式 ${hexText.trim()}。`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const applyDecimal = () => {
    const text = decText.trim();
    if (text.length === 0) {
      setError('十进制输入框是空的，请填一个数值。');
      return;
    }
    if (/^[+-]?0[xX]/.test(text)) {
      setError('十进制输入框不接受 0x 前缀，十六进制请填在上面的位模式输入框。');
      return;
    }
    const value = Number(text);
    if (Number.isNaN(value)) {
      setError(`「${decText}」不是十进制数（可填 1、-2.5、1e-3、Infinity、NaN）。`);
      return;
    }
    try {
      const encoded = encodeDecimal(value, width);
      setBits(encoded.bits);
      setCheck(null);
      setError(null);
      setMessage(
        encoded.rounded
          ? `${value} 不能被 ${width} 位浮点精确表示，已按就近舍入到最近可表示值。`
          : `已载入 ${value}。`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const reset = () => {
    setBits(config.bits);
    setPredicted(null);
    setCheck(null);
    setError(null);
    setMessage('已恢复初态。');
  };

  const submitPrediction = () => {
    if (predicted === null) {
      setError('先选一个类别再提交预测。');
      return;
    }
    setCheck(checkCategoryPrediction(decoded, predicted));
    setError(null);
  };

  const renderGroup = (title: string, indices: number[], field: FloatField) => (
    <div className="ieee754__group" key={title}>
      <div className="ieee754__group-label">{title}</div>
      <div className="ieee754__bits">
        {indices.map((index) => (
          <button
            type="button"
            key={index}
            className={[
              'ieee754__bit',
              `ieee754__bit--${field}`,
              getBit(bits, width, index) === 1 ? 'is-one' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => toggle(index)}
            title={`第 ${index} 位（0 为最低位），点一下翻转`}
            aria-label={`第 ${index} 位，当前 ${getBit(bits, width, index)}`}
          >
            {getBit(bits, width, index)}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section className="lab lab--ieee754" data-lab-kind={spec.kind}>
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

      <div className="ieee754__meta">
        <span>
          格式：IEEE 754 {width === 32 ? '单精度（binary32）' : '双精度（binary64）'}，共 {width} 位
        </span>
        <span>
          符号 1 位 + 阶码 {format.exponentBits} 位 + 尾数 {format.fractionBits} 位，偏置 bias = {format.bias}
        </span>
        <span>初态来源：{config.origin === 'hex' ? `十六进制 ${config.sourceText}` : `十进制 ${config.sourceText}`}</span>
      </div>

      <div className="ieee754__fields">
        {renderGroup(`符号位（${fieldRange(width - 1, width - 1)}）`, signIndices, 'sign')}
        {renderGroup(
          `阶码字段（${format.exponentBits} 位，${fieldRange(width - 2, format.fractionBits)}）`,
          exponentIndices,
          'exponent',
        )}
        {renderGroup(
          `尾数字段（${format.fractionBits} 位，${fieldRange(format.fractionBits - 1, 0)}）`,
          fractionIndices,
          'fraction',
        )}
      </div>

      <div className="ieee754__panels">
        <div className="ieee754__panel">
          <h5>位模式与数值</h5>
          <table>
            <tbody>
              <tr>
                <th scope="row">十六进制（{width / 4} 位数字）</th>
                <td>
                  <code>{decoded.hex}</code>
                </td>
              </tr>
              <tr>
                <th scope="row">二进制（{width} 位）</th>
                <td>
                  <code className="ieee754__bin">{decoded.binary}</code>
                </td>
              </tr>
              <tr>
                <th scope="row">精确十进制值</th>
                <td>
                  <code className="ieee754__exact">{decoded.exactDecimal}</code>
                </td>
              </tr>
              <tr>
                <th scope="row">按 JS number 读出</th>
                <td>
                  <code>{String(decoded.approx)}</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="ieee754__panel">
          <h5>三个字段</h5>
          <table>
            <tbody>
              <tr>
                <th scope="row">符号位 s</th>
                <td>
                  {decoded.signBit} → (−1)^{decoded.signBit} = {decoded.signBit === 1 ? '−1' : '+1'}
                </td>
              </tr>
              <tr>
                <th scope="row">阶码字段 E</th>
                <td>
                  <code>
                    0x{decoded.exponentField.toString(16).toUpperCase().padStart(Math.ceil(format.exponentBits / 4), '0')}
                  </code>{' '}
                  = {decoded.exponentField.toString()}（十进制）
                </td>
              </tr>
              <tr>
                <th scope="row">阶码真值</th>
                <td>
                  {decoded.exponentValue === null
                    ? '不适用（±0 / 无穷 / NaN）'
                    : `${decoded.exponentValue}（即 ×2^${decoded.exponentValue}）`}
                </td>
              </tr>
              <tr>
                <th scope="row">尾数字段 f</th>
                <td>
                  <code>
                    0x{decoded.fractionField.toString(16).toUpperCase().padStart(Math.ceil(format.fractionBits / 4), '0')}
                  </code>{' '}
                  = {decoded.fractionField.toString()}（十进制）
                </td>
              </tr>
              <tr>
                <th scope="row">有效数</th>
                <td>
                  <code className="ieee754__bin">{decoded.significandBinary}₂</code>
                </td>
              </tr>
              <tr className="ieee754__category-row">
                <th scope="row">类别</th>
                <td>
                  <strong className={`ieee754__badge ieee754__badge--${decoded.category}`}>
                    {CATEGORY_LABEL[decoded.category]}
                  </strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="lab__predict">
        <h5>先预测：这个位模式属于哪一类？</h5>
        <div className="ieee754__categories">
          {CATEGORIES.map((category) => (
            <button
              type="button"
              key={category}
              className={predicted === category ? 'is-selected' : ''}
              onClick={() => setPredicted(category)}
            >
              {CATEGORY_LABEL[category]}
            </button>
          ))}
          <button type="button" onClick={submitPrediction}>
            提交预测
          </button>
        </div>
        {check && (
          <div className={check.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
            <p>
              {check.correct
                ? `预测正确：确实是${CATEGORY_LABEL[check.actual]}。`
                : `预测「${CATEGORY_LABEL[check.predicted]}」不对，实际是${CATEGORY_LABEL[check.actual]}。`}
            </p>
          </div>
        )}
      </div>

      <div className="lab__trace">
        <h5>逐步推导（当前展开 {shown} / {steps.length} 步）</h5>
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
        {shown === 0 && <p className="lab__hint">点「下一步」逐步推导；先自己判断再看答案。</p>}
        <ol className="ieee754__steps">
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
        <h5>换一个位模式或数值</h5>
        <div className="lab__editor-row">
          <label>
            十六进制位模式
            <input
              value={hexText}
              size={width / 4 + 2}
              placeholder={`0x${'0'.repeat(width / 4)}`}
              onChange={(e) => setHexText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyHex();
              }}
            />
          </label>
          <button type="button" onClick={applyHex}>
            载入位模式
          </button>
          <label>
            十进制数值
            <input
              value={decText}
              size={12}
              placeholder="1 或 -2.5"
              onChange={(e) => setDecText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyDecimal();
              }}
            />
          </label>
          <button type="button" onClick={applyDecimal}>
            载入数值
          </button>
          <button type="button" onClick={reset}>
            恢复初态
          </button>
        </div>
        {config.rounded && (
          <p className="lab__hint">
            注意：初态十进制 {config.sourceText} 不能被 {width} 位浮点精确表示，界面显示的是就近舍入后的位模式。
          </p>
        )}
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
