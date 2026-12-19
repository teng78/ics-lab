import { useState } from 'react';
import type { Card } from '../content/types';
import { getCardRecord, setCardState, type CardState } from '../data/learning';
import { RichText } from './Math';
import { SourceBadge } from './SourceBadge';

const STATE_LABEL: Record<CardState, string> = {
  forgot: '忘记',
  fuzzy: '模糊',
  mastered: '掌握',
};

export function CardItem({ card, unitId, unitTitle }: { card: Card; unitId: string; unitTitle?: string }) {
  const [flipped, setFlipped] = useState(false);
  const record = getCardRecord(card.id);
  const state: CardState | null = record?.state ?? null;

  return (
    <article className={`card card--${state ?? 'new'}`} id={card.id}>
      <header className="card__head">
        {unitTitle && <a href={"#/unit/" + unitId + "?a=" + encodeURIComponent(card.id)}>{unitTitle}</a>}
        <span className="card__state">{state ? STATE_LABEL[state] : '未复习'}</span>
        {!unitTitle && <SourceBadge source={card.source} />}
      </header>
      <button type="button" className="card__front" onClick={() => setFlipped((f) => !f)} aria-expanded={flipped}>
        <RichText text={card.front} />
      </button>
      {flipped && (
        <div className="card__back">
          <p>
            <RichText text={card.back} />
          </p>
          <p className="card__oneline">
            一句话：<RichText text={card.oneLine} />
          </p>
        </div>
      )}
      <div className="card__actions">
        {(['forgot', 'fuzzy', 'mastered'] as CardState[]).map((s) => (
          <button key={s} type="button" aria-pressed={state === s} className={state === s ? 'is-active' : ''} onClick={() => setCardState(card.id, unitId, s)}>
            {STATE_LABEL[s]}
          </button>
        ))}
        <button type="button" onClick={() => setFlipped((f) => !f)}>
          {flipped ? '收起答案' : '翻面'}
        </button>
      </div>
      {card.tags && card.tags.length > 0 && (
        <p className="card__tags">{card.tags.join(' · ')}</p>
      )}
    </article>
  );
}

export function CardsView({ cards, unitId }: { cards: Card[]; unitId: string }) {
  if (cards.length === 0) return null;
  return (
    <section className="cards">
      <h4>复习卡</h4>
      <div className="cards__grid">
        {cards.map((card) => (
          <CardItem key={card.id} card={card} unitId={unitId} />
        ))}
      </div>
    </section>
  );
}

/** Anki 导入用 TSV：正面 / 背面 / 标签，UTF-8 带 BOM */
export function cardsToTsv(rows: { front: string; back: string; oneLine: string; tags?: string[] }[]): string {
  const escape = (text: string) => text.replace(/\t/g, ' ').replace(/\r?\n/g, ' / ');
  const lines = rows.map((r) => [escape(r.front), escape(`${r.back}（一句话：${r.oneLine}）`), escape((r.tags ?? []).join(' '))].join('\t'));
  return `\uFEFF${lines.join('\n')}\n`;
}
