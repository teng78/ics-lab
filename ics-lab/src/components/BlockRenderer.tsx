import { blockAnchor } from '../content/anchors';
import { Fragment, useState, type ReactNode } from 'react';
import type { Block, FigureInline } from '../content/types';
import { LabHost } from '../labs/LabHost';
import { CardsView } from './CardsView';
import { ExerciseView } from './ExerciseView';
import { MathBlock, RichText } from './Math';
import { SourceBadge } from './SourceBadge';
import { DemoButton, ExampleLinks } from './ConceptDemo';
import type { Unit } from '../content';

export interface BlockRendererProps {
  blocks: Block[];
  unitId: string;
  afterFocus?: ReactNode;
  demoUnit?: Unit;
  expandFocus?: boolean;
  /** 从错题本重放实验时传入 */
  replay?: { labId: string; step: number; init?: Record<string, unknown> };
}

export function Figure({ figure }: { figure: FigureInline }) {
  return (
    <figure className="figure" id={figure.id}>
      {figure.svg ? (
        <svg
          viewBox={figure.viewBox ?? '0 0 400 240'}
          role="img"
          aria-label={figure.alt}
          dangerouslySetInnerHTML={{ __html: figure.svg }}
        />
      ) : figure.image ? (
        <img src={figure.image} alt={figure.alt} />
      ) : (
        <p className="figure__missing">图未重绘：{figure.alt}</p>
      )}
      <figcaption>
        {figure.caption} {figure.source && <SourceBadge source={figure.source} />}
      </figcaption>
    </figure>
  );
}

function CodeLines({ lines, lang }: { lines: string[]; lang: string }) {
  return (
    <pre className={`code code--${lang}`}>
      <code>
        {lines.map((line, i) => (
          <span className="code__line" key={`${i}-${line}`}>
            <span className="code__no">{i + 1}</span>
            <span className="code__text">{line || ' '}</span>
          </span>
        ))}
      </code>
    </pre>
  );
}

function paperHref(ref: string): string {
  const paperId = ref.split('-Q')[0];
  return `#/papers/${paperId}?q=${encodeURIComponent(ref)}`;
}

function FocusItems({ items, expanded }: { items: string[]; expanded: boolean }) {
  const [open, setOpen] = useState(expanded);
  return <>
    <ul className={open ? '' : 'focus-preview'} id="focus-items">
      {items.map((item, i) => <li key={i}><RichText text={item}/></li>)}
    </ul>
    <button type="button" className="focus-toggle" aria-controls="focus-items" aria-expanded={open}
      onClick={() => setOpen(!open)}>
      {open ? '收起详细考点' : `展开其余 ${items.length - 2} 条考点`}
    </button>
  </>;
}

