import { useMemo, useState } from 'react';
import { searchPapers, searchUnits, type SearchHit } from '../content/search';
import { Rail, RailShortcuts } from '../components/Rail';
import { useAllUnits } from '../components/useUnit';
import { usePapers } from '../components/usePapers';

const KIND_LABEL: Record<SearchHit['kind'], string> = {
  unit: '单元',
  block: '正文',
  exercise: '练习',
  card: '复习卡',
  term: '术语',
  paper: '试卷',
  question: '真题',
};

export function SearchPage() {
  const { units, loading: unitsLoading } = useAllUnits();
  const { papers, loading: papersLoading } = usePapers();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'units' | 'papers'>('all');

  const hits = useMemo(() => {
    const out: SearchHit[] = [];
    if (scope !== 'papers') out.push(...searchUnits(units, query));
    if (scope !== 'units') out.push(...searchPapers(papers, query));
    return out.slice(0, 200);
  }, [units, papers, query, scope]);

  return (
    <div className="page">
      <div className="page__main search">
        <h1>搜索</h1>
        <p className="search__lead">全文检索已写单元的正文、练习、复习卡、术语，以及往年卷的题干与解析。</p>
        <div className="search__bar">
          <label htmlFor="search-input">关键词</label>
          <input
            id="search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="例如：寻址方式、页表、cache 缺失"
            autoFocus
          />
          <div className="search__scope" role="group" aria-label="检索范围">
            {(['all', 'units', 'papers'] as const).map((s) => (
              <button key={s} type="button" className={scope === s ? 'is-active' : ''} onClick={() => setScope(s)}>
                {s === 'all' ? '全部' : s === 'units' ? '仅教材' : '仅往年卷'}
              </button>
            ))}
          </div>
        </div>
        {(unitsLoading || papersLoading) && <p>加载中…</p>}
        <p className="search__count">
          {query.trim() ? `命中 ${hits.length} 条${hits.length >= 200 ? '（已截断到 200 条）' : ''}` : '输入关键词开始检索。'}
        </p>
        <ul className="search__hits">
          {hits.map((hit, i) => (
            <li key={`${hit.href}-${i}`}>
              <p className="search__hit-head">
                <span className="search__kind">{KIND_LABEL[hit.kind]}</span>
                <a href={hit.href}>{hit.title}</a>
              </p>
              <p className="search__snippet">{hit.snippet}</p>
            </li>
          ))}
        </ul>
      </div>

      <Rail title="搜索">
        <section className="rail__box">
          <h3>范围</h3>
          <p>已写单元 {units.length} 个 · 试卷 {papers.length} 套</p>
          <p>检索是纯本机全文匹配，不联网。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
