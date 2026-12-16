import { describe, expect, it } from 'vitest';
import {
  FETCH_BYTES,
  Loader,
  buildPlan,
  fetchAt,
  findSegment,
  formatHex,
  imageRange,
  parseLoaderSpec,
  readBytes,
  readSegmentFlags,
  type LoaderSpec,
} from '../src/core/algorithms/link/loader';

const PARAMS: Record<string, unknown> = {
  segments: [
    {
      name: '.text',
      vaddr: 0x8048000,
      filesz: 8,
      memsz: 8,
      flags: 'R E',
      data: [0xe8, 0x09, 0x00, 0x00, 0x55, 0x89, 0xe5, 0xc3],
    },
    { name: '.data', vaddr: 0x8049000, filesz: 4, memsz: 4, flags: 'RW', data: [0x20, 0x96, 0x04, 0x08] },
    { name: '.bss', vaddr: 0x8049010, filesz: 0, memsz: 8, flags: 'RW' },
  ],
  entry: 0x8048000,
  events: [{ id: 'timer', name: '时钟中断', kind: 'async', handler: 0x8048004, vector: 32 }],
};

function specOf(params: Record<string, unknown> = PARAMS): LoaderSpec {
  const parsed = parseLoaderSpec(params);
  if (!parsed.ok) throw new Error(`参数不合法：${parsed.errors.join('；')}`);
  return parsed.value;
}

function errorsOf(params: Record<string, unknown>): string[] {
  const parsed = parseLoaderSpec(params);
  return parsed.ok ? [] : parsed.errors;
}

function runAll(loader: Loader) {
  const records = [];
  for (let i = 0; i < 20; i += 1) {
    const record = loader.step();
    if (!record) break;
    records.push(record);
    if (record.error) break;
  }
  return records;
}

