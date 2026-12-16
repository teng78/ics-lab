import { useMemo, useState } from 'react';
import {
  ContextSwitchSim,
  PC_FIELD,
  candidateFields,
  formatValue,
  parseContextSwitchParams,
  registerNames,
  type ContextSwitchParams,
  type FieldCheck,
  type ProcessView,
  type SaveCheck,
} from '../core/algorithms/process/contextSwitch';
import type { LabProps } from './algoRegistry';
import './ContextSwitchLab.css';

const PHASE_LABEL = {
  init: '初始状态',
  save: '暂停并保存上下文',
  restore: '恢复上下文',
  done: '完成',
} as const;

function mergeParams(base: Record<string, unknown>, init: unknown): Record<string, unknown> {
  if (init && typeof init === 'object' && !Array.isArray(init)) {
    return { ...base, ...(init as Record<string, unknown>) };
  }
  return base;
}

function sourceText(field: FieldCheck): string {
  if (field.source === 'saved') return `第 ${field.savedAtStep} 步保存`;
  if (field.source === 'initial-pcb') return '初始 PCB';
  return '未保存（沿用上一进程）';
}

export function ContextSwitchLab({ spec, replay }: LabProps) {
  const rawParams = useMemo(() => mergeParams(spec.params, replay?.init), [spec.params, replay?.init]);
  const parsed = useMemo(() => parseContextSwitchParams(rawParams), [rawParams]);
  const built = useMemo(() => {
    if (!parsed.ok) return { sim: null as ContextSwitchSim | null, error: null as string | null };
    const s = new ContextSwitchSim(parsed.value);
    let error: string | null = null;
    if (replay?.step !== undefined) {
      const r = s.goto(replay.step);
      if (!r.ok) error = `重放失败：${r.error}`;
    }
    return { sim: s, error };
  }, [parsed, replay?.step]);
  const sim = built.sim;
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);

  const [selected, setSelected] = useState<string[]>(() => sim?.selectionAt(sim.position) ?? []);
  const [message, setMessage] = useState<string | null>(built.error);
  const [jumpText, setJumpText] = useState(() => String(sim?.position ?? 0));

  if (!parsed.ok || !sim) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{parsed.ok ? '未知原因' : parsed.error}
        </p>
      </section>
    );
  }

  const params: ContextSwitchParams = parsed.value;
  const view = sim.view;
  const fields = candidateFields(params);
  const regNames = registerNames(params);
  const bits = params.bits;
  const running = params.processes[view.running];
  const mismatched = new Set(view.restoreCheck?.mismatches.map((f) => f.field) ?? []);
  const staleFields = new Set(view.restoreCheck?.stale.map((f) => f.field) ?? []);

  const syncSelection = () => {
    setSelected(sim.selectionAt(sim.position) ?? []);
    setJumpText(String(sim.position));
  };

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const onAdvance = () => {
    const r = sim.advance();
    if (!r.ok) {
      setMessage(r.error);
      bump();
      return;
    }
    setMessage(null);
    syncSelection();
    bump();
  };

  const onSave = () => {
    const r = sim.submitSave(selected);
    if (!r.ok) {
      setMessage(r.error);
      bump();
      return;
    }
    setMessage(null);
    setSelected([]);
    setJumpText(String(sim.position));
    bump();
  };

  const onBack = () => {
    sim.stepBack();
    setMessage(null);
    syncSelection();
    bump();
  };

  const onReset = () => {
    sim.reset();
    setMessage(null);
    setSelected([]);
    setJumpText('0');
    bump();
  };

  const onJump = () => {
    const target = Number.parseInt(jumpText.trim(), 10);
    if (!Number.isInteger(target)) {
      setMessage(`「${jumpText}」不是整数步骤号`);
      return;
    }
    const r = sim.goto(target);
    if (!r.ok) {
      setMessage(r.error);
      bump();
      return;
    }
    setMessage(null);
    syncSelection();
    bump();
  };

  const cell = (value: number) => (
    <>
      <span className="ctxsw__hex">{formatValue(value, bits)}</span>
      <span className="ctxsw__dec">{value}</span>
    </>
  );

  const pcbCell = (proc: ProcessView, field: string, value: number) => {
    const savedAt = proc.savedAt[field] ?? null;
    return (
      <td key={field}>
        {cell(value)}
        <span className={savedAt === null ? 'ctxsw__tag' : 'ctxsw__tag is-saved'}>
          {savedAt === null ? '初始' : `第 ${savedAt} 步保存`}
        </span>
      </td>
    );
  };

  const renderSaveCheck = (check: SaveCheck) => (
    <div className={check.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
      <p className="ctxsw__verdict">
        第 {check.step} 步保存判定：{check.correct ? '正确' : '有出入'}
        {check.auto ? '（跳步时由引擎按「完整保存」自动补全，学生未作答）' : ''}
      </p>
      {check.missed.length > 0 && <p className="ctxsw__bad">漏保存：{check.missed.join('、')}</p>}
      {check.extra.length > 0 && <p className="ctxsw__bad">多保存：{check.extra.join('、')}</p>}
      {check.details.length > 0 && (
        <ul>
          {check.details.map((d) => (
            <li key={`${d.verdict}-${d.field}`}>{d.note}</li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <section className="lab lab--ctxsw" data-lab-kind={spec.kind}>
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

      <div className="ctxsw__schedule">
        <span className="ctxsw__schedule-title">调度序列（每个时间片 {params.quantum} 条指令）：</span>
        <ol className="ctxsw__slices">
          {params.schedule.map((idx, k) => (
            <li
              key={`${k}-${idx}`}
              className={[
                'ctxsw__slice',
                k === view.slice ? 'is-current' : '',
                k < view.slice ? 'is-done' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              片 {k + 1}：{params.processes[idx].pid}
            </li>
          ))}
        </ol>
      </div>

      <div className="lab__controls">
        <button type="button" onClick={onBack} disabled={sim.position === 0}>
          上一步
        </button>
        <button type="button" onClick={onReset}>
          重置
        </button>
        <label className="lab__jump">
          跳到第
          <input
            type="number"
            min={0}
            max={sim.maxStep}
            value={jumpText}
            onChange={(e) => setJumpText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onJump();
            }}
          />
          步（0–{sim.maxStep}）
        </label>
        <button type="button" onClick={onJump}>
          跳转
        </button>
        <span className="lab__stats">
          第 {sim.position} / {sim.maxStep} 步 · {PHASE_LABEL[view.phase]} · CPU 上是「{running.pid}」
        </span>
      </div>

      {message && (
        <p className="lab__error" role="alert">
          {message}
        </p>
      )}

      <div className="ctxsw__tables">
        <div className="ctxsw__table-wrap">
          <h5>CPU 寄存器（物理上只有一套，{bits} 位）</h5>
          <table className="ctxsw__table">
            <thead>
              <tr>
                <th>字段</th>
                <th>十六进制</th>
                <th>十进制</th>
              </tr>
            </thead>
            <tbody>
              <tr className={mismatched.has(PC_FIELD) ? 'is-bad' : staleFields.has(PC_FIELD) ? 'is-warn' : ''}>
                <th scope="row">PC</th>
                <td>{formatValue(view.cpu.pc, bits)}</td>
                <td className="ctxsw__dec">{view.cpu.pc}</td>
              </tr>
              {regNames.map((r) => (
                <tr key={r} className={mismatched.has(r) ? 'is-bad' : staleFields.has(r) ? 'is-warn' : ''}>
                  <th scope="row">{r}</th>
                  <td>{formatValue(view.cpu.regs[r] ?? 0, bits)}</td>
                  <td className="ctxsw__dec">{view.cpu.regs[r] ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ctxsw__table-wrap">
          <h5>各进程 PCB 上下文区（保存下来的内容）</h5>
          <table className="ctxsw__table">
            <thead>
              <tr>
                <th>进程</th>
                <th>状态</th>
                <th>PC</th>
                {regNames.map((r) => (
                  <th key={r}>{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {view.processes.map((proc) => (
                <tr key={proc.pid} className={proc.index === view.running ? 'is-running' : ''}>
                  <th scope="row">{proc.pid}</th>
                  <td>{proc.state}</td>
                  {pcbCell(proc, PC_FIELD, proc.pcb.pc)}
                  {regNames.map((r) =>
                    r in proc.pcb.regs ? (
                      pcbCell(proc, r, proc.pcb.regs[r])
                    ) : (
                      <td key={r} className="ctxsw__dec">
                        不属于该进程
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ctxsw__table-wrap">
          <h5>各进程逻辑上下文（它自己应有的值）</h5>
          <table className="ctxsw__table">
            <thead>
              <tr>
                <th>进程</th>
                <th>PC</th>
                {regNames.map((r) => (
                  <th key={r}>{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {view.processes.map((proc) => (
                <tr key={proc.pid}>
                  <th scope="row">{proc.pid}</th>
                  <td>{cell(proc.logical.pc)}</td>
                  {regNames.map((r) =>
                    r in proc.logical.regs ? (
                      <td key={r}>{cell(proc.logical.regs[r])}</td>
                    ) : (
                      <td key={r} className="ctxsw__dec">
                        不属于该进程
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {view.phase === 'init' && (
        <div className="ctxsw__panel">
          <h5>初始状态</h5>
          <p className="lab__hint">
            进程「{running.pid}」已经装入 CPU，PC = {formatValue(view.cpu.pc, bits)}（十进制 {view.cpu.pc}）。
            点「执行一个时间片」让它先跑 {params.quantum} 条指令，然后进入第一次切换。
          </p>
          <button type="button" onClick={onAdvance}>
            执行一个时间片
          </button>
        </div>
      )}

      {view.phase === 'save' && (
        <div className="ctxsw__panel">
          <h5>
            第 {(sim.position + 1) / 2} 次切换：暂停「{running.pid}」，选择要保存到 PCB 的状态
          </h5>
          {view.sliceNote && <p className="lab__hint">{view.sliceNote}</p>}
          <p className="lab__hint">
            候选字段 = PC + 全部进程用到的寄存器
            {params.distractors.length > 0 ? ' + 一些看起来相关的东西' : ''}。勾选后提交，判定由引擎给出。
          </p>
          <div className="ctxsw__fields">
            {fields.map((f) => (
              <label key={f.id} className={selected.includes(f.id) ? 'is-selected' : ''}>
                <input type="checkbox" checked={selected.includes(f.id)} onChange={() => toggle(f.id)} />
                {f.label}
              </label>
            ))}
          </div>
          <div className="lab__controls">
            <button type="button" onClick={onSave}>
              保存所选状态并切换
            </button>
            <button type="button" onClick={() => setSelected([])}>
              清空选择
            </button>
          </div>
        </div>
      )}

      {view.phase === 'restore' && view.restoreCheck && (
        <div className="ctxsw__panel">
          <h5>
            第 {sim.position / 2} 次切换：恢复「{view.restoreCheck.pid}」的上下文
          </h5>
          {view.saveCheck && renderSaveCheck(view.saveCheck)}
          <div
            className={
              view.restoreCheck.complete
                ? 'lab__check is-correct'
                : view.restoreCheck.correct
                  ? 'lab__check is-warn'
                  : 'lab__check is-wrong'
            }
            role="status"
          >
            <p className="ctxsw__verdict">
              恢复判定：
              {view.restoreCheck.complete
                ? 'PC 与全部寄存器都正确恢复'
                : view.restoreCheck.correct
                  ? '值都对，但有字段没有被重新保存（PCB 里是旧值）'
                  : `有 ${view.restoreCheck.mismatches.length} 个字段恢复错了`}
            </p>
            <table className="ctxsw__table">
              <thead>
                <tr>
                  <th>字段</th>
                  <th>应有值（逻辑上下文）</th>
                  <th>恢复后 CPU</th>
                  <th>来源</th>
                  <th>结论</th>
                </tr>
              </thead>
              <tbody>
                {view.restoreCheck.fields.map((f) => (
                  <tr key={f.field} className={!f.ok ? 'is-bad' : f.stale ? 'is-warn' : ''}>
                    <th scope="row">{f.field}</th>
                    <td>{cell(f.expected)}</td>
                    <td>{cell(f.actual)}</td>
                    <td>{sourceText(f)}</td>
                    <td>{f.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="lab__controls">
            <button type="button" onClick={onAdvance}>
              继续
            </button>
          </div>
        </div>
      )}

      {view.phase === 'done' && (
        <div className="ctxsw__panel">
          <h5>调度序列跑完</h5>
          {view.sliceNote && <p className="lab__hint">{view.sliceNote}</p>}
          {sim.checks.length === 0 ? (
            <p className="lab__hint">这条调度序列里没有发生上下文切换。</p>
          ) : (
            <ol className="ctxsw__records">
              {sim.checks.map((rec) => (
                <li key={rec.switchIndex}>
                  第 {rec.switchIndex} 次切换：保存
                  {rec.save?.correct ? '正确' : `有出入（漏 ${rec.save?.missed.join('、') || '无'}；多 ${
                    rec.save?.extra.join('、') || '无'
                  }）`}
                  ，恢复「{rec.restore?.pid}」
                  {rec.restore?.complete
                    ? '正确'
                    : rec.restore?.correct
                      ? `值正确但有陈旧字段（${rec.restore.stale.map((f) => f.field).join('、')}）`
                      : `出错（${rec.restore?.mismatches.map((f) => f.field).join('、')}）`}
                </li>
              ))}
            </ol>
          )}
          <div className="lab__controls">
            <button type="button" onClick={onReset}>
              重新开始
            </button>
          </div>
        </div>
      )}

      <ul className="lab__assumptions">
        <li>
          教学假设：CPU 只有一套物理寄存器（PC + 各进程 regs 的并集），每次切换都要把当前进程用到的字段写回它的 PCB。
        </li>
        <li>
          每个时间片执行 {params.quantum} 条指令，PC 递增 {params.quantum}
          ；寄存器只在该进程的 work 里声明时才会改变。
        </li>
        <li>PCB 上下文区的初值 = params 给的 pc / regs，表示上一次切换时已经保存好的内容。</li>
        {spec.notes?.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </section>
  );
}
