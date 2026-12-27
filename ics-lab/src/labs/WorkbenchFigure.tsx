import { useId, useState, type ReactNode } from 'react';
import { displayNumber, h, type Diagram } from '../core/algorithms/workbench/model';

type Detail<K extends Diagram['kind']> = Extract<Diagram,{kind:K}>;
type Tone = 'ink' | 'main' | 'good' | 'stop' | 'quiet';
type Update = (index:number,value:number)=>void;

// Each figure may appear several times on one page, including inside a modal.
function Drawing({height,description,children}:{
  height:number;description:string;children:(id:string)=>ReactNode;
}) {
  const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
  return <div className="bench-vector">
    <svg viewBox={'0 0 680 '+height} role="img" aria-label={description}>
      <defs>{['main','good','stop','quiet','ink'].map(t=>
        <marker key={t} id={id+t} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path data-tone={t} fill="currentColor" d="M0 0L10 5L0 10Z"/>
        </marker>)}</defs>
      {children(id)}
    </svg>
  </div>;
}

function Arrow({id,d,tone='main'}:{id:string;d:string;tone?:Tone}) {
  return <path data-tone={tone} d={d} stroke="currentColor" fill="none" strokeWidth="2.5"
    strokeLinecap="round" strokeLinejoin="round" markerEnd={'url(#'+id+tone+')'}/>;
}

function Box({x,y,w=134,title,detail,tone='main'}:{
  x:number;y:number;w?:number;title:string;detail:string;tone?:Tone;
}) {
  return <g data-tone={tone} transform={'translate('+x+' '+y+')'}>
    <rect x={-w/2} y={-28} width={w} height="56" rx="9" stroke="currentColor" fill="var(--bg)"/>
    <rect x={-w/2} y={-28} width={w} height="56" rx="9" fill="currentColor" fillOpacity=".065"/>
    <text y="-4" className="fig-heading">{title}</text>
    <text y="17">{detail}</text>
  </g>;
}

function Paging({d}:{d:Detail<'paging'>}) {
  const {pde,pt,pte,frame,offset,fault}=d;
  const missingDir=fault===1,missing=missingDir||fault===2;
  const status=missingDir?'目录项缺席':missing?'页表项缺席':fault?'只读，禁止写入':'访问 '+h(frame*4096+offset,5);
  return <Drawing height={142} description={'页目录、二级页表和数据页。'+status}>{id=><>
    <text x="100" y="24">CR3 → 1000H</text>
    <text x="340" y="24">{missingDir?'停止查表':'表基址 '+h(pt)}</text>
    <text x="580" y="24">{missing?'没有页框':'页基址 '+h(frame*4096,5)}</text>
    <Box x={100} y={69} w={176} title={'① 目录项 '+h(pde)} detail={missingDir?'P = 0':'指向 '+h(pt)}
      tone={missingDir?'stop':'main'}/>
    {!missingDir&&<Arrow id={id} d="M190 69H249"/>}
    <Box x={340} y={69} w={176} title={missingDir?'② 页表项':'② 页表项 '+h(pte)}
      detail={missingDir?'未读取':missing?'P = 0':'页框号 '+h(frame)} tone={missingDir?'quiet':missing?'stop':'main'}/>
    {!missing&&<Arrow id={id} d="M430 69H489" tone={fault?'stop':'good'}/>}
    <Box x={580} y={69} w={176} title={'③ 加偏移 '+h(offset,3)}
      detail={missing?'未访问':status} tone={missing?'quiet':fault?'stop':'good'}/>
    <text x="340" y="124" data-tone={fault?'stop':'good'}>{fault?status+'，本次访问引发页故障':'前两步每项 4 B，最后一步每页 1000H 字节。偏移原样保留。'}</text>
  </>}</Drawing>;
}

