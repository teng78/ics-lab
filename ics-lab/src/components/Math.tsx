import katex from 'katex';
import { splitMathSegments } from '../core/math/segments';

export interface TexResult {
  html: string;
  error: string | null;
}

export function renderTex(tex: string, displayMode: boolean): TexResult {
  try {
    return {
      html: katex.renderToString(tex, { displayMode, throwOnError: true, strict: 'ignore' }),
      error: null,
    };
  } catch (error) {
    return { html: '', error: error instanceof Error ? error.message : String(error) };
  }
}

export function MathBlock({ tex, label }: { tex: string; label?: string }) {
  const { html, error } = renderTex(tex, true);
  if (error) {
    return (
      <div className="math math--error" role="alert">
        公式无法渲染：{error}
        <pre>{tex}</pre>
      </div>
    );
  }
  return (
    <div className="math math--block">
      <span dangerouslySetInnerHTML={{ __html: html }} />
      {label && <span className="math__label">{label}</span>}
    </div>
  );
}

/** 把含 $...$ / $$...$$ 的文本渲染成正文 + 公式 */
export function RichText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let key = 0;
  for (const segment of splitMathSegments(text)) {
    if (segment.kind === 'text') {
      parts.push(<span key={`t-${key++}`}>{segment.value}</span>);
      continue;
    }
    const { html, error } = renderTex(segment.value, segment.display);
    if (error) {
      parts.push(
        <code key={`e-${key++}`} className="math math--inline-error" title={error}>
          {segment.value}
        </code>,
      );
    } else {
      parts.push(<span key={`m-${key++}`} dangerouslySetInnerHTML={{ __html: html }} />);
    }
  }
  return <>{parts}</>;
}