describe('5.7 装入、零初始化、入口地址、取指', () => {
  it('步骤计划：映射 → 装入 → 零初始化 → 入口地址 → 取指 → 事件打断 / 返回', () => {
    const spec = specOf();
    const plan = buildPlan(spec);
    expect(plan.map((p) => p.phase)).toEqual(['map', 'load', 'zero', 'entry', 'fetch', 'event', 'return']);
    expect(new Loader(spec).length).toBe(7);
  });

  it('没有 events 时只到取指为止', () => {
    const noEvents: Record<string, unknown> = { segments: PARAMS.segments, entry: PARAMS.entry };
    const loader = new Loader(specOf(noEvents));
    expect(loader.length).toBe(5);
    expect(buildPlan(specOf(noEvents)).map((p) => p.phase)).toEqual([
      'map',
      'load',
      'zero',
      'entry',
      'fetch',
    ]);
  });

  it('内存映像范围由所有段的虚拟地址区间决定', () => {
    expect(imageRange(specOf())).toEqual({ base: 0x8048000, size: 0x1018 });
  });

  it('第 1 步只建立映射，不改内存', () => {
    const loader = new Loader(specOf());
    const record = loader.step()!;
    expect(record.phase).toBe('map');
    expect(loader.current.mapped).toBe(true);
    expect(loader.current.loaded).toEqual([]);
    expect(record.details.join('')).toMatch(/权限 可读、可执行/);
  });

  it('第 2 步把文件内容装到各段的前 filesz 字节', () => {
    const loader = new Loader(specOf());
    loader.step();
    const record = loader.step()!;
    expect(record.phase).toBe('load');
    expect(loader.current.loaded).toEqual(['.text', '.data']);
    const bytes = loader.readBytes(0x8048000, 8);
    expect(bytes.ok).toBe(true);
    if (bytes.ok) expect(bytes.value).toEqual([0xe8, 0x09, 0x00, 0x00, 0x55, 0x89, 0xe5, 0xc3]);
    const data = loader.readBytes(0x8049000, 4);
    expect(data.ok).toBe(true);
    if (data.ok) expect(data.value).toEqual([0x20, 0x96, 0x04, 0x08]);
  });

  it('第 3 步把 memsz − filesz 的部分清零（.bss）', () => {
    const loader = new Loader(specOf());
    loader.step();
    loader.step();
    expect(loader.current.zeroed).toEqual([]);
    const record = loader.step()!;
    expect(record.phase).toBe('zero');
    expect(loader.current.zeroed).toEqual(['.bss']);
    expect(record.details.join('')).toMatch(/8 字节/);
    const bss = loader.readBytes(0x8049010, 8);
    expect(bss.ok).toBe(true);
    if (bss.ok) expect(bss.value).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('第 4 步把 PC 设为入口地址', () => {
    const loader = new Loader(specOf());
    for (let i = 0; i < 3; i += 1) loader.step();
    expect(loader.current.pc).toBeNull();
    const record = loader.step()!;
    expect(record.phase).toBe('entry');
    expect(record.pcBefore).toBeNull();
    expect(record.pcAfter).toBe(0x8048000);
    expect(loader.current.pc).toBe(0x8048000);
  });

  it('第 5 步取指：IR 拿到入口处的 4 个字节', () => {
    const loader = new Loader(specOf());
    for (let i = 0; i < 4; i += 1) loader.step();
    const record = loader.step()!;
    expect(record.phase).toBe('fetch');
    expect(record.details.join('')).toMatch(/PC .* → MAR/);
    expect(loader.current.ir).toEqual([0xe8, 0x09, 0x00, 0x00]);
    expect(FETCH_BYTES).toBe(4);
  });

  it('整段跑完后 halted，step 返回 null', () => {
    const loader = new Loader(specOf());
    const records = runAll(loader);
    expect(records).toHaveLength(7);
    expect(records.every((r) => !r.error)).toBe(true);
    expect(loader.position).toBe(7);
    expect(loader.halted).toBe(true);
    expect(loader.step()).toBeNull();
  });
});

describe('5.7 事件打断与返回', () => {
  it('打断时保存断点、PC 跳到处理程序入口', () => {
    const loader = new Loader(specOf());
    for (let i = 0; i < 5; i += 1) loader.step();
    const record = loader.step()!;
    expect(record.phase).toBe('event');
    expect(record.eventId).toBe('timer');
    expect(record.pcBefore).toBe(0x8048000);
    expect(record.pcAfter).toBe(0x8048004);
    expect(loader.current.savedPc).toBe(0x8048000);
    expect(loader.current.pc).toBe(0x8048004);
    expect(loader.current.activeEvent).toBe('timer');
    expect(record.details.join('')).toMatch(/中断（异步/);
    expect(record.details.join('')).toMatch(/保存断点/);
  });

  it('返回时把 PC 恢复成断点，程序从被打断处继续', () => {
    const loader = new Loader(specOf());
    for (let i = 0; i < 6; i += 1) loader.step();
    const record = loader.step()!;
    expect(record.phase).toBe('return');
    expect(loader.current.pc).toBe(0x8048000);
    expect(loader.current.savedPc).toBeNull();
    expect(loader.current.activeEvent).toBeNull();
    expect(record.details.join('')).toMatch(/重新开始执行/);
  });

  it('同步事件（异常）与异步事件（中断）在记录里区分', () => {
    const loader = new Loader(
      specOf({
        ...PARAMS,
        events: [
          { id: 'fault', name: '缺页异常', kind: 'sync', handler: 0x8048004 },
          { id: 'timer', name: '时钟中断', kind: 'async', handler: 0x8048000, vector: 32 },
        ],
      }),
    );
    expect(loader.length).toBe(9);
    for (let i = 0; i < 5; i += 1) loader.step();
    const sync = loader.step()!;
    expect(sync.details[0]).toMatch(/异常（同步/);
    loader.step();
    const async = loader.step()!;
    expect(async.details[0]).toMatch(/中断（异步/);
  });

  it('处理程序入口不可执行时报错并停在当前步', () => {
    const loader = new Loader(
      specOf({
        ...PARAMS,
        events: [{ id: 'bad', name: '坏事件', kind: 'async', handler: 0x8049000 }],
      }),
    );
    for (let i = 0; i < 5; i += 1) loader.step();
    const before = loader.position;
    const record = loader.step()!;
    expect(record.error).toMatch(/不可执行/);
    expect(loader.position).toBe(before);
    expect(loader.halted).toBe(true);
    expect(loader.current.savedPc).toBeNull();
  });
});

describe('5.7 越界与非法输入：报错并停在当前步', () => {
  it('入口地址不落在任何段 → 第 4 步报错，不推进', () => {
    const loader = new Loader(specOf({ ...PARAMS, entry: 0x9000000 }));
    for (let i = 0; i < 3; i += 1) loader.step();
    const record = loader.step()!;
    expect(record.error).toMatch(/不落在任何段的虚拟地址区间内/);
    expect(loader.position).toBe(3);
    expect(loader.current.pc).toBeNull();
  });

  it('入口地址落在不可执行的段 → 报错', () => {
    const loader = new Loader(specOf({ ...PARAMS, entry: 0x8049000 }));
    for (let i = 0; i < 3; i += 1) loader.step();
    const record = loader.step()!;
    expect(record.error).toMatch(/不可执行/);
    expect(loader.position).toBe(3);
  });

  it('取指地址越界、无执行权限、未装入都报错', () => {
    const loader = new Loader(specOf());
    for (let i = 0; i < 5; i += 1) loader.step();
    const unmapped = loader.fetchAt(0x9000000);
    expect(unmapped.ok).toBe(false);
    if (!unmapped.ok) expect(unmapped.error).toMatch(/不落在任何段/);

    const notExec = loader.fetchAt(0x8049000);
    expect(notExec.ok).toBe(false);
    if (!notExec.ok) expect(notExec.error).toMatch(/没有执行权限/);

    const crossing = loader.fetchAt(0x8048006, 4);
    expect(crossing.ok).toBe(false);
    if (!crossing.ok) expect(crossing.error).toMatch(/越过段/);

    const fresh = new Loader(specOf());
    const notLoaded = fresh.fetchAt(0x8048000);
    expect(notLoaded.ok).toBe(false);
    if (!notLoaded.ok) expect(notLoaded.error).toMatch(/尚未按程序头表建立映射/);
  });

  it('readBytes 越出内存映像报错', () => {
    const loader = new Loader(specOf());
    const result = loader.readBytes(0x8048000, 0x2000);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/越出内存映像范围/);
  });

  it('goto 越界抛 RangeError，stepBack 可回退', () => {
    const loader = new Loader(specOf());
    expect(() => loader.goto(-1)).toThrow(RangeError);
    expect(() => loader.goto(99)).toThrow(RangeError);
    loader.goto(5);
    expect(loader.position).toBe(5);
    expect(loader.current.pc).toBe(0x8048000);
    expect(loader.current.ir).toEqual([0xe8, 0x09, 0x00, 0x00]);
    loader.stepBack();
    expect(loader.position).toBe(4);
    expect(loader.current.ir).toBeNull();
    loader.reset();
    expect(loader.position).toBe(0);
    expect(loader.current.mapped).toBe(false);
  });

  it('peek 不改变状态', () => {
    const loader = new Loader(specOf());
    const preview = loader.peek()!;
    expect(preview.phase).toBe('map');
    expect(loader.position).toBe(0);
    expect(loader.current.mapped).toBe(false);
  });
});

describe('5.7 参数校验：非法输入必须报错', () => {
  it('filesz > 0 却没有 data → 报错，不静默填 0', () => {
    const errors = errorsOf({
      segments: [{ name: '.text', vaddr: 0x1000, filesz: 4, memsz: 4, flags: 'R E' }],
      entry: 0x1000,
    });
    expect(errors.some((e) => e.includes('没有给出 data'))).toBe(true);
  });

  it('data 长度与 filesz 不一致 → 报错，不截断也不补齐', () => {
    const errors = errorsOf({
      segments: [
        { name: '.text', vaddr: 0x1000, filesz: 4, memsz: 4, flags: 'R E', data: [1, 2, 3] },
      ],
      entry: 0x1000,
    });
    expect(errors.some((e) => e.includes('必须恰好等于 filesz'))).toBe(true);
  });

  it('data 里出现越界字节 → 报错', () => {
    const errors = errorsOf({
      segments: [
        { name: '.text', vaddr: 0x1000, filesz: 2, memsz: 2, flags: 'R E', data: [1, 256] },
      ],
      entry: 0x1000,
    });
    expect(errors.some((e) => e.includes('0–255'))).toBe(true);
  });

  it('memsz < filesz、段区间重叠、entry 不是整数都报错', () => {
    expect(
      errorsOf({
        segments: [{ name: '.text', vaddr: 0x1000, filesz: 4, memsz: 2, flags: 'R', data: [1, 2, 3, 4] }],
        entry: 0x1000,
      }).some((e) => e.includes('memsz')),
    ).toBe(true);

    expect(
      errorsOf({
        segments: [
          { name: 'a', vaddr: 0x1000, filesz: 0, memsz: 8, flags: 'R' },
          { name: 'b', vaddr: 0x1004, filesz: 0, memsz: 8, flags: 'R' },
        ],
        entry: 0x1000,
      }).some((e) => e.includes('重叠')),
    ).toBe(true);

    expect(
      errorsOf({ segments: PARAMS.segments, entry: 'start' }).some((e) => e.includes('params.entry')),
    ).toBe(true);
  });

  it('内存映像超过 1 MiB 上限时报错', () => {
    const errors = errorsOf({
      segments: [{ name: 'big', vaddr: 0, filesz: 0, memsz: 2 * 1048576, flags: 'R' }],
      entry: 0,
    });
    expect(errors.some((e) => e.includes('1 MiB'))).toBe(true);
  });

  it('events 的 kind 只能是 sync / async', () => {
    const errors = errorsOf({
      ...PARAMS,
      events: [{ id: 'x', name: 'x', kind: 'maybe', handler: 0x8048000 }],
    });
    expect(errors.some((e) => e.includes('kind'))).toBe(true);
  });
});

describe('5.7 辅助函数', () => {
  it('findSegment 按虚拟地址区间定位段', () => {
    const spec = specOf();
    expect(findSegment(spec, 0x8048000)?.name).toBe('.text');
    expect(findSegment(spec, 0x8049010)?.name).toBe('.bss');
    expect(findSegment(spec, 0x8048008)).toBeNull();
  });

  it('权限解析与十六进制格式化', () => {
    expect(readSegmentFlags('R E')).toEqual({
      read: true,
      write: false,
      exec: true,
      label: '可读、可执行',
    });
    expect(readSegmentFlags('RW').exec).toBe(false);
    expect(formatHex(0x8048000)).toBe('0x08048000');
  });

  it('纯函数 fetchAt / readBytes 可脱离状态机使用', () => {
    const spec = specOf();
    const loader = new Loader(spec);
    for (let i = 0; i < 5; i += 1) loader.step();
    const direct = fetchAt(spec, loader.current, 0x8048004);
    expect(direct.ok).toBe(true);
    if (direct.ok) expect(direct.value.bytes).toEqual([0x55, 0x89, 0xe5, 0xc3]);
    const bytes = readBytes(loader.current, 0x8048000, 2);
    expect(bytes.ok).toBe(true);
    if (bytes.ok) expect(bytes.value).toEqual([0xe8, 0x09]);
  });
});
