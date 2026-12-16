import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LabParamError,
  cacheGeometry,
  checkCachePrediction,
  parseCacheParams,
  simulateCache,
  type CacheAccess,
  type CachePredictionCheck,
} from '../core/algorithms/memory/cache';
import type { LabProps } from './algoRegistry';
import './CacheSimLab.css';

/** replay.init 用来覆盖初态：与 spec.params 合并后重新校验 */
function resolveParams(base: Record<string, unknown>, init: unknown): Record<string, unknown> {
  if (init === undefined || init === null) return base;
  if (typeof init !== 'object' || Array.isArray(init)) {
    throw new LabParamError('replay.init 必须是对象（用于覆盖 params 的初态）');
  }
  return { ...base, ...(init as Record<string, unknown>) };
}

/** 只接受十进制或 0x 十六进制的非负整数；非法返回 null（不做截断） */
function parseAddressText(text: string): number | null {
  const t = text.trim();
  if (/^\d+$/.test(t)) {
    const v = Number(t);
    return Number.isSafeInteger(v) ? v : null;
  }
  if (/^0[xX][0-9a-fA-F]+$/.test(t)) {
    const v = Number.parseInt(t.slice(2), 16);
    return Number.isSafeInteger(v) ? v : null;
  }
  return null;
}

function hex(value: number): string {
  return `0x${value.toString(16).toUpperCase()}`;
}

const MISS_LABEL: Record<string, string> = {
  compulsory: '冷缺失',
  conflict: '冲突缺失',
  capacity: '容量缺失',
};

const MAPPING_LABEL: Record<string, string> = {
  direct: '直接映射',
  set: '组相联',
  full: '全相联',
};

