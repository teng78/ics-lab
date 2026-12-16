import { useEffect, useMemo, useState } from 'react';
import {
  assignPair,
  checkPairing,
  clearPair,
  findPerspective,
  readPairingParams,
  restoreAssignment,
  shuffledRights,
  visiblePairIds,
  type Assignment,
  type PairingSpec,
} from '../core/algorithms/layers/pairing';
import type { LabProps } from './algoRegistry';
import './LayerPairingLab.css';

interface ReplayInit {
  assignment?: Assignment;
  perspective?: string | number;
  submitted?: boolean;
}

const STATUS_TEXT: Record<string, string> = {
  correct: '正确',
  wrong: '配错',
  pending: '未配对',
};

export function LayerPairingLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => readPairingParams(spec.params), [spec]);
  const replayInit = replay?.init as ReplayInit | undefined;
  const pairing: PairingSpec | null = 'error' in parsed ? null : parsed.spec;

  const [assignment, setAssignment] = useState<Assignment>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [perspective, setPerspective] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!pairing) return;
    let next: Assignment = {};
    if (replayInit?.assignment !== undefined) {
      if (typeof replayInit.assignment !== 'object' || replayInit.assignment === null || Array.isArray(replayInit.assignment)) {
        setMessage('replay.init.assignment 必须是「左侧 id → 右侧原文」的对象。');
      } else {
        const rights = new Set(pairing.pairs.map((p) => p.right));
        const ids = new Set(pairing.pairs.map((p) => p.id));
        const badKeys = Object.keys(replayInit.assignment).filter((k) => !ids.has(k));
        const badValues = Object.values(replayInit.assignment).filter((v) => typeof v !== 'string' || !rights.has(v));
        if (badKeys.length > 0 || badValues.length > 0) {
          setMessage(
            `replay.init.assignment 含有未知条目（id：${badKeys.join('、') || '无'}；右侧：${badValues.map((v) => String(v)).join('、') || '无'}），已忽略这些条目。`,
          );
        } else {
          next = { ...replayInit.assignment };
        }
      }
    }
    if (replay?.step !== undefined) {
      if (!Number.isInteger(replay.step) || replay.step < 0 || replay.step > pairing.pairs.length) {
        setMessage(`replay.step = ${replay.step} 越界（共 ${pairing.pairs.length} 对），停在当前状态。`);
      } else {
        next = restoreAssignment(pairing, next, replay.step);
      }
    }
    setAssignment(next);
    if (replayInit?.perspective !== undefined) {
      const found = findPerspective(pairing, replayInit.perspective);
      if (found === null) setMessage(`replay.init.perspective「${String(replayInit.perspective)}」不存在，已用第一个视角。`);
      else setPerspective(found);
    } else {
      setPerspective(0);
    }
    setSubmitted(replayInit?.submitted === true);
    setSelectedLeft(null);
  }, [pairing, replayInit, replay?.step]);

  if (!pairing) {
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

  const check = checkPairing(pairing, assignment);
  const rights = shuffledRights(pairing, 1);
  const visible = new Set(visiblePairIds(pairing, perspective));
  const currentPerspective = pairing.perspectives[perspective];

  const chooseRight = (rightText: string) => {
    if (!selectedLeft) {
      setMessage('请先在左侧选一个条目，再点右侧的对应项。');
      return;
    }
    const result = assignPair(pairing, assignment, selectedLeft, rightText);
    setMessage(result.message);
    if (result.ok) {
      setAssignment(result.assignment);
      setSelectedLeft(null);
    }
  };

  const clear = (leftId: string) => {
    const result = clearPair(pairing, assignment, leftId);
    setMessage(result.message);
    if (result.ok) setAssignment(result.assignment);
  };

  const resetAll = () => {
    setAssignment({});
    setSelectedLeft(null);
    setSubmitted(false);
    setMessage('已清空全部配对。');
  };

  return (
    <section className="lab lab--pairing" data-lab-kind={spec.kind}>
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

      <p className="lab__hint">先点左侧条目，再点右侧对应项完成配对；同一个右侧条目只能配给一个左侧条目。</p>

      <div className="lp__perspectives">
        <span className="lp__persp-label">视角：</span>
        {pairing.perspectives.map((p, i) => (
          <button
            key={p.name}
            type="button"
            className={i === perspective ? 'is-active' : ''}
            onClick={() => setPerspective(i)}
            aria-pressed={i === perspective}
          >
            {p.name}
          </button>
        ))}
      </div>

      {currentPerspective && (
        <p className="lp__sees">
          「{currentPerspective.name}」能看到：
          {pairing.pairs
            .filter((p) => visible.has(p.id))
            .map((p) => p.left)
            .join('、') || '（本题没有给出该视角可见的条目）'}
        </p>
      )}

      <div className="lp__grid">
        <div className="lp__col">
          <h5>左侧（待配对的层）</h5>
          <ul className="lp__list">
            {pairing.pairs.map((pair) => {
              const item = check.items.find((x) => x.pairId === pair.id);
              const chosen = assignment[pair.id];
              const status = submitted && item ? item.status : null;
              return (
                <li
                  key={pair.id}
                  className={[
                    'lp__item',
                    selectedLeft === pair.id ? 'is-selected' : '',
                    visible.has(pair.id) ? '' : 'is-hidden',
                    status ? `is-${status}` : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <button type="button" className="lp__pick" onClick={() => setSelectedLeft(pair.id)}>
                    {pair.left}
                  </button>
                  <span className="lp__chosen">
                    {chosen ? `已配：${chosen}` : '未配对'}
                    {status ? `（${STATUS_TEXT[status]}）` : ''}
                  </span>
                  {chosen && (
                    <button type="button" className="lp__clear" onClick={() => clear(pair.id)}>
                      取消
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lp__col">
          <h5>右侧（可选的对应项）</h5>
          <ul className="lp__list">
            {rights.map((rightText) => {
              const owner = Object.entries(assignment).find(([, value]) => value === rightText);
              const ownerLeft = owner ? pairing.pairs.find((p) => p.id === owner[0]) : null;
              return (
                <li key={rightText} className={['lp__item', owner ? 'is-taken' : ''].filter(Boolean).join(' ')}>
                  <button type="button" className="lp__pick" onClick={() => chooseRight(rightText)}>
                    {rightText}
                  </button>
                  <span className="lp__chosen">{ownerLeft ? `已配给：${ownerLeft.left}` : '未使用'}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="lab__controls">
        <button type="button" onClick={() => setSubmitted(true)}>
          提交判定
        </button>
        <button type="button" onClick={() => setSubmitted(false)} disabled={!submitted}>
          隐藏判定
        </button>
        <button type="button" onClick={resetAll}>
          清空重做
        </button>
      </div>

      {message && <p className="lab__message">{message}</p>}

      <p className="lab__stats">
        已配对 {check.assigned} / {check.total} 对
        {submitted ? ` · 正确 ${check.correct} 对` : ' · 判定尚未提交'}
      </p>

      {submitted && (
        <div className={check.allCorrect ? 'lab__check is-correct' : 'lab__check is-wrong'} role="status">
          <p>
            {check.allCorrect
              ? `全部 ${check.total} 对都配对了。`
              : `还有 ${check.total - check.correct} 对需要调整（配错 ${check.wrongIds.length} 对，未配 ${check.pendingIds.length} 对）。`}
          </p>
          <ul>
            {check.items.map((item) => (
              <li key={item.pairId}>
                {item.left}：{item.status === 'correct' ? '正确' : item.status === 'wrong' ? `配成了「${item.chosenRight}」，不对` : '还没配'}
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
