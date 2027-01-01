import { Fragment, type ReactNode } from 'react';
import { marked, type MarkedToken, type Token, type Tokens } from 'marked';
import type { PaperGuide } from '../content/types';
import { GuideJump } from './PaperGuideNav';
import { PaperExampleLink } from './PaperGuideLinks';

export interface GuideSection { id: string; label: string }
export interface GuideDocument { content: ReactNode; sections: GuideSection[] }

// Keep shared links stable for section headings without an explicit Markdown anchor.
const sectionIds = new Map([['答案速查与跳转', 'answers'], ['逐题详解', 'solutions']]);

// Interpret named destinations and a fixed table-header hint. Never inject raw HTML.
export function buildGuide(source: string, paperId: string, guide: PaperGuide): GuideDocument {
  const targets = new Map(Object.entries(guide.additionalOrigins ?? {}));
  for (const [id, anchor] of Object.entries(guide.anchors)) targets.set(anchor, id);
  const sections: GuideSection[] = [];
  const content: ReactNode[] = [];
  let anchors: string[] = [];
  const blockAnchors = Object.entries(guide.blockAnchors ?? {});
  const blocks = marked.lexer(source);
  if (blocks[0]?.type !== 'heading' || blocks[0].depth !== 1 || blocks[0].text !== guide.title) {
    throw new Error('精讲标题与试卷不符');
  }

  function nodes(tokens: Token[]): ReactNode {
    return tokens.map((token, i) => <Fragment key={i}>{render(token as MarkedToken)}</Fragment>);
  }

  function render(token: MarkedToken): ReactNode {
    switch (token.type) {
      case 'space': return null;
      case 'text': return token.tokens ? nodes(token.tokens) : token.text;
      case 'escape': return token.text;
      case 'paragraph': return <p>{nodes(token.tokens)}</p>;
      case 'strong': return <strong>{nodes(token.tokens)}</strong>;
      case 'em': return <em>{nodes(token.tokens)}</em>;
      case 'del': return <del>{nodes(token.tokens)}</del>;
      case 'br': return <br/>;
      case 'hr': return <hr/>;
      case 'codespan': return <code>{token.text}</code>;
      case 'code': return <pre tabIndex={0}><code>{token.text}</code></pre>;
      case 'blockquote': return <blockquote>{nodes(token.tokens)}</blockquote>;
      case 'list': {
        const items = token.items.map((item, i) => <li key={i}>{nodes(item.tokens)}</li>);
        return token.ordered ? <ol start={token.start || 1}>{items}</ol> : <ul>{items}</ul>;
      }
      case 'table': {
        // Keep the short columns requested by the handout. Only the label becomes text.
        const nowrap = token.header.map(cell => /^<span style="white-space:nowrap">([^<>]+)<\/span>$/.exec(cell.text)?.[1]);
        const cells = (row: Tokens.TableCell[]) => row.map((cell, i) => {
          const style = { textAlign: cell.align ?? 'left' } as const;
          const className = nowrap[i] ? 'pg-nowrap' : undefined;
          return cell.header ? <th key={i} className={className} scope="col" style={style}>{nowrap[i] ?? nodes(cell.tokens)}</th>
            : <td key={i} className={className} style={style}>{nodes(cell.tokens)}</td>;
        });
        return <div className="table-scroll">
          <table className={token.header.length > 8 ? 'table pg-compact' : 'table'}>
            <thead><tr>{cells(token.header)}</tr></thead>
            <tbody>{token.rows.map((row, i) => <tr key={i}>{cells(row)}</tr>)}</tbody>
          </table>
        </div>;
      }
      case 'link':
        if (/^#[\w-]+$/.test(token.href)) {
          return <GuideJump paperId={paperId} anchor={token.href.slice(1)}>{nodes(token.tokens)}</GuideJump>;
        }
        if (/^https:\/\//i.test(token.href)) {
          return <a href={token.href} target="_blank" rel="noopener noreferrer">{nodes(token.tokens)}</a>;
        }
        return nodes(token.tokens);
      default: return token.raw;
    }
  }

  function addHeading(primary: string, depth: number, title: ReactNode) {
    const question = targets.get(primary);
    const Heading = depth === 2 ? 'h2' : depth === 3 ? 'h3' : 'h4';
    content.push(<div key={content.length} className={'pg-heading pg-heading--' + depth} id={'pg-' + primary}>
      {anchors.slice(1).map(id => <span key={id} id={'pg-' + id} className="pg-alias"/>)}
      <Heading>{title}</Heading>
      {question && <a className="pg-origin" href={'#/papers/' + paperId + '?q=' + encodeURIComponent(question)}>查看原题</a>}
      {question && <PaperExampleLink id={question}/>}
    </div>);
    anchors = [];
  }

  for (const block of blocks.slice(1) as MarkedToken[]) {
    if (block.type === 'space') continue;
    // Adjacent destinations such as q8 and cache share one paragraph in Markdown.
    const raw = block.raw.trim();
    if (/^(?:<a id="[\w-]+"><\/a>\s*)+$/.test(raw)) {
      for (const match of raw.matchAll(/id="([\w-]+)"/g)) anchors.push(match[1]);
      continue;
    }
    // Keep the downloadable handout unchanged. Explicit destinations take precedence.
    if (!anchors.length && blockAnchors.length) {
      const step = blockAnchors.find(([prefix]) => raw.startsWith(prefix));
      if (step) {
        if (block.type === 'heading') anchors.push(step[1]);
        else addHeading(step[1], 3, guide.anchorLabels?.[step[1]] ?? '解题步骤');
      }
    }
    if (block.type !== 'heading') {
      // A diagram or answer table may have its own destination without a Markdown heading.
      if (anchors.length && (block.type === 'code' || block.type === 'table')) {
        addHeading(anchors[0], 3, guide.anchorLabels?.[anchors[0]] ?? (block.type === 'code' ? '图解' : '表格'));
      }
      content.push(<Fragment key={content.length}>{render(block)}</Fragment>);
      continue;
    }
    const primary = anchors[0] ?? sectionIds.get(block.text) ?? 'section-' + content.length;
    if (block.depth === 2) {
      const label = block.text.split('　').slice(0, 2).join(' · ').replace(/ \d+ 分(?:另有附加 \d+ 分)?$/, '');
      sections.push({ id: primary, label });
    }
    addHeading(primary, block.depth, nodes(block.tokens));
  }
  return { content, sections };
}
