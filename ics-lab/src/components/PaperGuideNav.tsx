import { useEffect, useRef, useState, type ReactNode } from 'react';
import { paperGuideHref } from '../content/papers';
import type { GuideSection } from './PaperGuideDocument';
import { Rail } from './Rail';

export function goToGuideAnchor(anchor?: string) {
  const target = anchor && document.getElementById('pg-' + anchor);
  if (target) target.scrollIntoView({ block: 'start' });
  else window.scrollTo({ top: 0 });
}

export function GuideJump({ paperId, anchor, children, current }: {
  paperId: string; anchor?: string; children: ReactNode; current?: boolean;
}) {
  const href = paperGuideHref(paperId, anchor);
  return <a href={href} aria-current={current ? 'location' : undefined} onClick={e => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && location.hash === href) {
      e.preventDefault();
      goToGuideAnchor(anchor);
    }
  }}>{children}</a>;
}

export function PaperGuideNav({ paperId, sections }: { paperId: string; sections: GuideSection[] }) {
  const [active, setActive] = useState('');
  const outline = useRef<HTMLElement>(null);
  useEffect(() => {
    const headings = sections.map(s => document.getElementById('pg-' + s.id));
    const update = () => {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      let i = atEnd ? headings.length - 1 : 0;
      while (i + 1 < headings.length && (headings[i + 1]?.getBoundingClientRect().top ?? Infinity) <= 120) i++;
      setActive(sections[i]?.id ?? '');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections]);

  // A long outline can scroll independently. Keep the selected link visible
  // without moving the exercise the reader just navigated to.
  useEffect(() => {
    const rail = outline.current?.closest<HTMLElement>('.rail');
    const link = outline.current?.querySelector('[aria-current]');
    if (!rail || !link || rail.scrollHeight <= rail.clientHeight) return;
    const item = link.getBoundingClientRect();
    const box = rail.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) {
      rail.scrollTop += item.top - box.top - (rail.clientHeight - item.height) / 2;
    }
  }, [active]);

  return <Rail title="精讲目录">
    <nav className="pg-outline" aria-label="精讲目录" ref={outline}>
      {sections.map(({id, label}) =>
        <GuideJump key={id} paperId={paperId} anchor={id} current={id === active}>{label}</GuideJump>)}
    </nav>
    <div className="rail__box">
      <GuideJump paperId={paperId}>回到顶部 ↑</GuideJump>
    </div>
  </Rail>;
}
