import { useEffect, useMemo, useRef, useState } from 'react';
import {
  VN_TARGETS,
  VnMachine,
  bin,
  buildProgram,
  checkPrediction,
  hex,
  readVnParams,
  type AddressRole,
  type VnInit,
  type VnMicroOp,
  type VnPhase,
  type VnPredictionCheck,
  type VnStep,
} from '../core/algorithms/vn/stepper';
import type { LabProps } from './algoRegistry';
import './VnStepperLab.css';

const PHASE_LABEL: Record<VnPhase, string> = {
  fetch: '取指令',
  decode: '译码',
  execute: '执行',
};

const ROLE_LABEL: Record<AddressRole, string> = {
  instruction: '指令地址',
  operand: '操作数地址',
};

function showValue(value: number | null, digits: number): string {
  if (value === null) return '—';
  return `${hex(value, digits)}（十进制 ${value}）`;
}

export function VnStepperLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => readVnParams(spec.params), [spec]);
  const replayInit = replay?.init as VnInit | undefined;

  const resolved = useMemo(() => {
    if ('error' in parsed) return parsed;
    if (replayInit === undefined) return parsed;
    try {
      return { program: buildProgram(replayInit) };
    } catch (error) {
      return { error: `replay.init 不合法：${error instanceof Error ? error.message : String(error)}` };
    }
  }, [parsed, replayInit]);

  const machine = useMemo(() => ('error' in resolved ? null : new VnMachine(resolved.program)), [resolved]);
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);

  const [selected, setSelected] = useState<string[]>([]);
  const [check, setCheck] = useState<VnPredictionCheck | null>(null);
  const [lastTrace, setLastTrace] = useState<VnStep | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!machine) return;
    if (replay?.step !== undefined && !appliedReplay.current) {
      appliedReplay.current = true;
      try {
        machine.goto(replay.step);
        setLastTrace(machine.history[machine.history.length - 1] ?? null);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : String(error));
      }
    }
    bump();
  }, [machine, replay?.step]);

  if (!machine) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__question">{spec.question}</p>
        <p className="lab__missing" role="alert">
          实验参数不合法：{'error' in resolved ? resolved.error : '未知原因'}
        </p>
      </section>
    );
  }

  const program = machine.program;
  const state = machine.currentState;
  const digits = program.width / 4;
  const history = machine.history;
  const currentTrace = lastTrace && lastTrace.index === machine.position - 1 ? lastTrace : history[history.length - 1] ?? null;

  let nextTrace: VnStep | null = null;
  if (!machine.halted) {
    try {
      nextTrace = machine.peek(machine.position);
    } catch {
      nextTrace = null;
    }
  }
  const nextError = nextTrace?.error ?? null;

  const busOps: VnMicroOp[] = currentTrace ? currentTrace.microOps.filter((op) => op.bus) : [];
  const changed = new Set<string>();
  if (currentTrace) {
    for (const op of currentTrace.microOps) {
      if (op.failed) continue;
      for (const change of op.changes) {
        if (change.before !== change.after) changed.add(change.target);
      }
    }
  }

  const isInstructionByte = (addr: number) => addr >= program.base && addr < program.endAddress;
  const busAt = (addr: number) => busOps.find((op) => op.bus && addr >= op.bus.addr && addr < op.bus.addr + op.bus.size);

  const toggleTarget = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const commit = (withPrediction: boolean) => {
    const trace = machine.step();
    if (!trace) {
      setMessage('程序已执行完毕。');
      bump();
      return;
    }
    if (trace.error) {
      setMessage(null);
      setLastTrace(trace);
      bump();
      return;
    }
    setCheck(withPrediction ? checkPrediction(trace, selected) : null);
    setLastTrace(trace);
    setSelected([]);
    setMessage(null);
    bump();
  };

  const stepBack = () => {
    machine.stepBack();
    setLastTrace(machine.history[machine.history.length - 1] ?? null);
    setCheck(null);
    setMessage(null);
    bump();
  };

  const reset = () => {
    machine.reset();
    setLastTrace(null);
    setCheck(null);
    setSelected([]);
    setMessage(null);
    bump();
  };

  const jumpTo = (index: number) => {
    try {
      machine.goto(index);
      setLastTrace(machine.history[machine.history.length - 1] ?? null);
      setCheck(null);
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
    bump();
  };

  const memRows: number[] = [];
  for (let offset = 0; offset < program.size; offset += 8) memRows.push(program.base + offset);

  return (
    <section className="lab lab--vn" data-lab-kind={spec.kind}>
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
        教学机位宽 {program.width} 位（1 个主存单元 = {program.unitBytes} 字节），主存按字节编址，基址 {hex(program.base)}，
        共 {program.size} 字节；指令区 {hex(program.base)}–{hex(program.endAddress - 1)}，其余为数据区。
      </p>

      <div className="lab__grid">
        <div className="lab__program vn__panel">
          <h5>指令区（地址 = 指令地址）</h5>
          <ol className="lab__lines">
            {program.instructions.map((ins) => {
              const isNext = !machine.halted && state.pc === ins.address;
              const executed = history.some((t) => t.instructionIndex === ins.index);
              return (
                <li key={ins.index} className={['lab__line', isNext ? 'is-next' : '', executed ? 'is-done' : ''].filter(Boolean).join(' ')}>
                  <span className="lab__line-no">{hex(ins.address, 4)}</span>
                  <code>{ins.text}</code>
                  <span className="vn__word">
                    {bin(ins.word, program.width)}（{hex(ins.word, digits)}）
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="lab__controls">
            <button type="button" onClick={stepBack} disabled={machine.position === 0}>
              上一步
            </button>
            <button type="button" onClick={() => commit(true)} disabled={machine.halted || Boolean(nextError)}>
              提交预测并执行
            </button>
            <button type="button" onClick={() => commit(false)} disabled={machine.halted || Boolean(nextError)}>
              不预测直接执行
            </button>
            <button type="button" onClick={reset}>
              重置
            </button>
            <label className="lab__jump">
              跳到第
              <input
                type="number"
                min={0}
                max={machine.length}
                value={machine.position}
                onChange={(e) => jumpTo(Number.parseInt(e.target.value || '0', 10))}
              />
              步
            </label>
          </div>

          <p className="lab__stats">
            已执行 {machine.position} 条指令 · PC = {hex(state.pc, 4)}（十进制 {state.pc}）
          </p>
          {machine.halted && !machine.failed && <p className="lab__done">程序已执行完毕。</p>}
          {message && <p className="lab__message">{message}</p>}
          {nextError && !machine.halted && (
            <p className="lab__error" role="alert">
              下一步无法执行：{nextError}
            </p>
          )}
        </div>

        <div className="lab__regs vn__panel">
          <h5>CPU 内部寄存器（{program.width} 位）</h5>
          <table>
            <tbody>
              {(
                [
                  ['PC', '程序计数器（指令地址）', state.pc],
                  ['IR', '指令寄存器（指令字）', state.ir],
                  ['MAR', '主存地址寄存器', state.mar],
                  ['MDR', '主存数据寄存器（数据）', state.mdr],
                  ['ACC', '累加器（数据）', state.acc],
                ] as const
              ).map(([name, label, value]) => (
                <tr key={name} className={changed.has(name) ? 'is-changed' : ''}>
                  <th scope="row" title={label}>
                    {name}
                  </th>
                  <td>{value === null ? '—' : hex(value, digits)}</td>
                  <td className="lab__dec">{value === null ? '—' : value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="lab__hint">IR 为空表示还没有取指；MAR / MDR 为空表示本步还没有访存。</p>
        </div>

        <div className="lab__memory vn__panel">
          <h5>
            主存（基址 {hex(program.base, 4)}，{program.size} 字节，{program.width} 位单元）
          </h5>
          <div className="lab__mem">
            {memRows.map((rowAddr) => (
              <div className="lab__mem-row" key={rowAddr}>
                <span className="lab__mem-addr">{hex(rowAddr, 4)}</span>
                {Array.from({ length: 8 }, (_, i) => rowAddr + i)
                  .filter((addr) => addr < program.base + program.size)
                  .map((addr) => {
                    const op = busAt(addr);
                    const classes = [
                      'lab__byte',
                      'vn__byte',
                      isInstructionByte(addr) ? 'is-instr' : 'is-data',
                      op ? (op.bus!.kind === 'write' ? 'is-written' : 'is-read') : '',
                      op ? (op.bus!.role === 'instruction' ? 'is-fetch' : 'is-operand') : '',
                    ]
                      .filter(Boolean)
                      .join(' ');
                    return (
                      <span key={addr} className={classes} title={`${hex(addr, 4)}（十进制 ${addr}）`}>
                        {(state.memory[addr - program.base] ?? 0).toString(16).padStart(2, '0').toUpperCase()}
                      </span>
                    );
                  })}
              </div>
            ))}
          </div>
          <p className="lab__hint">
            蓝底 = 指令区（按 PC 取指）；本步读到的字节标「读」，写到的字节标「写」。数据与指令在主存里形式上没有区别。
          </p>
        </div>
      </div>

      {!machine.halted && !nextError && nextTrace && (
        <div className="lab__predict">
          <h5>先预测：执行第 {machine.position + 1} 条指令会改变哪些部件？</h5>
          <p className="lab__hint">
            下一条指令在 {hex(nextTrace.instructionAddress, 4)}：<code>{nextTrace.instruction.text}</code>。勾选后点「提交预测并执行」，由引擎判定对错。
          </p>
          <div className="lab__targets">
            {VN_TARGETS.map((t) => (
              <label key={t.id} className={selected.includes(t.id) ? 'is-selected' : ''}>
                <input type="checkbox" checked={selected.includes(t.id)} onChange={() => toggleTarget(t.id)} />
                {t.label}
              </label>
            ))}
          </div>
        </div>
      )}

      {check && (
        <div className={check.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
          <p>{check.correct ? '预测正确。' : '预测有出入。'}</p>
          {check.missed.length > 0 && <p>漏选：{check.missed.join('、')}</p>}
          {check.wrong.length > 0 && <p>多选：{check.wrong.join('、')}</p>}
          {check.actual.length > 0 && (
            <ul>
              {check.actual.map((a) => (
                <li key={a.id}>
                  {a.label}：{showValue(a.before, digits)} → {showValue(a.after, digits)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {currentTrace && (
        <div className="lab__trace vn__trace">
          <h5>
            第 {currentTrace.index + 1} 步 <code>{currentTrace.instruction.text}</code> 的微操作序列
          </h5>
          <p className="lab__hint">
            指令地址（取指前 PC）= {hex(currentTrace.instructionAddress, 4)}（十进制 {currentTrace.instructionAddress}）
            {currentTrace.instruction.operand !== null
              ? ` · 操作数地址（地址码）= ${hex(currentTrace.instruction.operand, 4)}（十进制 ${currentTrace.instruction.operand}）`
              : ' · 该指令没有地址码'}
          </p>
          <table>
            <thead>
              <tr>
                <th>序</th>
                <th>阶段</th>
                <th>微操作</th>
                <th>控制信号</th>
                <th>地址来源</th>
                <th>主存地址</th>
                <th>数据</th>
              </tr>
            </thead>
            <tbody>
              {currentTrace.microOps.map((op) => (
                <tr key={op.order} className={op.failed ? 'is-failed' : ''}>
                  <td>{op.order}</td>
                  <td>{PHASE_LABEL[op.phase]}</td>
                  <td>
                    <code>{op.text}</code>
                    <span className="vn__detail">{op.detail}</span>
                  </td>
                  <td>{op.signals.length > 0 ? op.signals.join('、') : '—'}</td>
                  <td>{op.bus ? ROLE_LABEL[op.bus.role] : '—'}</td>
                  <td>{op.bus ? `${hex(op.bus.addr, 4)}（十进制 ${op.bus.addr}）` : '—'}</td>
                  <td>
                    {op.bus
                      ? `${op.bus.kind === 'write' ? '写入 ' : '读出 '}${hex(op.bus.value, digits)}（十进制 ${op.bus.value}）`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {currentTrace.error && (
            <p className="lab__error" role="alert">
              第 {currentTrace.errorAt ?? '?'} 个微操作无法完成：{currentTrace.error}。机器停在当前步，状态未改变。
            </p>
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
