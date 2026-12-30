/**
 * ICS Lab 内容 schema。
 *
 * 结构（目录 / 发布配置 / 单元清单）与内容（课文 / 实验 / 题库 / 卡片）分离：
 * - 结构由 `manifest/` 从原始教材目录 + 发布配置推导，内容文件不重复声明；
 * - 内容文件只负责教学层，unitId 必须与清单一致。
 */

export type SourceTag = 'textbook' | 'supplement' | 'original' | 'exam';

export interface SourceInfo {
  tag: SourceTag;
  /** 教材 PDF 页（1 基，首个正文副本） */
  page?: number;
  /** 原书位置描述，如「图 2.4」「例 2.21」 */
  bookRef?: string;
  /** 讲清这是原书内容还是本站补充 */
  note?: string;
  verified?: boolean;
}

export type ErrataStatus = 'verified' | 'unverified' | 'not-applicable';

export interface ErrataItem {
  id: string;
  page: number;
  location: string;
  /** 本次印刷是否适用 */
  applicable: boolean;
  /** 扫描件上逐字印的是什么；看不清写「未核实」 */
  printed: string;
  corrected: string;
  /** 涉及本节哪些讲义 / 题目 / 代码 */
  affects: string[];
  status: ErrataStatus;
}

/* ------------------------------------------------------------------ */
/* 图与表                                                              */
/* ------------------------------------------------------------------ */

export interface FigureSpec {
  id: string;
  caption: string;
  /** 重绘后的 SVG 片段（不含外层 <svg>）或图片路径 */
  svg?: string;
  viewBox?: string;
  image?: string;
  alt: string;
  source: SourceInfo;
}

/** 内嵌在 definition / theorem / example 里的图：来源由外层块承担，可省略 */
export type FigureInline = Omit<FigureSpec, 'source'> & { source?: SourceInfo };

/** 独立成块的图 */
export interface FigureBlock extends FigureSpec {
  kind: 'figure';
}

export interface TableBlock {
  kind: 'table';
  caption?: string;
  head: string[];
  rows: string[][];
  note?: string;
  source?: SourceInfo;
}

/* ------------------------------------------------------------------ */
/* 文本类 block                                                        */
/* ------------------------------------------------------------------ */

export interface PBlock {
  kind: 'p';
  text: string;
  source?: SourceInfo;
}

export interface ListBlock {
  kind: 'list';
  ordered?: boolean;
  items: string[];
  source?: SourceInfo;
}

export interface HeadingBlock {
  kind: 'heading';
  level: 3 | 4;
  text: string;
  anchor?: string;
}

export interface FormulaBlock {
  kind: 'formula';
  tex: string;
  label?: string;
  source?: SourceInfo;
}

export interface CodeBlock {
  kind: 'code';
  lang: 'c' | 'asm' | 'python' | 'text' | 'elf';
  caption?: string;
  /** 逐行，保留缩进 */
  lines: string[];
  note?: string;
  source?: SourceInfo;
}

export interface CalloutBlock {
  kind: 'callout';
  tone: 'intuition' | 'warning' | 'tip' | 'errata';
  title: string;
  text?: string;
  items?: string[];
  source?: SourceInfo;
}

export interface DefinitionBlock {
  kind: 'definition';
  id: string;
  label: string;
  text: string;
  /** 易混淆处的反例 */
  counterexample?: string;
  requires?: string[];
  figure?: FigureInline;
  source: SourceInfo;
}

export interface ProofStep {
  text: string;
  /** 这一步的依据 */
  basis?: string;
  highlight?: string;
}

export interface TheoremBlock {
  kind: 'theorem';
  id: string;
  label: string;
  /** 它解决什么问题 */
  problem: string;
  statement: string;
  /** 关键思路 */
  idea: string;
  proof: ProofStep[];
  /** 去掉必要假设会怎样 */
  necessity?: string;
  logicalForm?: string;
  figure?: FigureInline;
  source: SourceInfo;
}

export interface AlgorithmBlock {
  kind: 'algorithm';
  id: string;
  label: string;
  input: string;
  output: string;
  preconditions: string[];
  invariant?: string;
  /** 逐行伪代码，保留行号与缩进 */
  pseudocode: string[];
  correctness: string;
  complexity: string;
  storage: string;
  python: string[];
  lab?: string;
  source: SourceInfo;
}

