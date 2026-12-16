/**
 * 抽象层配对（教材 1.3）。
 *
 * 纯数据 + 纯函数：配对判定由本文件根据 params.pairs 计算，
 * 视角切换只影响「该视角能看到哪些层」，不改变判定标准。
 */

export interface LayerPair {
  id: string;
  left: string;
  right: string;
}

export interface Perspective {
  name: string;
  /** 该视角能看到的条目：可以是 pair id，也可以是 left / right 的原文 */
  sees: string[];
}

export interface PairingSpec {
  pairs: LayerPair[];
  perspectives: Perspective[];
}

export class PairingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PairingError';
  }
}

function requireText(value: unknown, what: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new PairingError(`${what} 必须是非空字符串`);
  }
  return value;
}

export function readPairingParams(params: Record<string, unknown>): { spec: PairingSpec } | { error: string } {
  try {
    return { spec: buildPairing(params) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

export function buildPairing(params: Record<string, unknown>): PairingSpec {
  const rawPairs = params.pairs;
  if (!Array.isArray(rawPairs) || rawPairs.length === 0) {
    throw new PairingError('params.pairs 必须是非空数组');
  }
  const ids = new Set<string>();
  const lefts = new Set<string>();
  const rights = new Set<string>();
  const pairs: LayerPair[] = rawPairs.map((raw, i) => {
    if (!raw || typeof raw !== 'object') {
      throw new PairingError(`params.pairs[${i}] 必须是对象 { id, left, right }`);
    }
    const record = raw as Record<string, unknown>;
    const id = requireText(record.id, `params.pairs[${i}].id`);
    const left = requireText(record.left, `params.pairs[${i}].left`);
    const right = requireText(record.right, `params.pairs[${i}].right`);
    if (ids.has(id)) throw new PairingError(`params.pairs 中 id「${id}」重复`);
    if (lefts.has(left)) throw new PairingError(`params.pairs 中左侧条目「${left}」重复`);
    if (rights.has(right)) throw new PairingError(`params.pairs 中右侧条目「${right}」重复`);
    ids.add(id);
    lefts.add(left);
    rights.add(right);
    return { id, left, right };
  });

  const rawPerspectives = params.perspectives;
  if (!Array.isArray(rawPerspectives) || rawPerspectives.length === 0) {
    throw new PairingError('params.perspectives 必须是非空数组（至少一个视角）');
  }
  const names = new Set<string>();
  const perspectives: Perspective[] = rawPerspectives.map((raw, i) => {
    if (!raw || typeof raw !== 'object') {
      throw new PairingError(`params.perspectives[${i}] 必须是对象 { name, sees }`);
    }
    const record = raw as Record<string, unknown>;
    const name = requireText(record.name, `params.perspectives[${i}].name`);
    if (names.has(name)) throw new PairingError(`params.perspectives 中视角名「${name}」重复`);
    names.add(name);
    if (!Array.isArray(record.sees)) {
      throw new PairingError(`params.perspectives[${i}].sees 必须是字符串数组`);
    }
    const sees = record.sees.map((entry, k) => requireText(entry, `params.perspectives[${i}].sees[${k}]`));
    for (const entry of sees) {
      if (!resolvePairId({ pairs }, entry)) {
        throw new PairingError(
          `params.perspectives[${i}].sees 中的「${entry}」既不是 pair id，也不是任何 left / right 原文`,
        );
      }
    }
    return { name, sees };
  });

  return { pairs, perspectives };
}

/** 把 sees 里的一个条目归一成 pair id；无法归一时返回 null */
export function resolvePairId(spec: Pick<PairingSpec, 'pairs'>, entry: string): string | null {
  const key = entry.trim();
  const byId = spec.pairs.find((p) => p.id === key);
  if (byId) return byId.id;
  const byLeft = spec.pairs.find((p) => p.left === key);
  if (byLeft) return byLeft.id;
  const byRight = spec.pairs.find((p) => p.right === key);
  if (byRight) return byRight.id;
  return null;
}

/** 某个视角能看到的 pair id 列表（去重，保持 pairs 顺序） */
export function visiblePairIds(spec: PairingSpec, perspectiveIndex: number): string[] {
  const perspective = spec.perspectives[perspectiveIndex];
  if (!perspective) throw new PairingError(`视角序号 ${perspectiveIndex} 越界`);
  const set = new Set<string>();
  for (const entry of perspective.sees) {
    const id = resolvePairId(spec, entry);
    if (id) set.add(id);
  }
  return spec.pairs.filter((p) => set.has(p.id)).map((p) => p.id);
}

/** 按视角名或序号找视角；找不到返回 null */
export function findPerspective(spec: PairingSpec, nameOrIndex: string | number): number | null {
  if (typeof nameOrIndex === 'number') {
    return Number.isInteger(nameOrIndex) && nameOrIndex >= 0 && nameOrIndex < spec.perspectives.length
      ? nameOrIndex
      : null;
  }
  const index = spec.perspectives.findIndex((p) => p.name === nameOrIndex);
  return index >= 0 ? index : null;
}

export type PairStatus = 'correct' | 'wrong' | 'pending';

export interface PairResult {
  pairId: string;
  left: string;
  expectedRight: string;
  chosenRight: string | null;
  status: PairStatus;
}

export interface PairingCheck {
  total: number;
  assigned: number;
  correct: number;
  complete: boolean;
  allCorrect: boolean;
  items: PairResult[];
  wrongIds: string[];
  pendingIds: string[];
}

export type Assignment = Record<string, string>;

/** 判定：assignment 是「左侧 pair id → 右侧条目原文」的映射 */
export function checkPairing(spec: PairingSpec, assignment: Assignment): PairingCheck {
  const rights = new Set(spec.pairs.map((p) => p.right));
  const items: PairResult[] = spec.pairs.map((pair) => {
    const chosen = assignment[pair.id];
    const chosenRight = typeof chosen === 'string' && rights.has(chosen) ? chosen : null;
    const status: PairStatus = chosenRight === null ? 'pending' : chosenRight === pair.right ? 'correct' : 'wrong';
    return { pairId: pair.id, left: pair.left, expectedRight: pair.right, chosenRight, status };
  });
  const correct = items.filter((i) => i.status === 'correct').length;
  const assigned = items.filter((i) => i.status !== 'pending').length;
  return {
    total: items.length,
    assigned,
    correct,
    complete: assigned === items.length,
    allCorrect: correct === items.length,
    items,
    wrongIds: items.filter((i) => i.status === 'wrong').map((i) => i.pairId),
    pendingIds: items.filter((i) => i.status === 'pending').map((i) => i.pairId),
  };
}

export interface AssignResult {
  ok: boolean;
  assignment: Assignment;
  /** 本次操作做了什么 */
  action: 'created' | 'replaced' | 'cleared' | 'rejected';
  message: string;
}

/**
 * 把 leftId 配到 rightText。
 * - rightText 已被别的左侧条目占用时拒绝，不做静默替换；
 * - rightText 不在 params.pairs 中时拒绝。
 */
export function assignPair(spec: PairingSpec, assignment: Assignment, leftId: string, rightText: string): AssignResult {
  const left = spec.pairs.find((p) => p.id === leftId);
  if (!left) {
    return { ok: false, assignment, action: 'rejected', message: `没有 id 为「${leftId}」的左侧条目` };
  }
  const right = spec.pairs.find((p) => p.right === rightText);
  if (!right) {
    return { ok: false, assignment, action: 'rejected', message: `右侧条目「${rightText}」不在本题给出的选项里` };
  }
  const occupied = Object.entries(assignment).find(([, value]) => value === rightText);
  if (occupied && occupied[0] !== leftId) {
    const other = spec.pairs.find((p) => p.id === occupied[0]);
    return {
      ok: false,
      assignment,
      action: 'rejected',
      message: `右侧条目「${rightText}」已经配给了「${other ? other.left : occupied[0]}」，请先取消那一对`,
    };
  }
  const had = assignment[leftId] !== undefined;
  return {
    ok: true,
    assignment: { ...assignment, [leftId]: rightText },
    action: had ? 'replaced' : 'created',
    message: had ? `已把「${left.left}」改配为「${rightText}」` : `已配对：「${left.left}」 ↔ 「${rightText}」`,
  };
}

export function clearPair(spec: PairingSpec, assignment: Assignment, leftId: string): AssignResult {
  const left = spec.pairs.find((p) => p.id === leftId);
  if (!left) {
    return { ok: false, assignment, action: 'rejected', message: `没有 id 为「${leftId}」的左侧条目` };
  }
  if (assignment[leftId] === undefined) {
    return { ok: true, assignment, action: 'rejected', message: `「${left.left}」还没有配对` };
  }
  const next = { ...assignment };
  delete next[leftId];
  return { ok: true, assignment: next, action: 'cleared', message: `已取消「${left.left}」的配对` };
}

/** 重放用：按 pairs 顺序取 assignment 的前 limit 条 */
export function restoreAssignment(spec: PairingSpec, assignment: Assignment, limit?: number): Assignment {
  const out: Assignment = {};
  const rights = new Set(spec.pairs.map((p) => p.right));
  let count = 0;
  for (const pair of spec.pairs) {
    if (limit !== undefined && count >= limit) break;
    const chosen = assignment[pair.id];
    if (typeof chosen === 'string' && rights.has(chosen)) {
      out[pair.id] = chosen;
      count += 1;
    }
  }
  return out;
}

/** 确定性伪随机数（线性同余），保证右侧选项顺序可复现、可单测 */
function nextRandom(seed: number): { value: number; seed: number } {
  const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return { value: next / 0x100000000, seed: next };
}

/**
 * 右侧选项的展示顺序：给定种子结果确定；条目数 ≥ 2 时保证与 pairs 的书写顺序不同，
 * 避免「左边第 k 项正好对上右边第 k 项」的暗示。
 */
export function shuffledRights(spec: PairingSpec, seed = 1): string[] {
  const items = spec.pairs.map((p) => p.right);
  if (items.length < 2) return items.slice();
  let state = (seed >>> 0) || 1;
  for (let attempt = 0; attempt < 32; attempt += 1) {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const r = nextRandom(state);
      state = r.seed;
      const j = Math.floor(r.value * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    if (out.some((x, i) => x !== items[i])) return out;
  }
  const swapped = items.slice();
  const first = swapped[0];
  swapped[0] = swapped[swapped.length - 1];
  swapped[swapped.length - 1] = first;
  return swapped;
}
