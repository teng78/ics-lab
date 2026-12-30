import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Unit } from '../content';
import type { Concept } from '../content/guides/types';
import { featuredExamples } from '../content/examples';
import { useUnit } from './useUnit';
import { LabHost } from '../labs/LabHost';
import { Icon } from './Icon';
import { SourceBadge } from './SourceBadge';
import { visualsFor } from './visuals';
import { RichText } from './Math';

export function demoHref(unit: Unit, definition?: string, panel = 0) {
  return '#/unit/' + unit.unitId + '?view=demo' + (definition ? '&d=' + encodeURIComponent(definition) : '')
    + (panel > 0 ? '&panel=' + panel : '');
}

export function RecallQuestion({ concept, open = false }: { concept: Concept; open?: boolean }) {
  return <details className="concept-question" open={open}>
    <summary>{concept.ask}</summary>
    <p>{concept.why}</p>
  </details>;
}

// 数字指第 7 章的章末习题，字符串用教材单元 ID 或往年卷题号。
const relatedExamples: Record<string, [number | string, string, string][]> = {
  '2.3.2': [['u-2-3-3', 'f32-encode?step=2', '移动小数点，观察真阶']],
  '2.3.3': [['u-2-3-3', 'f32-encode', '例题 04 · 四种浮点转换'], ['u-2-3-3', 'special', '翻转一位判断特殊值']],
  'ex-2-3-3-1': [['u-2-3-3', 'f32-encode', '逐步编码 −0.75'], ['u-2-3-3', 'f64-encode', '练习双精度编码']],
  'ex-2-3-3-2': [['u-2-3-3', 'f32-decode', '按位解码 C0A0 0000H'], ['u-2-3-3', 'f64-decode', '练习双精度解码']],
  '2.3.4': [['u-2-3-3', 'round', '比较 float 和 double 存下的 0.1']],
  '2.6.7': [['u-2-3-3', 'round?x=16777217', '用 16777217 试一次就近舍入']],
  '2.5.2': [[4, 'lab', '从两个字节读出 short']],
  '3.2.3': [[6, 'walk', '跟着 addl 计算数组地址']],
  '4.3.1': [[6, 'walk', '拖动下标看数组跨页'], ['pp-2014ji-Q5', 'row64', '看矩阵的一行如何拆成 8 个块']],
  '6.1.4': [['pp-2014ji-Q5', 'column96', '例题 05 · 按列读为什么也能命中？']],
  '6.4.1': [[4, 'lab', '按地址找数据块'], ['pp-2014ji-Q5', 'row128', '换出旧块会增加缺失吗？']],
  '6.4.2': [[4, 'lab', '按地址找行号和标记'], ['pp-2014ji-Q5', 'column96', '例题 05 · 跟踪 128 个块的映射']],
  '7.1.1': [[4, 'library', '用图书馆理解虚拟地址']],
  '7.1.2': [[6, 'load', '谁装入段寄存器']],
  '7.1.3': [[6, 'load', '六步装入 DS'], [6, 'lab', '切换 GDT 和 LDT']],
  '7.2.1': [[4, 'pages', '读两级页表']],
  '7.2.2': [[6, 'walk', '追踪同一条指令的两次访存']],
  '7.2.3': [[4, 'lab', '翻转地址位'], [6, 'walk', '两级页表查地址']],
  '7.2.4': [[4, 'library', '快表像手边的便签'], [6, 'walk', '在四路 TLB 中选组']],
  '7.3.1': [[4, 'pages', '模拟读页表']],
  '7.3.2': [[4, '', '跟图 7.27 读 short'], [6, 'walk', '比较取指与取数']],
  '7.3.3': [[4, 'lab', '按物理地址查 Cache']],
  '7.4': [[6, 'lab', '试一次越权或越界']],
  '7.5.1': [[6,'load','谁把选择符装入 DS'], [6,'lab','改描述符，再试着重装 DS'], [6,'walk','沿一道原题看分段与分页']],
  '7.5.2': [[4,'pages','翻两层页表'], [6,'walk','按题图查页目录与页表']],
  '7.6.1': [[4,'library','区分地址翻译与数据缓存']],
  '7.6.2': [[6,'walk','对照 IA-32 的二级查表路径']],
  '7.6.3': [[6,'answers','缺页异常会回到哪里']],
  '8.2.2': [[6, 'answers', '缺页时 CR2 保存什么']],
  '8.3.2': [[6,'answers','缺页时怎样保留故障现场']],
};

export function ExampleLinks({ number }: { number: string }) {
  const links = relatedExamples[number];
  if (!links) return null;
  return <div className="see-example">{links.map(([exercise, section, title]) => {
    const example = featuredExamples.find(e => typeof exercise === 'number'
      ? e.chapter === 7 && e.exercise === exercise
      : e.textbook?.unitId === exercise || e.paper?.questionId === exercise);
    const prefix = document.documentElement.dataset.guide === 'portable' ? 'https://teng78.github.io/ics-lab/' : '';
    return example && <a key={exercise + section} href={prefix + example.href + (section ? '#' + section : '')}
      target="_blank" rel="noopener noreferrer"><Icon name="external" size={15}/>{title}</a>;
  })}</div>;
}

