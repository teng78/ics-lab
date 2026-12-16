import { useMemo, useState } from 'react';
import { manifest } from '../content';
import { cardsToTsv } from '../components/CardsView';
import { RichText } from '../components/Math';
import { Rail, RailShortcuts } from '../components/Rail';
import { useAllUnits } from '../components/useUnit';
import { allCardRecords, useStoreVersion, type CardState } from '../data/learning';
import type { Card } from '../content/types';

const STATE_LABEL: Record<CardState, string> = {
  forgot: '忘记',
  fuzzy: '模糊',
  mastered: '掌握',
};

type Filter = 'all' | 'new' | CardState;

interface Row {
  card: Card;
  unitId: string;
  head: string;
}

export function CardsPage() {
  useStoreVersion();
  const { units, loading } = useAllUnits();
  const [filter, setFilter] = useState<Filter>('all');
  const records = allCardRecords();
  const stateOf = useMemo(() => new Map(records.map((r) => [r.cardId, r.state])), [records]);

  const rows: Row[] = useMemo(() => {
    const out: Row[] = [];
    for (const unit of units) {
      const head = `${unit.bookNumber} ${unit.title}`;
      for (const card of unit.cards) out.push({ card, unitId: unit.unitId, head });
    }
    return out;
  }, [units]);

  const visible = rows.filter((row) => {
    const state = stateOf.get(row.card.id);
    if (filter === 'all') return true;
    if (filter === 'new') return state === undefined;
    return state === filter;
  });

  const exportTsv = () => {
    const tsv = cardsToTsv(visible.map((r) => r.card));
    const blob = new Blob([tsv], { type: 'text/tab-separated-values;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ics-lab-cards-${visible.length}.tsv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const count = (state: Filter) =>
    rows.filter((row) => {
      const s = stateOf.get(row.card.id);
      if (state === 'all') return true;
      if (state === 'new') return s === undefined;
      return s === state;
    }).length;

  return (
    <div className="page">
      <div className="page__main cards-page">
        <h1>复习卡</h1>
        <p className="cards-page__lead">
          共 {rows.length} 张卡（来自 {units.length} 个已写单元）。标记只存本机；导出为 Anki 可直接导入的 UTF-8 TSV（正面 / 背面 / 标签）。
        </p>
        <div className="cards-page__filters" role="group" aria-label="按状态筛选">
          {(['all', 'new', 'forgot', 'fuzzy', 'mastered'] as Filter[]).map((f) => (
            <button key={f} type="button" className={filter === f ? 'is-active' : ''} onClick={() => setFilter(f)}>
              {f === 'all' ? '全部' : f === 'new' ? '未复习' : STATE_LABEL[f]}（{count(f)}）
            </button>
          ))}
          <button type="button" onClick={exportTsv} disabled={visible.length === 0}>
            导出当前 {visible.length} 张为 TSV
          </button>
        </div>
        {loading && <p>加载中…</p>}

        <ul className="cards-page__list">
          {visible.map((row) => {
            const state = stateOf.get(row.card.id);
            return (
              <li key={row.card.id} className={`card card--${state ?? 'new'}`}>
                <p className="cards-page__head">
                  <a href={`#/unit/${row.unitId}`}>{row.head}</a>
                  <span className="card__state">{state ? STATE_LABEL[state] : '未复习'}</span>
                </p>
                <p className="cards-page__front">
                  <RichText text={row.card.front} />
                </p>
                <p className="cards-page__back">
                  <RichText text={row.card.back} />
                  <span className="cards-page__oneline">
                    （一句话：<RichText text={row.card.oneLine} />）
                  </span>
                </p>
                {row.card.tags && row.card.tags.length > 0 && <p className="card__tags">{row.card.tags.join(' · ')}</p>}
              </li>
            );
          })}
        </ul>
        {!loading && visible.length === 0 && <p>这个筛选下没有卡片。</p>}
      </div>

      <Rail title="复习卡">
        <section className="rail__box">
          <h3>怎么用</h3>
          <p>先看正面自测，再翻面；忘记 / 模糊 / 掌握三档决定下次复习重点。</p>
          <p>导出后可在 Anki 里「文件 → 导入」，字段分隔选制表符。</p>
        </section>
        <section className="rail__box">
          <h3>覆盖</h3>
          <p>已写单元 {units.length} / {manifest.counts.units}</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
