import { useState } from 'react';
import { Choice, Explain, Flow, Slider } from '../components/visuals/Parts';
import { workbenchFor } from '../core/algorithms/workbench';
import { initialValues, restoreValues, type Input, type Model, type Result } from '../core/algorithms/workbench/model';
import type { LabProps } from './algoRegistry';
import { WorkbenchFigure } from './WorkbenchFigure';
import '../styles/workbench.css';

function shown(control:Input,value:number) {
  if ('choices' in control) return control.choices[value];
  return control.format ? control.format(value) : String(Number(value.toFixed(6)))+(control.unit ? ' '+control.unit : '');
}

function NumericControl({input,value,set}:{
  input:Extract<Input,{min:number}>; value:number; set:(value:number)=>void;
}) {
  const [draft,setDraft]=useState<string>();
  const {label,min,max,step=1}=input;
  const slider=<Slider {...{label,min,max,step,value,set}} format={v=>shown(input,v)}/>;
  if ((max-min)/step<=64) return slider;
  return <div className={'bench-numeric'+(input.format?'':' bench-direct')}>
    {slider}
    {input.format && <small>十进制</small>}
    <input type="number" aria-label={label+'精确输入'} min={min} max={max} step={step}
      title={'直接输入 '+min+' 至 '+max+' 之间的数，步长 '+step}
      value={draft??value}
      onChange={e=>{
        const el=e.currentTarget;
        setDraft(el.value);
        if(Number.isFinite(el.valueAsNumber)&&el.validity.valid)set(el.valueAsNumber);
      }}
      onBlur={()=>setDraft(undefined)}
      onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/>
    {!input.format && input.unit && <small>{input.unit}</small>}
  </div>;
}

function Output({ result, update, revision }: { result:Result; update:(index:number,n:number)=>void; revision:number }) {
  return <>
    {result.diagram && <WorkbenchFigure key={revision} d={result.diagram} update={update}/>}
    {result.caption && <strong className="bench-caption">{result.caption}</strong>}
    {!!result.cells?.length && <div className="bench-cells">
      {result.cells.map(({label,value,state},i)=><div key={i} data-state={state}>
        <small>{label}</small><b>{value}</b>
      </div>)}
    </div>}
    {result.table && <div className="bench-grid">
      <table className="mini-table" style={{minWidth:result.table.headers.length*82}}>
        <thead><tr>{result.table.headers.map((h,i)=><th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{result.table.rows.map((row,i)=>
          <tr key={i} className={result.table?.active?.includes(i)?'mini-on':''}>
            {row.map((v,j)=><td key={j}>{v}</td>)}
          </tr>)}</tbody>
      </table>
    </div>}
    <Flow steps={result.steps} stoppedAt={result.caution ? result.steps.length-1 : undefined}/>
    <Explain caution={result.caution}>{result.note}</Explain>
  </>;
}

function ShareConditions({number,values}:{number:string;values:number[]}) {
  // Share only numeric controls. Never include notebook, user data, origin query, or a local file path.
  const base=document.documentElement.dataset.guide==='portable'||location.protocol==='file:' ?
    'https://teng78.github.io/ics-lab/' : new URL('./',location.href).href;
  const href=base+'#/unit/u-'+number.replaceAll('.','-')+'?view=demo&v='+values.join(',');
  const [copy,setCopy]=useState<{href:string;manual:boolean}>();
  async function share(){
    try {await navigator.clipboard.writeText(href);setCopy({href,manual:false});}
    catch {setCopy({href,manual:true});}
  }
  const active=copy?.href===href;
  return <>
    <button type="button" onClick={share} title="复制含当前参数的公开演示链接" aria-live="polite">
      {active&&!copy.manual?'已复制链接':'复制演示链接'}
    </button>
    {active&&copy.manual&&<label className="bench-share">请手动复制链接
      <input readOnly aria-label="当前演示链接" value={href} onFocus={e=>e.target.select()}/>
    </label>}
  </>;
}

function Interactive({ model, spec, replay }: LabProps & {model:Model}) {
  const [restored]=useState(()=>restoreValues(model,replay?.init));
  const [values,setValues]=useState(()=>restored??initialValues(model));
  const [saved,setSaved]=useState<number[]>();
  const [hidden,setHidden]=useState(false);
  const [revision,refresh]=useState(0);
  const result=model.compute(values);
  const update=(i:number,n:number)=>{
    if(result.diagram?.kind==='locks')refresh(r=>r+1);
    setValues(old=>old.map((v,j)=>i===j?n:v));
  };
  const snapshot=saved && model.compute(saved);
  return <section className="lab lab--workbench" data-lab-kind={spec.kind} data-topic={String(spec.params.number)}>
    <div className="bench-title">
      <h4>{spec.title}</h4>
      {replay?.init!==undefined&&values===restored&&<small>已载入分享参数</small>}
      <button type="button" onClick={()=>{setValues(initialValues(model));setSaved(undefined);setHidden(false);refresh(r=>r+1);}}>重置实验</button>
    </div>
    <p className="lab__question">{spec.question}</p>
    {replay?.init!==undefined&&!restored&&<p role="status">链接里的参数不适用，已使用默认条件。</p>}
    <p className="bench-assumptions">{model.assumptions}</p>
    <div className="bench-pad">
      <div className="bench-controls">
        {model.inputs.map((c,i)=>'choices' in c ?
          <Choice key={i} label={c.label} items={c.choices} selected={values[i]} set={v=>update(i,v)}/> :
          <NumericControl key={i} input={c} value={values[i]} set={v=>update(i,v)}/>)}
      </div>
      <div className="bench-actions">
        <span>{model.try}</span>
        <button type="button" aria-pressed={hidden} onClick={()=>setHidden(!hidden)}>{hidden?'看计算结果':'遮住结果'}</button>
        <button type="button" aria-pressed={!!saved} onClick={()=>setSaved(saved?undefined:values)}>{saved?'清除对照':'留作对照'}</button>
        <ShareConditions number={String(spec.params.number)} values={values}/>
      </div>
      {saved && snapshot && <div className="bench-compare">
        <strong>已记下</strong>
        <span>{model.inputs.map((item,i)=>item.label+' '+shown(item,saved[i])).join(' · ')}</span>
        <ul>{snapshot.steps.map(([name,value],i)=><li key={i}>{name} <b>{value}</b></li>)}</ul>
      </div>}
      <div className={hidden?'bench-output covered':'bench-output'}><Output result={result} update={update} revision={revision}/></div>
      {hidden && <div className="bench-predict">先调整条件，自己推一遍，再点「看计算结果」核对。</div>}
    </div>
  </section>;
}

export function WorkbenchLab(props:LabProps) {
  const number=String(props.spec.params.number);
  const model=workbenchFor(number);
  if (!model) return <section className="lab lab--invalid" data-lab-kind={props.spec.kind}>
    <p className="lab__missing" role="alert">未找到 {number} 的互动计算。</p>
  </section>;
  const raw=props.replay?.init;
  return <Interactive key={number+':'+(typeof raw==='string'?raw:'')} {...props} model={model}/>;
}
