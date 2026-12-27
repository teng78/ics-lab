import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { sheets, findSheetLines } from '../content/sheets';
import { appendices, appendixHref } from '../content/appendices';
import { CommandAppendix } from '../components/CommandAppendix';

function SheetTabs({id}:{id:string}) {
  return <nav className="sheets__tabs" aria-label="切换速查表">
    {sheets.map(file => (
      <a key={file.id} href={file.href} aria-current={file.id === id ? 'page' : undefined}>
        <Icon name={file.icon} size={19}/>{file.title}
      </a>
    ))}
    {appendices.map(a=><a key={a.id} href={appendixHref(a.id)} aria-current={a.id===id?'page':undefined}>
      <Icon name="terminal" size={18}/>{a.label}
    </a>)}
  </nav>;
}

export function SheetsPage({ id, query = '' }: { id?: string; query?: string }) {
  const ref=appendices.find(a=>a.id===id);
  if (ref) return <div className="sheets">
    <header className="sheets__head"><h1>速查表</h1>
      <button type="button" className="cmd-print" onClick={()=>window.print()}>打印附录</button>
    </header>
    <div className="sheets__sticky"><SheetTabs id={ref.id}/></div>
    <CommandAppendix entry={ref} key={ref.id} query={query}/>
  </div>;
  return <PdfSheet id={id} query={query}/>;
}

function PdfSheet({id,query}:{id?:string;query:string}) {
  const sheet = sheets.find(file => file.id === id) ?? sheets[0];
  const { page } = sheet;
  const [zoom, setZoom] = useState(100);
  const [search, setSearch] = useState(query);
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const toolbar = useRef<HTMLDivElement>(null);
  const active = useRef<SVGRectElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const matches = findSheetLines(sheet, search);
  const changed = (value: string) => {
    setSearch(value);
    setCurrent(0);
  };
  function step(delta: number) {
    if (matches.length) setCurrent((current + delta + matches.length) % matches.length);
  }

  useEffect(() => {
    const pane = viewport.current;
    if (status !== 'ready' || !pane) return;
    const mark = active.current;
    if (!mark) {
      pane.scrollLeft = (pane.scrollWidth - pane.clientWidth) / 2;
      return;
    }
    const box = mark.getBoundingClientRect();
    const bounds = pane.getBoundingClientRect();
    const top = toolbar.current?.getBoundingClientRect().bottom ?? 0;
    if (box.top < top + 10 || box.bottom > window.innerHeight - 10 ||
        box.left < bounds.left || box.right > bounds.right) {
      mark.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    }
  }, [current, zoom, search, status]);

  return (
    <div className="sheets">
      <header className="sheets__head">
        <h1>速查表</h1>
        <div className="sheets__actions">
          <a href={sheet.pdf} target="_blank" rel="noopener" title={sheet.filename}>
            <Icon name="external" size={17}/>打开原件
          </a>
          <a className="sheets__download" href={sheet.pdf} download={sheet.filename}>
            <Icon name="backup" size={17}/>下载 PDF
          </a>
        </div>
      </header>
      <div className="sheets__sticky" ref={toolbar}>
        <SheetTabs id={sheet.id}/>
        <div className="sheets__tools">
          <div className="sheets__find" role="search" aria-label="表内搜索">
            <Icon name="search" size={16}/>
            <input type="search" value={search} aria-label="在本表中查找"
              placeholder={'查找本表，如 ' + sheet.example} onChange={e => changed(e.target.value)}
              onKeyDown={e => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
                if (e.key === 'Escape') changed('');
              }}/>
            {search.trim() && <>
              <span role="status">{matches.length ? (current + 1) + ' / ' + matches.length : '未找到'}</span>
              <button type="button" title="上一处" aria-label="上一处" disabled={matches.length < 2} onClick={() => step(-1)}>
                <Icon name="right" size={15}/>
              </button>
              <button type="button" title="下一处" aria-label="下一处" disabled={matches.length < 2} onClick={() => step(1)}>
                <Icon name="right" size={15}/>
              </button>
            </>}
          </div>
          <span className="sheets__meta">{sheet.format} · 1 页 · {Math.round(page.bytes / 1024)} KB</span>
          <div className="sheets__zoom" role="group" aria-label="预览缩放">
            <button type="button" aria-label="缩小" title="缩小" disabled={zoom <= 50} onClick={() => setZoom(zoom - 25)}>
              <Icon name="minus" size={16}/>
            </button>
            <button type="button" aria-label="重置缩放" title="重置缩放" onClick={() => setZoom(100)}>{zoom}%</button>
            <button type="button" aria-label="放大" title="放大" disabled={zoom >= 250} onClick={() => setZoom(zoom + 25)}>
              <Icon name="plus" size={16}/>
            </button>
          </div>
        </div>
      </div>
      {status === 'failed' ? (
        <p role="alert">预览载入失败。<a href={sheet.pdf} target="_blank" rel="noopener">打开 PDF 原件</a></p>
      ) : (
        <div ref={viewport} className="sheets__viewport" tabIndex={0} role="region" aria-label={sheet.title + '预览'}>
          <div className="sheets__paper" style={{
            width: zoom + '%', maxWidth: (sheet.id === 'ia32-registers' ? 8 : 10) * zoom + 'px',
            aspectRatio: page.width + ' / ' + page.height,
          }}>
            <img src={sheet.preview} alt={sheet.filename} width={page.width} height={page.paperHeight}
              draggable={false} onLoad={() => setStatus('ready')} onError={() => setStatus('failed')}/>
            {status === 'loading' ? <div className="sheets__loading" role="status">正在载入速查表…</div> :
            <svg className="sheets__text" viewBox={'0 0 ' + page.width + ' ' + page.height}
              aria-label={sheet.description}>
              {matches.map((line, i) => (
                <rect key={i} ref={current === i ? active : null} className={current === i ? 'active' : undefined}
                  x={line.x - 1.5} y={line.y - 1} width={line.w + 3} height={line.h + 2} rx="1.5"/>
              ))}
              {page.lines.map((line, i) => (
                <text key={i} x={line.x} y={line.baseline} fontSize={line.h * .85}
                  textLength={line.w} lengthAdjust="spacingAndGlyphs">{line.text}</text>
              ))}
            </svg>}
          </div>
        </div>
      )}
    </div>
  );
}
