import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Machine,
  REG32,
  checkPrediction,
  formatHex,
  formatSigned,
  parseInstruction,
  predictionTargets,
  type Flags,
  type MachineInit,
  type OperandTrace,
  type PredictionCheck,
  type Reg32,
  type StepTrace,
} from '../core/algorithms/x86/ia32';
import type { LabProps } from './algoRegistry';

interface StepperParams {
  program: string[];
  registers?: Partial<Record<Reg32, number>>;
  memory?: { base: number; size: number; bytes?: Record<string, number[]> };
  flags?: Partial<Flags>;
}

const SOURCE_LABEL: Record<OperandTrace['source'], string> = {
  register: '寄存器',
  immediate: '立即数',
  memory: '内存',
  address: '有效地址',
};

function readParams(params: Record<string, unknown>): { init: MachineInit } | { error: string } {
  const program = params.program;
  if (!Array.isArray(program) || program.length === 0 || program.some((l) => typeof l !== 'string')) {
    return { error: 'params.program 必须是非空字符串数组' };
  }
  const memory = params.memory as StepperParams['memory'] | undefined;
  if (memory) {
    if (typeof memory.base !== 'number' || typeof memory.size !== 'number') {
      return { error: 'params.memory 需要数值 base 与 size' };
    }
    for (const [addr, bytes] of Object.entries(memory.bytes ?? {})) {
      if (Number.isNaN(Number.parseInt(addr, 16))) return { error: `params.memory.bytes 的地址「${addr}」不是十六进制` };
      if (!Array.isArray(bytes) || bytes.some((b) => typeof b !== 'number' || b < 0 || b > 255)) {
        return { error: `params.memory.bytes[${addr}] 必须是 0–255 的字节数组` };
      }
    }
  }
  return {
    init: {
      program: program as string[],
      registers: params.registers as MachineInit['registers'],
      memory,
      flags: params.flags as MachineInit['flags'],
    },
  };
}

function memoryOperandLines(program: string[]): { line: number; text: string }[] {
  const out: { line: number; text: string }[] = [];
  program.forEach((raw, i) => {
    try {
      const ins = parseInstruction(raw, i);
      const mem = ins.operands.find((o) => o.kind === 'mem');
      if (mem) out.push({ line: i, text: mem.text });
    } catch {
      /* 解析失败的行不提供编辑 */
    }
  });
  return out;
}

function buildOperandText(base: string, index: string, scale: number, disp: number): string {
  const inner = [base, index, base || index ? String(scale) : ''].filter((s) => s.length > 0).join(',');
  const dispText = disp === 0 ? '' : disp < 0 ? `-0x${Math.abs(disp).toString(16)}` : `0x${disp.toString(16)}`;
  return `${dispText}(${inner})`;
}

