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
    const out: [string, unknown][] = [];
    tx.onabort = () => reject(tx.error ?? new Error('读取 IndexedDB 失败'));
    tx.oncomplete = () => resolve(out);
    const request = store.openCursor();
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        out.push([String(cursor.key), cursor.value]);
        cursor.continue();
      }
    };
    request.onerror = () => reject(request.error ?? new Error('读取 IndexedDB 失败'));
  });
}

function write(db: IDBDatabase, enqueue: (table: IDBObjectStore) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error('写入未完成，原记录已保留'));
    try {
      enqueue(tx.objectStore(STORE));
    } catch (error) {
      // put 也可能同步抛错。已排队的 clear 必须随整个事务一起撤回。
      tx.abort();
      reject(error);
    }
  });
}

function onWriteFailure(): void {
  if (!persistent) return;
  persistent = false;
  notify();
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// 不检查课程清单，保留旧版备份中已停用单元的记录。
function validRecord(key: string, value: unknown): boolean {
  if (!isObject(value)) return false;
  const [kind, ...parts] = key.split(':');
  const id = parts.join(':');
  if (!id) return false;
  switch (kind) {
    case 'note': return value.unitId === id && typeof value.text === 'string';
    case 'bookmark': return value.unitId === id && typeof value.at === 'number';
    case 'progress': return value.unitId === id && typeof value.read === 'boolean';
    case 'paper': return value.paperId === id && typeof value.read === 'boolean';
    case 'card':
      return value.cardId === id && typeof value.unitId === 'string' &&
        (value.state === 'forgot' || value.state === 'fuzzy' || value.state === 'mastered');
    case 'attempt':
      return value.exerciseId === id && typeof value.unitId === 'string' && typeof value.correct === 'boolean';
    case 'wrong':
      return value.exerciseId === id && typeof value.unitId === 'string' &&
        typeof value.lastAnswer === 'string' && typeof value.resolved === 'boolean';
    case 'settings':
      return id === 'app' && (value.theme === 'system' || value.theme === 'light' || value.theme === 'dark');
    default: return false;
  }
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
  const mirror = readMirror();
  if (!isObject(mirror)) return;
  for (const [key, value] of Object.entries(mirror)) {
    if ((key.startsWith('progress:') || key.startsWith('settings:')) && validRecord(key, value)) memory.set(key, value);
  }
}

export const store = {
  /** 首次调用时打开 IndexedDB 并把全部记录读进内存 */
  ready(): Promise<void> {
    if (!readyPromise) {
      readyPromise = (async () => {
        loadFromMirror();
        try {
          idb = await openDb();
          const entries = await readAll(idb);
          memory.clear();
          for (const [key, value] of entries) memory.set(key, value);
          persistent = true;
          writeMirror();
        } catch {
          idb?.close();
          idb = null;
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
    if (idb) void write(idb, table => table.put(value, key)).catch(onWriteFailure);
    notify();
  },

  del(key: string): void {
    memory.delete(key);
    writeMirror();
    if (idb) void write(idb, table => table.delete(key)).catch(onWriteFailure);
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
    if (!Number.isInteger(file.schemaVersion) || file.schemaVersion < 1) throw new Error('备份缺少有效的版本号');
    if (file.schemaVersion > SCHEMA_VERSION) {
      throw new Error(`备份版本 ${file.schemaVersion} 高于当前站点支持的 ${SCHEMA_VERSION}，请先升级站点`);
    }
    const incoming = file.records;
    if (!isObject(incoming)) throw new Error('备份缺少有效的学习记录');
    let added = 0;
    let updated = 0;
    let skipped = 0;
    const writes: [string, unknown][] = [];

    for (const [key, value] of Object.entries(incoming)) {
      if (!validRecord(key, value)) throw new Error(`记录「${key}」格式有误，未导入任何记录`);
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
      writes.push([key, value]);
    }

    // 替换必须在同一个事务中清空并写入，提交成功前不改内存或镜像。
    if (idb) {
      try {
        await write(idb, table => {
          if (mode === 'replace') table.clear();
          for (const [key, value] of writes) table.put(value, key);
        });
      } catch (error) {
        onWriteFailure();
        throw error;
      }
    }
    if (mode === 'replace') memory.clear();
    for (const [key, value] of writes) memory.set(key, value);
    writeMirror();
    notify();
    return { added, updated, skipped, fromVersion: file.schemaVersion };
  },

  clearAll(): void {
    memory.clear();
    writeMirror();
    if (idb) void write(idb, table => table.clear()).catch(onWriteFailure);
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
