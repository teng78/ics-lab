import { manifest } from '../content';
import { Rail, RailShortcuts } from '../components/Rail';
import { allNotes, getBookmarks, toggleBookmark, useStoreVersion } from '../data/learning';

export function NotesPage() {
  useStoreVersion();
  const notes = allNotes().sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="page">
      <div className="page__main notes-page">
        <h1>笔记</h1>
        <p className="notes-page__lead">共 {notes.length} 条。笔记在单元页底部撰写，只存本机浏览器。</p>
        {notes.length === 0 && <p>还没有笔记。</p>}
        <ul className="notes-page__list">
          {notes.map((note) => {
            const unit = manifest.unitById[note.unitId];
            return (
              <li key={note.unitId}>
                <p className="notes-page__head">
                  <a href={`#/unit/${note.unitId}?a=notes`}>
                    {unit ? `${unit.bookNumber} ${unit.title}` : note.unitId}
                  </a>
                  <span className="notes-page__time">{new Date(note.updatedAt).toLocaleString('zh-CN')}</span>
                </p>
                <pre className="notes-page__text">{note.text}</pre>
              </li>
            );
          })}
        </ul>
      </div>

      <Rail title="笔记">
        <section className="rail__box">
          <h3>说明</h3>
          <p>清空文本即删除该条笔记。</p>
          <p>导出备份时笔记一并带走。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}

export function BookmarksPage() {
  useStoreVersion();
  const bookmarks = getBookmarks();

  return (
    <div className="page">
      <div className="page__main bookmarks">
        <h1>书签</h1>
        <p className="bookmarks__lead">共 {bookmarks.length} 个书签，按添加时间倒序。</p>
        {bookmarks.length === 0 && <p>还没有书签。在单元页点「加书签」添加。</p>}
        <ul className="bookmarks__list">
          {bookmarks.map((mark) => {
            const unit = manifest.unitById[mark.unitId];
            return (
              <li key={mark.unitId}>
                <a href={`#/unit/${mark.unitId}`}>
                  {unit ? `${unit.bookNumber} ${unit.title}` : mark.unitId}
                </a>
                <span className="bookmarks__time">{new Date(mark.at).toLocaleString('zh-CN')}</span>
                <button type="button" onClick={() => toggleBookmark(mark.unitId)}>
                  取消书签
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <Rail title="书签">
        <section className="rail__box">
          <h3>说明</h3>
          <p>书签只存本机，导出备份时一并带走。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
