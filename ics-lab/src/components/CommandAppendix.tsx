import { useState } from 'react';
import { appendices, appendixHref, findCommands, type Appendix } from '../content/appendices';
import { buildStages, executableLines, gccCommand, gdbMove, gdbStop, sourceLines, type DebugAction } from '../core/algorithms/appendix';
import { guideHref } from '../content/guides';
import { Icon } from './Icon';
import '../styles/appendix.css';

function GccBuilder() {
  const [stage,stop]=useState(1);
  const [opt,choose]=useState('-O0');
  const [flags,toggle]=useState([true,true,false]);
  const command=gccCommand(stage,opt,flags[0],flags[1],flags[2]);
  const [copy,setCopy]=useState('');
  async function copyCommand(){
    try{await navigator.clipboard.writeText(command);setCopy(command);}
    catch {setCopy('manual');}
  }
  return <section className="cmd-experiment">
    <h3>从 demo.c 出发，停在哪一步？</h3>
    <div className="cmd-stages" role="group" aria-label="选择生成阶段">
      {buildStages.map((s,i)=><button key={s.name} type="button" aria-pressed={stage===i} data-before={i<stage} onClick={()=>stop(i)}>
        <small>{i+1} · {s.name}</small><b>{s.out}</b><span>{s.flag||'完整构建'}</span>
      </button>)}
    </div>
    <div className="cmd-options">
      <label>优化 <select aria-label="优化级别" value={opt} onChange={e=>choose(e.target.value)}>
        {['-O0','-O1','-O2','-O3','-Os'].map(f=><option key={f}>{f}</option>)}
      </select></label>
      {['-g 调试信息','-Wall 常用警告','-DLIMIT=8 定义宏'].map((item,i)=>
        <label key={item}><input type="checkbox" checked={flags[i]} onChange={()=>toggle(old=>old.map((v,j)=>j===i?!v:v))}/>{item}</label>)}
    </div>
    <div className="cmd-shell"><code aria-live="polite">{command}</code>
      <button type="button" onClick={()=>void copyCommand()}>{copy===command?'已复制':copy==='manual'?'可选中命令复制':'复制命令'}</button>
    </div>
    <p>{buildStages[stage].description} {stage===0?'此时还没有生成指令，也无法用 .i 做可执行文件的单步调试。':
      opt!=='-O0'&&flags[0]?'优化可能改变行号与机器指令的对应关系。':
      stage===3&&flags[0]?'试试在附录 B 的 GDB 模拟器中走一遍这个程序。':'这里仅组合示例命令，不会实际运行编译器。'}</p>
    <details><summary>查看示例源文件 demo.c</summary><pre>{sourceLines.join('\n')}</pre></details>
  </section>;
}

function GdbWalk() {
  const [pc,setPc]=useState(-1);
  const [breaks,setBreaks]=useState([6]);
  const [cmd,setCmd]=useState('break demo.c:6');
  const state=gdbStop(pc);
  const commands:[DebugAction,string][]=[['run','重新运行到断点'],['step','单步进入'],['next','单步越过'],['finish','回到调用者'],['continue','继续运行']];
  function run(c:DebugAction) {
    setPc(gdbMove(pc,c,breaks));
    setCmd(c);
  }
  return <section className="cmd-experiment">
    <h3>同一个函数，走进去还是跨过去？</h3>
    <p>默认在第 6 行停下。依次点 run、next、step，再用 finish 回到 main。此处按关键源码行推演，省略函数序言、右花括号等停顿。真实行号受编译器和调试信息影响。</p>
    <div className="cmd-debug">
      <div className="cmd-source" aria-label="demo.c 源码和断点">
        {sourceLines.map((line,i)=>{
          const n=i+1, on=breaks.includes(n);
          return <div key={i} data-current={n===state.line}>
            {executableLines.includes(n)?
              <button aria-label={'第 '+n+' 行断点'} aria-pressed={on} type="button" onClick={()=>{
                setBreaks(list=>on?list.filter(x=>x!==n):[...list,n]);
                setCmd((on?'clear':'break')+' demo.c:'+n);
              }}>{on?'●':'○'}</button>:<span/>}
            <small>{n}</small><code>{line}</code>
          </div>;
        })}
      </div>
      <div className="cmd-stop" aria-live="polite">
        <span>(gdb) {cmd}</span><b>{state.location}</b>
        <small>当前帧的变量</small><code>{state.locals}</code>
        <small>调用栈 · bt</small><code>{state.frames.join('\n')||'—'}</code>
      </div>
    </div>
    <div className="cmd-actions">
      {commands.map(([c,title])=><button type="button" onClick={()=>run(c)} key={c} title={title}
        disabled={c!=='run'&&(!state.live||c==='finish'&&!state.nested)}>{c}</button>)}
      <button type="button" onClick={()=>{setPc(-1);setBreaks([6]);setCmd('break demo.c:6');}}>重置</button>
    </div>
    <p role="status">{state.explanation}</p>
  </section>;
}

