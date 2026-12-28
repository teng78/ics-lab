import { useEffect, useState } from 'react';
import { StandaloneDemo } from './components/ConceptDemo';
import { Header, Sidebar, useCompactLayout } from './components/Sidebar';
import { manifest, unitNeighbours } from './content';
import { getProgress, getSettings, markRead, toggleBookmark, useStoreVersion } from './data/learning';
import { store } from './data/store';
import { BackupPage } from './pages/BackupPage';
import { CardsPage } from './pages/CardsPage';
import { ExamplesPage } from './pages/ExamplesPage';
import { GraphPage } from './pages/GraphPage';
import { ChapterPage, HomePage } from './pages/HomePage';
import { MockExamPage } from './pages/MockExamPage';
import { NotesPage, BookmarksPage } from './pages/NotesPage';
import { PaperDetailPage } from './pages/PaperDetailPage';
import { PapersPage } from './pages/PapersPage';
import { ProgressPage } from './pages/ProgressPage';
import { SearchPage } from './pages/SearchPage';
import { SheetsPage } from './pages/SheetsPage';
import { UnitPage } from './pages/UnitPage';
import { WrongBookPage } from './pages/WrongBookPage';
import { navigate, useRoute } from './routes';


export function App() {
  const route = useRoute();
  const standalone = route.query.view === 'demo' && route.segments[0] === 'unit';
  const compact = useCompactLayout(930);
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
    window.scrollTo({top:0,behavior:'instant'});
  }, [route.path]);

  const unitId = route.segments[0] === 'unit' ? route.segments[1] : undefined;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
      if (standalone || !ready || event.isComposing || document.querySelector('dialog[open]')) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key;
      if (key === '/') {
        event.preventDefault();
        if (route.path === '/search') document.getElementById('search-input')?.focus();
        else navigate('/search');
        return;
      }
      if (key === '?') {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent('ics-lab:toggle-keys'));
        return;
      }
      if (!unitId || !manifest.unitById[unitId]) return;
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
  }, [unitId, route.path, ready, standalone]);

  const [first, second] = route.segments;
  useEffect(() => {
    if (!ready || standalone) return;
    const title = document.querySelector('main h1')?.textContent;
    const unit = unitId && manifest.unitById[unitId];
    document.title = (unit ? unit.bookNumber + ' ' + unit.title : title || '计算机系统') + ' · ICS Lab';
  }, [ready, route.path, unitId, standalone]);
  let page: JSX.Element;
  if (first === 'unit' && second && manifest.unitById[second]?.hasContent && route.query.view === 'demo') {
    return <StandaloneDemo key={second + (route.query.d ?? '')} unitId={second} definition={route.query.d}
      panel={route.query.panel} snapshot={route.query.v}/>;
  }
  if (route.segments.length === 0) page = <HomePage />;
  else if (first === 'chapter' && second) page = <ChapterPage key={second}
    chapterNumber={Number.parseInt(second, 10)} query={route.query}/>;
  else if (first === 'unit' && second) page = <UnitPage key={second + ':' + (route.query.replay || '')} unitId={second} query={route.query} />;
  else if (first === 'examples' && !second) page = <ExamplesPage />;
  else if (first === 'sheets') page = <SheetsPage key={second + ':' + (route.query.q ?? '')} id={second} query={route.query.q} />;
  else if (first === 'papers' && !second) page = <PapersPage />;
  else if (first === 'papers' && second) page = <PaperDetailPage key={route.path} paperId={second}
    reader={route.segments[2] === 'guide'} query={route.query} />;
  else if (first === 'progress') page = <ProgressPage />;
  else if (first === 'cards') page = <CardsPage />;
  else if (first === 'wrong') page = <WrongBookPage />;
  else if (first === 'notes') page = <NotesPage />;
  else if (first === 'bookmarks') page = <BookmarksPage />;
  else if (first === 'graph') page = <GraphPage query={route.query} />;
  else if (first === 'search') page = <SearchPage params={route.query} />;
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
    <>
      <Header path={route.path} anchor={route.query.a} />
      <div className={first ? 'app' : 'app app--home'}>
        {first && !compact && <Sidebar key={route.path} path={route.path} anchor={route.query.a} />}
        <main className="app__body">
          {!ready && <p className="app__loading">正在读取本机学习记录…</p>}
          {ready && !store.isPersistent && <p role="alert" className="save-warning">
            当前无法保存学习记录。关闭页面前请先<a href="#/backup">导出备份</a>。
          </p>}
          {ready && page}
          <footer className="app__foot">
            {store.isPersistent ? '学习记录保存在此浏览器中。换设备前请先' : '离开前请先'} <a href="#/backup">备份记录</a>。
          </footer>
        </main>
      </div>
    </>
  );
}
