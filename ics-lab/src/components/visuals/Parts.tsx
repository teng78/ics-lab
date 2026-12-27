import type { ReactNode } from 'react';

export const hex = (value: number, width = 2) => value.toString(16).toUpperCase().padStart(width, '0') + 'H';
export const binary = (value: number, width: number) => value.toString(2).padStart(width, '0');
export const bit = (value: number, i: number) => (value >>> i) & 1;

/** Each node names an intermediate result. Keep the number visible when its derivation changes. */
export function Flow({ steps, stoppedAt }: { steps: [name: string, value: ReactNode, why: ReactNode][]; stoppedAt?: number }) {
  return <ol className="mini-flow" aria-live="polite">
    {steps.map(([name, value, why], i) =>
      <li key={i} className={stoppedAt === undefined ? '' : i === stoppedAt ? 'mini-blocked' : i > stoppedAt ? 'mini-skipped' : ''}>
        <span>{name}</span><b>{value}</b><small>{why}</small>
      </li>)}
  </ol>;
}

export function Choice({ label, items, selected, set }: {
  label: string; items: string[]; selected: number; set: (index: number) => void;
}) {
  return <div className="mini-options" role="group" aria-label={label}>
    <b>{label}</b>
    {items.map((title, i) => <button key={i} type="button" aria-pressed={selected === i}
      onClick={() => set(i)}>{title}</button>)}
  </div>;
}

export function Slider({ label, min = 0, max, value, set, format = String, step = 1 }: {
  label: string; min?: number; max: number; value: number; set: (value: number) => void;
  format?: (n: number) => string; step?: number;
}) {
  return <label className="mini-slider">
    <b>{label}</b><input type="range" min={min} max={max} step={step} value={value} aria-label={label}
      aria-valuetext={format(value)} onChange={e => set(e.currentTarget.valueAsNumber)} />
    <output>{format(value)}</output>
  </label>;
}

export function Explain({ children, caution = false }: { children: ReactNode; caution?: boolean }) {
  return <p className={'mini-feedback'+(caution?' mini-caution':'')} role="status">{children}</p>;
}

export function Tiles({ name, values, active = [], muted = [], plain = false }: {
  name: string; values: ReactNode[]; active?: number[]; muted?: number[]; plain?: boolean;
}) {
  return <div className="mini-tiles" role="group" aria-label={name}>
    {values.map((v,i) => <div key={i} className={active.includes(i) ? 'mini-on' : muted.includes(i) ? 'mini-off' : ''}>
      {!plain && <small>+{i}</small>}{v}
    </div>)}
  </div>;
}

export function Bits({ label, value, high, low = 0, flip }: {
  label: string; value: number; high: number; low?: number; flip: (index: number) => void;
}) {
  return <div className="mini-bit-group" role="group" aria-label={label}>
    <span>{label}</span>
    <div className="mini-bits">
      {Array.from({length: high - low + 1}, (_, k) => high - k).map(i =>
        <button key={i} type="button" aria-label={'翻转第 ' + i + ' 位'} title={'第 ' + i + ' 位'}
          aria-pressed={!!bit(value,i)} onClick={() => flip(i)}>{bit(value,i)}</button>)}
    </div>
  </div>;
}
