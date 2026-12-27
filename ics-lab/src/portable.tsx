import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './styles/app.css';
import './styles/reader.css';
import './styles/guides.css';
import './styles/concepts.css';
import './styles/visuals.css';
import './styles/portable.css';
import { manifest, isStarred, loadAllUnits, type Unit } from './content';
import { guideHref } from './content/guides';
import { trailHref } from './content/guides/trails';
import { ChapterIntro, ChapterGlossary } from './components/ChapterGuide';
import { appendices, appendixHref } from './content/appendices';
import { CommandAppendix } from './components/CommandAppendix';
import { UnitExplanation } from './components/UnitExplanation';
import { CrossChapterTrail } from './components/CrossChapterTrail';
import { DemoButton, StandaloneDemo } from './components/ConceptDemo';
import { RichText } from './components/Math';
import { SourceBadge } from './components/SourceBadge';
import { Icon } from './components/Icon';
import { LabHost } from './labs/LabHost';
import { useRoute } from './routes';

const home = 'https://teng78.github.io/ics-lab/';

function QuickUnit({unit}: {unit:Unit}) {
  return <article className="unit portable-unit">
    <a href={'#/chapter/'+unit.chapter+'?a=summary'}>← 第 {unit.chapter} 章速记</a>
    <h1>{unit.bookNumber} {unit.title}{isStarred(unit) && <sup className="book-star" aria-label="教材星标">★</sup>}</h1>
    {unit.guide && <UnitExplanation unit={unit} guide={unit.guide}/>}
    {unit.content.blocks.map(block=>block.kind==='definition' &&
      <section key={block.id} id={block.id} className="block block--definition">
        <h4>{block.label} <SourceBadge source={block.source}/> <DemoButton unit={unit} definition={block.id}/></h4>
        <p><RichText text={block.text}/></p>
        {block.counterexample && <p>反例　<RichText text={block.counterexample}/></p>}
      </section>)}
    {unit.labs.map(lab=><section key={lab.id} id={lab.id}><LabHost spec={lab}/></section>)}
    <a href={home+'#/unit/'+unit.unitId} target="_blank" rel="noopener noreferrer">联网查看完整讲义和练习 ↗</a>
  </article>;
}

function Reader({units}: {units:Unit[]}) {
  const {segments,path,query}=useRoute();
  const [kind,id]=segments;
  const unit = kind==='unit' && units.find(u=>u.unitId===id) || undefined;
  const chapter = manifest.chapters.find(c=>c.number===(unit?.chapter ?? Number(id))) ?? manifest.chapters[0];
  const [search,setSearch]=useState('');
  const [dark,setDark]=useState(matchMedia('(prefers-color-scheme: dark)').matches);
  const appendix=kind==='sheets'?appendices.find(a=>a.id===id):undefined;
  const title=kind==='graph'?'跨章串讲':appendix?.title ?? unit?.title ?? chapter.title;
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';},[dark]);
  useEffect(()=>{
    if(query.view!=='demo') document.title=title+' · ICS 全书互动速记';
    window.scrollTo(0,0);
    if (query.a) document.getElementById(query.a)?.scrollIntoView();
    setSearch('');
  },[path,query.a,query.entry,query.view,title]);
  if(unit && query.view==='demo') return <StandaloneDemo key={unit.unitId + query.d} unitId={unit.unitId}
    definition={query.d} panel={query.panel} snapshot={query.v}/>;
  const list=units.filter(u=>u.chapter===chapter.number);
  const norm=(s:string)=>s.toLowerCase().replace(/\s+/g,'');
  const needle=norm(search);
  const matches=needle ? units.flatMap(u=>Object.entries(u.concepts??{}).flatMap(([id,c])=>
    norm([u.bookNumber, u.title, c.label,c.brief,c.ask,c.why].join(' ')).includes(needle)
    ? [{key:u.unitId+'/'+id, name:u.bookNumber+'　'+c.label, chapter:u.chapter}] : [])): [];
  return <div className="portable">
    <header><a href="#/chapter/1" className="brand"><Icon name="cpu"/> ICS Lab</a>
      <b>全书互动速记</b>
      <a href={trailHref('hello')}>跨章串讲</a>
      <a href={home} target="_blank" rel="noopener noreferrer">在线课程 ↗</a>
      <button type="button" onClick={()=>setDark(!dark)}>{dark?'浅色':'深色'}</button>
    </header>
    <div className="portable-columns">
      <nav aria-label="离线目录">
        <label>全书速查<input type="search" placeholder="搜术语、例子或小节号" value={search} onChange={e=>setSearch(e.target.value)}/></label>
        {needle ? <>
          <small>{matches.length} 条匹配</small>
          {matches.map(m=><a key={m.key} href={'#/chapter/'+m.chapter+'?a=summary&entry='+encodeURIComponent(m.key)} onClick={()=>setSearch('')}>{m.name}</a>)}
          <button type="button" onClick={()=>setSearch('')}>回到目录</button>
        </> : <>
          {manifest.chapters.map(c=><a key={c.id} href={'#/chapter/'+c.number} aria-current={!appendix && kind!=='graph' && chapter===c?'page':undefined}>{c.number}. {c.title}</a>)}
          {appendices.map(a=><a key={a.id} href={appendixHref(a.id)} aria-current={a===appendix?'page':undefined}>{a.label} 命令速查</a>)}
          <small>章节速记、图解、自测和实验可断网使用。带 ↗ 的课程与例题链接需要联网。</small>
        </>}
      </nav>
      <main className="page__main chapter graph">
        {appendix?<CommandAppendix offline entry={appendix} query={query.q} key={appendix.id}/> : kind==='graph'?<CrossChapterTrail query={query}/> : unit ? <QuickUnit key={unit.unitId} unit={unit}/> :
          <div key={chapter.id}>
            <h1>第 {chapter.number} 章 {chapter.title}</h1>
            <nav className="chapter-nav">{[['overview','本章讲什么'],['summary','概念速记'],['chapter-units','各节图解与实验']].map(([name,level])=>
              <a key={name} href={'#/chapter/'+chapter.number+'?a='+name} onClick={()=>{if(query.a===name)document.getElementById(name)?.scrollIntoView();}}>{level}</a>)}</nav>
            <ChapterIntro units={list} chapter={chapter}/>
            <ChapterGlossary key={query.entry ?? 'all'} chapter={chapter} units={list} entry={query.entry}/>
            <h2 id="chapter-units">各节图解与实验</h2>
            {list.map(u=><div key={u.unitId} className="portable-row"><a href={guideHref(u.bookNumber)}>{u.bookNumber}　{u.title}{isStarred(u) && <sup className="book-star" aria-label="教材星标">★</sup>}</a>
              <DemoButton unit={u}/></div>)}
          </div>}
      </main>
    </div>
  </div>;
}

const root = document.getElementById('root')!;
void loadAllUnits().then(units=>createRoot(root).render(<Reader units={units}/>))
  .catch(error=>{console.error(error);root.textContent='文件未能完整打开，请重新下载全书互动速记。';});