export function BlockRenderer({ blocks, unitId, replay, afterFocus, demoUnit, expandFocus = false }: BlockRendererProps) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.kind}-${index}`;
        const anchor = blockAnchor(block, index);
        switch (block.kind) {
          case 'p':
            return (
              <p key={key} id={anchor} className="reading-paragraph">
                <RichText text={block.text} /> <SourceBadge source={block.source} />
              </p>
            );
          case 'list': {
            const List = block.ordered ? 'ol' : 'ul';
            return (
              <List key={key} id={anchor}>
                {block.items.map((item) => (
                  <li key={item}>
                    <RichText text={item} />
                  </li>
                ))}
                {block.source && (
                  <li className="list__source">
                    <SourceBadge source={block.source} />
                  </li>
                )}
              </List>
            );
          }
          case 'heading': {
            const Tag = block.level === 3 ? 'h3' : 'h4';
            return (
              <Tag key={key} id={anchor}>
                {block.text}
              </Tag>
            );
          }
          case 'formula':
            return (
              <div key={key} id={anchor}>
                <MathBlock tex={block.tex} label={block.label} />
                <SourceBadge source={block.source} />
                {demoUnit && <DemoButton unit={demoUnit} text="本节实验"/>}
              </div>
            );
          case 'code':
            return (
              <div key={key} id={anchor} className="code-block">
                {block.caption && <p className="code-block__caption">{block.caption}</p>}
                <CodeLines lines={block.lines} lang={block.lang} />
                {block.note && <p className="table__note">{block.note}</p>}
                <SourceBadge source={block.source} />
              </div>
            );
          case 'table':
            return (
              <div key={key} id={anchor} className="table-scroll">
                <table className="table">
                  {block.caption && <caption>{block.caption}</caption>}
                  <thead>
                    <tr>
                      {block.head.map((h) => (
                        <th key={h} scope="col">
                          <RichText text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={`${key}-r${r}`}>
                        {row.map((cell, c) => (
                          <td key={`${key}-r${r}-c${c}`}>
                            <RichText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {block.note && <p className="table__note">{block.note}</p>}
                <SourceBadge source={block.source} />
              </div>
            );
          case 'figure':
            return <Figure key={key} figure={block} />;
          case 'callout':
            return (
              <Fragment key={key}>
                <aside id={anchor} className={`callout callout--${block.tone}`}>
                  <p className="callout__title">{block.title}</p>
                  {block.text && <p><RichText text={block.text} /></p>}
                  {block.items && (index === 0 && afterFocus && block.items.length > 4
                    ? <FocusItems key={String(expandFocus)} items={block.items} expanded={expandFocus}/>
                    : <ul>{block.items.map((item) => (
                        <li key={item}><RichText text={item} /></li>
                      ))}</ul>
                  )}
                  <SourceBadge source={block.source} />
                </aside>
                {index === 0 && afterFocus}
              </Fragment>
            );
          case 'definition':
            return (
              <section key={key} className="block block--definition" id={block.id}>
                <h4>
                  {block.label}
                  <SourceBadge source={block.source} />
                  {demoUnit && <DemoButton unit={demoUnit} definition={block.id}/>}
                </h4>
                <p>
                  <RichText text={block.text} />
                </p>
                {block.counterexample && (
                  <p className="block__counter">
                    反例：<RichText text={block.counterexample} />
                  </p>
                )}
                {block.requires && block.requires.length > 0 && (
                  <p className="block__requires">前置：{block.requires.join('、')}</p>
                )}
                {block.figure && <Figure figure={block.figure} />}
              </section>
            );
          case 'theorem':
            return (
              <section key={key} className="block block--theorem" id={block.id}>
                <h4>
                  {block.label}
                  <SourceBadge source={block.source} />
                  {demoUnit && <DemoButton unit={demoUnit} text="本节实验"/>}
                </h4>
                <p className="block__problem">
                  要解决的问题：<RichText text={block.problem} />
                </p>
                <p className="block__statement">
                  陈述：<RichText text={block.statement} />
                </p>
                <p className="block__idea">
                  关键思路：<RichText text={block.idea} />
                </p>
                <ol className="block__proof">
                  {block.proof.map((step, i) => (
                    <li key={`${block.id}-p${i}`}>
                      <RichText text={step.text} />
                      {step.basis && <span className="block__basis">依据：{step.basis}</span>}
                      {step.highlight && <span className="block__highlight">{step.highlight}</span>}
                    </li>
                  ))}
                </ol>
                {block.necessity && (
                  <p className="block__necessity">
                    去掉必要假设会怎样：<RichText text={block.necessity} />
                  </p>
                )}
                {block.logicalForm && (
                  <p className="block__logical">
                    逻辑形式：<RichText text={block.logicalForm} />
                  </p>
                )}
                {block.figure && <Figure figure={block.figure} />}
              </section>
            );
          case 'algorithm':
            return (
              <section key={key} className="block block--algorithm" id={block.id}>
                <h4>
                  {block.label}
                  <SourceBadge source={block.source} />
                  {demoUnit && <DemoButton unit={demoUnit} text="本节实验"/>}
                </h4>
                <dl className="block__io">
                  <dt>输入</dt>
                  <dd>
                    <RichText text={block.input} />
                  </dd>
                  <dt>输出</dt>
                  <dd>
                    <RichText text={block.output} />
                  </dd>
                </dl>
                <p className="block__pre">前提：</p>
                <ul>
                  {block.preconditions.map((p) => (
                    <li key={p}>
                      <RichText text={p} />
                    </li>
                  ))}
                </ul>
                {block.invariant && (
                  <p className="block__invariant">
                    不变量：<RichText text={block.invariant} />
                  </p>
                )}
                <p className="block__pre">伪代码：</p>
                <CodeLines lines={block.pseudocode} lang="text" />
                <p className="block__correctness">
                  正确性：<RichText text={block.correctness} />
                </p>
                <p className="block__complexity">
                  复杂度：<RichText text={block.complexity} />
                </p>
                <p className="block__storage">
                  存储：<RichText text={block.storage} />
                </p>
                <p className="block__pre">Python 实现：</p>
                <CodeLines lines={block.python} lang="python" />
                {block.lab && <p className="block__lab">配套实验：{block.lab}</p>}
              </section>
            );
          case 'example':
            return (
              <section key={key} className="block block--example" id={block.id}>
                <h4>
                  {block.label ?? '例题'}
                  <SourceBadge source={block.source} />
                </h4>
                <p>
                  <RichText text={block.text} />
                </p>
                {block.steps && (
                  <ol className="block__steps">
                    {block.steps.map((s) => (
                      <li key={s}>
                        <RichText text={s} />
                      </li>
                    ))}
                  </ol>
                )}
                {block.marks && block.marks.length > 0 && (
                  <ul className="block__marks">
                    {block.marks.map((m) => (
                      <li key={m}>
                        <RichText text={m} />
                      </li>
                    ))}
                  </ul>
                )}
                {block.figure && <Figure figure={block.figure} />}
                {block.id && <ExampleLinks number={block.id}/>}
              </section>
            );
          case 'errata':
            return (
              <div key={key} id={anchor} className="table-scroll">
                <table className="table table--errata">
                  <caption>勘误</caption>
                  <thead>
                    <tr>
                      <th scope="col">页</th>
                      <th scope="col">位置</th>
                      <th scope="col">印的是</th>
                      <th scope="col">应为</th>
                      <th scope="col">影响</th>
                      <th scope="col">状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {block.items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.page}</td>
                        <td>{item.location}</td>
                        <td>{item.printed}</td>
                        <td>{item.corrected}</td>
                        <td>{item.affects.join('、')}</td>
                        <td>
                          {item.status}
                          {item.applicable ? '' : '（本次印刷不适用）'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'examFocus':
            return (
              <section key={key} id={anchor} className="block block--exam">
                <h4>
                  {block.title}
                  <SourceBadge source={block.source} />
                </h4>
                <ul className="block__exam-items">
                  {block.items.map((item) => (
                    <li key={item}>
                      <RichText text={item} />
                    </li>
                  ))}
                </ul>
                {block.intermediates && block.intermediates.length > 0 && (
                  <>
                    <p className="block__pre">关键中间量：</p>
                    <ul>
                      {block.intermediates.map((item) => (
                        <li key={item}>
                          <RichText text={item} />
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p className="block__pre">易失分点：</p>
                <ul>
                  {block.pitfalls.map((item) => (
                    <li key={item}>
                      <RichText text={item} />
                    </li>
                  ))}
                </ul>
                {block.verify && block.verify.length > 0 && (
                  <>
                    <p className="block__pre">怎么验算：</p>
                    <ul>
                      {block.verify.map((item) => (
                        <li key={item}>
                          <RichText text={item} />
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {block.refs.length > 0 && (
                  <p className="block__refs">
                    真题回链：
                    {block.refs.map((ref) => (
                      <a key={ref} href={paperHref(ref)}>
                        {ref}
                      </a>
                    ))}
                  </p>
                )}
              </section>
            );
          case 'lab':
            return (
              <div key={key} id={anchor}><LabHost
                spec={block.lab}
                replay={
                  replay && replay.labId === block.lab.id
                    ? { init: replay.init, step: replay.step }
                    : undefined
                }
              /></div>
            );
          case 'exercise':
            return <ExerciseView key={key} exercise={block.exercise} unitId={unitId} />;
          case 'cards':
            return <div id={anchor} key={key}><CardsView cards={block.cards} unitId={unitId} /></div>;
          case 'cheatsheet':
            return (
              <div key={key} id={anchor} className="table-scroll">
                <table className="table table--cheat">
                  <caption>章末速查表</caption>
                  <thead>
                    <tr>
                      <th scope="col">条目</th>
                      <th scope="col">条件</th>
                      <th scope="col">做法</th>
                      <th scope="col">复杂度</th>
                      <th scope="col">易错</th>
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row.item}>
                        <td>
                          <RichText text={row.item} />
                        </td>
                        <td>
                          <RichText text={row.condition} />
                        </td>
                        <td>{row.algorithm ? <RichText text={row.algorithm} /> : '—'}</td>
                        <td>{row.complexity ? <RichText text={row.complexity} /> : '—'}</td>
                        <td>
                          <RichText text={row.pitfall} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
