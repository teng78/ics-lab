/* 内容复核 lint：抓结构闸门没覆盖的确定性问题（来源页码、图注、选项格式、答案口径、复习回链、禁用词等）。 */
import { loadAllUnits, manifest } from '../src/content';
import { loadAllPapers } from '../src/content/papers';
import { loadReview, reviewChapters } from '../src/content/reviews';
import type { Block, Card, Exercise, FigureInline, LabSpec, Paper, SourceInfo, Unit } from '../src/content/types';

const problems: string[] = [];
const hints: string[] = [];
const banned = ['考频', '必考', '押题'];

function P(m: string) {
  problems.push(m);
}
function H(m: string) {
  hints.push(m);
}

/* 递归扫描字符串里的禁用词（只作提示，需人工判断是不是「不写考频」这类否定句） */
function scanBanned(value: unknown, where: string, out: string[]): void {
  if (typeof value === 'string') {
    for (const w of banned) if (value.includes(w)) out.push(`${where}：出现「${w}」→ ${value.slice(0, 60)}`);
    if (value.includes('预测') && /(考试|真题|下次|考题|命题)/.test(value)) {
      out.push(`${where}：出现「预测」且语境像考试预测 → ${value.slice(0, 60)}`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => scanBanned(v, `${where}[${i}]`, out));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) scanBanned(v, `${where}.${k}`, out);
  }
}

function checkSource(src: SourceInfo | undefined, where: string, required: boolean): void {
  if (!src) {
    if (required) P(`${where}：缺少来源标注`);
    return;
  }
  if (src.tag === 'textbook' && typeof src.page !== 'number') P(`${where}：标了 textbook 但没有 page`);
}

function checkFigure(fig: FigureInline | undefined, where: string, needSource: boolean): void {
  if (!fig) return;
  if (!fig.alt || !fig.alt.trim()) P(`${where}：图缺少 alt`);
  if (!fig.caption || !fig.caption.trim()) P(`${where}：图缺少 caption`);
  if (!fig.svg && !fig.image) P(`${where}：图既没有 svg 也没有 image`);
  if (needSource) checkSource(fig.source, `${where}.source`, true);
}