function Mark({d}:{d:Detail<'mark'>}) {
  const {order,connect,secondRoot}=d;
  const mark=(n:number):Tone=>order.includes(n)?'good':'quiet';
  const x=[87,255,425,593];
  return <Drawing height={162} description={'从根可达的对象按顺序为 '+order.map(i=>'ABCD'[i]).join('、')}>{id=><>
    <text x={x[0]} y="23" data-tone="main" className="fig-heading">根 1</text>
    <Arrow id={id} d="M87 33V65"/>
    {secondRoot>0&&<>
      <text x={x[secondRoot]} y="23" data-tone="main" className="fig-heading">根 2</text>
      <Arrow id={id} d={'M'+x[secondRoot]+' 33V65'}/>
    </>}
    {x.map((cx,i)=><Box key={i} x={cx} y={96} w={100} title={'对象 '+'ABCD'[i]}
      detail={order.includes(i)?'标记 '+(order.indexOf(i)+1):'可回收'} tone={order.includes(i)?'good':'stop'}/>)}
    {connect?<Arrow id={id} d="M139 96H202" tone="good"/>:<text x="170" y="101" data-tone="stop">断开</text>}
    <Arrow id={id} d="M307 87H372" tone={mark(1)}/>
    <Arrow id={id} d="M373 106H308" tone={mark(2)}/>
    <Arrow id={id} d="M541 96H478" tone={mark(3)}/>
    <text x="340" y="149">B 与 C 互相引用。沿 C 的出边走，能回到 B，走不到 D。</text>
  </>}</Drawing>;
}

function Fork({d}:{d:Detail<'fork'>}) {
  const list=d.processes;
  const fail=list.length===1;
  const locate=(pid:number)=>list.find(p=>p.pid===pid);
  const box=(pid:number,x:number,y:number,tone:Tone)=>{
    const row=locate(pid);
    return row?<Box x={x} y={y} title={'PID '+pid} detail={'x = '+row.x} tone={tone}/>:null;
  };
  return <Drawing height={fail?98:185} description={'创建结束时 '+list.map(p=>'PID '+p.pid+' 的 x 为 '+p.x).join('，')}>{id=><>
    <text x="80" y="51">第一次 fork</text>
    {box(40,247,46,'main')}
    {fail?<text x="506" y="51" data-tone="stop">返回 −1，只有原进程</text>:<>
      <Arrow id={id} d="M316 46H438"/>
      <text x="377" y="32" data-tone="main">创建</text>
      {box(41,508,46,'main')}
      <text x="80" y="146">第二轮 fork</text>
      {[42,43].map((pid,i)=>{
        const cx=i?508:247;
        return <g key={pid}>{locate(pid)?<>
          <Arrow id={id} d={'M'+cx+' 76V110'} tone="good"/>
          {box(pid,cx,141,'good')}
        </>:<text x={cx} y="146" data-tone="quiet">跳过</text>}</g>;
      })}
    </>}
  </>}</Drawing>;
}

function Speed({d}:{d:Detail<'time'>}) {
  const {fixed,changed,target,reached}=d;
  return <div className="fig-speed">
    <div className="fig-key"><span>不变 {fixed} s</span><span>可加速部分</span>
      <b data-tone={reached?'good':'stop'}>虚线为目标 {displayNumber(target,3)} s</b>
    </div>
    {[100-fixed,changed].map((v,i)=><div className="fig-speed-row" key={i}>
      <span>{i?'优化后':'优化前'}</span>
      <div className="fig-track">
        <span style={{width:fixed+'%'}}/><span style={{width:v+'%'}}/>
        <i data-tone={reached?'good':'stop'} style={{left:target+'%'}}/>
      </div>
      <b>{displayNumber(fixed+v,3)} s</b>
    </div>)}
  </div>;
}

function Pipeline({d}:{d:Detail<'pipeline'>}) {
  const {cycles,batches,depth,tick}=d;
  return <div className="fig-scroll">
    <div className="fig-pipe" style={{gridTemplateColumns:'64px repeat('+cycles+',minmax(24px,1fr))'}}>
      {Array.from({length:depth+1},(_,i)=><div key={i}>
        <b>{i?'第 '+i+' 段':'拍号'}</b>
        {Array.from({length:cycles},(_,j)=>{
          const batch=j+2-i;
          const busy=batch>=1&&batch<=batches;
          return <span key={j} data-now={j+1===tick} data-busy={i>0&&busy}>
            {i===0?j+1:busy?batch:'·'}
          </span>;
        })}
      </div>)}
    </div>
    <small>格内数字是批次编号。沿右下方看同一批，沿高亮列看第 {tick} 拍。</small>
  </div>;
}

