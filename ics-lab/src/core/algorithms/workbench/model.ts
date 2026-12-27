/** A bounded teaching model. Values are numbers so the offline reader can use the same controls. */
export type Input = {
  label: string;
  initial: number;
  unit?: string;
  format?: (n:number)=>string;
} & ({ choices: string[] } | { min:number; max:number; step?:number });

export type Cell = { label:string; value:string|number; state?:'active'|'ok'|'warn'|'muted' };
export type LockStep = { action:string; owners:number[]; waits:number[] };
/** Diagrams and the text/table views use the same computed intermediates. */
export type Diagram =
  | {kind:'paging'; pde:number; pt:number; pte:number; frame:number; offset:number; fault:number}
  | {kind:'mark'; connect:boolean; secondRoot:number; order:number[]}
  | {kind:'fork'; processes:{pid:number; x:number}[]}
  | {kind:'time'; fixed:number; changed:number; target:number; reached:boolean}
  | {kind:'pipeline'; batches:number; depth:number; tick:number; cycles:number}
  | {kind:'address'; bytes:number[]; prefix:number}
  | {kind:'locks'; history:LockStep[]};
export interface Result {
  /** Three or four labelled intermediate quantities, in reading order. */
  steps: [name:string, value:string|number, explanation:string][];
  /** State diagram, row of registers, timeline or memory cells. */
  cells?: Cell[];
  diagram?: Diagram;
  caption?: string;
  table?: { headers:string[]; rows:(string|number)[][]; active?:number[] };
  note: string;
  caution?: boolean;
}
export interface Model {
  assumptions:string;
  inputs:Input[];
  compute: (values:number[])=>Result;
  /** A question to try by varying one parameter. */
  try: string;
}
export type Models = Record<string,Model>;

export function choice(label:string, choices:string[], initial=0):Input {
  return {label,choices,initial};
}
export function range(label:string,min:number,max:number,initial:number,unit='',step=1):Input {
  return {label,min,max,initial,unit,step};
}
export function initialValues(model:Model) { return model.inputs.map(i=>i.initial); }
/** Apply a whole snapshot or none of it. Never coerce an invalid URL to a valid problem. */
export function restoreValues(model:Model,init:unknown):number[]|undefined {
  if(typeof init!=='string'||init.length>256)return;
  const fields=init.split(',');
  if(fields.length!==model.inputs.length||fields.some(s=>!/^[-]?\d+(?:\.\d+)?$/.test(s)))return;
  const values=fields.map(Number);
  const valid=model.inputs.every((control,i)=>{
    const n=values[i];
    if('choices' in control)return Number.isInteger(n)&&n>=0&&n<control.choices.length;
    if(!Number.isFinite(n)||n<control.min||n>control.max)return false;
    const ticks=(n-control.min)/(control.step??1);
    return Number.isInteger(ticks);
  });
  return valid?values:undefined;
}
export function displayNumber(v:number,digits=2) { return String(Number(v.toFixed(digits))); }
export function h(n:number,digits=2) {return (n>>>0).toString(16).padStart(digits,'0').toUpperCase()+'H';}
