import { useEffect, useMemo, useRef, useState } from 'react';
import { REG32, formatHex, formatSigned } from '../core/algorithms/x86/ia32';
import {
  createCallStackSession,
  isEntryStepKind,
  lineExpansion,
  parseCallStackParams,
  type CallStackParams,
  type CallStep,
} from '../core/algorithms/x86/callStack';
import type { LabProps } from './algoRegistry';
import './CallStackLab.css';

const ROLE_LABEL: Record<string, string> = {
  call: '调用',
  ret: '返回',
  leave: '释放帧',
};

function mergeParams(
  params: Record<string, unknown>,
  init: unknown,
): { ok: true; value: Record<string, unknown> } | { ok: false; error: string } {
  if (init === undefined || init === null) return { ok: true, value: { ...params } };
  if (typeof init !== 'object' || Array.isArray(init)) {
    return { ok: false, error: 'replay.init 必须是对象（对 params 的局部覆盖）' };
  }
  const override = init as Record<string, unknown>;
  const merged: Record<string, unknown> = { ...params };
  for (const [key, value] of Object.entries(override)) {
    if (value !== undefined) merged[key] = value;
  }
  return { ok: true, value: merged };
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function CallStackLab({ spec, replay }: LabProps) {
  const paramsKey = JSON.stringify([spec.params, replay?.init ?? null]);

  const built = useMemo(() => {
    const merged = mergeParams(spec.params, replay?.init);
    if (!merged.ok) return { ok: false as const, error: merged.error };
    let params: CallStackParams;
    try {
      params = parseCallStackParams(merged.value);
    } catch (error) {
      return { ok: false as const, error: errorText(error) };
    }
    try {
      return { ok: true as const, params, session: createCallStackSession(params) };
    } catch (error) {
      return { ok: false as const, error: errorText(error) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  const [, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef<string | null>(null);

  const machineRef = built.ok && built.session.executed ? built.session.machine : null;

  useEffect(() => {
    if (!machineRef || replay?.step === undefined) return;
    const key = `${paramsKey}#${String(replay.step)}`;
    if (appliedReplay.current === key) return;
    appliedReplay.current = key;
    if (!Number.isInteger(replay.step) || replay.step < 0) {
      setMessage(`replay.step = ${String(replay.step)} 不是合法的步数（应为 0 起的非负整数），已停在初始状态。`);
      bump();
      return;
    }
    machineRef.goto(replay.step);
    if (machineRef.position < replay.step) {
      setMessage(
        `replay.step = ${replay.step} 超出可执行步数：程序最多执行 ${machineRef.position} 步，已停在最后一步。`,
      );
    } else {
      setMessage(null);
    }
    bump();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, replay?.step, machineRef]);

  if (!built.ok) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{built.error}
        </p>
      </section>
    );
  }

  const { session } = built;
  const image = session.image;

  const head = (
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
  );

  /* ---------------- AMD64：只做约定对照 ---------------- */
  if (!session.executed) {
    const c = session.convention;
    return (
      <section className="lab lab--callstack" data-lab-kind={spec.kind}>
        {head}
        <p className="callstack__banner" role="note">
          {c.banner}
        </p>
        <div className="lab__grid">
          <div className="lab__program">
            <h5>题目给出的程序（仅作对照，不会执行）</h5>
            <ol className="lab__lines">
              {image.lines.map((ln) => (
                <li key={ln.index} className="lab__line">
                  <span className="lab__line-no">{ln.index + 1}</span>
                  <code>{ln.raw}</code>
                </li>
              ))}
            </ol>
          </div>
          <div className="callstack__panel">
            <h5>System V AMD64 调用约定（教材 4.1.6）</h5>
            <table>
              <thead>
                <tr>
                  <th>参数序号</th>
                  <th>寄存器（64 位）</th>
                  <th>低位别名</th>
                </tr>
              </thead>
              <tbody>
                {c.parameterRegisters.map((r) => (
                  <tr key={r.register}>
                    <td>{r.order}</td>
                    <td>
                      <code>{r.register}</code>
                    </td>
                    <td>{r.narrow}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="callstack__list">
              <li>返回值：{c.returnRegister}</li>
              <li>调用者保存寄存器：{c.callerSaved.join('、')}</li>
              <li>被调用者保存寄存器：{c.calleeSaved.join('、')}</li>
              <li>帧指针：{c.framePointer}</li>
            </ul>
            <h5>栈与参数规则</h5>
            <ul className="callstack__list">
              {c.stackRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <h5>与 IA-32 的差别</h5>
            <ul className="callstack__list">
              {c.ia32Contrast.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <p className="lab__hint">出处：教材 PDF 第 {c.pages.join('、')} 页。</p>
          </div>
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

  /* ---------------- IA-32：真实 Machine 逐步执行 ---------------- */
  const machine = session.machine;
  const state = machine.currentState;
  const history = machine.history;
  const current: CallStep | null = history.length > 0 ? history[history.length - 1] : null;
  const next = machine.peekNext();
  const frames = machine.frames;
  const slots = machine.stackSlots();
  const executedLines = new Set(history.map((s) => s.line));

  const stepForward = () => {
    const step = machine.step();
    if (step === null) {
      setMessage(machine.error ?? '已经无法继续执行。');
    } else {
      setMessage(null);
    }
    bump();
  };

  const stepBack = () => {
    machine.stepBack();
    setMessage(null);
    bump();
  };

  const reset = () => {
    machine.reset();
    setMessage(null);
    bump();
  };

  const jumpTo = (index: number) => {
    if (!Number.isInteger(index) || index < 0) {
      setMessage(`「${String(index)}」不是合法的步数（应为 0 起的非负整数）。`);
      return;
    }
    machine.goto(index);
    if (machine.position < index) {
      setMessage(`第 ${index} 步超出可执行步数：程序最多执行 ${machine.position} 步，已停在最后一步。`);
    } else {
      setMessage(null);
    }
    bump();
  };

  return (
    <section className="lab lab--callstack" data-lab-kind={spec.kind}>
      {head}

      <p className="callstack__banner callstack__banner--ia32">
        IA-32 侧由教学机逐步真实执行：每一步都是 Machine 的一次单步，call / ret / leave 展开成两条指令后逐条显示。
        本教学机「基于 PC」，指令地址用行下标（0 基）表示，因此 call 压栈的「返回地址」是 call 之后第一条可执行行的行下标。
      </p>

      {machine.warnings.length > 0 && (
        <ul className="callstack__warnings">
          {machine.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}

      <div className="lab__grid">
        <div className="lab__program">
          <h5>程序（IA-32 · AT&T · 小端；行号即行下标 + 1）</h5>
          <ol className="lab__lines">
            {image.lines.map((ln) => {
              const expansion = lineExpansion(image, ln.index);
              const isNext = !machine.halted && state.pc === ln.index;
              return (
                <li
                  key={ln.index}
                  className={[
                    'lab__line',
                    isNext ? 'is-next' : '',
                    executedLines.has(ln.index) ? 'is-done' : '',
                    ln.error ? 'is-error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span className="lab__line-no">{ln.index + 1}</span>
                  <code>{ln.raw}</code>
                  {ROLE_LABEL[ln.role] && <span className="callstack__role">{ROLE_LABEL[ln.role]}</span>}
                  {ln.error && <span className="lab__line-error">{ln.error}</span>}
                  {expansion.length > 0 && (
                    <ul className="callstack__expansion">
                      {expansion.map((text) => (
                        <li key={text}>
                          <code>{text}</code>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="lab__controls">
            <button type="button" onClick={stepBack} disabled={machine.position === 0}>
              上一步
            </button>
            <button type="button" onClick={stepForward} disabled={machine.halted}>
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
                value={machine.position}
                onChange={(e) => jumpTo(Number.parseInt(e.target.value || '0', 10))}
              />
              步
            </label>
          </div>

          <p className="lab__stats">
            已执行 {machine.position} 步 · 当前控制流在第 {Math.min(state.pc + 1, image.lines.length)} 行
          </p>
          {machine.halted && !machine.error && <p className="lab__done">程序已执行完毕。</p>}
          {next.error && !machine.halted && (
            <p className="lab__error" role="alert">
              下一步无法执行：{next.error}
            </p>
          )}
          {machine.error && (
            <p className="lab__error" role="alert">
              已停在第 {machine.position} 步：{machine.error}
            </p>
          )}
          {message && <p className="lab__message">{message}</p>}
        </div>

        <div className="lab__regs">
          <h5>寄存器（32 位）</h5>
          <table>
            <tbody>
              {REG32.map((reg) => (
                <tr key={reg}>
                  <th scope="row">{reg}</th>
                  <td>{formatHex(state.regs[reg])}</td>
                  <td className="lab__dec">{formatSigned(state.regs[reg], 32)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h5>标志位</h5>
          <p className="lab__flags">
            ZF={state.flags.ZF} SF={state.flags.SF} OF={state.flags.OF} CF={state.flags.CF}
          </p>
        </div>

        <div className="callstack__panel">
          <h5>栈帧（深度 {frames.length - 1}）</h5>
          <table>
            <thead>
              <tr>
                <th>深度</th>
                <th>过程标号</th>
                <th>调用点</th>
                <th>入口行</th>
                <th>返回地址</th>
                <th>进入时 ESP / EBP</th>
              </tr>
            </thead>
            <tbody>
              {frames.map((f) => (
                <tr key={`${f.depth}-${f.stepIndex}`}>
                  <td>{f.depth}</td>
                  <td>{f.label ?? '（无标号）'}</td>
                  <td>{f.callLine === null ? '—' : `第 ${f.callLine + 1} 行`}</td>
                  <td>第 {f.entryLine + 1} 行</td>
                  <td>
                    {f.returnLine === null
                      ? '—'
                      : `${formatHex(f.returnLine)}（十进制 ${f.returnLine}，即第 ${f.returnLine + 1} 行）`}
                  </td>
                  <td>
                    {formatHex(f.espAtEntry)} / {formatHex(f.ebpAtEntry)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h5>栈槽（从当前 ESP {formatHex(state.regs.ESP)} 到初始 ESP {formatHex(machine.initialEsp)}，每格 4 字节 / 32 位）</h5>
          {slots.length === 0 ? (
            <p className="lab__hint">当前栈里没有数据（ESP 没有低于初始值）。</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>地址</th>
                  <th>4 字节（小端，低地址在左）</th>
                  <th>值</th>
                  <th>最后写入</th>
                  <th>所属帧</th>
                </tr>
              </thead>
              <tbody>
                {slots.map((slot) => (
                  <tr key={slot.addr} className={slot.isReturnAddress ? 'callstack__slot--ret' : ''}>
                    <td>{formatHex(slot.addr)}</td>
                    <td>
                      {slot.bytes === null
                        ? '越出模拟内存'
                        : slot.bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')}
                    </td>
                    <td>
                      {slot.value === null
                        ? '—'
                        : `${formatHex(slot.value)}（十进制 ${formatSigned(slot.value, 32)}）`}
                    </td>
                    <td>
                      {slot.writtenBy === null
                        ? '（初值）'
                        : `第 ${slot.writtenBy.stepIndex + 1} 步 ${slot.writtenBy.text}`}
                      {slot.isReturnAddress ? '（返回地址）' : ''}
                    </td>
                    <td>深度 {slot.frameDepth}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {current && (
        <div className="lab__trace">
          <h5>
            第 {current.index + 1} 步：第 {current.line + 1} 行 <code>{current.text}</code>
          </h5>
          <p>
            实际执行的指令：<code>{current.executed}</code>
            {isEntryStepKind(current.kind) ? '' : '（展开指令的第二条）'}
          </p>
          <p className="lab__stats">
            ESP {formatHex(current.espBefore)} → {formatHex(current.espAfter)}（十进制 {formatSigned(current.espBefore, 32)} →{' '}
            {formatSigned(current.espAfter, 32)}） · EBP {formatHex(current.ebpBefore)} → {formatHex(current.ebpAfter)}
          </p>
          {current.notes.length > 0 && (
            <ul className="lab__notes">
              {current.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {machine.parseIssues.length > 0 && (
        <div className="callstack__panel">
          <h5>无法执行的行</h5>
          <ul className="callstack__list">
            {machine.parseIssues.map((issue) => (
              <li key={issue.line}>
                第 {issue.line + 1} 行：{issue.message}
              </li>
            ))}
          </ul>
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