export function CommandAppendix({entry,query='',offline=false}:{entry:Appendix;query?:string;offline?:boolean}) {
  const [find,setFind]=useState(query);
  const [group,setGroup]=useState('全部');
  const categories=['全部',...new Set(entry.rows.map(r=>r[0]))];
  const rows=findCommands(entry,find,group);
  const gcc=entry.id==='gcc';
  return <article className="commands">
    {offline&&<nav className="cmd-actions" aria-label="切换附录">{appendices.map(a=><a key={a.id} href={appendixHref(a.id)} aria-current={entry===a?'page':undefined}>{a.label}</a>)}</nav>}
    <div className="cmd-heading">
      <small>{entry.source} · 本站整理与演示</small>
      <h2>{entry.title}</h2><p>{entry.lead}</p>
    </div>
    {gcc?<GccBuilder/>:<GdbWalk/>}
    <div className="cmd-heading"><h3>常用{gcc?'选项':'命令'}速查</h3></div>
    <div className="cmd-options" role="search">
      <label><Icon name="search" size={16}/><input type="search" aria-label="查找附录命令" value={find} placeholder={gcc?'输入 -S、调试、链接…':'输入 break、断点、单步…'} onChange={e=>{setFind(e.target.value);setGroup('全部');}}/></label>
      <select aria-label="命令类别" value={group} onChange={e=>setGroup(e.target.value)}>
        {categories.map(x=><option key={x}>{x}</option>)}
      </select>
      <span role="status">{rows.length} / {entry.rows.length} 条</span>
      {(find||group!=='全部')&&<button type="button" onClick={()=>{setGroup('全部');setFind('');}}>显示全部</button>}
    </div>
    {rows.length?<table className="cmd-table">
      <thead><tr><th scope="col">{gcc?'选项':'命令'}</th><th scope="col">什么时候用</th><th scope="col">试一条</th></tr></thead>
      <tbody>{rows.map(([,name,purpose,example])=><tr key={name}><th scope="row"><code>{name}</code></th><td>{purpose}</td><td><code>{example}</code></td></tr>)}</tbody>
    </table>:<p>没找到相应条目。可以换成命令名、中文用途或清除筛选。</p>}
    {!gcc&&<p>读 x/4xb 时，4 是单元数，x 表示十六进制，b 是 1 字节。宽度还可写 h、w、g，分别是 2、4、8 字节。格式 d 显示有符号十进制，u 显示无符号十进制，c 显示字符。前置星号可按地址指定 list 和 break 的位置。</p>}
    <nav className="cmd-actions" aria-label="附录关联课程">
      <b>回到讲义</b>
      {entry.links.map(([n,title])=><a key={n} href={guideHref(n)}>{n} {title}</a>)}
    </nav>
  </article>;
}