export function CacheSimLab({ spec, replay }: LabProps) {
  const [override, setOverride] = useState<Record<string, unknown> | null>(null);
  const parsed = useMemo(() => {
    try {
      const merged = resolveParams(spec.params, replay?.init);
      const effective = override ? { ...merged, ...override } : merged;
      return { params: parseCacheParams(effective) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }, [spec.params, replay?.init, override]);

  const run = useMemo(() => ('error' in parsed ? null : simulateCache(parsed.params)), [parsed]);
  const geometry = useMemo(() => ('error' in parsed ? null : cacheGeometry(parsed.params)), [parsed]);

  const [cursor, setCursor] = useState(0);
  const [guess, setGuess] = useState<'hit' | 'miss' | null>(null);
  const [check, setCheck] = useState<CachePredictionCheck | null>(null);
  const [opText, setOpText] = useState<'read' | 'write'>('read');
  const [addrText, setAddrText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef(false);

  useEffect(() => {
    if (!run || appliedReplay.current || replay?.step === undefined) return;
    appliedReplay.current = true;
    const total = run.steps.length;
    if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > total) {
      setMessage(`replay.step = ${String(replay.step)} 越界（可选 0–${total}），已停在最后一步。`);
      setCursor(total);
      return;
    }
    setCursor(replay.step);
  }, [run, replay?.step]);

  if (!run || !geometry) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__question">{spec.question}</p>
        <p className="lab__missing" role="alert">
          实验参数不合法：{'error' in parsed ? parsed.error : '未知原因'}
        </p>
      </section>
    );
  }

  const total = run.steps.length;
  const position = Math.min(cursor, total);
  const visible = run.steps.slice(0, position);
  const current = visible.length > 0 ? visible[visible.length - 1] : null;
  const nextStep = position < total ? run.steps[position] : null;
  const lines = current ? current.linesAfter : Array.from({ length: geometry.lines }, () => null);

  const step = (delta: number) => {
    setCursor(Math.min(Math.max(position + delta, 0), total));
    setGuess(null);
    setCheck(null);
    setMessage(null);
  };

  const jump = (value: number) => {
    if (!Number.isInteger(value) || value < 0 || value > total) {
      setMessage(`第 ${value} 步越界：可选 0–${total}，已停在第 ${position} 步。`);
      return;
    }
    setCursor(value);
    setGuess(null);
    setCheck(null);
    setMessage(null);
  };

  const commit = (withPrediction: boolean) => {
    if (!nextStep) return;
    if (withPrediction) {
      if (guess === null) {
        setMessage('先选择「命中」或「缺失」再提交预测。');
        return;
      }
      setCheck(checkCachePrediction(nextStep, guess));
    } else {
      setCheck(null);
    }
    setCursor(position + 1);
    setGuess(null);
    setMessage(null);
  };

  const appendAccess = () => {
    const value = parseAddressText(addrText);
    if (value === null) {
      setMessage(`「${addrText}」不是非负整数字节地址（支持 16 或 0x10）。已停在第 ${position} 步，没有追加。`);
      return;
    }
    const access: CacheAccess = { op: opText, addr: value };
    const nextTrace = [...run.params.trace, access];
    try {
      parseCacheParams({ ...run.params, trace: nextTrace });
    } catch (error) {
      setMessage(`追加失败：${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    setOverride({ trace: nextTrace });
    setCursor(nextTrace.length);
    setGuess(null);
    setCheck(null);
    setAddrText('');
    setMessage(`已在序列末尾追加一次${opText === 'read' ? '读' : '写'}访问（地址 ${hex(value)}），并跳到新的最后一步。`);
  };

  return (
    <section className="lab lab--cache" data-lab-kind={spec.kind}>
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

      <div className="cache__facts">
        <span>
          数据 {run.params.dataBytes} B、块 {run.params.blockBytes} B → {geometry.lines} 行
        </span>
        <span>
          映射：{MAPPING_LABEL[run.params.mapping]}（{geometry.sets} 组 × {geometry.ways} 行）
        </span>
        <span>
          地址分解：块内偏移 {geometry.offsetBits} 位 · 组号 {geometry.indexBits} 位 · 标记 {geometry.tagBits} 位
        </span>
        <span>替换：{run.params.replace === 'lru' ? 'LRU' : 'FIFO'}</span>
        <span>写策略：{run.params.write === 'write-through' ? '写直达' : '写回'}</span>
      </div>

      <div className="lab__controls">
        <button type="button" onClick={() => step(-1)} disabled={position === 0}>
          上一步
        </button>
        <button type="button" onClick={() => commit(false)} disabled={!nextStep}>
          执行下一步
        </button>
        <button type="button" onClick={() => commit(true)} disabled={!nextStep}>
          提交预测并执行
        </button>
        <button
          type="button"
          onClick={() => {
            setCursor(0);
            setGuess(null);
            setCheck(null);
            setMessage(null);
          }}
        >
          重置
        </button>
        <label className="lab__jump">
          跳到第
          <input
            type="number"
            min={0}
            max={total}
            value={position}
            onChange={(e) => jump(Number.parseInt(e.target.value || '0', 10))}
          />
          步（共 {total} 次访问）
        </label>
      </div>

      {message && <p className="lab__message">{message}</p>}
      {position === total && <p className="lab__done">访问序列已全部执行完。</p>}

      {nextStep && (
        <div className="cache__predict">
          <h5>
            先预测：第 {position + 1} 步是{nextStep.op === 'read' ? '读' : '写'}地址 {hex(nextStep.addr)}（十进制{' '}
            {nextStep.addr}），会命中还是缺失？
          </h5>
          <div className="cache__predict-row">
            <label className={guess === 'hit' ? 'is-selected' : ''}>
              <input type="radio" name={`cache-guess-${spec.id}`} checked={guess === 'hit'} onChange={() => setGuess('hit')} />
              命中
            </label>
            <label className={guess === 'miss' ? 'is-selected' : ''}>
              <input type="radio" name={`cache-guess-${spec.id}`} checked={guess === 'miss'} onChange={() => setGuess('miss')} />
              缺失
            </label>
          </div>
        </div>
      )}

      {check && (
        <div className={check.correct ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
          <p>
            你预测{check.actual === 'hit' ? '命中' : check.actual === 'miss' ? '缺失' : '未选择'}，实际是
            {check.expected === 'hit' ? '命中' : '缺失'} → {check.correct ? '预测正确' : '预测不正确'}。
          </p>
        </div>
      )}

      <div className="cache__panel">
        <h5>访问序列（已执行 {position} / {total} 次）</h5>
        <div className="cache__scroll">
          <table className="cache__table">
            <thead>
              <tr>
                <th>序号</th>
                <th>操作</th>
                <th>地址（字节）</th>
                <th>块地址</th>
                <th>块内偏移</th>
                <th>组号</th>
                <th>标记</th>
                <th>结果</th>
                <th>缺失类型</th>
                <th>被替换的块</th>
                <th>写主存</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => (
                <tr key={s.index} className={s.index === position - 1 ? 'is-current' : ''}>
                  <td>{s.index + 1}</td>
                  <td>{s.op === 'read' ? '读' : '写'}</td>
                  <td>
                    {hex(s.addr)}
                    <span className="cache__dec">（{s.addr}）</span>
                  </td>
                  <td>{s.blockAddr}</td>
                  <td>{s.offset}</td>
                  <td>{s.setIndex}</td>
                  <td>{s.tag}</td>
                  <td className={s.hit ? 'is-hit' : 'is-miss'}>{s.hit ? '命中' : '缺失'}</td>
                  <td>{s.missKind === null ? '—' : MISS_LABEL[s.missKind]}</td>
                  <td>{s.evicted === null ? '—' : `块 ${s.evicted.blockAddr}${s.evicted.dirty ? '（脏）' : ''}`}</td>
                  <td>{s.memoryWrites}</td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={11}>还没有执行任何访问。点「执行下一步」开始。</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="cache__panel">
        <h5>
          cache 行状态（第 {position} 步之后；高亮为本次写入或命中的行）
        </h5>
        <div className="cache__scroll">
          <table className="cache__table">
            <thead>
              <tr>
                <th>行号</th>
                <th>组号</th>
                <th>有效</th>
                <th>标记</th>
                <th>块地址</th>
                <th>脏</th>
                <th>装入序号</th>
                <th>最近使用序号</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, i) => {
                const setIndex = geometry.ways > 0 ? Math.floor(i / geometry.ways) : 0;
                const touched = current !== null && current.lineIndex === i;
                return (
                  <tr key={i} className={touched ? 'is-current' : ''}>
                    <td>{i}</td>
                    <td>{setIndex}</td>
                    <td>{line && line.valid ? '1' : '0'}</td>
                    <td>{line && line.valid ? line.tag : '—'}</td>
                    <td>{line && line.valid ? line.blockAddr : '—'}</td>
                    <td>{line && line.valid && line.dirty ? '1' : '0'}</td>
                    <td>{line && line.valid ? line.loadedAt + 1 : '—'}</td>
                    <td>{line && line.valid ? line.lastUsed + 1 : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {current && (
        <div className="cache__panel">
          <h5>
            第 {current.index + 1} 步的判定过程
          </h5>
          <ul className="cache__notes">
            {current.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="cache__panel">
        <h5>统计（执行到第 {position} 步为止）</h5>
        {current ? (
          <ul className="cache__stats">
            <li>
              命中 {current.hits} 次、缺失 {current.misses} 次，命中率{' '}
              {((current.hits / (current.hits + current.misses)) * 100).toFixed(1)}%
            </li>
            <li>
              整个序列跑完：命中 {run.hits}、缺失 {run.misses}，命中率 {(run.hitRate * 100).toFixed(1)}%
            </li>
            <li>
              缺失分类（全部跑完）：冷缺失 {run.compulsoryMisses}、冲突缺失 {run.conflictMisses}、容量缺失{' '}
              {run.capacityMisses}
            </li>
            <li>
              读主存 {run.memoryReads} 次（每次缺失调入一块）、写主存 {run.memoryWrites} 次
              {run.params.write === 'write-back' ? `（其中写回脏块 ${run.writeBacks} 次）` : ''}
            </li>
          </ul>
        ) : (
          <p className="lab__hint">执行过至少一步后才有统计。</p>
        )}
      </div>

      <div className="cache__editor">
        <h5>追加一次访问（改完后从头重新模拟）</h5>
        <div className="cache__editor-row">
          <label>
            操作
            <select value={opText} onChange={(e) => setOpText(e.target.value === 'write' ? 'write' : 'read')}>
              <option value="read">读</option>
              <option value="write">写</option>
            </select>
          </label>
          <label>
            字节地址
            <input
              value={addrText}
              size={10}
              placeholder="16 或 0x10"
              onChange={(e) => setAddrText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') appendAccess();
              }}
            />
          </label>
          <button type="button" onClick={appendAccess}>
            追加并跳到最后一步
          </button>
          {override && (
            <button
              type="button"
              onClick={() => {
                setOverride(null);
                setCursor(0);
                setGuess(null);
                setCheck(null);
                setMessage(null);
              }}
            >
              恢复原序列
            </button>
          )}
        </div>
        <p className="lab__hint">输入非法时给出提示并停在当前步，不会截断或改写序列。</p>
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
