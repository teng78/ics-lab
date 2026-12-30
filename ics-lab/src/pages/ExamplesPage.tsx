import { Icon } from '../components/Icon';
import { manifest } from '../content';
import { featuredExamples, type FeaturedExample } from '../content/examples';

function ExampleSource({ example }: { example: FeaturedExample }) {
  const { paper, textbook, chapter, exercise } = example;
  if (paper) return <a href={'#/papers/' + paper.paperId + '?q=' + paper.questionId}>{paper.label}</a>;
  if (textbook) return <a href={'#/unit/' + textbook.unitId}>教材 {manifest.unitById[textbook.unitId].bookNumber} · {textbook.label}</a>;
  return <a href={'#/chapter/' + chapter}>第 {chapter} 章 · {exercise === null ? '本站原创' : `习题 ${exercise}`}</a>;
}

export function ExamplesPage() {
  return (
    <div className="examples-page">
      <h1>例题精选</h1>
      <ol className="example-list">
        {featuredExamples.map((example, index) => (
          <li key={example.href}>
            <article className="example">
              <div className="example__intro">
                <a className="example__cover" href={example.href} aria-label={'打开' + example.title}>
                  <img src={example.cover} width="960" height="458" alt={example.coverAlt}/>
                </a>
                <div className="example__description">
                  <div className="example__source">
                    <span>例题 {String(index + 1).padStart(2, '0')}</span>
                    <ExampleSource example={example}/>
                  </div>
                  <h2><a href={example.href}>{example.title}</a></h2>
                  <p className="example__question">{example.question}</p>
                  <p>{example.description}</p>
                  <div className="example__actions">
                    <a className="primary" href={example.href}>开始推演<Icon name="arrow"/></a>
                    <a href={example.href} download={example.filename}><Icon name="backup" size={17}/>下载 HTML</a>
                  </div>
                </div>
              </div>
              <div className="example__sections">
                {example.sections.map(section => (
                  <a key={section.id} href={example.href + '#' + section.id}>
                    <strong>{section.title}<Icon name="right" size={15}/></strong>
                    <span>{section.hint}</span>
                  </a>
                ))}
              </div>
              {example.shortcuts && <div className="example__related">
                <strong>继续练习</strong>
                {example.shortcuts.map(section => (
                  <a key={section.id} href={example.href + '#' + section.id} title={section.hint}>{section.title}</a>
                ))}
              </div>}
              <div className="example__related">
                <strong>相关讲义</strong>
                {example.related.map(id => {
                  const unit = manifest.unitById[id];
                  return unit?.hasContent && (
                    <a key={id} href={'#/unit/' + id}>{unit.bookNumber} {unit.title}</a>
                  );
                })}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
