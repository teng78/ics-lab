import { manifest } from '../content';
import { guideHref, unitForNumber } from '../content/guides';
import { trailForChapter, trailHref, trails } from '../content/guides/trails';
import { DemoButton } from './ConceptDemo';
import { Icon } from './Icon';
import { SourceBadge } from './SourceBadge';
import { useUnit } from './useUnit';

export function ChapterTrailLink({ chapter }: { chapter: number }) {
  const selected = trailForChapter(chapter);
  if (!selected) return null;
  const { trail, step } = selected;
  return <a href={trailHref(trail.slug, step + 1)} className="thread-link">
    <span><Icon name="flow" size={17}/> 跨章串讲</span>
    <strong>{trail.title}</strong><Icon name="arrow" size={15}/>
  </a>;
}

export function CrossChapterTrail({ query }: { query: Record<string,string> }) {
  const trail = trails.find(t=>t.slug===query.path) ?? trails[0];
  const current = Number(query.step);
  const n = Number.isInteger(current) && current >= 1 && current <= trail.steps.length ? current : 1;
  const [number,action,result,reason,question] = trail.steps[n-1];
  const id = unitForNumber(number);
  const {unit, error} = useUnit(id);
  const end = n===trail.steps.length;
  return <section className="thread" id="trail" aria-label="跨章串讲">
    <div className="explain-kicker"><span><Icon name="flow" size={18}/> 跨章串讲</span>
      <SourceBadge source={{tag:'supplement'}}/></div>
    <nav aria-label="切换串讲" className="thread-picker">{trails.map(t=>
      <a href={trailHref(t.slug)} key={t.slug} aria-current={t===trail?'true':undefined}>{t.name}</a>)}</nav>
    <h2>{trail.title}</h2>
    <p>{trail.setup}</p>
    <nav className="thread-stops" aria-label="跳到某一步">{trail.steps.map(([no,name],i)=>
      <a href={trailHref(trail.slug,i+1)} key={no} aria-current={n===i+1?'step':undefined}>
        <small>{i+1}</small><b>{name}</b><span>第 {no.split('.')[0]} 章</span>
      </a>)}</nav>
    <article className="thread-focus" aria-live="polite">
      <div>{n} / {trail.steps.length}　{action}</div>
      <h3>{result}</h3><p>{reason}</p>
      <div className="stop-tools">
        {unit?.unitId === id ? <DemoButton unit={unit} text="就地试一试"/> :
          <span>{error ? '演示未能加载，请刷新重试' : '正在加载演示…'}</span>}
        <a href={guideHref(number)}>{number} {manifest.unitById[id]?.title} <Icon name="arrow" size={15}/></a>
      </div>
    </article>
    <div className="thread-next">
      <strong>{question}</strong>
      {n > 1 && <a href={trailHref(trail.slug, n-1)}>上一步</a>}
      <a className="primary" href={trailHref(trail.slug, end ? 1 : n+1)}>{end?'回到开头':'下一步'} <Icon name="arrow" size={14}/></a>
    </div>
  </section>;
}