function Address({d,update}:{d:Detail<'address'>;update:Update}) {
  const {bytes,prefix}=d;
  return <div className="fig-address">
    <div className="fig-key">
      <span>网络 {prefix} 位</span><span>主机 {32-prefix} 位</span>
      <small>点后两组中的任意一位即可翻转</small>
    </div>
    <div className="fig-octets">{bytes.map((v,i)=><div key={i}>
      <b>{v}</b>
      <div>{Array.from({length:8},(_,k)=>{
        const n=i*8+k, mask=1<<(7-k),bit=v&mask?1:0,network=n<prefix;
        return i<2?<span key={n} data-net>{bit}</span>:
          <button key={n} type="button" data-net={network} aria-pressed={!!bit}
            aria-label={'翻转 IPv4 第 '+(31-n)+' 位，'+(network?'网络位':'主机位')}
            onClick={()=>update(i-1,v^mask)}>{bit}</button>;
      })}</div>
    </div>)}</div>
  </div>;
}

function Locks({d}:{d:Detail<'locks'>}) {
  const {history}=d;
  const [step,go]=useState(history.length-1);
  const {action,owners,waits}=history[step];
  const desc=(i:number)=>['a','b'].filter((_,j)=>owners[j]===i).join('、')||'无';
  const blocked=waits.every(v=>v>=0);
  const tone:Tone=blocked?'stop':'main';
  return <>
    <div className="fig-seek">
      <button type="button" disabled={step===0} onClick={()=>go(0)}>从头看</button>
      <button type="button" disabled={step===0} onClick={()=>go(step-1)}>上一步</button>
      <b aria-live="polite">{step+1} / {history.length}　{action}</b>
      <button type="button" disabled={step+1===history.length} onClick={()=>go(step+1)}>下一步</button>
      <button type="button" disabled={step+1===history.length} onClick={()=>go(history.length-1)}>看结局</button>
    </div>
    <Drawing height={117} description={'第 '+(step+1)+' 步。A 持锁 '+desc(0)+'。B 持锁 '+desc(1)+(blocked?'，出现等待环':'，无等待环')}>{id=><>
      <Box x={116} y={58} title="线程 A" detail={'持锁 '+desc(0)} tone={waits[0]>=0?tone:'good'}/>
      <Box x={564} y={58} title="线程 B" detail={'持锁 '+desc(1)} tone={waits[1]>=0?tone:'good'}/>
      {waits[0]>=0&&<>
        <Arrow id={id} d="M186 42H494" tone={tone}/>
        <text x="340" y="30" data-tone={tone}>A 等 B 释放</text>
      </>}
      {waits[1]>=0&&<>
        <Arrow id={id} d="M494 74H186" tone={tone}/>
        <text x="340" y="99" data-tone={tone}>B 等 A 释放</text>
      </>}
      <text x="340" y="63" data-tone={blocked?'stop':'good'} className="fig-heading">{blocked?'形成等待环':'无等待环'}</text>
    </>}</Drawing>
  </>;
}

export function WorkbenchFigure({d,update}:{d:Diagram;update:Update}) {
  let drawing:ReactNode;
  switch (d.kind) {
    case 'paging': drawing=<Paging d={d}/>; break;
    case 'mark': drawing=<Mark d={d}/>; break;
    case 'fork': drawing=<Fork d={d}/>; break;
    case 'pipeline': drawing=<Pipeline d={d}/>; break;
    case 'time': drawing=<Speed d={d}/>; break;
    case 'address': drawing=<Address d={d} update={update}/>; break;
    case 'locks': drawing=<Locks d={d}/>; break;
  }
  return <div className="bench-figure" data-figure={d.kind}>{drawing}</div>;
}
