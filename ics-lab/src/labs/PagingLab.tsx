import { useEffect, useMemo, useRef, useState } from 'react';
import {
  applyPagingPatch,
  bitRangeText,
  clonePagingParams,
  formatHex,
  parseAddressText,
  parsePagingParams,
  translate,
  type PagingParams,
  type PagingResult,
} from '../core/algorithms/vm/paging';
import type { LabProps } from './algoRegistry';
import './PagingLab.css';

const STATUS_CLASS: Record<PagingResult['steps'][number]['status'], string> = {
  ok: 'is-ok',
  miss: 'is-miss',
  fault: 'is-fault',
  skipped: 'is-skipped',
};

const STATUS_TEXT: Record<PagingResult['steps'][number]['status'], string> = {
  ok: '通过',
  miss: '未命中',
  fault: '异常',
  skipped: '跳过',
};

export function PagingLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => parsePagingParams(spec.params), [spec]);
  const base = parsed.ok ? parsed.value : null;
  const baseKey = base ? JSON.stringify(base) : 'invalid';

  const [params, setParams] = useState<PagingParams | null>(() => (base ? clonePagingParams(base) : null));
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [addrText, setAddrText] = useState(() => (base ? formatHex(base.address, base.vaBits ?? 32) : ''));
  const [jumpText, setJumpText] = useState('0');
  const appliedKey = useRef<string | null>(null);

  useEffect(() => {
    if (!base) {
      setParams(null);
      return;
    }
    setParams(clonePagingParams(base));
    setStep(0);
    setMessage(null);
    setAddrText(formatHex(base.address, base.vaBits ?? 32));
    setJumpText('0');
  }, [baseKey]);

  const computed = useMemo(() => {
    if (!params) return { result: null as PagingResult | null, error: '参数尚未初始化' };
    try {
      return { result: translate(params), error: null as string | null };
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : String(error) };
    }
  }, [params]);

  useEffect(() => {
    if (!base || appliedKey.current === baseKey) return;
    appliedKey.current = baseKey;
    let next = clonePagingParams(base);
    const messages: string[] = [];
    if (replay?.init !== undefined) {
      const patched = applyPagingPatch(next, replay.init);
      if (patched.ok) next = patched.value;
      else messages.push(`replay.init 不合法：${patched.error}`);
    }
    setParams(next);
    setAddrText(formatHex(next.address, next.vaBits ?? 32));
    if (replay?.step !== undefined) {
      let count = 0;
      try {
        count = translate(next).steps.length;
      } catch {
        count = 0;
      }
      if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > count) {
        messages.push(`replay.step = ${String(replay.step)} 越界（本实验共 ${count} 步），停在初始状态`);
        setStep(0);
      } else {
        setStep(replay.step);
      }
    } else {
      setStep(0);
    }
    setJumpText(String(replay?.step ?? 0));
    setMessage(messages.length > 0 ? messages.join('；') : null);
  }, [baseKey]);

  if (!base || !params || !computed.result) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{parsed.ok ? (computed.error ?? '未知原因') : parsed.error}
        </p>
      </section>
    );
  }

  const result = computed.result;
  const vaBits = result.vaBits;
  const paBits = result.paBits;
  const visibleSteps = result.steps.slice(0, step);
  const currentStep = step > 0 ? result.steps[step - 1] : null;

  const commit = (patch: unknown, okMessage?: string): boolean => {
    const patched = applyPagingPatch(params, patch);
    if (!patched.ok) {
      setMessage(patched.error);
      return false;
    }
    setParams(patched.value);
    setMessage(okMessage ?? null);
    return true;
  };

  const applyAddress = () => {
    const addr = parseAddressText(addrText);
    if (!addr.ok) {
      setMessage(addr.error);
      return;
    }
    if (commit({ address: addr.value }, `已把虚拟地址改为 ${formatHex(addr.value, vaBits)}（十进制 ${addr.value}），从第 1 步重新开始。`)) {
      setStep(0);
      setJumpText('0');
    }
  };

  const jump = () => {
    const value = Number.parseInt(jumpText.trim(), 10);
    if (!Number.isInteger(value) || value < 0 || value > result.steps.length) {
      setMessage(`「${jumpText}」不是 0–${result.steps.length} 之间的整数，停在第 ${step} 步`);
      return;
    }
    setStep(value);
    setMessage(null);
  };

  const toggleEntry = (index: number, field: 'present' | 'writable' | 'dirty') => {
    const entries = params.entries.map((entry, i) => {
      if (i !== index) return entry;
      if (field === 'present') return { ...entry, present: !entry.present };
      if (field === 'writable') return { ...entry, writable: entry.writable === false };
      return { ...entry, dirty: !entry.dirty };
    });
    const target = params.entries[index];
    commit({ entries }, `已修改 VPN ${formatHex(target.vpn, result.vpnBits)} 的页表项。`);
  };

  const removeTlb = (index: number) => {
    const entry = (params.tlb ?? [])[index];
    commit(
      { tlb: (params.tlb ?? []).filter((_, i) => i !== index) },
      `已从快表删除 VPN ${formatHex(entry.vpn, result.vpnBits)} 的表项。`,
    );
  };

  const addCurrentToTlb = () => {
    const pte = result.pte;
    if (!pte) {
      setMessage(`页表中没有 VPN ${result.va.vpnHex} 的页表项，无法把它的映射装入快表`);
      return;
    }
    const tlb = params.tlb ?? [];
    if (tlb.some((e) => e.vpn === pte.vpn)) {
      setMessage(`快表里已经有 VPN ${result.va.vpnHex} 的表项`);
      return;
    }
    commit(
      { tlb: [...tlb, { vpn: pte.vpn, pfn: pte.pfn }] },
      `已把 VPN ${formatHex(pte.vpn, result.vpnBits)} → PFN ${formatHex(pte.pfn, result.pfnBits)} 装入快表。`,
    );
  };

  const clearTlb = () => {
    commit({ tlb: [] }, '已清空快表。');
  };

  const tlb = params.tlb;

  return (
    <section className="lab lab--paging" data-lab-kind={spec.kind}>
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

      <p className="paging-lab__params">
        页大小 {result.pageSize} B（2^{result.offsetBits} B）· 虚拟地址 {vaBits} 位（虚页号 {result.vpnBits} 位 + 页内偏移{' '}
        {result.offsetBits} 位）· 物理地址 {paBits} 位（物理页号 {result.pfnBits} 位 + 页内偏移 {result.offsetBits} 位）·
        本次访存：{result.access === 'write' ? '写' : '读'}
      </p>

      <div className="paging-lab__addr">
        <h5>虚拟地址拆分</h5>
        <p className="paging-lab__mono">
          VA = {result.va.address.hex}（十进制 {result.va.address.dec}）
        </p>
        <table className="paging-lab__table">
          <thead>
            <tr>
              <th>字段</th>
              <th>位范围</th>
              <th>二进制</th>
              <th>十六进制</th>
              <th>十进制</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">虚页号 VPN</th>
              <td>{bitRangeText(vaBits - 1, result.offsetBits)}</td>
              <td className="paging-lab__mono">{result.va.vpnBinary}</td>
              <td className="paging-lab__mono">{result.va.vpnHex}</td>
              <td>{result.va.vpn}</td>
            </tr>
            <tr>
              <th scope="row">页内偏移</th>
              <td>{bitRangeText(result.offsetBits - 1, 0)}</td>
              <td className="paging-lab__mono">{result.va.offsetBinary}</td>
              <td className="paging-lab__mono">{result.va.offsetHex}</td>
              <td>{result.va.offset}</td>
            </tr>
            <tr>
              <th scope="row">物理地址 PA</th>
              <td>{bitRangeText(paBits - 1, 0)}</td>
              <td className="paging-lab__mono">{result.paBinary ?? '—（无）'}</td>
              <td className="paging-lab__mono">{result.paHex ?? '—（无）'}</td>
              <td>{result.pa ?? '—（无）'}</td>
            </tr>
          </tbody>
        </table>

        <div className="lab__controls">
          <label>
            虚拟地址
            <input
              value={addrText}
              size={12}
              onChange={(e) => setAddrText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyAddress();
              }}
            />
          </label>
          <button type="button" onClick={applyAddress}>
            应用地址
          </button>
          <button
            type="button"
            className={result.access === 'read' ? 'is-selected' : ''}
            onClick={() => commit({ access: 'read' }, '本次访存改为读操作。')}
          >
            读
          </button>
          <button
            type="button"
            className={result.access === 'write' ? 'is-selected' : ''}
            onClick={() => commit({ access: 'write' }, '本次访存改为写操作。')}
          >
            写
          </button>
          <button
            type="button"
            onClick={() =>
              commit(
                {
                  address: base.address,
                  access: base.access,
                  entries: base.entries.map((e) => ({ ...e })),
                  ...(base.tlb !== undefined ? { tlb: base.tlb.map((e) => ({ ...e })) } : {}),
                },
                '已恢复为参数给定的初态。',
              )
            }
          >
            恢复初态
          </button>
        </div>
        <p className="lab__hint">
          地址可写十进制（如 4660）或 0x 开头的十六进制（如 0x1234）；超出 {vaBits} 位虚拟地址空间会报错，不会截断。
        </p>
      </div>

      <div className="paging-lab__panels">
        <div className="paging-lab__panel">
          <h5>页表（慢表，主存中）</h5>
          <table className="paging-lab__table">
            <thead>
              <tr>
                <th>VPN</th>
                <th>PFN</th>
                <th>装入位 P</th>
                <th>写权限</th>
                <th>修改位</th>
              </tr>
            </thead>
            <tbody>
              {params.entries.map((entry, i) => {
                const isTarget = result.va.vpn === entry.vpn;
                return (
                  <tr key={entry.vpn} className={isTarget ? 'is-target' : ''}>
                    <td className="paging-lab__mono">
                      {formatHex(entry.vpn, result.vpnBits)}（{entry.vpn}）
                    </td>
                    <td className="paging-lab__mono">
                      {formatHex(entry.pfn, result.pfnBits)}（{entry.pfn}）
                    </td>
                    <td>
                      <button
                        type="button"
                        className={entry.present ? 'is-on' : 'is-off'}
                        onClick={() => toggleEntry(i, 'present')}
                      >
                        P = {entry.present ? 1 : 0}（{entry.present ? '驻留' : '不在内存'}）
                      </button>
                    </td>
                    <td>
                      <button type="button" onClick={() => toggleEntry(i, 'writable')}>
                        {entry.writable === false ? '只读' : '可写'}
                      </button>
                    </td>
                    <td>
                      <button type="button" onClick={() => toggleEntry(i, 'dirty')}>
                        {entry.dirty ? '已修改' : '未修改'}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {params.entries.length === 0 && (
                <tr>
                  <td colSpan={5}>页表为空：任何虚拟地址都是未分配页。</td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="lab__hint">点击按钮切换装入位 / 写权限 / 修改位；当前 VPN 所在行会高亮。</p>
        </div>

        <div className="paging-lab__panel">
          <h5>快表（TLB）</h5>
          {tlb === undefined ? (
            <p className="lab__hint">params.tlb 缺省：本实验不查快表，直接访问主存中的慢表。</p>
          ) : (
            <>
              <table className="paging-lab__table">
                <thead>
                  <tr>
                    <th>项</th>
                    <th>VPN</th>
                    <th>PFN</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {tlb.map((entry, i) => (
                    <tr key={entry.vpn} className={result.va.vpn === entry.vpn ? 'is-target' : ''}>
                      <td>{i + 1}</td>
                      <td className="paging-lab__mono">
                        {formatHex(entry.vpn, result.vpnBits)}（{entry.vpn}）
                      </td>
                      <td className="paging-lab__mono">
                        {formatHex(entry.pfn, result.pfnBits)}（{entry.pfn}）
                      </td>
                      <td>
                        <button type="button" onClick={() => removeTlb(i)}>
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                  {tlb.length === 0 && (
                    <tr>
                      <td colSpan={4}>快表为空：任何访问都会 TLB 未命中。</td>
                    </tr>
                  )}
                </tbody>
              </table>
              <div className="lab__controls">
                <button type="button" onClick={addCurrentToTlb}>
                  把当前页的映射装入快表
                </button>
                <button type="button" onClick={clearTlb}>
                  清空快表
                </button>
              </div>
              <p className="lab__hint">
                切换快表里有没有当前 VPN，就能观察「TLB 命中」与「TLB 未命中」的差别；TLB 未命中不等于缺页。
              </p>
            </>
          )}
        </div>
      </div>

      <div className="lab__controls">
        <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          上一步
        </button>
        <button
          type="button"
          onClick={() => setStep((s) => Math.min(result.steps.length, s + 1))}
          disabled={step >= result.steps.length}
        >
          下一步
        </button>
        <button type="button" onClick={() => setStep(result.steps.length)}>
          全部展开
        </button>
        <button type="button" onClick={() => setStep(0)}>
          收起
        </button>
        <label className="lab__jump">
          跳到第
          <input
            type="number"
            min={0}
            max={result.steps.length}
            value={jumpText}
            onChange={(e) => setJumpText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') jump();
            }}
          />
          步
        </label>
        <button type="button" onClick={jump}>
          跳转
        </button>
      </div>

      <p className="lab__stats">
        已展开 {step} / {result.steps.length} 步
        {currentStep ? ` · 当前：第 ${currentStep.index} 步「${currentStep.title}」` : ' · 初始状态'}
      </p>

      {message && (
        <p className="lab__error" role="alert">
          {message}
        </p>
      )}

      <div className={`paging-lab__result ${STATUS_CLASS[result.outcome === 'tlb-hit' || result.outcome === 'page-walk' ? 'ok' : 'fault']}`}>
        <h5>结论：{result.outcomeLabel}</h5>
        <p>{result.summary}</p>
        <p className="lab__hint">
          快表：{result.tlbSearched ? (result.tlbHit ? '命中' : '未命中') : '本次未查快表'} · 异常：
          {result.outcome === 'page-fault' || result.outcome === 'invalid-vpn' || result.outcome === 'protection-fault'
            ? result.outcomeLabel
            : '无'}
          {result.tlbInconsistent ? ' · 快表与慢表不一致（见步骤说明）' : ''}
        </p>
      </div>

      <ol className="paging-lab__steps">
        {result.steps.map((s) => {
          const shown = visibleSteps.includes(s);
          return (
            <li
              key={s.id}
              className={[
                'paging-lab__step',
                STATUS_CLASS[s.status],
                shown ? 'is-shown' : 'is-hidden',
                currentStep === s ? 'is-current' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <p className="paging-lab__step-head">
                <span className="paging-lab__step-no">第 {s.index} 步</span>
                <span className="paging-lab__step-title">{s.title}</span>
                <span className="paging-lab__step-status">{STATUS_TEXT[s.status]}</span>
              </p>
              {shown && (
                <ul>
                  {s.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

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
