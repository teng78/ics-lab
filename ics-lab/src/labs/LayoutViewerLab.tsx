import { useEffect, useMemo, useRef, useState } from 'react';
import {
  bestOrder,
  computeLayout,
  describeType,
  parseLayoutParams,
  reorderMembers,
  type LayoutModel,
  type LayoutParams,
} from '../core/algorithms/layout/structLayout';
import type { LabProps } from './algoRegistry';
import './LayoutViewerLab.css';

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

function hex(value: number, digits = 2): string {
  return `0x${value.toString(16).toUpperCase().padStart(digits, '0')}`;
}

/** 字节数同时给十六进制与十进制 */
function bytes(value: number): string {
  return `${hex(value)}（十进制 ${value}）`;
}

function identity(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}

export function LayoutViewerLab({ spec, replay }: LabProps) {
  const paramsKey = JSON.stringify([spec.params, replay?.init ?? null]);

  const parsed = useMemo(() => {
    const merged = mergeParams(spec.params, replay?.init);
    if (!merged.ok) return { ok: false as const, error: merged.error };
    try {
      return { ok: true as const, params: parseLayoutParams(merged.value) };
    } catch (error) {
      return { ok: false as const, error: errorText(error) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  const params: LayoutParams | null = parsed.ok ? parsed.params : null;
  const memberCount = params ? params.members.length : 0;

  const [order, setOrder] = useState<number[]>(() => identity(memberCount));
  const [packed, setPacked] = useState<boolean>(params?.packed === true);
  const [model, setModel] = useState<LayoutModel>(params?.model ?? 'i386');
  const [revealed, setRevealed] = useState<number>(memberCount);
  const [message, setMessage] = useState<string | null>(null);
  const appliedReplay = useRef<string | null>(null);

  useEffect(() => {
    setOrder(identity(memberCount));
    setPacked(params?.packed === true);
    setModel(params?.model ?? 'i386');
    setRevealed(memberCount);
    setMessage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  useEffect(() => {
    if (!params || replay?.step === undefined) return;
    const key = `${paramsKey}#${String(replay.step)}`;
    if (appliedReplay.current === key) return;
    appliedReplay.current = key;
    if (!Number.isInteger(replay.step) || replay.step < 0) {
      setMessage(`replay.step = ${String(replay.step)} 不是合法的步数（应为 0 起的非负整数），已停在初始状态。`);
      setRevealed(0);
      return;
    }
    if (replay.step > memberCount) {
      setMessage(`replay.step = ${replay.step} 超出成员个数 ${memberCount}，已停在最后一步（全部成员）。`);
      setRevealed(memberCount);
      return;
    }
    setMessage(null);
    setRevealed(replay.step);
  }, [paramsKey, replay?.step, params, memberCount]);

  const computed = useMemo(() => {
    if (!params) return null;
    // params 刚变化时 order 可能还是上一题的排列，先回退到原始顺序再由 effect 修正
    const sorted = [...order].sort((a, b) => a - b);
    const valid = order.length === params.members.length && sorted.every((v, i) => v === i);
    const useOrder = valid ? order : identity(params.members.length);
    try {
      const current: LayoutParams = {
        ...params,
        members: reorderMembers(params.members, useOrder),
        packed,
        model,
      };
      const layout = computeLayout(current);
      const original = computeLayout({ ...params, packed, model });
      const best = bestOrder({ ...params, packed, model });
      return { layout, original, best, order: useOrder };
    } catch (error) {
      return { failure: errorText(error) };
    }
  }, [params, order, packed, model]);

  if (!parsed.ok || !params) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{parsed.ok ? '未知原因' : parsed.error}
        </p>
      </section>
    );
  }

  if (!computed || 'failure' in computed) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：{computed ? computed.failure : '未知原因'}
        </p>
      </section>
    );
  }

  const { layout, original, best } = computed;
  const effectiveOrder = computed.order;

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= effectiveOrder.length) return;
    const next = [...effectiveOrder];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    setMessage(null);
  };

  const reveal = (value: number) => {
    if (!Number.isInteger(value) || value < 0) {
      setMessage(`「${String(value)}」不是合法的步数（应为 0 起的非负整数）。`);
      return;
    }
    if (value > memberCount) {
      setMessage(`第 ${value} 步超出成员个数 ${memberCount}，已停在最后一步。`);
      setRevealed(memberCount);
      return;
    }
    setMessage(null);
    setRevealed(value);
  };

  const shownMembers = layout.members.slice(0, revealed);
  const revealedIndexes = new Set(shownMembers.map((m) => m.index));

  const rows: number[][] = [];
  for (let offset = 0; offset < layout.size; offset += 16) {
    rows.push(Array.from({ length: 16 }, (_, i) => offset + i).filter((o) => o < layout.size));
  }

  return (
    <section className="lab lab--layout" data-lab-kind={spec.kind}>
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

      <p className="layout__banner">
        对齐规则（教材 4.3.4）：整体对齐 = 所有成员自然对齐的最大值；每个成员取满足其对齐的最小偏移（内部插空）；
        整体大小向上补齐到对齐边界的整数倍（尾部插空）。当前数据模型：
        {model === 'i386' ? 'i386 System V（IA-32）' : 'LP64（x86-64）'}
        {packed ? '，并已按 packed（成员按 1 字节对齐）处理' : ''}。
      </p>

      <div className="layout__summary">
        <span>整体大小：{bytes(layout.size)} 字节</span>
        <span>整体对齐：{bytes(layout.align)} 字节</span>
        <span>自然对齐：{bytes(layout.naturalAlign)} 字节</span>
        <span>内部填充：{layout.internalPadding} 字节</span>
        <span>尾部填充：{layout.tailPadding} 字节</span>
        <span>填充合计：{layout.paddingBytes} 字节</span>
      </div>

      <div className="lab__controls">
        <button type="button" onClick={() => setPacked((p) => !p)}>
          {packed ? '取消 packed' : '按 packed 排（成员按 1 字节对齐）'}
        </button>
        <button type="button" onClick={() => setModel((m) => (m === 'i386' ? 'amd64' : 'i386'))}>
          切换数据模型（当前 {model}）
        </button>
        <button
          type="button"
          onClick={() => setOrder(identity(memberCount))}
          disabled={effectiveOrder.every((v, i) => v === i)}
        >
          恢复原始顺序
        </button>
        <button
          type="button"
          onClick={() => {
            if (best.best) {
              setOrder(best.best.order);
              setMessage(`已按 {${best.best.names.join(', ')}} 重排，大小 ${best.best.size} 字节。`);
            }
          }}
          disabled={!best.best}
        >
          采用最省空间的顺序
        </button>
      </div>

      <div className="lab__grid">
        <div className="layout__panel">
          <h5>
            成员（{layout.kind === 'struct' ? '结构体' : '联合体'}，已展开 {revealed} / {memberCount}）
          </h5>
          <table>
            <thead>
              <tr>
                <th>顺序</th>
                <th>名称</th>
                <th>类型</th>
                <th>元素个数</th>
                <th>占用</th>
                <th>对齐</th>
                <th>偏移</th>
                <th>前置填充</th>
                <th>调整顺序</th>
              </tr>
            </thead>
            <tbody>
              {layout.members.map((m, i) => (
                <tr key={m.name} className={revealedIndexes.has(m.index) ? '' : 'layout__row--hidden'}>
                  <td>{i + 1}</td>
                  <td>
                    <code>{m.name}</code>
                  </td>
                  <td>{describeType(m.type, model)}</td>
                  <td>{m.elementCount}</td>
                  <td>{bytes(m.size)} 字节</td>
                  <td>{bytes(m.align)} 字节</td>
                  <td>{bytes(m.offset)}</td>
                  <td>{m.paddingBefore} 字节</td>
                  <td>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0}>
                      上移
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === layout.members.length - 1}>
                      下移
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="lab__controls">
            <button type="button" onClick={() => reveal(Math.max(0, revealed - 1))} disabled={revealed === 0}>
              收起一个成员
            </button>
            <button
              type="button"
              onClick={() => reveal(Math.min(memberCount, revealed + 1))}
              disabled={revealed === memberCount}
            >
              展开一个成员
            </button>
            <button type="button" onClick={() => reveal(memberCount)} disabled={revealed === memberCount}>
              全部展开
            </button>
            <label className="lab__jump">
              展开到第
              <input
                type="number"
                min={0}
                max={memberCount}
                value={revealed}
                onChange={(e) => reveal(Number.parseInt(e.target.value || '0', 10))}
              />
              个成员
            </label>
          </div>
          {message && <p className="lab__message">{message}</p>}
        </div>

        <div className="layout__panel">
          <h5>逐字节视图（偏移同时给十六进制与十进制；填充字节单独标出）</h5>
          <div className="layout__bytes">
            {rows.map((row) => (
              <div className="layout__byte-row" key={row[0]}>
                <span className="layout__byte-offset">{hex(row[0], 4)}</span>
                {row.map((offset) => {
                  const cell = layout.bytes[offset];
                  const hidden = cell.memberIndex !== null && !revealedIndexes.has(cell.memberIndex);
                  return (
                    <span
                      key={offset}
                      className={[
                        'layout__byte',
                        cell.kind === 'padding' ? 'is-padding' : 'is-member',
                        hidden ? 'is-hidden' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      title={`偏移 ${hex(offset)}（十进制 ${offset}）：${
                        cell.kind === 'padding'
                          ? '填充'
                          : `成员 ${cell.memberName} 的第 ${(cell.byteInMember ?? 0) + 1} 字节`
                      }`}
                    >
                      <span className="layout__byte-index">{offset}</span>
                      <span className="layout__byte-name">
                        {cell.kind === 'padding' ? '填充' : hidden ? '未展开' : cell.memberName}
                      </span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <ul className="layout__notes">
            {layout.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>

        <div className="layout__panel">
          <h5>顺序比较（大小由对齐规则实算）</h5>
          <table>
            <thead>
              <tr>
                <th>方案</th>
                <th>成员顺序</th>
                <th>大小</th>
                <th>填充合计</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>原始顺序</td>
                <td>{original.members.map((m) => m.name).join(' → ')}</td>
                <td>{bytes(original.size)} 字节</td>
                <td>{original.paddingBytes} 字节</td>
              </tr>
              <tr>
                <td>当前顺序</td>
                <td>{layout.members.map((m) => m.name).join(' → ')}</td>
                <td>{bytes(layout.size)} 字节</td>
                <td>{layout.paddingBytes} 字节</td>
              </tr>
              {best.best && (
                <tr>
                  <td>
                    最省空间{best.exhaustive ? '（穷举全部排列）' : '（成员过多，按对齐降序的启发式结果）'}
                  </td>
                  <td>{best.best.names.join(' → ')}</td>
                  <td>{bytes(best.best.size)} 字节</td>
                  <td>{best.best.paddingBytes} 字节</td>
                </tr>
              )}
            </tbody>
          </table>
          {layout.kind === 'union' && (
            <p className="lab__hint">联合体所有成员都从偏移 0 开始重叠，改顺序不会改变大小。</p>
          )}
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