export function X86StepperLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => readParams(spec.params), [spec]);
  const replayInit = replay?.init as MachineInit | undefined;
  const [override, setOverride] = useState<MachineInit | null>(null);
  const init: MachineInit | null = parsed && 'error' in parsed ? null : (override ?? replayInit ?? parsed.init);
  const initKey = init ? JSON.stringify(init) : 'invalid';

  const machine = useMemo(() => (init ? new Machine(init) : null), [initKey]);
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);

  const [selected, setSelected] = useState<string[]>([]);
  const [check, setCheck] = useState<PredictionCheck | null>(null);
  const [lastTrace, setLastTrace] = useState<StepTrace | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [editingByte, setEditingByte] = useState<number | null>(null);
  const [byteText, setByteText] = useState('');
  const [regPick, setRegPick] = useState<Reg32>('ECX');
  const [regText, setRegText] = useState('');
  const [editLine, setEditLine] = useState<number | null>(null);
  const [addrBase, setAddrBase] = useState<string>('');
  const [addrIndex, setAddrIndex] = useState<string>('');
  const [addrScale, setAddrScale] = useState<number>(1);
  const [addrDisp, setAddrDisp] = useState<string>('0');
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!machine) return;
    if (replay?.step !== undefined && !appliedReplay.current) {
      appliedReplay.current = true;
      machine.goto(replay.step);
      setLastTrace(machine.history[machine.history.length - 1] ?? null);
    }
    bump();
  }, [machine, replay?.step]);

  if (!init || !machine) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{'error' in parsed ? parsed.error : '未知原因'}
        </p>
      </section>
    );
  }

  const state = machine.currentState;
  const nextTrace = machine.halted ? null : machine.peek(machine.position);
  const nextError = nextTrace?.error ?? null;
  const targets = nextTrace && !nextTrace.error ? predictionTargets(state, nextTrace) : [];
  const history = machine.history;
  const currentTrace = lastTrace && lastTrace.index === machine.position - 1 ? lastTrace : history[history.length - 1] ?? null;

  const changedRegs = new Set<Reg32>();
  const readRanges: { addr: number; size: number }[] = [];
  const writeRanges: { addr: number; size: number }[] = [];
  if (currentTrace) {
    for (const w of currentTrace.writes) {
      if (w.kind === 'reg' && w.reg && w.before !== w.after) changedRegs.add(w.reg);
      if (w.kind === 'mem' && w.addr !== undefined) writeRanges.push({ addr: w.addr, size: w.size });
    }
    for (const r of currentTrace.reads) {
      if (r.kind === 'mem' && r.addr !== undefined) readRanges.push({ addr: r.addr, size: r.size });
    }
  }

  const toggleTarget = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const commit = (withPrediction: boolean) => {
    const trace = machine.peek(machine.position);
    if (trace.error) {
      setMessage(trace.error);
      bump();
      return;
    }
    if (withPrediction) setCheck(checkPrediction(trace, selected));
    else setCheck(null);
    machine.step();
    setLastTrace(machine.history[machine.history.length - 1] ?? null);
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
    machine.goto(index);
    setLastTrace(machine.history[machine.history.length - 1] ?? null);
    setCheck(null);
    setMessage(null);
    bump();
  };

  const startEdit = (line: number) => {
    const raw = init.program[line];
    try {
      const ins = parseInstruction(raw, line);
      const mem = ins.operands.find((o) => o.kind === 'mem');
      if (!mem || mem.kind !== 'mem') return;
      setEditLine(line);
      setAddrBase(mem.base ?? '');
      setAddrIndex(mem.index ?? '');
      setAddrScale(mem.scale);
      setAddrDisp(mem.disp === 0 ? '0' : `0x${mem.disp.toString(16)}`);
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  };

  const applyAddress = () => {
    if (editLine === null) return;
    const raw = init.program[editLine];
    let memText = '';
    try {
      const ins = parseInstruction(raw, editLine);
      const mem = ins.operands.find((o) => o.kind === 'mem');
      if (!mem) return;
      memText = mem.text;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
      return;
    }
    if (!addrBase && !addrIndex) {
      setMessage('至少需要基址或下标寄存器，否则该操作数会被当成立即数');
      return;
    }
    const disp = Number.parseInt(addrDisp, addrDisp.trim().startsWith('0x') ? 16 : 10);
    if (!Number.isFinite(disp)) {
      setMessage(`位移「${addrDisp}」不是数字（支持 12 或 0x1C）`);
      return;
    }
    const nextOperand = buildOperandText(addrBase, addrIndex, addrScale, disp);
    const nextProgram = init.program.map((l, i) => (i === editLine ? l.replace(memText, nextOperand) : l));
    try {
      parseInstruction(nextProgram[editLine], editLine);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
      return;
    }
    setOverride({ ...init, program: nextProgram });
    setEditLine(null);
    setMessage('已按新的地址表达式重建，从第 1 步重新开始。');
  };

  const applyByte = (addr: number, text: string) => {
    const value = Number.parseInt(text.trim(), 16);
    if (!Number.isFinite(value) || value < 0 || value > 255) {
      setMessage(`「${text}」不是 00–FF 的十六进制字节`);
      return;
    }
    const base = init.memory?.base ?? 0x1000;
    const size = init.memory?.size ?? 64;
    const bytes = { ...(init.memory?.bytes ?? {}) };
    const offset = addr - base;
    const key = addr.toString(16);
    const existing = bytes[key] ? [...bytes[key]] : Array.from({ length: 1 }, () => state.memory[offset] ?? 0);
    existing[0] = value;
    bytes[key] = existing;
    setOverride({ ...init, memory: { base, size, bytes } });
    setEditingByte(null);
    setMessage(`已把 0x${addr.toString(16).toUpperCase()} 改为 ${formatHex(value, 8)}，从第 1 步重新开始。`);
  };

  const applyReg = (text: string) => {
    const raw = text.trim();
    const value = Number.parseInt(raw, /^[-+]?0x/i.test(raw) ? 16 : 10);
    if (!Number.isFinite(value) || value < -0x80000000 || value > 0xffffffff) {
      setMessage(`「${text}」不是 32 位整数（支持 20、0x14 或 -1）`);
      return;
    }
    const next = value >>> 0;
    setOverride({ ...init, registers: { ...(init.registers ?? {}), [regPick]: next } });
    setRegText('');
    setCheck(null);
    setSelected([]);
    setMessage(`已把 ${regPick} 初值改为 ${formatHex(next)}（十进制 ${formatSigned(next, 32)}），从第 1 步重新开始。`);
  };

  const memoryBase = init.memory?.base ?? 0x1000;
  const memorySize = init.memory?.size ?? 64;
  const memRows: number[] = [];
  for (let offset = 0; offset < memorySize; offset += 16) memRows.push(memoryBase + offset);

  const isRead = (addr: number) => readRanges.some((r) => addr >= r.addr && addr < r.addr + r.size);
  const isWritten = (addr: number) => writeRanges.some((r) => addr >= r.addr && addr < r.addr + r.size);

  const editableLines = memoryOperandLines(init.program);

  return (
    <section className="lab lab--x86" data-lab-kind={spec.kind}>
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

      <div className="lab__grid">
        <div className="lab__program">
          <h5>程序（IA-32 · AT&T · 小端）</h5>
          <ol className="lab__lines">
            {init.program.map((line, i) => {
              const parseError = machine.parseErrorAt(i);
              const executed = history.some((t) => t.line === i);
              const isNext = !machine.halted && state.pc === i;
              return (
                <li
                  key={`${i}-${line}`}
                  className={[
                    'lab__line',
                    isNext ? 'is-next' : '',
                    executed ? 'is-done' : '',
                    parseError ? 'is-error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span className="lab__line-no">{i + 1}</span>
                  <code>{line}</code>
                  {parseError && <span className="lab__line-error">{parseError}</span>}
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
            已执行 {machine.position} 步 · 数据读 {machine.dataReads} 次 · 数据写 {machine.dataWrites} 次（均不含取指）
          </p>
          {machine.halted && <p className="lab__done">程序已执行完毕。</p>}
          {message && <p className="lab__message">{message}</p>}
          {nextError && !machine.halted && (
            <p className="lab__error" role="alert">
              下一步无法执行：{nextError}
            </p>
          )}
        </div>

        <div className="lab__regs">
          <h5>寄存器（可选一个改初值）</h5>
          <table>
            <tbody>
              {REG32.map((reg) => (
                <tr key={reg} className={changedRegs.has(reg) ? 'is-changed' : ''}>
                  <th scope="row">{reg}</th>
                  <td>{formatHex(state.regs[reg])}</td>
                  <td className="lab__dec">{formatSigned(state.regs[reg], 32)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="lab__reg-edit">
            <label>
              改初值
              <select value={regPick} onChange={(e) => setRegPick(e.target.value as Reg32)}>
                {REG32.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </label>
            <input
              value={regText}
              placeholder="20 或 0x14"
              aria-label={`${regPick} 初值`}
              onChange={(e) => setRegText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyReg(regText);
              }}
            />
            <button type="button" onClick={() => applyReg(regText)}>
              设为初值
            </button>
          </div>
          <h5>标志位</h5>
          <p className="lab__flags">
            ZF={state.flags.ZF} SF={state.flags.SF} OF={state.flags.OF} CF={state.flags.CF}
          </p>
        </div>

        <div className="lab__memory">
          <h5>
            内存（基址 {formatHex(memoryBase)}，{memorySize} 字节；点字节可改初值）
          </h5>
          <div className="lab__mem">
            {memRows.map((rowAddr) => (
              <div className="lab__mem-row" key={rowAddr}>
                <span className="lab__mem-addr">{formatHex(rowAddr)}</span>
                {Array.from({ length: 16 }, (_, i) => rowAddr + i)
                  .filter((addr) => addr < memoryBase + memorySize)
                  .map((addr) => (
                    <button
                      type="button"
                      key={addr}
                      className={[
                        'lab__byte',
                        isWritten(addr) ? 'is-written' : '',
                        isRead(addr) ? 'is-read' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => {
                        setEditingByte(addr);
                        setByteText((state.memory[addr - memoryBase] ?? 0).toString(16).padStart(2, '0'));
                      }}
                      title={`修改 0x${addr.toString(16).toUpperCase()}`}
                    >
                      {(state.memory[addr - memoryBase] ?? 0).toString(16).padStart(2, '0').toUpperCase()}
                    </button>
                  ))}
              </div>
            ))}
          </div>
          {editingByte !== null && (
            <div className="lab__byte-edit">
              <label>
                0x{editingByte.toString(16).toUpperCase()} =
                <input
                  value={byteText}
                  maxLength={2}
                  onChange={(e) => setByteText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') applyByte(editingByte, byteText);
                  }}
                />
              </label>
              <button type="button" onClick={() => applyByte(editingByte, byteText)}>
                应用
              </button>
              <button type="button" onClick={() => setEditingByte(null)}>
                取消
              </button>
            </div>
          )}
        </div>
      </div>

      {!machine.halted && !nextError && (
        <div className="lab__predict">
          <h5>先预测：下一步会改变哪些位置？</h5>
          <p className="lab__hint">
            下一步是第 {machine.position + 1} 步 <code>{nextTrace?.text}</code>。勾选后点「提交预测并执行」，由引擎判定对错。
          </p>
          <div className="lab__targets">
            {targets.map((t) => (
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
                  {a.label}：{formatHex(a.before)} → {formatHex(a.after)}（十进制 {formatSigned(a.after, 32)}）
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {currentTrace && (
        <div className="lab__trace">
          <h5>
            第 {currentTrace.index + 1} 步 <code>{currentTrace.text}</code> 的数据来源
          </h5>
          <table>
            <thead>
              <tr>
                <th>操作数</th>
                <th>角色</th>
                <th>来源</th>
                <th>值</th>
                <th>地址计算 / 是否访存</th>
              </tr>
            </thead>
            <tbody>
              {currentTrace.operands.map((op, i) => (
                <tr key={`${op.text}-${i}`}>
                  <td>
                    <code>{op.text}</code>
                  </td>
                  <td>{op.role === 'src' ? '源' : op.role === 'dst' ? '目的' : '源+目的'}</td>
                  <td>{SOURCE_LABEL[op.source]}</td>
                  <td>
                    {formatHex(op.value)}（十进制 {formatSigned(op.value, 32)}）
                  </td>
                  <td>
                    {op.addressExpr ? `${op.addressExpr}；` : ''}
                    {op.touchedMemory ? '读取/写入了内存' : '未访存'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {currentTrace.notes.length > 0 && (
            <ul className="lab__notes">
              {currentTrace.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {editableLines.length > 0 && (
        <div className="lab__editor">
          <h5>改地址表达式</h5>
          <p className="lab__hint">比例只能是 1、2、4、8；越出模拟内存会给出提示而不是截断。</p>
          <div className="lab__editor-row">
            <label>
              行
              <select
                value={editLine ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === '') setEditLine(null);
                  else startEdit(Number.parseInt(v, 10));
                }}
              >
                <option value="">选择一行</option>
                {editableLines.map((l) => (
                  <option key={l.line} value={l.line}>
                    第 {l.line + 1} 行：{init.program[l.line]}
                  </option>
                ))}
              </select>
            </label>
            {editLine !== null && (
              <>
                <label>
                  基址
                  <select value={addrBase} onChange={(e) => setAddrBase(e.target.value)}>
                    <option value="">无</option>
                    {REG32.map((r) => (
                      <option key={r} value={r.toLowerCase()}>
                        %{r.toLowerCase()}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  下标
                  <select value={addrIndex} onChange={(e) => setAddrIndex(e.target.value)}>
                    <option value="">无</option>
                    {REG32.map((r) => (
                      <option key={r} value={r.toLowerCase()}>
                        %{r.toLowerCase()}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  比例
                  <select value={addrScale} onChange={(e) => setAddrScale(Number.parseInt(e.target.value, 10))}>
                    {[1, 2, 4, 8].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  位移
                  <input value={addrDisp} onChange={(e) => setAddrDisp(e.target.value)} size={8} />
                </label>
                <button type="button" onClick={applyAddress}>
                  应用并重跑
                </button>
              </>
            )}
          </div>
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
