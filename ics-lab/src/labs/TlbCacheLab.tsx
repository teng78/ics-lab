import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LOOKUP_MODES,
  MODE_INFO,
  applyTlbCachePatch,
  cloneTlbCacheParams,
  createTlbCacheState,
  parseTlbCacheParams,
  simulateAccess,
  type LookupMode,
  type TlbCacheParams,
  type TlbCacheResult,
  type TlbCacheState,
} from '../core/algorithms/vm/tlbCache';
import { bitRangeText, formatHex, parseAddressText } from '../core/algorithms/vm/paging';
import type { LabProps } from './algoRegistry';
import './TlbCacheLab.css';

const STATUS_CLASS: Record<TlbCacheResult['steps'][number]['status'], string> = {
  ok: 'is-ok',
  miss: 'is-miss',
  fault: 'is-fault',
  skipped: 'is-skipped',
};

const STATUS_TEXT: Record<TlbCacheResult['steps'][number]['status'], string> = {
  ok: '通过',
  miss: '未命中 / 缺失',
  fault: '异常',
  skipped: '跳过',
};

export function TlbCacheLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => parseTlbCacheParams(spec.params), [spec]);
  const base = parsed.ok ? parsed.value : null;
  const baseKey = base ? JSON.stringify(base) : 'invalid';

  const [params, setParams] = useState<TlbCacheParams | null>(() => (base ? cloneTlbCacheParams(base) : null));
  const [state, setState] = useState<TlbCacheState | null>(() => (base ? createTlbCacheState(base) : null));
  const [step, setStep] = useState(0);
  const [accessCount, setAccessCount] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [addrText, setAddrText] = useState(() => (base ? formatHex(base.address, base.vaBits ?? 32) : ''));
  const [jumpText, setJumpText] = useState('0');
  const appliedKey = useRef<string | null>(null);

  useEffect(() => {
    if (!base) {
      setParams(null);
      setState(null);
      return;
    }
    setParams(cloneTlbCacheParams(base));
    setState(createTlbCacheState(base));
    setStep(0);
    setAccessCount(0);
    setMessage(null);
    setAddrText(formatHex(base.address, base.vaBits ?? 32));
    setJumpText('0');
  }, [baseKey]);

  const computed = useMemo(() => {
    if (!params || !state) return { result: null as TlbCacheResult | null, error: '参数尚未初始化' };
    try {
      return { result: simulateAccess(params, state), error: null as string | null };
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : String(error) };
    }
  }, [params, state]);

  useEffect(() => {
    if (!base || appliedKey.current === baseKey) return;
    appliedKey.current = baseKey;
    let nextParams = cloneTlbCacheParams(base);
    let nextState = createTlbCacheState(base);
    const messages: string[] = [];
    if (replay?.init !== undefined) {
      const patched = applyTlbCachePatch(nextParams, nextState, replay.init);
      if (patched.ok) {
        nextParams = patched.params;
        nextState = patched.state;
      } else {
        messages.push(`replay.init 不合法：${patched.error}`);
      }
    }
    setParams(nextParams);
    setState(nextState);
    setAddrText(formatHex(nextState.address, nextParams.vaBits ?? 32));
    if (replay?.step !== undefined) {
      let count = 0;
      try {
        count = simulateAccess(nextParams, nextState).steps.length;
      } catch {
        count = 0;
      }
      if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > count) {
        messages.push(`replay.step = ${String(replay.step)} 越界（本实验当前共 ${count} 步），停在初始状态`);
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

  if (!base || !params || !state || !computed.result) {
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
  const geo = result.geometry;
  const vaBits = result.vaBits;
  const paBits = result.paBits;
  const visibleSteps = result.steps.slice(0, step);
  const currentStep = step > 0 ? result.steps[step - 1] : null;
  const modeInfo = MODE_INFO[result.mode];

  const commit = (patch: unknown, okMessage?: string): boolean => {
    const patched = applyTlbCachePatch(params, state, patch);
    if (!patched.ok) {
      setMessage(patched.error);
      return false;
    }
    setParams(patched.params);
    setState(patched.state);
    setMessage(okMessage ?? null);
    return true;
  };

  const applyAddress = () => {
    const addr = parseAddressText(addrText);
    if (!addr.ok) {
      setMessage(addr.error);
      return;
    }
    if (
      commit(
        { address: addr.value },
        `已把虚拟地址改为 ${formatHex(addr.value, vaBits)}（十进制 ${addr.value}）；cache 与快表保持当前状态。`,
      )
    ) {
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

  const switchMode = (mode: LookupMode) => {
    if (mode === result.mode) return;
    commit(
      { mode },
      `已切换为${MODE_INFO[mode].name}；cache 中已有标记字段的含义随之改变，已按参数重新初始化 cache。`,
    );
    setStep(0);
    setJumpText('0');
  };

  const togglePresent = (index: number) => {
    const entries = params.entries.map((entry, i) => (i === index ? { ...entry, present: !entry.present } : entry));
    const target = params.entries[index];
    commit(
      { entries },
      `已把 VPN ${formatHex(target.vpn, result.vpnBits)} 的装入位改为 ${target.present ? 0 : 1}。`,
    );
  };

  const removeTlb = (index: number) => {
    const entry = state.tlb[index];
    commit({ tlb: state.tlb.filter((_, i) => i !== index) }, `已从快表删除 VPN ${formatHex(entry.vpn, result.vpnBits)} 的表项。`);
  };

  const addCurrentToTlb = () => {
    const pte = result.pte;
    if (!pte) {
      setMessage(`页表中没有 VPN ${result.va.vpnHex} 的页表项，无法把它的映射装入快表`);
      return;
    }
    if (state.tlb.some((e) => e.vpn === pte.vpn)) {
      setMessage(`快表里已经有 VPN ${result.va.vpnHex} 的表项`);
      return;
    }
    commit(
      { tlb: [...state.tlb, { vpn: pte.vpn, pfn: pte.pfn }] },
      `已把 VPN ${formatHex(pte.vpn, result.vpnBits)} → PFN ${formatHex(pte.pfn, result.pfnBits)} 装入快表。`,
    );
  };

  const executeAccess = () => {
    setState(result.nextState);
    setAccessCount((c) => c + 1);
    setStep(0);
    setJumpText('0');
    setMessage(
      `已执行第 ${accessCount + 1} 次访存：快表 / cache 状态已更新，下方显示的是再访问同一地址 ${result.va.address.hex} 的结果。`,
    );
  };

  const resetAll = () => {
    setParams(cloneTlbCacheParams(base));
    setState(createTlbCacheState(base));
    setStep(0);
    setAccessCount(0);
    setJumpText('0');
    setAddrText(formatHex(base.address, base.vaBits ?? 32));
    setMessage('已恢复为参数给定的初态。');
  };

  const setsToRender: number[] = [];
  for (let s = 0; s < geo.sets; s += 1) setsToRender.push(s);

  return (
    <section className="lab lab--tlb-cache" data-lab-kind={spec.kind}>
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

      <p className="tlb-cache-lab__params">
        页大小 {result.pageSize} B（2^{result.pageOffsetBits} B）· 虚拟地址 {vaBits} 位 · 物理地址 {paBits} 位 · cache：
        数据 {geo.dataBytes} B、块 {geo.blockBytes} B、
        {geo.mapping === 'direct' ? '直接映射' : geo.mapping === 'set' ? '组相联' : '全相联'}（{geo.sets} 组 × {geo.ways} 行，
        块内地址 {geo.blockOffsetBits} 位、索引 {geo.indexBits} 位）
      </p>

      <div className="tlb-cache-lab__modes">
        <h5>cache 查找方式（教材 7.3.3 的四种）</h5>
        <div className="lab__controls">
          {LOOKUP_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              className={mode === result.mode ? 'is-selected' : ''}
              onClick={() => switchMode(mode)}
            >
              {MODE_INFO[mode].short}
            </button>
          ))}
        </div>
        <p className="tlb-cache-lab__mode-name">{modeInfo.name}</p>
        <p className="lab__hint">{modeInfo.textbook}</p>
        <ul className="tlb-cache-lab__issues">
          {modeInfo.issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      </div>

      <div className="tlb-cache-lab__addr">
        <h5>虚拟地址拆分与 cache 字段</h5>
        <p className="tlb-cache-lab__mono">
          VA = {result.va.address.hex}（十进制 {result.va.address.dec}）
        </p>
        <table className="tlb-cache-lab__table">
          <thead>
            <tr>
              <th>字段</th>
              <th>位范围</th>
              <th>取值来源</th>
              <th>十六进制</th>
              <th>十进制</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">虚页号 VPN</th>
              <td>{bitRangeText(vaBits - 1, result.pageOffsetBits)}</td>
              <td>虚拟地址</td>
              <td className="tlb-cache-lab__mono">{result.va.vpnHex}</td>
              <td>{result.va.vpn}</td>
            </tr>
            <tr>
              <th scope="row">页内偏移</th>
              <td>{bitRangeText(result.pageOffsetBits - 1, 0)}</td>
              <td>虚拟地址（转换前后不变）</td>
              <td className="tlb-cache-lab__mono">{result.va.offsetHex}</td>
              <td>{result.va.offset}</td>
            </tr>
            <tr>
              <th scope="row">物理地址 PA</th>
              <td>{bitRangeText(paBits - 1, 0)}</td>
              <td>MMU 转换结果</td>
              <td className="tlb-cache-lab__mono">{result.paHex ?? '—（无）'}</td>
              <td>{result.pa ?? '—（无）'}</td>
            </tr>
            <tr>
              <th scope="row">cache 索引（组号）</th>
              <td>
                {geo.indexBits === 0
                  ? '无（全相联）'
                  : bitRangeText(geo.blockOffsetBits + geo.indexBits - 1, geo.blockOffsetBits)}
              </td>
              <td>{modeInfo.indexFrom === 'va' ? '虚拟地址' : '物理地址'}</td>
              <td className="tlb-cache-lab__mono">{result.index}</td>
              <td>{result.index}</td>
            </tr>
            <tr>
              <th scope="row">cache 标记</th>
              <td>{bitRangeText((modeInfo.tagFrom === 'va' ? vaBits : paBits) - 1, geo.blockOffsetBits + geo.indexBits)}</td>
              <td>{modeInfo.tagFrom === 'va' ? '虚拟地址' : '物理地址'}</td>
              <td className="tlb-cache-lab__mono">{formatHex(result.tag, result.tagBits)}</td>
              <td>{result.tag}</td>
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
          <button type="button" onClick={executeAccess}>
            执行本次访存（更新快表 / cache）
          </button>
          <button type="button" onClick={resetAll}>
            恢复初态
          </button>
        </div>
        <p className="lab__hint">
          已执行访存 {accessCount} 次。地址可写十进制或 0x 开头的十六进制；超出 {vaBits} 位虚拟地址空间会报错，不会截断。
        </p>
      </div>

      <div className="tlb-cache-lab__panels">
        <div className="tlb-cache-lab__panel">
          <h5>页表（慢表，主存中）</h5>
          <table className="tlb-cache-lab__table">
            <thead>
              <tr>
                <th>VPN</th>
                <th>PFN</th>
                <th>装入位 P</th>
              </tr>
            </thead>
            <tbody>
              {params.entries.map((entry, i) => (
                <tr key={entry.vpn} className={result.va.vpn === entry.vpn ? 'is-target' : ''}>
                  <td className="tlb-cache-lab__mono">
                    {formatHex(entry.vpn, result.vpnBits)}（{entry.vpn}）
                  </td>
                  <td className="tlb-cache-lab__mono">
                    {formatHex(entry.pfn, result.pfnBits)}（{entry.pfn}）
                  </td>
                  <td>
                    <button
                      type="button"
                      className={entry.present ? 'is-on' : 'is-off'}
                      onClick={() => togglePresent(i)}
                    >
                      P = {entry.present ? 1 : 0}（{entry.present ? '驻留' : '不在内存'}）
                    </button>
                  </td>
                </tr>
              ))}
              {params.entries.length === 0 && (
                <tr>
                  <td colSpan={3}>页表为空：任何虚拟地址都是未分配页。</td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="lab__hint">把装入位改成 0 就能看到缺页：访存中止，cache 不会被访问。</p>
        </div>

        <div className="tlb-cache-lab__panel">
          <h5>快表（TLB）</h5>
          <table className="tlb-cache-lab__table">
            <thead>
              <tr>
                <th>项</th>
                <th>VPN</th>
                <th>PFN</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {state.tlb.map((entry, i) => (
                <tr key={entry.vpn} className={result.va.vpn === entry.vpn ? 'is-target' : ''}>
                  <td>{i + 1}</td>
                  <td className="tlb-cache-lab__mono">
                    {formatHex(entry.vpn, result.vpnBits)}（{entry.vpn}）
                  </td>
                  <td className="tlb-cache-lab__mono">
                    {formatHex(entry.pfn, result.pfnBits)}（{entry.pfn}）
                  </td>
                  <td>
                    <button type="button" onClick={() => removeTlb(i)}>
                      删除
                    </button>
                  </td>
                </tr>
              ))}
              {state.tlb.length === 0 && (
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
            <button type="button" onClick={() => commit({ tlb: [] }, '已清空快表。')}>
              清空快表
            </button>
          </div>
        </div>

        <div className="tlb-cache-lab__panel">
          <h5>
            cache 内容（{geo.sets} 组 × {geo.ways} 行，标记按{modeInfo.tagFrom === 'va' ? '虚拟地址' : '物理地址'}解释）
          </h5>
          <table className="tlb-cache-lab__table">
            <thead>
              <tr>
                <th>组</th>
                <th>行</th>
                <th>有效</th>
                <th>标记</th>
                <th>最近使用次序</th>
              </tr>
            </thead>
            <tbody>
              {setsToRender.map((s) =>
                state.lines
                  .filter((l) => l.set === s)
                  .map((line) => {
                    const isHit = result.hitLine?.set === line.set && result.hitLine?.way === line.way;
                    const isLoaded =
                      result.loadedLine?.set === line.set && result.loadedLine?.way === line.way && !result.cacheHit;
                    return (
                      <tr
                        key={`${line.set}-${line.way}`}
                        className={[isHit ? 'is-hit' : '', isLoaded ? 'is-loaded' : ''].filter(Boolean).join(' ')}
                      >
                        <td>{line.set + 1}</td>
                        <td>{line.way + 1}</td>
                        <td>{line.valid ? '有效' : '无效'}</td>
                        <td className="tlb-cache-lab__mono">
                          {line.valid ? formatHex(line.tag, result.tagBits) : '—'}
                        </td>
                        <td>{line.valid ? line.stamp : '—'}</td>
                      </tr>
                    );
                  }),
              )}
            </tbody>
          </table>
          <p className="lab__hint">
            缺失时按 LRU 淘汰组内最近使用次序最小的有效行；初始行的次序按 params.cacheLines 给出的先后排列。
          </p>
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

      <div
        className={`tlb-cache-lab__result ${
          result.pageFault || result.invalidAddress ? 'is-fault' : result.cacheHit ? 'is-ok' : 'is-miss'
        }`}
      >
        <h5>结论：{result.outcomeLabel}</h5>
        <p>{result.summary}</p>
        <p className="lab__hint">
          快表：{result.tlbStatusLabel} · cache：{result.cacheStatusLabel} · 异常：{result.faultLabel}
          {result.tlbInconsistent ? ' · 快表与慢表不一致（见步骤说明）' : ''}
        </p>
      </div>

      <div className="tlb-cache-lab__distinction">
        <h5>不要把两件事混为一谈</h5>
        <ul>
          <li>
            <strong>快表未命中</strong>：只是快表里没有这一页的映射，MMU 要多做一次页表遍历去查慢表；只要页表项的装入位
            P = 1，访存就继续。
          </li>
          <li>
            <strong>缺页</strong>：慢表里该页的装入位 P = 0，页面不在主存，MMU 抛出缺页异常，本次访存中止，cache
            根本不会被访问，也没有物理地址。
          </li>
        </ul>
      </div>

      <ol className="tlb-cache-lab__steps">
        {result.steps.map((s) => {
          const shown = visibleSteps.includes(s);
          return (
            <li
              key={`${s.id}-${s.index}`}
              className={[
                'tlb-cache-lab__step',
                STATUS_CLASS[s.status],
                shown ? 'is-shown' : 'is-hidden',
                currentStep === s ? 'is-current' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <p className="tlb-cache-lab__step-head">
                <span className="tlb-cache-lab__step-no">第 {s.index} 步</span>
                <span className="tlb-cache-lab__step-title">{s.title}</span>
                <span className="tlb-cache-lab__step-status">{STATUS_TEXT[s.status]}</span>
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
