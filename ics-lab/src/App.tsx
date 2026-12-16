import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { unitNeighbours } from './content';
import { getProgress, getSettings, markRead, toggleBookmark, updateSettings, useStoreVersion } from './data/learning';
import { store } from './data/store';
import { BackupPage } from './pages/BackupPage';
import { CardsPage } from './pages/CardsPage';
import { GraphPage } from './pages/GraphPage';
import { ChapterPage, HomePage } from './pages/HomePage';
import { MockExamPage } from './pages/MockExamPage';
import { NotesPage, BookmarksPage } from './pages/NotesPage';
import { PaperDetailPage } from './pages/PaperDetailPage';
import { PapersPage } from './pages/PapersPage';
import { ProgressPage } from './pages/ProgressPage';
import { SearchPage } from './pages/SearchPage';
import { UnitPage } from './pages/UnitPage';
import { WrongBookPage } from './pages/WrongBookPage';
import { navigate, useRoute } from './routes';

const THEME_LABEL = { system: '跟随系统', light: '浅色', dark: '深色' } as const;

export function App() {
  const route = useRoute();
  const [ready, setReady] = useState(false);
  useStoreVersion();
  const settings = getSettings();

  useEffect(() => {
    void store.ready().then(() => setReady(true));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', settings.theme);
    root.setAttribute('data-reduce-motion', settings.reduceMotion ? 'true' : 'false');
  }, [settings.theme, settings.reduceMotion]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.path]);

  const unitId = route.segments[0] === 'unit' ? route.segments[1] : undefined;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key;
      if (key === '/') {
        event.preventDefault();
        navigate('/search');
        return;
      }
      if (key === '?') {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent('ics-lab:toggle-keys'));
        return;
      }
      if (!unitId) return;
      if (key === 'n') {
        const { next } = unitNeighbours(unitId);
        if (next) navigate(`/unit/${next}`);
      } else if (key === 'p') {
        const { prev } = unitNeighbours(unitId);
        if (prev) navigate(`/unit/${prev}`);
      } else if (key === 'r') {
        markRead(unitId, !getProgress(unitId).read);
      } else if (key === 'b') {
        toggleBookmark(unitId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [unitId]);

  const cycleTheme = () => {
    const order = ['system', 'light', 'dark'] as const;
    const next = order[(order.indexOf(settings.theme) + 1) % order.length];
    updateSettings({ theme: next });
  };

  const [first, second] = route.segments;
  let page: JSX.Element;
  if (route.segments.length === 0) page = <HomePage />;
  else if (first === 'chapter' && second) page = <ChapterPage chapterNumber={Number.parseInt(second, 10)} />;
  else if (first === 'unit' && second) page = <UnitPage unitId={second} query={route.query} />;
  else if (first === 'papers' && !second) page = <PapersPage />;
  else if (first === 'papers' && second) page = <PaperDetailPage paperId={second} query={route.query} />;
  else if (first === 'progress') page = <ProgressPage />;
  else if (first === 'cards') page = <CardsPage />;
  else if (first === 'wrong') page = <WrongBookPage />;
  else if (first === 'notes') page = <NotesPage />;
  else if (first === 'bookmarks') page = <BookmarksPage />;
  else if (first === 'graph') page = <GraphPage />;
  else if (first === 'search') page = <SearchPage />;
  else if (first === 'backup') page = <BackupPage />;
  else if (first === 'mock') page = <MockExamPage />;
  else
    page = (
      <div className="page">
        <div className="page__main">
          <h1>没有这个页面</h1>
          <p>
            路径 <code>{route.path}</code> 不存在。<a href="#/">回到首页</a>
          </p>
        </div>
      </div>
    );

  return (
    <div className="app">
      <Sidebar path={route.path} />
      <div className="app__body">
        <header className="app__bar">
          <a className="app__home" href="#/">
            ICS Lab
          </a>
          <nav className="app__quick" aria-label="快捷入口">
            <a href="#/progress">进度</a>
            <a href="#/wrong">错题</a>
            <a href="#/papers">往年卷</a>
            <a href="#/search">搜索</a>
          </nav>
          <div className="app__settings">
            <button type="button" onClick={cycleTheme}>
              主题：{THEME_LABEL[settings.theme]}
            </button>
            <button type="button" onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}>
              减少动效：{settings.reduceMotion ? '开' : '关'}
            </button>
          </div>
        </header>
        {!ready && <p className="app__loading">正在读取本机学习记录…</p>}
        {ready && page}
        <footer className="app__foot">
          学习记录只存本机浏览器 · 无账号 · 无遥测 · <a href="#/backup">备份与恢复</a>
        </footer>
      </div>
    </div>
  );
}
