import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FLAG_NAMES,
  aluSteps,
  checkFlags,
  computeAlu,
  parseAluParams,
  parseOperandText,
  type AluConfig,
  type AluOp,
  type FlagName,
  type Flags,
  type FlagsCheck,
} from '../core/algorithms/alu/flags';
import type { LabProps } from './algoRegistry';
import './AluFlagsLab.css';

const ALL_STEPS = 999;

/** 标志位的含义（定义，不是答案；真实取值由算法层算出） */
const FLAG_MEANING: Record<FlagName, string> = {
  ZF: '结果为 0',
  SF: '结果的最高位为 1（按补码解释为负）',
  OF: '补码运算溢出：精确结果超出该位宽能表示的补码范围',
  CF: '无符号运算产生进位（加法）或借位（减法）',
};

export function AluFlagsLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => parseAluParams(spec.params, replay?.init), [spec, replay?.init]);
  const config: AluConfig | null = parsed.ok ? parsed.config : null;
  const configKey = config ? `${config.width}:${config.a}:${config.b}:${config.op}` : 'invalid';

  const [a, setA] = useState<number>(config ? config.a : 0);
  const [b, setB] = useState<number>(config ? config.b : 0);
  const [op, setOp] = useState<AluOp>(config ? config.op : 'add');
  const [revealed, setRevealed] = useState<number>(ALL_STEPS);
  const [aText, setAText] = useState('');
  const [bText, setBText] = useState('');
  const [predicted, setPredicted] = useState<Partial<Flags>>({});
  const [check, setCheck] = useState<FlagsCheck | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!config) return;
    setA(config.a);
    setB(config.b);
    setOp(config.op);
    setRevealed(ALL_STEPS);
    setPredicted({});
    setCheck(null);
    setMessage(null);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey]);

  const computed = useMemo(() => {
    if (!config) return null;
    try {
      const result = computeAlu({ width: config.width, a, b, op });
      return { ok: true as const, result, steps: aluSteps(result) };
    } catch (e) {
      return { ok: false as const, failure: e instanceof Error ? e.message : String(e) };
    }
  }, [config, a, b, op]);

  useEffect(() => {
    if (!config || appliedReplay.current) return;
    if (replay?.step === undefined) return;
    appliedReplay.current = true;
    const total = computed && computed.ok ? computed.steps.length : 0;
    if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > total) {
      setError(
        `replay.step = ${String(replay.step)} 越界：本题推导共 ${total} 步，` +
          `有效范围是 0（全部收起）到 ${total}（全部展开）。`,
      );
      return;
    }
    setRevealed(replay.step);
  }, [config, replay?.step, computed]);

  if (!config) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{parsed.ok ? '未知原因' : parsed.error}
        </p>
      </section>
    );
  }

  if (!computed || !computed.ok) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{computed ? computed.failure : '未知原因'}
        </p>
      </section>
    );
  }

  const { result, steps } = computed;
  const shown = Math.max(0, Math.min(revealed, steps.length));
  const opSymbol = result.op === 'add' ? '+' : '−';

  const cyclePrediction = (name: FlagName) => {
    setCheck(null);
    setPredicted((prev) => {
      const current = prev[name];
      if (current === undefined) return { ...prev, [name]: 0 };
      if (current === 0) return { ...prev, [name]: 1 };
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const submitPrediction = () => {
    const outcome = checkFlags(result.flags, predicted);
    if (!outcome.complete) {
      setCheck(null);
      setError(`还有 ${outcome.missing.join('、')} 没预测，四个标志位都要选 0 或 1。`);
      return;
    }
    setError(null);
    setCheck(outcome);
  };

  const applyOperands = () => {
    try {
      const nextA = parseOperandText(aText, 'a');
      const nextB = parseOperandText(bText, 'b');
      const next = computeAlu({ width: config.width, a: nextA, b: nextB, op });
      setA(nextA);
      setB(nextB);
      setCheck(null);
      setError(null);
      setMessage(`已按 a = ${nextA}、b = ${nextB} 重新计算，截断结果 ${next.resultHex}。`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const reset = () => {
    setA(config.a);
    setB(config.b);
    setOp(config.op);
    setRevealed(ALL_STEPS);
    setPredicted({});
    setCheck(null);
    setError(null);
    setMessage('已恢复初态。');
  };

  return (
    <section className="lab lab--alu" data-lab-kind={spec.kind}>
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

      <div className="alu__meta">
        <span>位宽：{result.width} 位（{result.width / 8} 字节）</span>
        <span>运算：{result.op === 'add' ? '加法 a + b' : '减法 a − b'}</span>
        <span>标志位只看截断到 {result.width} 位后的结果</span>
      </div>

      <div className="alu__panels">
        <div className="alu__panel">
          <h5>操作数与结果（{result.width} 位）</h5>
          <table>
            <thead>
              <tr>
                <th>位置</th>
                <th>十六进制</th>
                <th>无符号</th>
                <th>补码</th>
                <th>二进制</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">a</th>
                <td>
                  <code>{result.a.hex}</code>
                </td>
                <td>{result.a.unsigned}</td>
                <td>{result.a.signed}</td>
                <td>
                  <code className="alu__bin">{result.a.binary}</code>
                </td>
              </tr>
              <tr>
                <th scope="row">{opSymbol} b</th>
                <td>
                  <code>{result.b.hex}</code>
                </td>
                <td>{result.b.unsigned}</td>
                <td>{result.b.signed}</td>
                <td>
                  <code className="alu__bin">{result.b.binary}</code>
                </td>
              </tr>
              <tr className="alu__result-row">
                <th scope="row">结果</th>
                <td>
                  <code>{result.resultHex}</code>
                </td>
                <td>{result.resultUnsigned}</td>
                <td>{result.resultSigned}</td>
                <td>
                  <code className="alu__bin">{result.resultBinary}</code>
                </td>
              </tr>
              <tr>
                <th scope="row">精确结果（不截断）</th>
                <td colSpan={4}>
                  补码 {result.exactSigned.toString()}；无符号 {result.exactUnsigned.toString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="alu__panel">
          <h5>标志位</h5>
          <table>
            <thead>
              <tr>
                <th>标志</th>
                <th>值</th>
                <th>含义</th>
              </tr>
            </thead>
            <tbody>
              {FLAG_NAMES.map((name) => (
                <tr key={name} className={result.flags[name] === 1 ? 'alu__flag-on' : ''}>
                  <th scope="row">{name}</th>
                  <td>
                    <strong>{result.flags[name]}</strong>
                  </td>
                  <td>{FLAG_MEANING[name]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lab__predict">
        <h5>先预测：四个标志位各是 0 还是 1？</h5>
        <p className="lab__hint">每个标志位点一下在「未预测 → 0 → 1」之间切换，四个都选完再提交。</p>
        <div className="alu__predict-row">
          {FLAG_NAMES.map((name) => {
            const value = predicted[name];
            return (
              <button
                type="button"
                key={name}
                className={value === undefined ? '' : 'is-selected'}
                onClick={() => cyclePrediction(name)}
              >
                {name} = {value === undefined ? '未预测' : value}
              </button>
            );
          })}
          <button type="button" onClick={submitPrediction}>
            提交预测
          </button>
        </div>
        {check && (
          <div className={check.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
            <p>{check.correct ? '预测全部正确。' : '预测有出入。'}</p>
            {check.wrong.length > 0 && (
              <p>
                猜错的标志位：
                {check.wrong.map((name) => `${name}（实际 ${check.actual[name]}）`).join('、')}
              </p>
            )}
            <p>
              实际结果：{FLAG_NAMES.map((name) => `${name}=${check.actual[name]}`).join(' ')}
            </p>
          </div>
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
        {shown === 0 && <p className="lab__hint">点「下一步」逐步推导；先自己判标志位再看答案。</p>}
        <ol className="alu__steps">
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
        <h5>换一组操作数（位宽固定为 {result.width} 位）</h5>
        <div className="lab__editor-row">
          <label>
            a（十进制或 0x 十六进制）
            <input
              value={aText}
              size={12}
              placeholder="0x7F"
              onChange={(e) => setAText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyOperands();
              }}
            />
          </label>
          <label>
            b
            <input
              value={bText}
              size={12}
              placeholder="1"
              onChange={(e) => setBText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyOperands();
              }}
            />
          </label>
          <button type="button" onClick={applyOperands}>
            重新计算
          </button>
          <button
            type="button"
            className={result.op === 'add' ? 'is-selected' : ''}
            onClick={() => {
              setOp('add');
              setCheck(null);
              setError(null);
            }}
          >
            加法
          </button>
          <button
            type="button"
            className={result.op === 'sub' ? 'is-selected' : ''}
            onClick={() => {
              setOp('sub');
              setCheck(null);
              setError(null);
            }}
          >
            减法
          </button>
          <button type="button" onClick={reset}>
            恢复初态
          </button>
        </div>
        <p className="lab__hint">
          超出 {result.width} 位可表示范围的操作数会报错并停在当前状态，不会被截断。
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