function checkExercise(ex: Exercise, unitId: string): void {
  const where = `${unitId}/${ex.id}`;
  checkSource(ex.source, where, true);
  checkFigure(ex.figure, `${where}.figure`, true);

  const labels = (ex.options ?? []).map((o) => o.label);
  if (ex.kind === 'choice' || ex.kind === 'multi') {
    if (labels.length < 2) P(`${where}：${ex.kind} 题只有 ${labels.length} 个选项`);
    const dup = labels.filter((l, i) => labels.indexOf(l) !== i);
    if (dup.length) P(`${where}：选项 label 重复 ${dup.join(',')}`);
    const answers = (ex.answer ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    if (answers.length === 0) P(`${where}：${ex.kind} 题没有 answer`);
    for (const a of answers) if (labels.length && !labels.includes(a)) P(`${where}：answer「${a}」不在选项里（${labels.join('/')}）`);
    for (const a of ex.accepted ?? []) if (labels.length && !labels.includes(a)) P(`${where}：accepted「${a}」不在选项里`);
    if (ex.kind === 'choice' && answers.length > 1) P(`${where}：单选却给了多个答案 ${answers.join(',')}`);
    if (ex.kind === 'multi' && answers.length < 2) P(`${where}：多选题 answer 只有「${ex.answer ?? ''}」，判分按逗号分隔，需要写成 A,C 形式`);
  } else if (ex.kind === 'judge') {
    if (!ex.options && ex.answer !== 'true' && ex.answer !== 'false') {
      P(`${where}：判断题没有 options，answer 必须是 true/false，现在是「${ex.answer ?? '空'}」`);
    }
    if (ex.options && ex.answer && !labels.includes(ex.answer)) P(`${where}：判断题 answer「${ex.answer}」不在选项里`);
  } else if (ex.kind === 'numeric') {
    const accepted = ex.accepted ?? (ex.answer ? [ex.answer] : []);
    if (accepted.length === 0) P(`${where}：数值题既没有 answer 也没有 accepted，任何作答都会被判错`);
  }

  if (ex.replay) {
    if (!Number.isInteger(ex.replay.step) || ex.replay.step < 0) P(`${where}：replay.step 不是非负整数（${ex.replay.step}）`);
  }
}

function checkCard(card: Card, unitId: string): void {
  const where = `${unitId}/${card.id}`;
  if (!card.front.trim()) P(`${where}：卡片 front 为空`);
  if (!card.back.trim()) P(`${where}：卡片 back 为空`);
  if (!card.oneLine.trim()) P(`${where}：卡片 oneLine 为空`);
  checkSource(card.source, where, false);
}

function checkLab(lab: LabSpec, unitId: string): void {
  const where = `${unitId}/${lab.id}`;
  checkSource(lab.source, where, true);
  if (!lab.title.trim()) P(`${where}：实验没有标题`);
  if (!lab.params || typeof lab.params !== 'object' || Array.isArray(lab.params)) P(`${where}：params 不是对象`);
  if (Object.keys(lab.params ?? {}).length === 0) P(`${where}：params 是空对象`);
}

function checkBlock(b: Block, unitId: string): void {
  const where = `${unitId}/${b.kind}`;
  switch (b.kind) {
    case 'p':
    case 'list':
    case 'formula':
    case 'code':
    case 'table':
    case 'callout':
      checkSource(b.source, where, false);
      if (b.kind === 'table') {
        const width = b.head.length;
        b.rows.forEach((row, i) => {
          if (row.length !== width) P(`${where}：表格第 ${i + 1} 行有 ${row.length} 列，表头 ${width} 列`);
        });
      }
      if (b.kind === 'formula' && !b.tex.trim()) P(`${where}：公式为空`);
      break;
    case 'figure':
      checkFigure(b, `${unitId}/figure ${b.id}`, true);
      break;
    case 'definition':
      checkSource(b.source, `${unitId}/definition ${b.id}`, true);
      checkFigure(b.figure, `${unitId}/definition ${b.id}.figure`, false);
      if (!b.text.trim()) P(`${unitId}/definition ${b.id}：正文为空`);
      break;
    case 'theorem':
      checkSource(b.source, `${unitId}/theorem ${b.id}`, true);
      checkFigure(b.figure, `${unitId}/theorem ${b.id}.figure`, false);
      if (b.proof.length === 0) P(`${unitId}/theorem ${b.id}：没有证明步骤`);
      b.proof.forEach((s, i) => {
        if (!s.text.trim()) P(`${unitId}/theorem ${b.id}：证明第 ${i + 1} 步为空`);
      });
      break;
    case 'algorithm':
      checkSource(b.source, `${unitId}/algorithm ${b.id}`, true);
      if (b.pseudocode.length === 0) P(`${unitId}/algorithm ${b.id}：没有伪代码`);
      if (b.python.length === 0) P(`${unitId}/algorithm ${b.id}：没有 Python 实现`);
      break;
    case 'example':
      checkSource(b.source, `${unitId}/example ${b.id}`, true);
      checkFigure(b.figure, `${unitId}/example ${b.id}.figure`, false);
      if (!b.text.trim()) P(`${unitId}/example ${b.id}：正文为空`);
      break;
    case 'examFocus':
      checkSource(b.source, `${unitId}/examFocus ${b.title}`, true);
      if (b.pitfalls.length === 0) H(`${unitId}/examFocus ${b.title}：没有 pitfalls`);
      break;
    case 'lab':
      checkLab(b.lab, unitId);
      break;
    case 'exercise':
      checkExercise(b.exercise, unitId);
      break;
    case 'cards':
      b.cards.forEach((c) => checkCard(c, unitId));
      break;
    case 'errata':
      b.items.forEach((it) => {
        if (it.status === 'verified' && !it.printed.trim()) P(`${unitId}/errata ${it.id}：status=verified 但 printed 为空`);
      });
      break;
    default:
      break;
  }
}

function checkUnit(unit: Unit): void {
  checkSource(unit.content.source, `${unit.unitId}.source`, true);
  if (!unit.content.opening.trim()) P(`${unit.unitId}：开场为空`);
  for (const b of unit.content.blocks) checkBlock(b, unit.unitId);

  const ids = new Set<string>();
  for (const b of unit.content.blocks) {
    const id = (b as { id?: string }).id;
    if (!id) continue;
    if (ids.has(id)) P(`${unit.unitId}：block id 重复 ${id}`);
    ids.add(id);
  }

  const bannedHits: string[] = [];
  scanBanned(unit.content, unit.unitId, bannedHits);
  bannedHits.forEach((h) => H(h));
}

function checkPaper(paper: Paper): void {
  const label = `试卷 ${paper.paperId}`;
  const recollection = paper.dataStatus === 'recollection';
  checkSource(paper.source, label, true);
  if (paper.pages <= 0 && !recollection) P(`${label}：pages = ${paper.pages}`);
  if (paper.dataStatus === 'recollection' && paper.gaps.length === 0) P(`${label}：dataStatus=recollection 但 gaps 为空`);
  if (paper.dataStatus !== 'complete' && paper.limitations.length === 0) P(`${label}：dataStatus=${paper.dataStatus} 但没有 limitations`);

  const allSubIds = new Set<string>();
  for (const q of paper.questions) {
    allSubIds.add(q.questionId);
    for (const s of q.subQuestions) {
      allSubIds.add(s.subId);
      allSubIds.add(s.originalNumber);
    }
  }

  const numbers = new Set<string>();
  let scoreSum = 0;
  let scoreComplete = true;

  for (const q of paper.questions) {
    const where = `${label}/${q.questionId}`;
    checkSource(q.source, where, true);
    if (!recollection && numbers.has(q.originalNumber)) P(`${where}：originalNumber「${q.originalNumber}」重复`);
    numbers.add(q.originalNumber);
    if (paper.pages > 0 && (q.pdfPage < 1 || q.pdfPage > paper.pages)) P(`${where}：pdfPage ${q.pdfPage} 超出 1..${paper.pages}`);
    if (!q.stem.trim()) P(`${where}：题干为空`);
    if (!q.summary.trim()) P(`${where}：缺少本题小结`);
    if (q.pitfalls.length === 0) H(`${where}：没有 pitfalls`);
    const subPrompts = q.subQuestions.map((s) => s.prompt).join('\n');
    const optionsInPrompts = /A[.、．]\s*\S/.test(subPrompts);
    if (!recollection && q.kind === 'choice' && (!q.options || q.options.length < 2) && !optionsInPrompts) {
      P(`${where}：选择题既没有 options，小问 prompt 里也没有 A. 选项`);
    }
    const labels = (q.options ?? []).map((o) => o.label);
    const dup = labels.filter((l, i) => labels.indexOf(l) !== i);
    if (dup.length) P(`${where}：选项 label 重复 ${dup.join(',')}`);
    checkFigure(q.figure, `${where}.figure`, true);
    if (q.table) {
      const width = q.table.head.length;
      q.table.rows.forEach((row, i) => {
        if (row.length !== width) P(`${where}：表格第 ${i + 1} 行 ${row.length} 列，表头 ${width} 列`);
      });
    }
    if (typeof q.score === 'number') scoreSum += q.score;
    else scoreComplete = false;

    for (const s of q.subQuestions) {
      const sw = `${where}/${s.subId}`;
      if (!s.prompt.trim()) P(`${sw}：小问题干为空`);
      if (s.analysis.length === 0) P(`${sw}：没有推导步骤`);
      if (!s.answer.value.trim()) P(`${sw}：没有答案`);
      if (s.answer.status === '随卷参考答案' && !(s.answer.origin ?? '').trim()) P(`${sw}：status=随卷参考答案 但没有 origin`);
      if (s.answer.status === '独立推导' && !(s.answer.origin ?? '').trim()) H(`${sw}：status=独立推导 但没有写推导依据`);
      if (s.commonErrors.length === 0) H(`${sw}：没有 commonErrors`);
      if (s.points.length === 0) P(`${sw}：没有考点映射`);
      if (s.dependsOn) {
        /* dependsOn 只用于展示（PaperDetailPage 直接渲染文本），允许带括号注释与跨题引用 */
        const hit = [...allSubIds].some((id) => s.dependsOn!.includes(id));
        if (!hit) P(`${sw}：dependsOn「${s.dependsOn}」在本卷找不到对应题目或小问`);
      }
    }
  }

  if (scoreComplete && paper.totalScore !== null && scoreSum !== paper.totalScore) {
    P(`${label}：题目分值合计 ${scoreSum} 与 totalScore ${paper.totalScore} 不一致`);
  }

  const bannedHits: string[] = [];
  scanBanned(paper, label, bannedHits);
  bannedHits.forEach((h) => H(h));
}

async function main(): Promise<void> {
  const units = await loadAllUnits();
  const papers = await loadAllPapers();

  for (const u of units) checkUnit(u);
  for (const p of papers) checkPaper(p);

  const paperIndex = new Map<string, Set<string>>();
  for (const paper of papers) {
    const targets = new Set<string>();
    for (const q of paper.questions) {
      targets.add(q.questionId);
      for (const s of q.subQuestions) targets.add(s.subId);
    }
    paperIndex.set(paper.paperId, targets);
  }

  for (const chapter of reviewChapters) {
    const review = await loadReview(chapter);
    if (!review) continue;
    const label = `章末复习 ch${chapter}`;
    checkSource(review.source, label, true);
    if (!review.title.trim()) P(`${label}：标题为空`);
    for (const b of review.blocks) {
      if (b.kind === 'examFocus') {
        for (const ref of b.refs) {
          const paperId = ref.split('-Q')[0];
          const targets = paperIndex.get(paperId);
          if (!targets) P(`${label}：真题回链 ${ref} 指向不存在的试卷`);
          else if (!targets.has(ref)) P(`${label}：真题回链 ${ref} 在试卷里找不到`);
        }
      }
      if (b.kind === 'figure') checkFigure(b, `${label}/figure ${b.id}`, true);
    }
    const bannedHits: string[] = [];
    scanBanned(review, label, bannedHits);
    bannedHits.forEach((h) => H(h));
  }

  console.log('=== 内容 lint ===');
  console.log(`单元 ${units.length} · 试卷 ${papers.length} · 复习 ${reviewChapters.length}`);
  console.log(`问题 ${problems.length} · 提示 ${hints.length}`);
  for (const line of problems) console.log(`  ✗ ${line}`);
  for (const line of hints) console.log(`  ! ${line}`);
  if (problems.length > 0) process.exitCode = 1;
  void manifest;
}

void main();
