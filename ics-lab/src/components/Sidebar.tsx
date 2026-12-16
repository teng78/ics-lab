import { manifest } from '../content';
import { paperIds } from '../content/papers';
import { getProgress, getPaperProgress, useStoreVersion } from '../data/learning';

const TOOLS: { href: string; label: string }[] = [
  { href: '#/progress', label: '进度表' },
  { href: '#/cards', label: '复习卡' },
  { href: '#/wrong', label: '错题本' },
  { href: '#/notes', label: '笔记' },
  { href: '#/bookmarks', label: '书签' },
  { href: '#/graph', label: '知识关系图' },
  { href: '#/search', label: '搜索' },
  { href: '#/backup', label: '备份与恢复' },
];

export function Sidebar({ path }: { path: string }) {
  useStoreVersion();
  const unitsByParent = new Map<string, typeof manifest.units>();
  for (const unit of manifest.units) {
    const key = unit.parentId ?? '';
    const list = unitsByParent.get(key) ?? [];
    list.push(unit);
    unitsByParent.set(key, list);
  }

  return (
    <nav className="sidebar" aria-label="站点目录">
      <a className="sidebar__brand" href="#/">
        ICS Lab · 计算机系统实验室
      </a>

      <div className="sidebar__group">
        <p className="sidebar__title">教材（第 1–9 章）</p>
        {manifest.chapters.map((chapter) => (
          <details key={chapter.id} open={path.includes(`/chapter/${chapter.number}`) || path.includes('/unit/')}>
            <summary>
              <a href={`#/chapter/${chapter.number}`}>
                第 {chapter.number} 章 {chapter.title}
              </a>
            </summary>
            <ul className="sidebar__sections">
              {chapter.sections.map((section) => {
                const children = unitsByParent.get(section.id) ?? [];
                if (section.unitId) {
                  const unit = manifest.unitById[section.unitId];
                  const read = unit ? getProgress(unit.unitId).read : false;
                  return (
                    <li key={section.id}>
                      {unit && unit.hasContent ? (
                        <a href={`#/unit/${unit.unitId}`} className={read ? 'is-read' : ''}>
                          {unit.bookNumber} {unit.title}
                        </a>
                      ) : (
                        <span className="sidebar__pending">
                          {section.number} {section.title}（待补）
                        </span>
                      )}
                    </li>
                  );
                }
                return (
                  <li key={section.id}>
                    <span className="sidebar__section">
                      {section.number} {section.title}
                    </span>
                    <ul className="sidebar__units">
                      {children.map((unit) => (
                        <li key={unit.unitId}>
                          {unit.hasContent ? (
                            <a href={`#/unit/${unit.unitId}`} className={getProgress(unit.unitId).read ? 'is-read' : ''}>
                              {unit.bookNumber} {unit.title}
                            </a>
                          ) : (
                            <span className="sidebar__pending">
                              {unit.bookNumber} {unit.title}（待补）
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>

      <div className="sidebar__group">
        <p className="sidebar__title">往年卷</p>
        <ul className="sidebar__units">
          <li>
            <a href="#/papers">往年卷总览</a>
          </li>
          {paperIds.map((id) => (
            <li key={id}>
              <a href={`#/papers/${id}`} className={getPaperProgress(id).read ? 'is-read' : ''}>
                {id}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar__group">
        <p className="sidebar__title">工具</p>
        <ul className="sidebar__units">
          {TOOLS.map((tool) => (
            <li key={tool.href}>
              <a href={tool.href}>{tool.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
