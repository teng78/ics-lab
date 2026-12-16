import { useRef, useState } from 'react';
import { Rail, RailShortcuts } from '../components/Rail';
import { APP_ID, parseBackup, SCHEMA_VERSION, store, type ImportMode } from '../data/store';
import { useStoreVersion } from '../data/learning';

export function BackupPage() {
  useStoreVersion();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<ImportMode>('merge');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const recordCount = Object.keys(store.exportBackup().records).length;

  const exportJson = () => {
    const file = store.exportBackup();
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ics-lab-backup-${new Date(file.exportedAt).toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage(`已导出 ${Object.keys(file.records).length} 条记录（schemaVersion ${file.schemaVersion}）。`);
    setError(null);
  };

  const importJson = async (file: File) => {
    setMessage(null);
    setError(null);
    try {
      const parsed = parseBackup(await file.text());
      const result = await store.importBackup(parsed, mode);
      setMessage(
        `导入完成（备份版本 ${result.fromVersion}）：新增 ${result.added}、更新 ${result.updated}、跳过 ${result.skipped}。`,
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="page">
      <div className="page__main backup">
        <h1>备份与恢复</h1>
        <p className="backup__lead">
          学习记录只存在本机浏览器。导出是一份带 <code>schemaVersion</code> 的 JSON（应用标识 <code>{APP_ID}</code>，当前版本{' '}
          {SCHEMA_VERSION}），导入时可以选择合并或整体替换。
        </p>
        <p className="backup__status">
          当前 {recordCount} 条记录 · 持久化：{store.isPersistent ? 'IndexedDB' : '仅内存（IndexedDB 不可用）'}
        </p>

        <section className="backup__section">
          <h2>导出</h2>
          <button type="button" onClick={exportJson}>
            导出 JSON 备份
          </button>
        </section>

        <section className="backup__section">
          <h2>导入</h2>
          <fieldset className="backup__modes">
            <legend>导入方式</legend>
            <label>
              <input type="radio" name="mode" checked={mode === 'merge'} onChange={() => setMode('merge')} />
              合并（同键取更新时间较新的一条）
            </label>
            <label>
              <input type="radio" name="mode" checked={mode === 'replace'} onChange={() => setMode('replace')} />
              整体替换（先清空本机记录）
            </label>
          </fieldset>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importJson(file);
              e.target.value = '';
            }}
          />
        </section>

        <section className="backup__section">
          <h2>清空</h2>
          {!confirmClear ? (
            <button type="button" onClick={() => setConfirmClear(true)}>
              清空本机全部记录…
            </button>
          ) : (
            <div className="backup__confirm">
              <p role="alert">这会删除本机所有阅读、练习、错题、卡片、笔记、书签记录，且无法撤销。建议先导出备份。</p>
              <button
                type="button"
                onClick={() => {
                  store.clearAll();
                  setConfirmClear(false);
                  setMessage('已清空本机记录。');
                }}
              >
                确认清空
              </button>
              <button type="button" onClick={() => setConfirmClear(false)}>
                取消
              </button>
            </div>
          )}
        </section>

        {message && <p role="status">{message}</p>}
        {error && <p role="alert">导入失败：{error}</p>}
      </div>

      <Rail title="备份">
        <section className="rail__box">
          <h3>版本</h3>
          <p>备份版本高于站点支持的版本时会被拒绝，避免旧站点写坏新数据。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
