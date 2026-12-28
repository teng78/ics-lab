import { useEffect, useState, type ReactNode } from 'react';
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
  useEffect(() => {
    const headings = sections.map(s => document.getElementById('pg-' + s.id));
    const update = () => {
      let i = 0;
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

  return <Rail title="精讲目录">
    <nav className="pg-outline" aria-label="精讲目录">
      {sections.map(({id, label}) =>
        <GuideJump key={id} paperId={paperId} anchor={id} current={id === active}>{label}</GuideJump>)}
    </nav>
    <div className="rail__box">
      <GuideJump paperId={paperId}>回到顶部 ↑</GuideJump>
    </div>
  </Rail>;
}
