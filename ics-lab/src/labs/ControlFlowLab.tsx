import { useEffect, useMemo, useRef, useState } from 'react';
import { formatHex } from '../core/algorithms/x86/ia32';
import {
  analyzeControlFlow,
  parseControlFlowParams,
  stepBranch,
  type ControlFlowParams,
  type ControlFlowReport,
} from '../core/algorithms/x86/controlFlow';
import type { LabProps } from './algoRegistry';
import './ControlFlowLab.css';

const TERMINATOR_LABEL: Record<string, string> = {
  jmp: '无条件跳转',
  jcc: '条件跳转',
  ret: '返回',
  fallthrough: '顺序执行',
  end: '程序结束',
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

function show(value: number): string {
  return `${formatHex(value)}（十进制 ${value >>> 0}）`;
}

export function ControlFlowLab({ spec, replay }: LabProps) {
  const paramsKey = JSON.stringify([spec.params, replay?.init ?? null]);

  const built = useMemo(() => {
    const merged = mergeParams(spec.params, replay?.init);
    if (!merged.ok) return { ok: false as const, error: merged.error };
    let params: ControlFlowParams;
    try {
      params = parseControlFlowParams(merged.value);
    } catch (error) {
      return { ok: false as const, error: errorText(error) };
    }
    try {
      return { ok: true as const, params, report: analyzeControlFlow(params) };
    } catch (error) {
      return { ok: false as const, error: errorText(error) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  const report: ControlFlowReport | null = built.ok ? built.report : null;
  const total = report ? report.totalSteps : 0;

  const [shown, setShown] = useState(total);
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef<string | null>(null);

  useEffect(() => {
    setShown(total);
    setMessage(null);
  }, [paramsKey, total]);

  useEffect(() => {
    if (!report || replay?.step === undefined) return;
    const key = `${paramsKey}#${String(replay.step)}`;
    if (appliedReplay.current === key) return;
    appliedReplay.current = key;
    if (!Number.isInteger(replay.step) || replay.step < 0) {
      setMessage(`replay.step = ${String(replay.step)} 不是合法的步数（应为 0 起的非负整数），已停在初始状态。`);
      setShown(0);
      return;
    }
    if (replay.step > total) {
      setMessage(`replay.step = ${replay.step} 超出可执行步数：程序共 ${total} 步，已停在最后一步。`);
      setShown(total);
      return;
    }
    setMessage(null);
    setShown(replay.step);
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

  const image = report.image;
  const nextLine = shown < total ? report.steps[shown].line : -1;

  const jump = (value: number) => {
    if (!Number.isInteger(value) || value < 0) {
      setMessage(`「${String(value)}」不是合法的步数（应为 0 起的非负整数）。`);
      return;
    }
    if (value > total) {
      setMessage(`第 ${value} 步超出可执行步数：程序共 ${total} 步，已停在最后一步。`);
      setShown(total);
      return;
    }
    setMessage(null);
    setShown(value);
  };

  return (
    <section className="lab lab--controlflow" data-lab-kind={spec.kind}>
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

      <p className="controlflow__banner">
        下面的基本块、分支方向、执行次数、迭代次数与变量变化，全部来自把程序在教学机上真实跑完后的执行轨迹，没有预设答案。
        迭代次数的定义：回边 = 目标行下标 ≤ 自身行下标的跳转；迭代次数 = 回边所在基本块的执行次数。
      </p>

      {report.warnings.length > 0 && (
        <ul className="controlflow__warnings">
          {report.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}

      <div className="lab__grid">
        <div className="lab__program">
          <h5>程序（IA-32 · AT&T；行号即行下标 + 1）</h5>
          <ol className="lab__lines">
            {image.lines.map((ln) => (
              <li
                key={ln.index}
                className={[
                  'lab__line',
                  nextLine === ln.index ? 'is-next' : '',
                  report.lineExecutions[ln.index] > 0 ? 'is-done' : '',
                  ln.error ? 'is-error' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className="lab__line-no">{ln.index + 1}</span>
                <code>{ln.raw}</code>
                {report.blockOfLine[ln.index] >= 0 && (
                  <span className="controlflow__tag">块 B{report.blockOfLine[ln.index]}</span>
                )}
                {image.executable[ln.index] && (
                  <span className="controlflow__tag controlflow__tag--count">
                    执行 {report.lineExecutions[ln.index]} 次
                  </span>
                )}
                {ln.error && <span className="lab__line-error">{ln.error}</span>}
              </li>
            ))}
          </ol>

          <div className="lab__controls">
            <button type="button" onClick={() => jump(Math.max(0, shown - 1))} disabled={shown === 0}>
              上一步
            </button>
            <button type="button" onClick={() => jump(Math.min(total, shown + 1))} disabled={shown === total}>
              下一步
            </button>
            <button type="button" onClick={() => jump(total)} disabled={shown === total}>
              全部展开
            </button>
            <button type="button" onClick={() => jump(0)} disabled={shown === 0}>
              全部收起
            </button>
            <label className="lab__jump">
              跳到第
              <input
                type="number"
                min={0}
                max={total}
                value={shown}
                onChange={(e) => jump(Number.parseInt(e.target.value || '0', 10))}
              />
              步
            </label>
          </div>

          <p className="lab__stats">
            已展开 {shown} / {total} 步
            {report.completed ? ' · 程序已正常执行到末尾' : ' · 程序未正常结束'}
          </p>
          {report.error && (
            <p className="lab__error" role="alert">
              已停在第 {report.totalSteps} 步：{report.error}
            </p>
          )}
          {message && <p className="lab__message">{message}</p>}
        </div>

        <div className="controlflow__panel">
          <h5>基本块（静态划分 + 动态执行次数）</h5>
          <table>
            <thead>
              <tr>
                <th>块</th>
                <th>行范围</th>
                <th>终结符</th>
                <th>后继块</th>
                <th>执行次数</th>
              </tr>
            </thead>
            <tbody>
              {report.blocks.map((b) => (
                <tr key={b.id}>
                  <td>B{b.id}</td>
                  <td>
                    第 {b.start + 1}–{b.end + 1} 行
                  </td>
                  <td>
                    {TERMINATOR_LABEL[b.terminator.kind] ?? b.terminator.kind}
                    {b.terminator.target !== null ? ` → 第 ${b.terminator.target + 1} 行` : ''}
                  </td>
                  <td>{b.successors.length === 0 ? '—' : b.successors.map((s) => `B${s}`).join('、')}</td>
                  <td>{b.executions}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h5>分支方向（按真实执行统计）</h5>
          {report.branches.length === 0 ? (
            <p className="lab__hint">程序里没有跳转指令。</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>行</th>
                  <th>指令</th>
                  <th>类型</th>
                  <th>目标</th>
                  <th>回边</th>
                  <th>跳转</th>
                  <th>不跳转</th>
                </tr>
              </thead>
              <tbody>
                {report.branches.map((b) => (
                  <tr key={b.line}>
                    <td>第 {b.line + 1} 行</td>
                    <td>
                      <code>{b.text}</code>
                    </td>
                    <td>{b.conditional ? '条件' : '无条件'}</td>
                    <td>{b.target >= 0 ? `第 ${b.target + 1} 行` : '—'}</td>
                    <td>{b.isBackEdge ? '是' : '否'}</td>
                    <td>{b.taken}</td>
                    <td>{b.notTaken}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h5>循环与迭代次数</h5>
          {report.loops.length === 0 ? (
            <p className="lab__hint">程序里没有回边（没有循环）。</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>回边</th>
                  <th>跳回</th>
                  <th>循环体块</th>
                  <th>迭代次数</th>
                  <th>回边跳转次数</th>
                  <th>循环头执行次数</th>
                </tr>
              </thead>
              <tbody>
                {report.loops.map((loop) => (
                  <tr key={loop.backEdgeLine}>
                    <td>第 {loop.backEdgeLine + 1} 行</td>
                    <td>第 {loop.targetLine + 1} 行</td>
                    <td>{loop.bodyBlocks.map((id) => `B${id}`).join('、')}</td>
                    <td>{loop.iterations}</td>
                    <td>{loop.backEdgeTaken}</td>
                    <td>{loop.headerExecutions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="controlflow__panel">
          <h5>变量变化（寄存器与内存，位宽见「字节」列）</h5>
          {report.variables.length === 0 ? (
            <p className="lab__hint">程序没有改变任何寄存器或内存单元。</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>位置</th>
                  <th>类型</th>
                  <th>字节</th>
                  <th>初值</th>
                  <th>终值</th>
                  <th>变化次数</th>
                </tr>
              </thead>
              <tbody>
                {report.variables.map((v) => (
                  <tr key={v.key}>
                    <td>{v.label}</td>
                    <td>{v.kind === 'reg' ? '寄存器' : '内存'}</td>
                    <td>
                      {v.size} 字节（{v.size * 8} 位）
                    </td>
                    <td>{show(v.initial)}</td>
                    <td>{show(v.final)}</td>
                    <td>{v.changes.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {report.variables.map((v) => (
            <div key={`${v.key}-detail`} className="controlflow__detail">
              <h6>
                {v.label} 的每一次变化
              </h6>
              <ol>
                {v.changes.map((c) => (
                  <li key={`${c.stepIndex}-${c.line}`}>
                    第 {c.stepIndex + 1} 步（第 {c.line + 1} 行 <code>{c.text}</code>）：{show(c.before)} →{' '}
                    {show(c.after)}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>

      <div className="lab__trace">
        <h5>逐步执行（已展开 {shown} / {total} 步）</h5>
        {shown === 0 && <p className="lab__hint">点「下一步」逐步看每一步的分支方向与写入。</p>}
        <ol className="controlflow__steps">
          {report.steps.slice(0, shown).map((step) => {
            const branch = stepBranch(image, step);
            const writes = step.trace.writes.filter((w) => w.before !== w.after);
            return (
              <li key={step.index}>
                <strong>
                  第 {step.index + 1} 步 · 第 {step.line + 1} 行 <code>{step.executed}</code>
                </strong>
                {branch && (
                  <span className="controlflow__tag">
                    {branch.taken ? '跳转' : '不跳转'}
                    {branch.target >= 0 ? ` → 第 ${branch.target + 1} 行` : ''}
                  </span>
                )}
                {writes.length > 0 && (
                  <ul>
                    {writes.map((w, i) => (
                      <li key={`${step.index}-${i}`}>
                        {w.kind === 'reg' ? `寄存器 ${w.reg}` : `内存 ${formatHex(w.addr ?? 0)}`}（{w.size} 字节）：
                        {show(w.before)} → {show(w.after)}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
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
