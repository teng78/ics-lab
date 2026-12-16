/**
 * 公式切分：RichText 与 scripts/katex-check.ts 共用，保证渲染与闸门规则完全一致。
 *
 * AT&T 汇编的立即数写成 `$20`，同一句话里出现两个 `$` 会被朴素正则误判成一段行内公式，
 * 中间文字会以 LaTeX 注释（%）的形式在页面上整段消失。候选含 CJK、未转义 %、反引号
 * 或结尾空白时按字面文本处理；块级 `$$...$$` 不受此保护（汇编里不会出现 `$$`）。
 */

export interface MathSegment {
  kind: 'text' | 'math';
  value: string;
  display: boolean;
}

const CJK_RE = /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/;

export function looksLikeMath(tex: string): boolean {
  if (tex.trim() === '') return false;
  if (CJK_RE.test(tex)) return false;
  if (/(^|[^\\])%/.test(tex)) return false;
  if (tex.includes('`')) return false;
  if (/\s$/.test(tex)) return false;
  return true;
}

export function splitMathSegments(text: string): MathSegment[] {
  const out: MathSegment[] = [];
  let buffer = '';
  let i = 0;

  const flush = (): void => {
    if (buffer !== '') {
      out.push({ kind: 'text', value: buffer, display: false });
      buffer = '';
    }
  };

  while (i < text.length) {
    if (text[i] !== '$') {
      buffer += text[i];
      i += 1;
      continue;
    }

    if (text[i + 1] === '$') {
      const end = text.indexOf('$$', i + 2);
      if (end > i + 2) {
        flush();
        out.push({ kind: 'math', value: text.slice(i + 2, end), display: true });
        i = end + 2;
        continue;
      }
      buffer += '$';
      i += 1;
      continue;
    }

    let j = i + 1;
    while (j < text.length && text[j] !== '$' && text[j] !== '\n') j += 1;
    if (j < text.length && text[j] === '$' && looksLikeMath(text.slice(i + 1, j))) {
      flush();
      out.push({ kind: 'math', value: text.slice(i + 1, j), display: false });
      i = j + 1;
      continue;
    }

    buffer += '$';
    i += 1;
  }

  flush();
  return out;
}
