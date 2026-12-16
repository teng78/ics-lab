import type { ReactNode } from 'react';

export function Rail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="rail" aria-label={title}>
      <h2 className="rail__title">{title}</h2>
      {children}
    </aside>
  );
}

export function RailShortcuts() {
  return (
    <section className="rail__box">
      <h3>键盘操作</h3>
      <ul className="rail__keys">
        <li>
          <kbd>/</kbd> 搜索
        </li>
        <li>
          <kbd>n</kbd> 下一单元 · <kbd>p</kbd> 上一单元
        </li>
        <li>
          <kbd>r</kbd> 标记已读 · <kbd>b</kbd> 书签
        </li>
        <li>
          <kbd>?</kbd> 显示 / 隐藏本提示
        </li>
      </ul>
    </section>
  );
}
