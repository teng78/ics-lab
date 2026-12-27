import { useEffect, useMemo, useState } from 'react';
import type { Unit } from '../content';
import { blockAnchor, blockNames } from '../content/anchors';
import { guideId } from '../content/guides';

function outline(unit: Unit) {
  const seen = new Set<string>();
  const entries: { anchor: string; title: string }[] = [];
  unit.content.blocks.forEach((block, index) => {
    const kind = block.kind;
    if (seen.has(kind)) return;
    if (index > 0 && !['definition','theorem','algorithm','lab','example','exercise','cards','examFocus'].includes(kind)) return;
    seen.add(kind);
    entries.push({ anchor: blockAnchor(block, index), title: index === 0 ? '考点速览' : blockNames[kind] });
    if (index === 0 && unit.guide) entries.push({ anchor: guideId, title: '类比与速记' });
  });
  entries.push({anchor: 'notes', title: '我的笔记'});
  return entries;
}

export function Outline({unit, replay}: {unit: Unit; replay?: string}) {
  const entries = useMemo(() => outline(unit), [unit]);
  const [active, setActive] = useState(entries[0].anchor);
  useEffect(() => {
    const nodes = entries.map(e => document.getElementById(e.anchor));
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = 0;
      nodes.forEach((node,i) => {
        if (node && node.getBoundingClientRect().top < 145) current = i;
      });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = entries.length - 1;
      setActive(entries[current].anchor);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [entries]);
  return <nav aria-label="本节导航" className="outline">
    {entries.map(({anchor, title}) => {
      const href = '#/unit/' + unit.unitId + '?a=' + encodeURIComponent(anchor) +
        (replay ? '&replay=' + encodeURIComponent(replay) : '');
      return <a key={anchor} href={href} aria-current={active === anchor ? 'location' : undefined}
        onClick={e => {
          if (window.location.hash === href && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            document.getElementById(anchor)?.scrollIntoView();
          }
        }}>{title}</a>;
    })}
  </nav>;
}
