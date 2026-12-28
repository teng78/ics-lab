import { Fragment, type ReactNode } from 'react';
import { marked, type MarkedToken, type Token, type Tokens } from 'marked';
import type { PaperGuide } from '../content/types';
import { GuideJump } from './PaperGuideNav';

export interface GuideSection { id: string; label: string }
export interface GuideDocument { content: ReactNode; sections: GuideSection[] }

// The only raw HTML used in the handout is a series of named destinations.
// Convert them to heading IDs and render the remaining tokens as React text/elements.
export function buildGuide(source: string, paperId: string, guide: PaperGuide): GuideDocument {
  const targets = new Map(Object.entries(guide.anchors).map(([id, anchor]) => [anchor, id]));
  const sections: GuideSection[] = [];
  const content: ReactNode[] = [];
  let anchors: string[] = [];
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
        const cells = (row: Tokens.TableCell[]) => row.map((cell, i) => {
          const style = { textAlign: cell.align ?? 'left' } as const;
          return cell.header ? <th key={i} scope="col" style={style}>{nodes(cell.tokens)}</th>
            : <td key={i} style={style}>{nodes(cell.tokens)}</td>;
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

  for (const block of blocks.slice(1) as MarkedToken[]) {
    if (block.type === 'space') continue;
    // Adjacent destinations such as q8 and cache share one paragraph in Markdown.
    const raw = block.raw.trim();
    if (/^(?:<a id="[\w-]+"><\/a>\s*)+$/.test(raw)) {
      for (const match of raw.matchAll(/id="([\w-]+)"/g)) anchors.push(match[1]);
      continue;
    }
    const key = content.length;
    if (block.type !== 'heading') {
      content.push(<Fragment key={key}>{render(block)}</Fragment>);
      continue;
    }
    const primary = anchors[0] ?? (block.text === '答案速查与跳转' ? 'answers' : 'section-' + key);
    if (block.depth === 2) {
      const label = block.text.split('　').slice(0, 2).join(' · ');
      sections.push({ id: primary, label });
    }
    const question = targets.get(primary);
    const Heading = block.depth === 2 ? 'h2' : 'h3';
    content.push(<div key={key} className={'pg-heading pg-heading--' + block.depth} id={'pg-' + primary}>
      {anchors.slice(1).map(id => <span key={id} id={'pg-' + id} className="pg-alias"/>)}
      <Heading>{nodes(block.tokens)}</Heading>
      {question && <a className="pg-origin" href={'#/papers/' + paperId + '?q=' + encodeURIComponent(question)}>查看原题</a>}
    </div>);
    anchors = [];
  }
  return { content, sections };
}
