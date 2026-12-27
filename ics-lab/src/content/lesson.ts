import type { Block, Exercise, UnitContent, Term } from './types';
import type { Concept, UnitGuide } from './guides/types';

/** One record owns the textbook definition, original memory aid and its application.
 * A definition ID is local to one lesson. Append new entries so URLs stay stable. */
export type Point = [
  page: number, label: string, english: string,
  explanation: string, pitfall: string, brief: string, ask: string, why: string,
];
/** A list contains the correct option first and at least two plausible distractors.
 * Strings are numeric answers except for the literals true/false. */
export type Practice = [prompt:string, answer:string[]|string, hint:string, firstStep:string, ...steps:string[]];
export interface Lesson {
  /** Use textbook numbers here and in requires, not route IDs. */
  page:number;
  requires:string[];
  opening:string;
  focus:[string,string,string,...string[]];
  guide:UnitGuide;
  points:[Point,Point,Point,...Point[]];
  terms?:Term[];
  /** Extra original comparisons, diagrams, code or formulae for this particular lesson. */
  body?:Block[];
  table?:[caption:string, headers:string[], firstRow:string[], ...rows:string[][]];
  example:[title:string, problem:string, first:string, second:string, ...steps:string[]];
  lab:[shortcut:string, title:string, question:string];
  practice:[Practice,Practice,Practice,...Practice[]];
}

export interface GuidedContent extends UnitContent {
  guide:UnitGuide;
  concepts:Record<string,Concept>;
}

function question(id:string, index:number, [prompt, answer, hint, ...solution]:Practice):Exercise {
  const common = {
    id:id+'-q'+(index+1), prompt, level:Math.min(3,index+1) as 1|2|3,
    hints:[hint], solution, keyStep:hint, source:{tag:'original' as const},
  };
  if (Array.isArray(answer)) {
    // Rotate by a stable amount so editing another lesson never changes a saved answer.
    const pos=(Array.from(id).reduce((s,c)=>s+c.charCodeAt(0),0)+index)%answer.length;
    const options=answer.map((_,i)=>({label:'ABCDEFGH'[i],text:answer[(i+answer.length-pos)%answer.length]}));
    return {...common,kind:'choice',options,answer:options[pos].label};
  }
  if(answer==='true'||answer==='false')return {...common,kind:'judge',answer};
  return {...common,kind:'numeric',answer};
}

export function defineLesson(number:string,d:Lesson):GuidedContent {
  const toId=(n:string)=>'u-'+n.replaceAll('.','-');
  const unitId=toId(number);
  const book={tag:'textbook' as const,page:d.page,bookRef:number,verified:true};
  const authored={tag:'supplement' as const,note:'本站根据本节知识点编写，数值与条件以题中说明为准。'};
  const blocks:Block[]=[
    {kind:'callout',title:'考点速览',tone:'tip',items:d.focus,source:authored},
  ];
  const concepts:Record<string,Concept>={};
  const terms:Term[]=[];
  const cards=d.points.map(([page,label,en,text,counterexample,brief,ask,why],i)=>{
    const id='def-'+unitId.slice(2)+'-'+(i+1);
    blocks.push({kind:'definition',id,label,text,counterexample,source:{...book,page}});
    concepts[id]={label,brief,ask,why};
    terms.push({zh:label,en});
    return {id:unitId+'-c'+(i+1),front:ask,back:why,oneLine:brief,tags:[number,label],source:authored};
  });
  if(d.table){
    const [caption,head,...rows]=d.table;
    blocks.push({kind:'table',caption,head,rows,source:authored});
  }
  blocks.push(...d.body??[]);
  const [shortcut,title,questionText]=d.lab;
  const [label,text,...steps]=d.example;
  blocks.push(
    {kind:'lab',lab:{id:'lab-'+unitId.slice(2),kind:'workbench',title,question:questionText,params:{number,shortcut},source:authored}},
    {kind:'example',id:'example-'+unitId.slice(2),label,text,steps,source:authored},
    ...d.practice.map((p,i):Block=>({kind:'exercise',exercise:question(unitId,i,p)})),
    {kind:'cards',cards},
  );
  return {unitId,contentVersion:1,opening:d.opening,requires:d.requires.map(toId),
    terms:[...terms,...d.terms??[]],source:book,guide:d.guide,concepts,blocks};
}
