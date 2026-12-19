import { useMemo, useState } from 'react';
import { manifest } from '../content';
import { CardItem, cardsToTsv } from '../components/CardsView';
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
  const { units, loading, error } = useAllUnits();
  const [filter, setFilter] = useState<Filter>('all');
  const [limit, setLimit] = useState(24);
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
          先看题面，想好答案再翻面。用「忘记」「模糊」「掌握」标记，下次可以按记忆程度筛选。
        </p>
        <div className="cards-page__filters" role="group" aria-label="按状态筛选">
          {(['all', 'new', 'forgot', 'fuzzy', 'mastered'] as Filter[]).map((f) => (
            <button key={f} type="button" className={filter === f ? 'is-active' : ''} aria-pressed={filter === f} onClick={() => {setFilter(f);setLimit(24);}}>
              {f === 'all' ? '全部' : f === 'new' ? '未复习' : STATE_LABEL[f]}（{count(f)}）
            </button>
          ))}
          <button type="button" onClick={exportTsv} disabled={visible.length === 0}>
            导出当前 {visible.length} 张为 TSV
          </button>
        </div>
        {loading && <p>加载中…</p>}

        {error && <p role="alert">复习卡加载失败，请刷新后重试。</p>}
        <div className="cards-page__list">
          {visible.slice(0,limit).map(row =>
            <CardItem key={row.card.id} card={row.card} unitId={row.unitId} unitTitle={row.head}/>
          )}
        </div>
        {visible.length > limit && <button type="button" onClick={() => setLimit(limit+24)}>再看 {Math.min(24, visible.length-limit)} 张</button>}
        {!loading && !error && visible.length === 0 && <p>这个筛选下没有卡片。</p>}
      </div>

      <Rail title="复习卡">
        <section className="rail__box">
          <h3>导入 Anki</h3>
          <p>导出包含符合筛选条件的全部卡片。</p>
          <p>导出后可在 Anki 里「文件 → 导入」，字段分隔选制表符。</p>
        </section>
        <section className="rail__box">
          <h3>覆盖</h3>
          <p>已加载单元 {units.length} / {manifest.counts.units}</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
