/**
 * 本机学习记录存储。
 *
 * - IndexedDB 是权威数据源；进度与设置额外镜像到 localStorage，便于首屏同步读取。
 * - 全部记录放在一个 key-value 存储里，导出/导入就是整表读写，不依赖各表的结构。
 * - 没有任何账号、网络请求或遥测；数据只留在本机浏览器。
 */

export const SCHEMA_VERSION = 1;
export const APP_ID = 'ics-lab';
const DB_NAME = 'ics-lab';
const DB_VERSION = 1;
const STORE = 'kv';
const MIRROR_KEY = 'ics-lab:mirror';

export type ImportMode = 'merge' | 'replace';

export interface BackupFile {
  app: typeof APP_ID;
  schemaVersion: number;
  exportedAt: number;
  records: Record<string, unknown>;
}

export interface ImportResult {
  added: number;
  updated: number;
  skipped: number;
  fromVersion: number;
}

type Listener = () => void;

const memory = new Map<string, unknown>();
const listeners = new Set<Listener>();
let readyPromise: Promise<void> | null = null;
let idb: IDBDatabase | null = null;
let persistent = false;

function notify(): void {
  for (const listener of listeners) listener();
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('当前环境不支持 IndexedDB'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('打开 IndexedDB 失败'));
  });
}

function readAll(db: IDBDatabase): Promise<[string, unknown][]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const request = store.openCursor();
    const out: [string, unknown][] = [];
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        out.push([String(cursor.key), cursor.value]);
        cursor.continue();
      } else {
        resolve(out);
      }
    };
    request.onerror = () => reject(request.error ?? new Error('读取 IndexedDB 失败'));
  });
}

function writeAll(db: IDBDatabase, entries: [string, unknown][]): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    for (const [key, value] of entries) store.put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('写入 IndexedDB 失败'));
  });
}

function readMirror(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(MIRROR_KEY);
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function writeMirror(): void {
  try {
    const mirror: Record<string, unknown> = {};
    for (const [key, value] of memory) {
      if (key.startsWith('progress:') || key.startsWith('settings:')) mirror[key] = value;
    }
    localStorage.setItem(MIRROR_KEY, JSON.stringify(mirror));
  } catch {
    /* 镜像失败不影响权威数据 */
  }
}

function loadFromMirror(): void {
  for (const [key, value] of Object.entries(readMirror())) memory.set(key, value);
}

export const store = {
  /** 首次调用时打开 IndexedDB 并把全部记录读进内存 */
  ready(): Promise<void> {
    if (!readyPromise) {
      readyPromise = (async () => {
        loadFromMirror();
        try {
          idb = await openDb();
          persistent = true;
          const entries = await readAll(idb);
          memory.clear();
          for (const [key, value] of entries) memory.set(key, value);
          loadFromMirror();
        } catch {
          persistent = false;
        }
        notify();
      })();
    }
    return readyPromise;
  },

  get isPersistent(): boolean {
    return persistent;
  },

  get<T>(key: string): T | undefined {
    return memory.get(key) as T | undefined;
  },

  set(key: string, value: unknown): void {
    memory.set(key, value);
    writeMirror();
    if (idb) void writeAll(idb, [[key, value]]);
    notify();
  },

  del(key: string): void {
    memory.delete(key);
    writeMirror();
    if (idb) {
      const tx = idb.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(key);
    }
    notify();
  },

  list<T>(prefix: string): { key: string; value: T }[] {
    const out: { key: string; value: T }[] = [];
    for (const [key, value] of memory) {
      if (key.startsWith(prefix)) out.push({ key, value: value as T });
    }
    return out.sort((a, b) => a.key.localeCompare(b.key));
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  exportBackup(): BackupFile {
    const records: Record<string, unknown> = {};
    for (const [key, value] of memory) records[key] = value;
    return { app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: Date.now(), records };
  },

  async importBackup(file: BackupFile, mode: ImportMode): Promise<ImportResult> {
    if (!file || file.app !== APP_ID) throw new Error('不是 ICS Lab 的备份文件');
    if (typeof file.schemaVersion !== 'number') throw new Error('备份缺少 schemaVersion');
    if (file.schemaVersion > SCHEMA_VERSION) {
      throw new Error(`备份版本 ${file.schemaVersion} 高于当前站点支持的 ${SCHEMA_VERSION}，请先升级站点`);
    }
    const incoming = file.records ?? {};
    let added = 0;
    let updated = 0;
    let skipped = 0;
    const writes: [string, unknown][] = [];

    if (mode === 'replace') {
      const existing = [...memory.keys()];
      for (const key of existing) memory.delete(key);
      if (idb) {
        const tx = idb.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).clear();
      }
    }

    for (const [key, value] of Object.entries(incoming)) {
      const has = memory.has(key);
      if (has && mode === 'merge') {
        const current = memory.get(key) as { updatedAt?: number } | undefined;
        const next = value as { updatedAt?: number };
        if (typeof current?.updatedAt === 'number' && typeof next?.updatedAt === 'number') {
          if (next.updatedAt <= current.updatedAt) {
            skipped += 1;
            continue;
          }
        }
        updated += 1;
      } else if (has) {
        updated += 1;
      } else {
        added += 1;
      }
      memory.set(key, value);
      writes.push([key, value]);
    }

    writeMirror();
    if (idb) await writeAll(idb, writes);
    notify();
    return { added, updated, skipped, fromVersion: file.schemaVersion };
  },

  clearAll(): void {
    memory.clear();
    writeMirror();
    if (idb) {
      const tx = idb.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).clear();
    }
    notify();
  },
};

export function parseBackup(text: string): BackupFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('备份文件不是合法 JSON');
  }
  const file = parsed as BackupFile;
  if (!file || typeof file !== 'object' || file.app !== APP_ID) {
    throw new Error('不是 ICS Lab 的备份文件');
  }
  return file;
}