export interface ExampleBlock {
  kind: 'example';
  id: string;
  label?: string;
  text: string;
  /** 手算过程，逐步 */
  steps?: string[];
  figure?: FigureInline;
  marks?: string[];
  source: SourceInfo;
}

export interface ErrataBlock {
  kind: 'errata';
  items: ErrataItem[];
}

export interface ExamFocusBlock {
  kind: 'examFocus';
  title: string;
  /** 见到什么条件 → 想到什么方法 → 第一步写什么 */
  items: string[];
  /** 关键中间量如何计算 */
  intermediates?: string[];
  /** 哪里容易失分 */
  pitfalls: string[];
  /** 怎样验算 */
  verify?: string[];
  /** 关联真题 questionId / subId */
  refs: string[];
  source: SourceInfo;
}

export interface LabBlock {
  kind: 'lab';
  lab: LabSpec;
}

export interface ExerciseBlock {
  kind: 'exercise';
  exercise: Exercise;
}

export interface CardsBlock {
  kind: 'cards';
  cards: Card[];
}

export interface CheatSheetBlock {
  kind: 'cheatsheet';
  rows: CheatRow[];
}

export type Block =
  | PBlock
  | ListBlock
  | HeadingBlock
  | FormulaBlock
  | CodeBlock
  | TableBlock
  | FigureBlock
  | CalloutBlock
  | DefinitionBlock
  | TheoremBlock
  | AlgorithmBlock
  | ExampleBlock
  | ErrataBlock
  | ExamFocusBlock
  | LabBlock
  | ExerciseBlock
  | CardsBlock
  | CheatSheetBlock;

/* ------------------------------------------------------------------ */
/* 实验                                                                */
/* ------------------------------------------------------------------ */

export interface LabSpec {
  id: string;
  /** 注册表 key；未注册的 kind 会被渲染成「尚未实现」并被闸门抓到 */
  kind: string;
  title: string;
  /** 让学生预测 / 操作什么 */
  question: string;
  /** 分步任务提示 */
  tasks?: string[];
  params: Record<string, unknown>;
  /** 教学假设与支持范围 */
  notes?: string[];
  source: SourceInfo;
}

/* ------------------------------------------------------------------ */
/* 题库与卡片                                                          */
/* ------------------------------------------------------------------ */

export type ExerciseKind = 'choice' | 'multi' | 'numeric' | 'text' | 'trace' | 'judge';

export interface Exercise {
  id: string;
  kind: ExerciseKind;
  level: 1 | 2 | 3;
  prompt: string;
  options?: { label: string; text: string }[];
  /** 客观题答案（选择题为选项 label） */
  answer?: string;
  /** 数值题允许的等价表示 */
  accepted?: string[];
  /** 单位 / 位宽说明 */
  unit?: string;
  hints: string[];
  solution: string[];
  /** 问答题评分点 */
  selfCheck?: string[];
  /** 答错时记录用的关键步骤 */
  keyStep?: string;
  /** 答错后可重放的实验现场：哪个实验、哪一步、当时的初态 */
  replay?: { labId: string; step: number; init?: Record<string, unknown> };
  figure?: FigureSpec;
  source: SourceInfo;
}

export interface Card {
  id: string;
  front: string;
  back: string;
  oneLine: string;
  tags?: string[];
  source?: SourceInfo;
}

export interface CheatRow {
  item: string;
  condition: string;
  algorithm?: string;
  complexity?: string;
  pitfall: string;
}

/* ------------------------------------------------------------------ */
/* 单元                                                                */
/* ------------------------------------------------------------------ */

export interface Term {
  zh: string;
  en?: string;
  aliases?: string[];
}

export interface UnitContent {
  unitId: string;
  contentVersion: number;
  /** 具体问题开场（不是「本节介绍……」） */
  opening: string;
  blocks: Block[];
  terms?: Term[];
  /** 先修单元 unitId */
  requires?: string[];
  source: SourceInfo;
}

/** 章末复习：考点串讲 + 速查表 */
export interface ChapterReview {
  chapter: number;
  title: string;
  blocks: Block[];
  source: SourceInfo;
}

