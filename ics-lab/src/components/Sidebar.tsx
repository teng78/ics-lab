import { useEffect, useRef, useState } from 'react';
import { isStarred, manifest } from '../content';
import { getProgress, getSettings, updateSettings } from '../data/learning';
import { Icon, type IconName } from './Icon';

export const studyTools = [
  ['cards', '复习卡', 'cards'], ['wrong', '错题本', 'wrong'], ['notes', '我的笔记', 'notes'],
  ['bookmarks', '我的书签', 'bookmark'], ['backup', '备份与恢复', 'backup'],
] as const;
const primary = [['', '课程首页'], ['examples', '例题精选'], ['papers', '往年卷'], ['mock', '模拟卷'], ['graph', '知识关系图']] as const;
const themes = {system: '跟随系统', light:'浅色', dark:'深色'} as const;
const themeIcons = {system: 'monitor', light: 'sun', dark: 'moon'} as const;

export function UnitLinks({ ids, path }: { ids: string[]; path?: string }) {
  return <ul className="unit-list">
    {ids.map(id => {
      const unit = manifest.unitById[id];
      if (!unit.hasContent) return null;
      const href = '/unit/' + id;
      return <li key={id}>
        <a href={'#' + href} aria-current={path === href ? 'page' : undefined}>
          <span>{unit.bookNumber}{isStarred(unit) && <sup className="book-star" aria-label="教材星标">★</sup>}</span> {unit.title}
          {getProgress(id).read && <span aria-label="已读" className="done"><Icon name="check" size={16}/></span>}
        </a>
      </li>;
    })}
  </ul>;
}

interface LocationProps { path: string; anchor?: string }
export function Sidebar({ path, anchor, inDrawer = false }: LocationProps & { inDrawer?: boolean }) {
  const chapter = path.startsWith('/unit/') ? manifest.unitById[path.split('/')[2]]?.chapter
    : path.startsWith('/chapter/') ? Number(path.split('/')[2]) : null;
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const pane = nav.current;
    const active = pane?.querySelector('[aria-current="page"]');
    if (!pane || !active) return;
    const box = active.getBoundingClientRect();
    const frame = pane.getBoundingClientRect();
    if (box.top < frame.top || box.bottom > frame.bottom)
      pane.scrollTop += box.top - frame.top - frame.height * .36;
  }, [path, anchor]);
  const currentPath = path.startsWith('/chapter/') && anchor === 'summary' ? path + '?a=summary' : path;
  const link = (id: string, title: string, icon?: IconName) =>
    <a className="side-link" key={id} href={'#/' + id}
       aria-current={currentPath === '/' + id || currentPath.startsWith('/' + id + '/') ? 'page' : undefined}>
      {icon && <Icon name={icon} size={16}/>}{title}
    </a>;
  return <nav className="sidebar" aria-label="站点目录" ref={nav}>
    {inDrawer && <div className="side-primary">{primary.map(([id,title]) => link(id,title))}</div>}
    <p className="sidebar__title">课程目录</p>
    {manifest.chapters.map(ch =>
      <details key={ch.id} open={chapter === ch.number}>
        <summary><Icon name="right" size={14}/>{ch.number}. {ch.title}</summary>
        {link('chapter/' + ch.number, '章节概览与复习')}
        {link('chapter/' + ch.number + '?a=summary', '概念速记与演示')}
        <UnitLinks ids={ch.unitIds} path={path}/>
      </details>
    )}
    <div className="side-resources">
      {!inDrawer && link('examples', '例题精选', 'layers')}
      {link('sheets', '速查表', 'sheet')}
    </div>
    <p className="sidebar__title">学习工具</p>
    {link('progress','学习进度','progress')}
    {studyTools.map(([id,title,icon]) => link(id,title,icon))}
  </nav>;
}

export function Header({ path, anchor }: LocationProps) {
  const settings = getSettings();
  const drawer = useRef<HTMLDialogElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(false);
    drawer.current?.close();
  }, [path, anchor]);
  useEffect(() => {
    const outside = (e: Event) => {
      if (!options.current?.contains(e.target as Node)) setShow(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && show) {
        setShow(false);
        options.current?.querySelector('button')?.focus();
      }
    };
    window.addEventListener('pointerdown', outside);
    window.addEventListener('focusin', outside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', outside);
      window.removeEventListener('focusin', outside);
      window.removeEventListener('keydown', onKey);
    };
  }, [show]);
  const current = path.split('/')[1];
  const [open, setOpen] = useState(false);
  return <header className="app__bar">
    <div className="bar-inner">
      <button type="button" className="icon-btn menu-btn" onClick={() => {drawer.current?.showModal();setOpen(true);}} aria-label="打开目录">
        <Icon name="menu" size={21}/>
      </button>
      <a className="brand" href="#/"><img src="./favicon.svg" alt="" width="34" height="34"/>ICS Lab</a>
      <nav className="app__quick" aria-label="主导航">
        {primary.map(([id,title]) => <a key={id} href={'#/' + id}
          aria-current={(id === current || (!id && ['unit','chapter'].includes(current))) ? 'page' : undefined}>{title}</a>)}
      </nav>
      <a className="bar-search" href="#/search" aria-label="搜索">
        <Icon name="search" size={17}/><span>搜索课程、试题</span><kbd>/</kbd>
      </a>
      <div className="settings" ref={options}>
        <button type="button" className="icon-btn" aria-label="阅读设置" aria-expanded={show}
          title="阅读设置" onClick={() => setShow(!show)}><Icon name="settings" size={20}/></button>
        {show && <div className="options-panel">
          <fieldset><legend>主题</legend>
            {(Object.keys(themes) as (keyof typeof themes)[]).map(theme =>
              <button type="button" key={theme} aria-pressed={settings.theme === theme}
                onClick={() => updateSettings({theme})}><Icon name={themeIcons[theme]} size={17}/>{themes[theme]}
                {settings.theme === theme && <Icon name="check" size={16}/>}</button>)}
          </fieldset>
          <label><input type="checkbox" checked={settings.reduceMotion}
            onChange={e => updateSettings({reduceMotion:e.currentTarget.checked})}/> 减少动效</label>
        </div>}
      </div>
      <a className="icon-btn top-progress" href="#/progress" title="学习进度" aria-label="学习进度"><Icon name="progress" size={20}/></a>
    </div>
    <dialog className="drawer" ref={drawer} aria-label="课程导航" onClose={() => setOpen(false)}
      onClick={e => {
        if (e.target === drawer.current || (e.target as Element).closest('a')) drawer.current?.close();
      }}>
      <div className="drawer-head"><strong>ICS Lab</strong>
        <button type="button" className="icon-btn" aria-label="关闭目录" onClick={() => drawer.current?.close()}><Icon name="close"/></button>
      </div>
      {open && <Sidebar path={path} anchor={anchor} inDrawer/>}
    </dialog>
  </header>;
}

export function useCompactLayout(maxWidth: number) {
  const query = '(max-width: ' + maxWidth + 'px)';
  const [compact, setCompact] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener('change',update);
    return () => media.removeEventListener('change',update);
  },[query]);
  return compact;
}
