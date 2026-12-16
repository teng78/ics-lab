import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FIELD_BYTES,
  RELOC_RULES,
  RELOC_TYPES,
  computeAllRelocations,
  formatHex,
  parseRelocSpec,
  type RelocComputation,
  type RelocDerivation,
} from '../core/algorithms/link/relocation';
import type { LabProps } from './algoRegistry';
import './RelocationLab.css';

interface RelocInit {
  /** 覆盖符号值（错题重放时用来复现当时的情景） */
  symbolValues?: Record<string, number>;
  /** 覆盖所在节的运行时起始地址 */
  p?: number;
}

function hexDec(value: number | null): string {
  if (value === null) return '—';
  return `${formatHex(value)}（十进制 ${value}）`;
}

function byteText(bytes: number[] | null): string {
  if (bytes === null) return '—';
  return bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
}

export function RelocationLab({ spec, replay }: LabProps) {
  const override = replay?.init as RelocInit | undefined;

  const parsed = useMemo(() => {
    const base = parseRelocSpec(spec.params);
    if (!base.ok) return base;
    if (!override || typeof override !== 'object') return base;
    if (override.symbolValues === undefined && override.p === undefined) return base;
    return parseRelocSpec({
      entries: spec.params.entries,
      symbolValues: {
        ...base.value.symbolValues,
        ...(override.symbolValues && typeof override.symbolValues === 'object'
          ? override.symbolValues
          : {}),
      },
      p: override.p ?? base.value.p,
    });
  }, [spec, override]);

  const computations = useMemo<RelocComputation[]>(
    () => (parsed.ok ? computeAllRelocations(parsed.value) : []),
    [parsed],
  );

  /** 把「表项 × 推导步」摊平成一条时间线 */
  const flat = useMemo(() => {
    const out: { entry: number; sub: number }[] = [];
    computations.forEach((c, i) => {
      c.derivation.forEach((_, s) => out.push({ entry: i, sub: s }));
    });
    return out;
  }, [computations]);

  /** 第一条出错（重定位溢出）的推导步；它之后的时间线不可达 */
  const blockedAt = useMemo(
    () => flat.findIndex((f) => computations[f.entry].derivation[f.sub].isError === true),
    [flat, computations],
  );

  const maxPosition = blockedAt === -1 ? flat.length : blockedAt + 1;

  const [position, setPosition] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const stepApplied = useRef(false);

  useEffect(() => {
    if (stepApplied.current || replay?.step === undefined || flat.length === 0) return;
    stepApplied.current = true;
    if (!Number.isInteger(replay.step) || replay.step < 0) {
      setMessage(`replay.step = ${replay.step} 不是非负整数，已停在初始状态`);
      return;
    }
    if (replay.step > maxPosition) {
      setMessage(
        blockedAt === -1
          ? `replay.step = ${replay.step} 超出推导总步数 ${flat.length}，已停在最后一步`
          : `replay.step = ${replay.step} 越过了第 ${blockedAt + 1} 步的重定位溢出，已停在出错的那一步`,
      );
      setPosition(maxPosition);
      return;
    }
    setPosition(replay.step);
  }, [replay, flat.length, maxPosition, blockedAt]);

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

  const relocSpec = parsed.value;

  const jumpTo = (step: number) => {
    if (!Number.isInteger(step) || step < 0) {
      setMessage(`步骤 ${step} 不是非负整数`);
      return;
    }
    if (step > maxPosition) {
      setMessage(
        blockedAt === -1
          ? `第 ${step} 步越界：推导一共 ${flat.length} 步，已停在当前步`
          : `第 ${step} 步越过了第 ${blockedAt + 1} 步的重定位溢出，已停在当前步（不截断、不跳过错误）`,
      );
      return;
    }
    setPosition(step);
    setMessage(null);
  };

  const currentFlat = position > 0 ? flat[position - 1] : null;
  const currentComp = currentFlat ? computations[currentFlat.entry] : null;
  const visibleSteps: RelocDerivation[] = currentComp && currentFlat
    ? currentComp.derivation.slice(0, currentFlat.sub + 1)
    : [];

  /** 第 i 条表项的最后一个推导步在时间线上的位置 */
  const lastStepOf = (i: number) => {
    let index = -1;
    flat.forEach((f, k) => {
      if (f.entry === i) index = k;
    });
    return index;
  };

  return (
    <section className="lab lab--reloc" data-lab-kind={spec.kind}>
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

      <div className="reloclab__rules">
        <h5>四种重定位类型的公式（写回字段都是 {FIELD_BYTES} 字节）</h5>
        <table>
          <thead>
            <tr>
              <th>类型</th>
              <th>公式</th>
              <th>取值范围</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            {RELOC_TYPES.map((type) => {
              const rule = RELOC_RULES[type];
              return (
                <tr key={type}>
                  <th scope="row">{type}</th>
                  <td>{rule.formula}</td>
                  <td>{rule.range === 'u32' ? '32 位无符号' : '32 位补码'}</td>
                  <td>{rule.textbook}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="lab__hint">
          记号：S = 符号值，A = 加数，P = 需要重定位处的地址；所在节起始地址 p = {hexDec(relocSpec.p)}。
        </p>
      </div>

      <div className="reloclab__entries">
        <h5>重定位表项与符号值</h5>
        <table>
          <thead>
            <tr>
              <th>表项</th>
              <th>类型</th>
              <th>符号</th>
              <th>符号值 S</th>
              <th>加数 A</th>
              <th>r_offset</th>
              <th>写回结果</th>
            </tr>
          </thead>
          <tbody>
            {computations.map((c, i) => {
              const done = position > lastStepOf(i);
              return (
                <tr key={`${c.entry.symbol}-${i}`} className={currentFlat?.entry === i ? 'is-current' : ''}>
                  <th scope="row">第 {i + 1} 条</th>
                  <td>{c.entry.type}</td>
                  <td>{c.entry.symbol}</td>
                  <td>{hexDec(c.symbolValue)}</td>
                  <td>{c.addend}</td>
                  <td>{hexDec(c.entry.offset)}</td>
                  <td>
                    {!done
                      ? '待推导'
                      : c.overflow
                        ? '重定位溢出（不写回）'
                        : `${hexDec(c.value)}；字节 ${byteText(c.bytes)}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="reloclab__controls">
        <div className="lab__controls">
          <button type="button" onClick={() => jumpTo(position - 1)} disabled={position === 0}>
            上一步
          </button>
          <button type="button" onClick={() => jumpTo(position + 1)} disabled={position >= maxPosition}>
            下一步
          </button>
          <button type="button" onClick={() => jumpTo(0)}>
            重置
          </button>
          <label className="lab__jump">
            跳到第
            <input
              type="number"
              min={0}
              max={maxPosition}
              value={position}
              onChange={(e) => jumpTo(Number.parseInt(e.target.value || '0', 10))}
            />
            步
          </label>
        </div>
        <p className="lab__stats">
          第 {position} / {maxPosition} 步（推导共 {flat.length} 步
          {blockedAt === -1 ? '' : `，第 ${blockedAt + 1} 步起为重定位溢出，不能越过`}）。
        </p>
        {message && (
          <p className="lab__error" role="alert">
            {message}
          </p>
        )}
      </div>

      {currentComp && currentFlat && (
        <div className="reloclab__derive">
          <h5>
            第 {currentComp.index + 1} 条表项：{currentComp.entry.type} {currentComp.entry.symbol}
          </h5>
          <p className="lab__hint">
            重定位位置 P = {hexDec(currentComp.place)}；字段宽度 {FIELD_BYTES} 字节，小端写回。
          </p>
          <ol className="reloclab__steps">
            {visibleSteps.map((step, i) => (
              <li key={`${step.title}-${i}`} className={step.isError ? 'is-error' : ''}>
                <div className="reloclab__step-title">{step.title}</div>
                <div className="reloclab__step-expr">{step.expr}</div>
                <div className="reloclab__step-sub">{step.substituted}</div>
                {step.value !== null && (
                  <div className="reloclab__step-value">
                    数值：{formatHex(step.value)}（十进制 {step.value}）
                  </div>
                )}
                {step.note && <div className="lab__notes">{step.note}</div>}
              </li>
            ))}
          </ol>
          {currentComp.error && (
            <p className="lab__error" role="alert">
              {currentComp.error}（停在这一步，不写回、不截断）
            </p>
          )}
          {!currentComp.error && position > lastStepOf(currentComp.index) && (
            <p className="lab__done">
              写回值 {hexDec(currentComp.value)}，按 32 位补码解释为 {currentComp.signed}，
              小端字节 {byteText(currentComp.bytes)}。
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