/* ------------------------------------------------------------------ */
/* 往年卷                                                              */
/* ------------------------------------------------------------------ */

export type AnswerStatus = '随卷参考答案' | '独立推导' | '存在分歧' | '资料不全';

export interface AnalysisStep {
  title: string;
  method: string;
  substitution?: string;
  result?: string;
  basis?: string;
}

export interface KnowledgePointRef {
  unitId: string;
  role: 'primary' | 'secondary';
}

export interface SubQuestion {
  subId: string;
  originalNumber: string;
  score?: number;
  prompt: string;
  /** 共用中间结果来自哪一问 */
  dependsOn?: string;
  analysis: AnalysisStep[];
  answer: {
    value: string;
    status: AnswerStatus;
    /** 原卷答案出处；独立推导写明推导依据 */
    origin?: string;
  };
  /** 对能复算的题的独立核查 */
  verification?: string;
  /** 评分建议（与原卷评分标准分开） */
  scoring?: string;
  commonErrors: string[];
  points: KnowledgePointRef[];
  /** 超出当前教材范围 */
  outOfScope?: boolean;
  /** 题面缺失或未能核实 */
  missing?: string;
}

export interface Question {
  questionId: string;
  originalNumber: string;
  kind: 'choice' | 'judge' | 'fill' | 'calc' | 'program' | 'short';
  score?: number;
  pdfPage: number;
  /** 共用材料 */
  shared?: string;
  stem: string;
  options?: { label: string; text: string }[];
  code?: { lang: CodeBlock['lang']; lines: string[] };
  figure?: FigureSpec;
  table?: TableBlock;
  subQuestions: SubQuestion[];
  /** 本题小结：看见什么条件 → 采用什么步骤 → 最容易错在哪里 */
  summary: string;
  pitfalls: string[];
  unitLinks: string[];
  source: SourceInfo;
}

export interface PaperOverview {
  structure: string;
  pointDistribution: string;
  perQuestionOneLine: { questionId: string; line: string }[];
  easyLosses: string[];
  reviewRoute: string[];
}

/** An optional, separately downloadable commentary on an existing paper. */
export interface PaperGuide {
  title: string;
  file: string;
  filename: string;
  aliases?: string[];
  /** Map the original question or subquestion IDs to anchors in the Markdown. */
  anchors: Record<string, string>;
  /** Map unique Markdown block prefixes to destinations when the original handout has no subquestion IDs. */
  blockAnchors?: Record<string, string>;
  /** Optional labels for links to a specific diagram or worked step. */
  anchorLabels?: Record<string, string>;
  /** Additional diagrams or steps can return to a question that already has its own main link. */
  additionalOrigins?: Record<string, string>;
}

export interface Paper {
  paperId: string;
  /** 原卷名称（以卷面为准） */
  title: string;
  subtitle?: string;
  guide?: PaperGuide;
  sourceFile: string;
  pages: number;
  /** 可核实总分；无法核实时为 null */
  totalScore: number | null;
  dataStatus: 'complete' | 'partial' | 'recollection';
  /** 资料局限说明 */
  limitations: string[];
  overview: PaperOverview;
  questions: Question[];
  /** 题面缺失项清单 */
  gaps: string[];
  source: SourceInfo;
}

/* ------------------------------------------------------------------ */
/* 合并后的运行时单元                                                  */
/* ------------------------------------------------------------------ */

export interface ManifestUnit {
  unitId: string;
  parentId: string | null;
  bookNumber: string;
  title: string;
  chapter: number;
  sectionNumber: string;
  sortKey: number[];
  /** PDF 起始页（首个正文副本） */
  page: number;
  pages: number[];
  selfStarred: boolean;
  inheritedStarred: boolean;
  status: 'published' | 'excluded';
  hasContent: boolean;
}

export interface Unit extends ManifestUnit {
  content: UnitContent;
  guide?: import('./guides/types').UnitGuide;
  concepts?: Record<string, import('./guides/types').Concept>;
  labs: LabSpec[];
  exercises: Exercise[];
  cards: Card[];
  requires: string[];
  usedBy: string[];
  terms: Term[];
}
