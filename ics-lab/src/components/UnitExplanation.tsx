import { useState } from 'react';
import { manifest, type Unit } from '../content';
import type { UnitGuide } from '../content/guides/types';
import { guideHref, guideId, unitForNumber } from '../content/guides';
import { Icon } from './Icon';
import { SourceBadge } from './SourceBadge';
import { RichText } from './Math';
import { DemoButton, ExampleLinks } from './ConceptDemo';

function Connection({ item, label }: { item: UnitGuide['near']; label: string }) {
  const [number, reason] = item;
  const target = manifest.unitById[unitForNumber(number)];
  if (!target?.hasContent) return null;
  return <a className="explain-link" href={guideHref(number)}>
    <span>{label}</span>
    <strong>{number} {target.title} <Icon name="arrow" size={14}/></strong>
    <span>{reason}</span>
  </a>;
}

export function UnitExplanation({ guide, unit }: { guide: UnitGuide; unit: Unit }) {
  const [cover, setCover] = useState(false);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [prompt, answer] = guide.check;
  const lab = unit.labs[0];
  return <section id={guideId} className="explain" aria-labelledby="explain-title">
    <div className="explain-kicker">
      <span><Icon name="book" size={17}/> 类比与速记</span>
      <SourceBadge source={{ tag: 'supplement', note: '本站编写的讲解、例子和变式，数值依本例条件。' }}/>
    </div>
    <h2 id="explain-title">{guide.title}</h2>
    <p><RichText text={guide.story}/></p>
    <table className="recall">
      <caption>本节速记表</caption>
      <thead><tr>
        <th scope="col">看条件</th>
        <th scope="col"><div className="recall-head">怎么推
          <button type="button" aria-pressed={cover} onClick={() => { setCover(!cover); setRevealed([]); }}>
            {cover ? '全部显示' : '遮住右栏'}
          </button>
        </div></th>
      </tr></thead>
      <tbody>{guide.rows.map(([clue, rule], i) => {
        const hidden = cover && !revealed.includes(i);
        return <tr key={i}>
          <th scope="row"><RichText text={clue}/></th>
          <td>
            <div className={hidden ? 'covered' : ''}><RichText text={rule}/></div>
            {hidden && <button type="button" className="recall-reveal" aria-label={'核对第 ' + (i + 1) + ' 行'}
              onClick={() => setRevealed([...revealed, i])}>点此核对</button>}
          </td>
        </tr>;
      })}</tbody>
    </table>
    <div className="try-change">
      <button type="button" onClick={() => setChecked(!checked)} aria-expanded={checked} aria-controls="explain-answer">
        <b>想一想</b><span><RichText text={prompt}/></span>
        <strong>{checked ? '收起' : '看推导'} <Icon name={checked ? 'minus' : 'plus'} size={15}/></strong>
      </button>
      <p className={checked ? '' : 'covered'} id="explain-answer"><RichText text={answer}/></p>
    </div>
    <div className="explain-pair">
      <Connection item={guide.near} label="本章对照"/>
      <Connection item={guide.far} label="跨章应用"/>
    </div>
    <ExampleLinks number={unit.bookNumber}/>
    {lab && <div className="explain-lab">
      <DemoButton unit={unit} text="就地试一试"/>
      <a href={'#/unit/' + unit.unitId + '?a=' + encodeURIComponent(lab.id)}>
        跳到实验 <Icon name="arrow" size={15}/>
      </a>
    </div>}
  </section>;
}
