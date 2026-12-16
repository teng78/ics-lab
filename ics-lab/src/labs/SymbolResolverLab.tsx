import { useEffect, useMemo, useRef, useState } from 'react';
import {
  checkOrder,
  formatHex,
  parseLinkSpec,
  resolveLink,
  type LinkDiagnostic,
  type ResolveResult,
  type ResolveStep,
} from '../core/algorithms/link/symbols';
import type { LabProps } from './algoRegistry';
import './SymbolResolverLab.css';

interface ResolverInit {
  /** 覆盖链接命令行上的模块顺序 */
  order?: string[];
}

const ACTION_LABEL: Record<ResolveStep['action'], string> = {
  load: '装入（目标模块无条件进入链接）',
  extract: '抽取（库里有当前未解析的符号）',
  skip: '跳过（库里没有当前未解析的符号）',
};

const DIAGNOSTIC_LABEL: Record<LinkDiagnostic['kind'], string> = {
  undefined: '未定义符号',
  duplicate: '重复定义',
  order: '静态库顺序问题',
};

export function SymbolResolverLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => parseLinkSpec(spec.params), [spec]);

  const [order, setOrder] = useState<string[]>(() => (parsed.ok ? parsed.value.order : []));
  const [position, setPosition] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const orderApplied = useRef(false);
  const stepApplied = useRef(false);

  useEffect(() => {
    if (!parsed.ok || orderApplied.current) return;
    orderApplied.current = true;
    const init = replay?.init as ResolverInit | undefined;
    if (init && typeof init === 'object' && init.order !== undefined) {
      const checked = checkOrder(init.order, parsed.value.modules);
      if (!checked.ok) {
        setMessage(`replay.init.order 不合法：${checked.error}；已改用 params.order`);
        setOrder(parsed.value.order);
      } else {
        setOrder(checked.value);
      }
    }
  }, [parsed, replay]);

  const result = useMemo<ResolveResult | null>(() => {
    if (!parsed.ok || order.length === 0) return null;
    return resolveLink({ modules: parsed.value.modules, order });
  }, [parsed, order]);

  const maxStep = result ? result.steps.length : 0;

  useEffect(() => {
    if (!result || stepApplied.current || replay?.step === undefined) return;
    stepApplied.current = true;
    if (!Number.isInteger(replay.step) || replay.step < 0) {
      setMessage(`replay.step = ${replay.step} 不是非负整数，已停在初始状态`);
      return;
    }
    if (replay.step > maxStep) {
      setMessage(`replay.step = ${replay.step} 超出可执行步数 ${maxStep}，已停在最后一步`);
      setPosition(maxStep);
      return;
    }
    setPosition(replay.step);
  }, [result, replay, maxStep]);

  if (!parsed.ok) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：
        </p>
        <ul className="lab__missing">
          {parsed.errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </section>
    );
  }

  const modules = parsed.value.modules;
  const moduleByName = new Map(modules.map((m) => [m.name, m]));

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setOrder(next);
    setPosition(0);
    setMessage(`已把 ${item} 移到第 ${target + 1} 位，符号解析从第 1 步重新开始。`);
  };

  const jumpTo = (step: number) => {
    if (!Number.isInteger(step) || step < 0) {
      setMessage(`步骤 ${step} 不是非负整数`);
      return;
    }
    if (step > maxStep) {
      setMessage(`第 ${step} 步越界：只有 ${maxStep} 个模块要扫描，已停在当前步`);
      return;
    }
    setPosition(step);
    setMessage(null);
  };

  const currentStep: ResolveStep | null =
    result && position > 0 ? result.steps[position - 1] : null;
  const tableNow = currentStep ? currentStep.table : [];
  const unresolvedNow = currentStep ? currentStep.unresolved : [];
  const finished = result !== null && position >= maxStep;

  return (
    <section className="lab lab--link" data-lab-kind={spec.kind}>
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

      <div className="symlab__order">
        <h5>链接命令行（顺序可以改，改完由算法重新解析）</h5>
        <ol className="symlab__order-list">
          {order.map((name, i) => {
            const module = moduleByName.get(name);
            return (
              <li key={name} className={position === i + 1 ? 'is-current' : ''}>
                <span className="symlab__order-name">
                  {name}
                  {module?.isStaticLib ? '（静态库）' : '（目标模块）'}
                </span>
                <span className="symlab__order-info">
                  定义 {module?.defines.length ?? 0} 个，引用 {module?.refs.length ?? 0} 个
                </span>
                <span className="symlab__order-actions">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0}>
                    上移
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === order.length - 1}>
                    下移
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="symlab__modules">
        <h5>各模块的定义与引用</h5>
        <table>
          <thead>
            <tr>
              <th>模块</th>
              <th>类型</th>
              <th>定义的符号（值 / 所在节 / 绑定）</th>
              <th>引用的符号</th>
            </tr>
          </thead>
          <tbody>
            {modules.map((m) => (
              <tr key={m.name}>
                <th scope="row">{m.name}</th>
                <td>{m.isStaticLib ? '静态库' : '目标模块'}</td>
                <td>
                  {m.defines.length === 0
                    ? '（无）'
                    : m.defines
                        .map(
                          (d) =>
                            `${d.symbol} = ${formatHex(d.value)}（十进制 ${d.value}）/ ${d.section} / ${d.binding}`,
                        )
                        .join('；')}
                </td>
                <td>{m.refs.length === 0 ? '（无）' : m.refs.join('、')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="symlab__controls">
        <div className="lab__controls">
          <button type="button" onClick={() => jumpTo(position - 1)} disabled={position === 0}>
            上一步
          </button>
          <button type="button" onClick={() => jumpTo(position + 1)} disabled={position >= maxStep}>
            下一步
          </button>
          <button type="button" onClick={() => jumpTo(0)}>
            重置
          </button>
          <button type="button" onClick={() => jumpTo(maxStep)}>
            全部扫完
          </button>
          <label className="lab__jump">
            跳到第
            <input
              type="number"
              min={0}
              max={maxStep}
              value={position}
              onChange={(e) => jumpTo(Number.parseInt(e.target.value || '0', 10))}
            />
            步
          </label>
        </div>
        <p className="lab__stats">
          第 {position} / {maxStep} 步；每一步扫描命令行上的一个模块。
        </p>
        {message && (
          <p className="lab__error" role="alert">
            {message}
          </p>
        )}
      </div>

      {currentStep && (
        <div className="symlab__step">
          <h5>
            第 {currentStep.index + 1} 步：{currentStep.module} —— {ACTION_LABEL[currentStep.action]}
          </h5>
          <ul className="lab__notes">
            {currentStep.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          <table>
            <tbody>
              <tr>
                <th scope="row">本步登记的定义</th>
                <td>
                  {currentStep.defined.length === 0
                    ? '（无）'
                    : currentStep.defined
                        .map(
                          (d) =>
                            `${d.symbol} = ${formatHex(d.value)}（十进制 ${d.value}，${d.section}，${d.binding}）`,
                        )
                        .join('；')}
                </td>
              </tr>
              <tr>
                <th scope="row">本步新增的未解析引用</th>
                <td>{currentStep.newRefs.length === 0 ? '（无）' : currentStep.newRefs.join('、')}</td>
              </tr>
              <tr>
                <th scope="row">本步被满足的引用</th>
                <td>{currentStep.satisfied.length === 0 ? '（无）' : currentStep.satisfied.join('、')}</td>
              </tr>
            </tbody>
          </table>
          {currentStep.diagnostics.length > 0 && (
            <div className="symlab__diag" role="alert">
              <h5>本步发现的问题</h5>
              <ul>
                {currentStep.diagnostics.map((d) => (
                  <li key={`${d.kind}-${d.symbol}`}>
                    <strong>{DIAGNOSTIC_LABEL[d.kind]}</strong>：{d.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="symlab__state">
        <div className="symlab__panel">
          <h5>全局符号表（截至第 {position} 步）</h5>
          {tableNow.length === 0 ? (
            <p className="lab__hint">还没有登记任何全局符号。</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>符号</th>
                  <th>定义它的模块</th>
                  <th>值</th>
                  <th>所在节</th>
                  <th>绑定</th>
                </tr>
              </thead>
              <tbody>
                {tableNow.map((entry) => (
                  <tr key={entry.symbol}>
                    <th scope="row">{entry.symbol}</th>
                    <td>{entry.module}</td>
                    <td>
                      {formatHex(entry.value)}
                      <span className="lab__dec">（十进制 {entry.value}）</span>
                    </td>
                    <td>{entry.section}</td>
                    <td>{entry.binding}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="symlab__panel">
          <h5>仍未解析的引用（截至第 {position} 步）</h5>
          {unresolvedNow.length === 0 ? (
            <p className="lab__hint">此刻没有未解析的引用。</p>
          ) : (
            <ul className="symlab__unresolved">
              {unresolvedNow.map((symbol) => (
                <li key={symbol}>
                  {symbol}
                  <span className="lab__dec">
                    （由 {result?.refSources[symbol]?.join('、') ?? '未知模块'} 引用）
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {result && (
        <div className="symlab__result">
          <h5>扫描结束后的结论</h5>
          <p className="lab__hint">
            被抽取的静态库：{result.extracted.length === 0 ? '（无）' : result.extracted.join('、')}；
            被跳过的静态库：{result.skipped.length === 0 ? '（无）' : result.skipped.join('、')}。
          </p>
          {finished ? (
            result.diagnostics.length === 0 ? (
              <p className="lab__done">所有引用都已解析，没有重复定义。</p>
            ) : (
              <div className="symlab__diag" role="alert">
                <ul>
                  {result.diagnostics.map((d) => (
                    <li key={`${d.kind}-${d.symbol}`}>
                      <strong>{DIAGNOSTIC_LABEL[d.kind]}</strong>：{d.message}
                    </li>
                  ))}
                </ul>
              </div>
            )
          ) : (
            <p className="lab__hint">把全部模块扫完（第 {maxStep} 步）后给出最终诊断。</p>
          )}
        </div>
      )}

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
