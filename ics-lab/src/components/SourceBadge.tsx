import type { SourceInfo } from '../content/types';

const TAG_LABEL: Record<SourceInfo['tag'], string> = {
  textbook: '教材',
  supplement: '本站补充',
  original: '原创',
  exam: '真题',
};

export function SourceBadge({ source }: { source?: SourceInfo }) {
  if (!source) return null;
  const parts = [TAG_LABEL[source.tag]];
  if (source.page) parts.push(`p${source.page}`);
  if (source.bookRef) parts.push(source.bookRef);
  if (source.verified === false) parts.push('未核实');
  return (
    <span className={`src src--${source.tag}`} title={source.note ?? undefined}>
      {parts.join(' · ')}
    </span>
  );
}
