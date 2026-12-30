import { blockAnchor, blockNames } from './anchors';
import { featuredExamples } from './examples';
import { guideId, guideText } from './guides';
import { sheets, findSheetLines, normalizeSheetText } from './sheets';
import { appendices, appendixHref, findCommands } from './appendices';
import { paperGuideHref } from './papers';
/**
 * 全文搜索：把 block / 题目 / 卡片 / 试卷题干拍平成可检索文本。
 * 纯函数，页面只负责展示命中结果。
 */

import type { Block, Card, Exercise, Paper, Unit } from './types';

export interface SearchHit {
  kind: 'unit' | 'block' | 'concept' | 'exercise' | 'card' | 'term' | 'paper' | 'question' | 'example' | 'sheet';
  title: string;
  href: string;
  snippet: string;
}

export function blockText(block: Block): string {
  switch (block.kind) {
    case 'p':
      return block.text;
    case 'list':
      return block.items.join(' ');
    case 'heading':
      return block.text;
    case 'formula':
      return [block.label ?? '', block.tex].join(' ');
    case 'code':
      return [block.caption ?? '', block.lines.join(' ')].join(' ');
    case 'table':
      return [block.caption ?? '', block.head.join(' '), block.rows.map((r) => r.join(' ')).join(' '), block.note ?? ''].join(' ');
    case 'callout':
      return [block.title, block.text ?? '', (block.items ?? []).join(' ')].join(' ');
    case 'definition':
      return [block.label, block.text, block.counterexample ?? ''].join(' ');
    case 'theorem':
      return [
        block.label,
        block.problem,
        block.statement,
        block.idea,
        block.proof.map((s) => `${s.text} ${s.basis ?? ''}`).join(' '),
        block.necessity ?? '',
        block.logicalForm ?? '',
      ].join(' ');
    case 'algorithm':
      return [
        block.label,
        block.input,
        block.output,
        block.preconditions.join(' '),
        block.invariant ?? '',
        block.pseudocode.join(' '),
        block.correctness,
        block.complexity,
        block.storage,
        block.python.join(' '),
      ].join(' ');
    case 'example':
      return [block.label ?? '', block.text, (block.steps ?? []).join(' '), (block.marks ?? []).join(' ')].join(' ');
    case 'errata':
      return block.items.map((i) => `${i.location} ${i.printed} ${i.corrected}`).join(' ');
    case 'examFocus':
      return [
        block.title,
        block.items.join(' '),
        (block.intermediates ?? []).join(' '),
        block.pitfalls.join(' '),
        (block.verify ?? []).join(' '),
      ].join(' ');
    case 'lab':
      return [block.lab.title, block.lab.question, (block.lab.tasks ?? []).join(' '), (block.lab.notes ?? []).join(' ')].join(' ');
    case 'exercise':
      return exerciseText(block.exercise);
    case 'cards':
      return block.cards.map(cardText).join(' ');
    case 'cheatsheet':
      return block.rows.map((r) => [r.item, r.condition, r.algorithm ?? '', r.complexity ?? '', r.pitfall].join(' ')).join(' ');
    default:
      return '';
  }
}

export function exerciseText(exercise: Exercise): string {
  return [
    exercise.prompt,
    (exercise.options ?? []).map((o) => `${o.label} ${o.text}`).join(' '),
    exercise.hints.join(' '),
    exercise.solution.join(' '),
    (exercise.selfCheck ?? []).join(' '),
  ].join(' ');
}

export function cardText(card: Card): string {
  return [card.front, card.back, card.oneLine, (card.tags ?? []).join(' ')].join(' ');
}

function snippet(text: string, needle: string): string {
  const idx = text.toLowerCase().indexOf(needle.toLowerCase());
  if (idx < 0) return text.slice(0, 80);
  const start = Math.max(0, idx - 30);
  return `${start > 0 ? '…' : ''}${text.slice(start, start + 90)}${start + 90 < text.length ? '…' : ''}`;
}

function hit(kind: SearchHit['kind'], title: string, href: string, text: string, needle: string): SearchHit {
  return { kind, title, href, snippet: snippet(text, needle) };
}

export function searchSheets(needle: string): SearchHit[] {
  const q = normalizeSheetText(needle);
  if (!q) return [];
  const pdfHits = sheets.flatMap(sheet => {
    const info = [sheet.filename, sheet.title + '速查表', sheet.description, sheet.format].join(' ');
    const [line] = findSheetLines(sheet, needle);
    if (!line && !normalizeSheetText(info).includes(q)) return [];
    const href = sheet.href + (line ? '?q=' + encodeURIComponent(needle.trim()) : '');
    const text = line ? line.text + ' · ' + sheet.description : sheet.description;
    return [hit('sheet', sheet.title + '速查表', href, text, needle)];
  });
  return pdfHits.concat(appendices.flatMap(a=>{
    const [row]=findCommands(a,needle);
    const name=a.label+' '+a.title+'速查表';
    const inTitle=normalizeSheetText(name).includes(q);
    if(!row&&!inTitle)return [];
    const link=appendixHref(a.id)+(inTitle?'':'?q='+encodeURIComponent(needle.trim()));
    return [hit('sheet',a.label+' · 命令速查',link,inTitle?a.lead:row.join(' '),needle)];
  }));
}

