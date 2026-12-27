import type { ChapterConcepts, UnitGuide, UnitGuides } from './types';

const chapters = import.meta.glob<{ default: UnitGuides }>('./ch[0-9]*.ts');
const vocabulary = import.meta.glob<{ default: ChapterConcepts }>('./concepts/ch[0-9]*.ts');

export async function loadConcepts(chapter: number, bookNumber: string) {
  const load = vocabulary[`./concepts/ch${chapter}.ts`];
  if (load) return (await load()).default[bookNumber];
}

export async function loadGuide(chapter: number, bookNumber: string): Promise<UnitGuide | undefined> {
  const load = chapters[`./ch${chapter}.ts`];
  if (load) return (await load()).default[bookNumber];
}

export const guideId = 'explain';
export const unitForNumber = (number: string) => 'u-' + number.replaceAll('.', '-');
export const guideHref = (number: string) => '#/unit/' + unitForNumber(number) + '?a=' + guideId;

export function guideText(guide: UnitGuide) {
  return [
    guide.title, guide.story, ...guide.rows.flat(), ...guide.check, guide.near[1], guide.far[1],
  ].join(' ');
}
