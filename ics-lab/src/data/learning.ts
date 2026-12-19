/**
 * 学习记录的类型化读写层（进度 / 作答 / 错题 / 卡片 / 笔记 / 书签 / 设置）。
 * 所有写入都带 `updatedAt`，备份合并时按它决定谁更新。
 */

import { useEffect, useState } from 'react';
import { store } from './store';
import { manifest } from '../content';

// Keep archived records in backups, outside the visible course and its statistics.
function inCourse(r: {unitId:string}) {
  return Boolean(manifest.unitById[r.unitId]?.hasContent);
}

export interface ProgressRecord {
  unitId: string;
  read: boolean;
  readAt: number | null;
  updatedAt: number;
}

export interface AttemptRecord {
  exerciseId: string;
  unitId: string;
  correct: boolean;
  answer: string;
  at: number;
  updatedAt: number;
}

/** 错题本条目；replay 用于把学生带回出错时的实验初态与步骤 */
export interface WrongRecord {
  exerciseId: string;
  unitId: string;
  wrongCount: number;
  lastAnswer: string;
  lastAt: number;
  resolved: boolean;
  replay?: { labId?: string; step?: number; init?: unknown };
  updatedAt: number;
}

export type CardState = 'forgot' | 'fuzzy' | 'mastered';

export interface CardRecord {
  cardId: string;
  unitId: string;
  state: CardState;
  updatedAt: number;
}

export interface NoteRecord {
  unitId: string;
  text: string;
  updatedAt: number;
}

export interface BookmarkRecord {
  unitId: string;
  anchor: string | null;
  at: number;
  updatedAt: number;
}

export interface PaperProgressRecord {
  paperId: string;
  read: boolean;
  updatedAt: number;
}

export interface AppSettings {
  theme: 'system' | 'light' | 'dark';
  reduceMotion: boolean;
  lastUnitId: string | null;
  updatedAt: number;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  reduceMotion: false,
  lastUnitId: null,
  updatedAt: 0,
};

function now(): number {
  return Date.now();
}

/** 订阅存储变化，供 React 组件重渲染 */
export function useStoreVersion(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => store.subscribe(() => setVersion((v) => v + 1)), []);
  return version;
}

/* ------------------------------ 进度 ------------------------------ */

export function getProgress(unitId: string): ProgressRecord {
  return (
    store.get<ProgressRecord>(`progress:${unitId}`) ?? {
      unitId,
      read: false,
      readAt: null,
      updatedAt: 0,
    }
  );
}

export function markRead(unitId: string, read = true): void {
  store.set(`progress:${unitId}`, {
    unitId,
    read,
    readAt: read ? now() : null,
    updatedAt: now(),
  } satisfies ProgressRecord);
}

export function readUnitIds(): string[] {
  return store
    .list<ProgressRecord>('progress:')
    .filter((r) => r.value.read)
    .map((r) => r.value.unitId);
}

/* ------------------------------ 作答与错题 ------------------------------ */

export function getAttempt(exerciseId: string): AttemptRecord | undefined {
  return store.get<AttemptRecord>(`attempt:${exerciseId}`);
}

export function recordAttempt(
  exerciseId: string,
  unitId: string,
  answer: string,
  correct: boolean,
  replay?: WrongRecord['replay'],
): void {
  const at = now();
  store.set(`attempt:${exerciseId}`, {
    exerciseId,
    unitId,
    correct,
    answer,
    at,
    updatedAt: at,
  } satisfies AttemptRecord);

  const key = `wrong:${exerciseId}`;
  const existing = store.get<WrongRecord>(key);
  if (correct) {
    if (existing && !existing.resolved) {
      store.set(key, { ...existing, resolved: true, updatedAt: at });
    }
    return;
  }
  store.set(key, {
    exerciseId,
    unitId,
    wrongCount: (existing?.wrongCount ?? 0) + 1,
    lastAnswer: answer,
    lastAt: at,
    resolved: false,
    replay: replay ?? existing?.replay,
    updatedAt: at,
  } satisfies WrongRecord);
}

export function getWrongBook(): WrongRecord[] {
  return store
    .list<WrongRecord>('wrong:')
    .map((r) => r.value).filter(inCourse)
    .sort((a, b) => b.lastAt - a.lastAt);
}

export function setWrongResolved(exerciseId: string, resolved: boolean): void {
  const existing = store.get<WrongRecord>(`wrong:${exerciseId}`);
  if (!existing) return;
  store.set(`wrong:${exerciseId}`, { ...existing, resolved, updatedAt: now() });
}

export function removeWrong(exerciseId: string): void {
  store.del(`wrong:${exerciseId}`);
}

/* ------------------------------ 复习卡 ------------------------------ */

export function getCardRecord(cardId: string): CardRecord | undefined {
  return store.get<CardRecord>(`card:${cardId}`);
}

export function setCardState(cardId: string, unitId: string, state: CardState): void {
  store.set(`card:${cardId}`, { cardId, unitId, state, updatedAt: now() } satisfies CardRecord);
}

export function allCardRecords(): CardRecord[] {
  return store.list<CardRecord>('card:').map((r) => r.value).filter(inCourse);
}

/* ------------------------------ 笔记与书签 ------------------------------ */

export function getNote(unitId: string): string {
  return store.get<NoteRecord>(`note:${unitId}`)?.text ?? '';
}

export function setNote(unitId: string, text: string): void {
  if (!text.trim()) {
    store.del(`note:${unitId}`);
    return;
  }
  store.set(`note:${unitId}`, { unitId, text, updatedAt: now() } satisfies NoteRecord);
}

export function allNotes(): NoteRecord[] {
  return store.list<NoteRecord>('note:').map((r) => r.value).filter(inCourse);
}

export function getBookmarks(): BookmarkRecord[] {
  return store
    .list<BookmarkRecord>('bookmark:')
    .map((r) => r.value).filter(inCourse)
    .sort((a, b) => b.at - a.at);
}

export function isBookmarked(unitId: string): boolean {
  return store.get<BookmarkRecord>(`bookmark:${unitId}`) !== undefined;
}

export function toggleBookmark(unitId: string, anchor: string | null = null): void {
  const key = `bookmark:${unitId}`;
  if (store.get<BookmarkRecord>(key)) {
    store.del(key);
    return;
  }
  const at = now();
  store.set(key, { unitId, anchor, at, updatedAt: at } satisfies BookmarkRecord);
}

/* ------------------------------ 往年卷进度（与教材分开计） ------------------------------ */

export function getPaperProgress(paperId: string): PaperProgressRecord {
  return (
    store.get<PaperProgressRecord>(`paper:${paperId}`) ?? {
      paperId,
      read: false,
      updatedAt: 0,
    }
  );
}

export function markPaperRead(paperId: string, read = true): void {
  store.set(`paper:${paperId}`, { paperId, read, updatedAt: now() } satisfies PaperProgressRecord);
}

/* ------------------------------ 设置 ------------------------------ */

export function getSettings(): AppSettings {
  return store.get<AppSettings>('settings:app') ?? DEFAULT_SETTINGS;
}

export function updateSettings(patch: Partial<Omit<AppSettings, 'updatedAt'>>): AppSettings {
  const next: AppSettings = { ...getSettings(), ...patch, updatedAt: now() };
  store.set('settings:app', next);
  return next;
}