function chosenConcept(unit: Unit, id?: string) {
  if (id && unit.concepts && Object.hasOwn(unit.concepts, id)) return unit.concepts[id];
}

function DemoContent({ unit, definition, panel, setActive, snapshot }: {
  unit: Unit; definition?: string; panel: number; setActive: (next: number) => void; snapshot?:string;
}) {
  const concept = chosenConcept(unit, definition);
  const visuals = visualsFor(unit.bookNumber, concept?.sourceId ?? definition);
  const active = Number.isInteger(panel) && panel >= 0 && panel < visuals.length + unit.labs.length ? panel : 0;
  const [run, setRun] = useState(0);
  const Panel = visuals[active]?.[1];
  const spec = unit.labs[active - visuals.length];
  return <div className="demo-body">
    {(concept || unit.guide) && <div className="demo-note">
      <p><RichText text={concept?.brief ?? unit.guide?.story ?? ''}/></p>
      {concept && <RecallQuestion concept={concept}/>}
    </div>}
    <ExampleLinks number={unit.bookNumber}/>
    {(spec?.kind !== 'workbench' || visuals.length + unit.labs.length > 1) && <div className="demo-line">
      {visuals.length + unit.labs.length === 1 ? <strong>本节实验</strong> : <div role="group" aria-label="切换实验">
        {visuals.map(([label], i) => <button key={label} type="button" aria-pressed={i === active}
          onClick={() => setActive(i)}>{label}</button>)}
        {unit.labs.map((l, i) => <button key={l.id} type="button" aria-pressed={i + visuals.length === active} title={l.title}
          onClick={() => setActive(i + visuals.length)}>本节实验{unit.labs.length > 1 && ' ' + (i + 1)}</button>)}
      </div>}
      <button type="button" onClick={() => setRun(run + 1)}>恢复初始条件</button>
    </div>}
    {Panel && <div className="mini-view" key={active + '-' + run}><Panel/></div>}
    {spec && <LabHost key={spec.id + '-' + run} spec={spec}
      replay={spec.kind==='workbench' && snapshot!==undefined ? {init:snapshot}:undefined}/>}
  </div>;
}

export function DemoButton({ unit, definition, text = '看演示', initialPanel = 0 }: {
  unit: Unit; definition?: string; text?: string; initialPanel?: number;
}) {
  const [show, setShow] = useState(false);
  const [panel, setPanel] = useState(0);
  const open = useCallback((dialog: HTMLDialogElement | null) => {
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  const title = chosenConcept(unit, definition)?.label ?? unit.title;
  if (unit.labs.length === 0) return null;
  return <>
    <button type="button" className="demo-trigger" aria-haspopup="dialog" aria-label={text + ' · ' + title}
      onClick={() => { setPanel(initialPanel); setShow(true); }}>
      <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M5 3v14l11-7Z"
        fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>{text}
    </button>
    {show && createPortal(<dialog className="concept-demo" ref={open} aria-labelledby="demo-heading"
      onClose={() => setShow(false)} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="demo-header">
        <h2 id="demo-heading">{unit.bookNumber}　{title}</h2>
        <a href={demoHref(unit, definition, panel)} target="_blank" rel="noopener noreferrer">
          单独打开 <Icon name="external" size={14}/>
        </a>
        <button type="button" aria-label="关闭演示" onClick={e => e.currentTarget.closest('dialog')?.close()}>
          <Icon name="close" size={20}/>
        </button>
      </div>
      <DemoContent unit={unit} definition={definition} panel={panel} setActive={setPanel}/>
    </dialog>, document.body)}
  </>;
}

export function StandaloneDemo({ unitId, definition, panel, snapshot }: {
  unitId: string; definition?: string; panel?: string; snapshot?:string;
}) {
  const { unit, loading, error } = useUnit(unitId);
  const concept = unit && chosenConcept(unit, definition);
  const title = concept?.label ?? unit?.title;
  useEffect(() => { if (title) document.title = title + ' · 互动演示 | ICS Lab'; }, [title]);
  if (!unit) return <main className="demo-page">{loading ? '正在加载演示…' :
    <><h1>{error || '没有这个演示'}</h1><a href="#/">回到课程目录</a></>}</main>;
  return <main className="demo-page">
    <div className="demo-line">
      <a href={'#/unit/' + unitId + (concept ? '?a=' + encodeURIComponent(concept.sourceId ?? definition!) : '')}>← 返回 {unit.bookNumber} 讲义</a>
      <a href={'#/chapter/' + unit.chapter + '?a=summary'}>第 {unit.chapter} 章概念速记</a>
    </div>
    <h1>{title} <SourceBadge source={{ tag:'supplement' }}/></h1>
    <DemoContent unit={unit} definition={definition} panel={Number(panel)} snapshot={snapshot}
      setActive={next => { window.location.hash = demoHref(unit, definition, next); }}/>
  </main>;
}
