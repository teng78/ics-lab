import { paperGuideHref } from '../content/papers';
import { featuredExamples } from '../content/examples';
import type { Paper, PaperGuide } from '../content/types';
import { Icon } from './Icon';
import '../styles/paper-guide.css';

export function GuideDownload({ guide }: { guide: PaperGuide }) {
  return <a className="pg-download" href={guide.file} download={guide.filename} title={guide.filename}
    aria-label={'下载 MD · ' + guide.title}>
    <Icon name="download" size={16}/>下载 MD
  </a>;
}

export function PaperGuideLinks({ paper, detailed }: { paper: Paper; detailed?: boolean }) {
  const { guide, paperId } = paper;
  if (!guide) return null;
  return <div className={'pg-links' + (detailed ? ' pg-links--detail' : '')}>
    {detailed && <strong>{guide.title}</strong>}
    <a className="pg-read" href={paperGuideHref(paperId)}
      aria-label={detailed ? undefined : '阅读逐题精讲 · ' + guide.title}>
      <Icon name="book" size={16}/>{detailed ? '在线阅读' : '阅读逐题精讲'}
    </a>
    <GuideDownload guide={guide}/>
  </div>;
}

export function PaperExampleLink({ id }: { id: string }) {
  const example = featuredExamples.find(e => e.paper?.questionId === id || e.sections.some(s => s.subId === id));
  if (!example) return null;
  const section = example.sections.find(s => s.subId === id);
  return <a className="pg-example" href={example.href + (section ? '#' + section.id : '')}
    title={section?.hint ?? example.title}>
    <Icon name="layers" size={14}/>{section ? '本问演示' : '互动演示'}
  </a>;
}

export function QuestionGuideLink({ paper, id }: { paper: Paper; id: string }) {
  const anchor = paper.guide?.anchors[id];
  return <>
    {anchor && <a href={paperGuideHref(paper.paperId, anchor)} className="pg-jump">
      <Icon name="book" size={14}/>{paper.guide?.anchorLabels?.[anchor] ?? '本题精讲'}
    </a>}
    <PaperExampleLink id={id}/>
  </>;
}
