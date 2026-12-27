/** 本站补充的微型推演。连接目标用教材节号，显示时只解析发布清单中存在的单元。 */
type RecallRow = [clue: string, reasoning: string];
type Connection = [bookNumber: string, reason: string];

export interface UnitGuide {
  title: string;
  story: string;
  rows: [RecallRow, RecallRow, ...RecallRow[]];
  check: [question: string, answer: string];
  near: Connection;
  far: Connection;
}

export type UnitGuides = Record<string, UnitGuide>;

export interface Concept {
  /** 一个定义拆出的补充概念指回同一处讲义。 */
  sourceId?: string;
  label: string;
  brief: string;
  ask: string;
  why: string;
}

export type ChapterConcepts = Record<string, Record<string, Concept>>;
