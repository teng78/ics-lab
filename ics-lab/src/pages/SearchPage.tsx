import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { searchExamples, searchPapers, searchSheets, searchUnits, type SearchHit } from '../content/search';
import { Rail } from '../components/Rail';
import { useAllUnits } from '../components/useUnit';
import { usePapers } from '../components/usePapers';

const KIND_LABEL: Record<SearchHit['kind'],string> = {
  concept:'概念速记',
  unit:'单元', block:'正文', exercise:'练习', card:'复习卡', term:'术语', paper:'试卷', question:'真题', example:'例题精选', sheet:'速查表',
};
type Scope = 'all' | 'units' | 'papers';
const searchScope = (value: string | undefined): Scope =>
  value === 'units' || value === 'papers' ? value : 'all';

function Highlight({ text, query }: {text:string; query:string}) {
  const start = text.toLowerCase().indexOf(query.toLowerCase());
  return start < 0 ? <>{text}</> : <>{text.slice(0,start)}<mark>{text.slice(start,start+query.length)}</mark>{text.slice(start+query.length)}</>;
}

export function SearchPage({params}: {params:Record<string,string>}) {
  const { units, loading: unitsLoading, error:unitError } = useAllUnits();
  const { papers, loading: papersLoading, error:paperError } = usePapers();
  const [query, setQuery] = useState(params.q || '');
  const [scope, setScope] = useState<Scope>(searchScope(params.scope));
  const [limit, setLimit] = useState(30);
  // 同一搜索页的外部链接、前进和后退会更换路由参数。输入框使用 replaceState，不触发 hashchange。
  useEffect(() => {
    setQuery(params.q || '');
    setScope(searchScope(params.scope));
    setLimit(30);
  }, [params]);
  const needle = useDeferredValue(query.trim());
  const hits = useMemo(() => {
    const out: SearchHit[] = scope === 'all' ? [...searchExamples(needle), ...searchSheets(needle)] : [];
    if (scope !== 'papers') out.push(...searchUnits(units, needle));
    if (scope !== 'units') out.push(...searchPapers(papers, needle));
    const rank = (h:SearchHit) => {
      if (['unit', 'paper', 'example', 'sheet'].includes(h.kind)) return 0;
      if (h.kind === 'concept') return 1;
      return h.kind === 'term' ? 2 : 3;
    };
    return out.sort((a,b) => rank(a) - rank(b));
  }, [units, papers, needle, scope]);
  function change(q: string, s: Scope) {
    setQuery(q);
    setScope(s);
    setLimit(30);
    const values = new URLSearchParams();
    if (q) values.set('q', q);
    if (s !== 'all') values.set('scope',s);
    window.history.replaceState(null,'','#/search' + (values.size ? '?' + values : ''));
  }
  return <div className="page">
    <div className="page__main search">
      <h1>搜索</h1>
      <p className="search__lead">按术语、章节号或题干查找讲义和试题。</p>
      <div className="search__bar">
        <input id="search-input" type="search" aria-label="关键词" autoFocus placeholder="试试寻址方式、页表或 Cache"
          value={query} onChange={e => change(e.target.value,scope)}/>
        <div className="search__scope" role="group" aria-label="检索范围">
          {(['all','units','papers'] as const).map(s =>
            <button key={s} type="button" className={scope === s ? 'is-active' : ''} aria-pressed={scope === s}
              onClick={() => change(query,s)}>{s === 'all' ? '全部' : s === 'units' ? '仅教材' : '仅往年卷'}</button>)}
        </div>
      </div>
      {(unitError || paperError) && <p role="alert">{unitError ? '部分讲义' : '部分试卷'}加载失败，请刷新后重试。</p>}
      <p role="status">{unitsLoading || papersLoading || needle !== query.trim() ? '正在查找…' :
        needle ? (hits.length ? '找到 ' + hits.length + ' 条结果' : '没有找到相关内容。试试缩短关键词，或切换到“全部”。') : ''}</p>
      <ul className="search__hits">
        {hits.slice(0, limit).map((hit,i) => <li key={hit.href+i}>
          <p className="search__hit-head"><span className="search__kind">{KIND_LABEL[hit.kind]}</span>
            <a href={hit.href}><Highlight text={hit.title} query={needle}/></a></p>
          <p className="search__snippet"><Highlight text={hit.snippet} query={needle}/></p>
        </li>)}
      </ul>
      {hits.length > limit && <button type="button" onClick={() => setLimit(limit+30)}>显示更多结果</button>}
    </div>
    <Rail title="常用检索">
      {['寻址方式','补码','Cache','页表','进程'].map(s => <button type="button" key={s} onClick={() => change(s,scope)}>{s}</button>)}
    </Rail>
  </div>;
}