export function searchExamples(needle: string): SearchHit[] {
  const q = needle.trim().toLowerCase().replace(/\s+/g, '');
  if (!q) return [];
  return featuredExamples.flatMap(example => {
    const source = example.textbook?.label ?? (example.exercise === null ? '原创例题' : `第 ${example.exercise} 题`);
    const title = (example.paper?.label ?? `第 ${example.chapter} 章${source}`) + ' · ' + example.title;
    const summary = example.question + (/[？。]$/.test(example.question) ? '' : '。') + example.description;
    const sections = example.sections.concat(example.shortcuts ?? []);
    const entries = sections.map(s => s.title + ' ' + s.hint);
    const aliases = sections.flatMap(s => s.aliases ?? []);
    const fields = ['例题精选', title, summary, ...example.keywords, ...entries, ...aliases];
    if (!fields.some(text => text.toLowerCase().replace(/\s+/g, '').includes(q))) return [];
    const section = sections.find(s => s.title.toLowerCase().replace(/\s+/g, '').includes(q)
      || s.aliases?.some(alias => alias.toLowerCase().replace(/\s+/g, '') === q));
    const detail = section ? `${section.title} · ${section.hint}` : summary;
    return [hit('example', title, example.href + (section ? '#' + section.id : ''), detail, q)];
  });
}

export function searchUnits(units: Unit[], needle: string): SearchHit[] {
  const q = needle.trim();
  if (!q) return [];
  const lower = q.toLowerCase();
  const hits: SearchHit[] = [];
  for (const unit of units) {
    const href = `#/unit/${unit.unitId}`;
    const head = `${unit.bookNumber} ${unit.title}`;
    for (const [id, concept] of Object.entries(unit.concepts ?? {})) {
      const text = [concept.label, concept.brief, concept.ask, concept.why].join(' ');
      if (text.toLowerCase().includes(lower)) {
        hits.push(hit('concept', `${head} · ${concept.label}`,
          `#/chapter/${unit.chapter}?a=summary&entry=${encodeURIComponent(unit.unitId + '/' + id)}`, text, q));
      }
    }
    if (head.toLowerCase().includes(lower)) hits.push(hit('unit', head, href, unit.content.opening, q));
    if (unit.content.opening.toLowerCase().includes(lower)) {
      hits.push(hit('unit', `${head} · 开场`, href, unit.content.opening, q));
    }
    if (unit.guide) {
      const text = guideText(unit.guide);
      if (text.toLowerCase().includes(lower)) {
        hits.push(hit('block', `${head} · 类比与速记`, href + '?a=' + guideId, text, q));
      }
    }
    for (const [index, block] of unit.content.blocks.entries()) {
      if (block.kind === 'exercise' || block.kind === 'cards') continue;
      const text = blockText(block);
      if (text.toLowerCase().includes(lower)) {
        const label =
          block.kind === 'definition' || block.kind === 'theorem' || block.kind === 'algorithm' || block.kind === 'example'
            ? block.label
            : block.kind === 'callout' ? block.title : blockNames[block.kind];
        hits.push(hit('block', `${head} · ${label ?? blockNames[block.kind]}`, href + '?a=' + encodeURIComponent(blockAnchor(block,index)), text, q));
      }
    }
    for (const [i, exercise] of unit.exercises.entries()) {
      const text = exerciseText(exercise);
      if (text.toLowerCase().includes(lower)) {
        hits.push(hit('exercise', `${head} · 练习 ${i+1}`, `${href}?a=${encodeURIComponent(exercise.id)}`, text, q));
      }
    }
    for (const [i, card] of unit.cards.entries()) {
      const text = cardText(card);
      if (text.toLowerCase().includes(lower)) {
        hits.push(hit('card', `${head} · 复习卡 ${i+1}`, href + '?a=' + encodeURIComponent(card.id), text, q));
      }
    }
    for (const term of unit.terms) {
      const text = [term.zh, term.en ?? '', (term.aliases ?? []).join(' ')].join(' ');
      if (text.toLowerCase().includes(lower)) {
        hits.push(hit('term', `${head} · 术语`, href, text, q));
      }
    }
  }
  return hits;
}

export function searchPapers(papers: Paper[], needle: string): SearchHit[] {
  const q = needle.trim();
  if (!q) return [];
  const lower = q.toLowerCase();
  const normalized = normalizeSheetText(q);
  const hits: SearchHit[] = [];
  for (const paper of papers) {
    const href = `#/papers/${paper.paperId}`;
    if (paper.guide) {
      const { title, filename, aliases = [] } = paper.guide;
      if (normalized && [title, filename, ...aliases, 'Markdown'].some(term => normalizeSheetText(term).includes(normalized))) {
        hits.push(hit('paper', title, paperGuideHref(paper.paperId),
          '在线阅读逐题精讲，按题号查看推导和答案，或下载 Markdown 原文。', q));
      }
    }
    if (paper.title.toLowerCase().includes(lower)) {
      hits.push(hit('paper', paper.title, href, paper.overview.structure, q));
    }
    for (const question of paper.questions) {
      const text = [
        question.stem,
        question.shared ?? '',
        (question.options ?? []).map((o) => o.text).join(' '),
        question.summary,
        question.pitfalls.join(' '),
      ].join(' ');
      if (text.toLowerCase().includes(lower)) {
        hits.push(
          hit('question', `${paper.title} · 第 ${question.originalNumber} 题`, `${href}?q=${encodeURIComponent(question.questionId)}`, text, q),
        );
      }
      for (const sub of question.subQuestions) {
        const subText = [
          sub.prompt,
          sub.analysis.map((a) => `${a.title} ${a.method} ${a.substitution ?? ''} ${a.result ?? ''}`).join(' '),
          sub.answer.value,
          sub.commonErrors.join(' '),
        ].join(' ');
        if (subText.toLowerCase().includes(lower)) {
          hits.push(
            hit('question', `${paper.title} · ${sub.originalNumber}`, `${href}?q=${encodeURIComponent(sub.subId)}`, subText, q),
          );
        }
      }
    }
  }
  return hits;
}
