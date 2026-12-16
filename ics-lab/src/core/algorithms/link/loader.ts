/**
 * 可执行文件的装入与执行（5.7）：建立映射、装入文件内容、零初始化、设置入口地址、
 * 取指、事件打断与返回。
 *
 * 纯 TypeScript：无 React、无 DOM。内存映像与每一步的结论都在这里算出。
 *
 * 教学假设（与讲义一致）：
 * - 装入程序按程序头表把每个段映射到虚拟地址空间；
 * - 只有前 filesz 字节来自文件，其余 memsz − filesz 字节由内核清零（.bss）；
 * - 入口地址必须落在某个**可执行**段的虚拟地址区间内，否则报错并停在当前步；
 * - 取指只演示「取 4 字节」这一次取指周期（IA-32 指令长度可变，这里不解释指令语义）；
 * - 事件打断：保存断点 PC → 查中断向量表 → PC ← 处理程序入口；
 *   返回时把 PC 恢复成断点，程序继续执行被打断的那条指令。
 *
 * 契约之外的扩展：`events`（可选）描述可被打断的事件；未提供时没有事件步骤。
 */

export interface LoaderSegment {
  name: string;
  vaddr: number;
  filesz: number;
  memsz: number;
  flags: string;
  /** 来自文件的 filesz 个字节；filesz = 0 时可为 null */
  data: number[] | null;
}

export interface LoaderEvent {
  id: string;
  name: string;
  /** sync = 异常（由当前指令引起）；async = 中断（与当前指令无关） */
  kind: 'sync' | 'async';
  /** 处理程序入口地址 */
  handler: number;
  /** 中断向量号；未给出时为 null */
  vector: number | null;
}

export interface LoaderSpec {
  segments: LoaderSegment[];
  entry: number;
  events: LoaderEvent[];
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };
export type Lookup<T> = { ok: true; value: T } | { ok: false; error: string };

/** 内存映像上限：超过就报错，避免一次分配过大 */
export const MAX_IMAGE_BYTES = 1048576;

/** 取指演示取的字节数 */
export const FETCH_BYTES = 4;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isNonNegInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function formatHex(value: number, digits = 8): string {
  if (!Number.isFinite(value)) return '—';
  const v = Math.trunc(value);
  const body = Math.abs(v).toString(16).toUpperCase().padStart(digits, '0');
  return v < 0 ? `-0x${body}` : `0x${body}`;
}

export interface SegmentPermissions {
  read: boolean;
  write: boolean;
  exec: boolean;
  label: string;
}

export function readSegmentFlags(flags: string): SegmentPermissions {
  const f = flags.toUpperCase();
  const read = f.includes('R');
  const write = f.includes('W');
  // readelf 把可执行段打印成 "R E"，也允许写 "RX"
  const exec = f.includes('X') || f.includes('E');
  const parts: string[] = [];
  if (read) parts.push('可读');
  if (write) parts.push('可写');
  if (exec) parts.push('可执行');
  if (parts.length === 0) parts.push('无访问权限');
  return { read, write, exec, label: parts.join('、') };
}

/* ------------------------------------------------------------------ */
/* 参数校验                                                            */
/* ------------------------------------------------------------------ */

function parseSegments(raw: unknown, errors: string[]): LoaderSegment[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    errors.push('params.segments 必须是非空数组（每个元素是一个段）');
    return [];
  }
  const out: LoaderSegment[] = [];
  const seen = new Set<string>();
  raw.forEach((item, i) => {
    const label = `params.segments[${i}]`;
    if (!isRecord(item)) {
      errors.push(`${label} 必须是对象`);
      return;
    }
    const { name, vaddr, filesz, memsz, flags, data } = item;
    let ok = true;
    if (!isNonEmptyString(name)) {
      errors.push(`${label}.name 必须是非空字符串`);
      ok = false;
    }
    if (!isNonNegInt(vaddr)) {
      errors.push(`${label}.vaddr 必须是非负整数（虚拟地址）`);
      ok = false;
    }
    if (!isNonNegInt(filesz)) {
      errors.push(`${label}.filesz 必须是非负整数（来自文件的字节数）`);
      ok = false;
    }
    if (!isNonNegInt(memsz)) {
      errors.push(`${label}.memsz 必须是非负整数（装入后占用的字节数）`);
      ok = false;
    }
    if (typeof flags !== 'string') {
      errors.push(`${label}.flags 必须是字符串（如 "R E" / "RW"）`);
      ok = false;
    }
    if (!ok) return;

    const segName = (name as string).trim();
    if (seen.has(segName)) {
      errors.push(`段名「${segName}」重复出现（${label}）`);
      return;
    }
    seen.add(segName);

    const fileszValue = filesz as number;
    const memszValue = memsz as number;
    if (memszValue < fileszValue) {
      errors.push(`${label} 的 memsz（${memszValue}）小于 filesz（${fileszValue}），段不能比文件内容还小`);
      return;
    }

    let dataValue: number[] | null = null;
    if (data !== undefined && data !== null) {
      if (!Array.isArray(data)) {
        errors.push(`${label}.data 必须是字节数组（0–255）`);
        return;
      }
      const bad = data.findIndex((b) => typeof b !== 'number' || !Number.isInteger(b) || b < 0 || b > 255);
      if (bad >= 0) {
        errors.push(`${label}.data[${bad}] 必须是 0–255 的整数`);
        return;
      }
      dataValue = data as number[];
    }
    if (fileszValue > 0) {
      if (dataValue === null) {
        errors.push(
          `${label} 的 filesz = ${fileszValue}，但没有给出 data；装入时无法凭空造出文件内容（不静默填 0）`,
        );
        return;
      }
      if (dataValue.length !== fileszValue) {
        errors.push(
          `${label}.data 的长度是 ${dataValue.length}，必须恰好等于 filesz（${fileszValue}），不截断也不补齐`,
        );
        return;
      }
    } else if (dataValue !== null && dataValue.length > 0) {
      errors.push(`${label} 的 filesz = 0，却给出了 ${dataValue.length} 个字节的 data`);
      return;
    }

    out.push({
      name: segName,
      vaddr: vaddr as number,
      filesz: fileszValue,
      memsz: memszValue,
      flags: flags as string,
      data: dataValue,
    });
  });
  return out;
}

function parseEvents(raw: unknown, errors: string[]): LoaderEvent[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    errors.push('params.events 必须是数组（可省略）');
    return [];
  }
  const out: LoaderEvent[] = [];
  const seen = new Set<string>();
  raw.forEach((item, i) => {
    const label = `params.events[${i}]`;
    if (!isRecord(item)) {
      errors.push(`${label} 必须是对象`);
      return;
    }
    const { id, name, kind, handler, vector } = item;
    let ok = true;
    if (!isNonEmptyString(id)) {
      errors.push(`${label}.id 必须是非空字符串`);
      ok = false;
    }
    if (typeof name !== 'string' || name.trim().length === 0) {
      errors.push(`${label}.name 必须是非空字符串`);
      ok = false;
    }
    if (kind !== 'sync' && kind !== 'async') {
      errors.push(`${label}.kind 只能是 "sync"（异常）或 "async"（中断）`);
      ok = false;
    }
    if (!isNonNegInt(handler)) {
      errors.push(`${label}.handler 必须是非负整数（处理程序入口地址）`);
      ok = false;
    }
    if (vector !== undefined && vector !== null && !isNonNegInt(vector)) {
      errors.push(`${label}.vector 若给出必须是非负整数（中断向量号）`);
      ok = false;
    }
    if (!ok) return;
    const eventId = (id as string).trim();
    if (seen.has(eventId)) {
      errors.push(`事件 id「${eventId}」重复出现（${label}）`);
      return;
    }
    seen.add(eventId);
    out.push({
      id: eventId,
      name: (name as string).trim(),
      kind: kind as 'sync' | 'async',
      handler: handler as number,
      vector: vector === undefined || vector === null ? null : (vector as number),
    });
  });
  return out;
}

/** 解析并校验 params；任何一处不合法都收集成可读的中文错误 */
export function parseLoaderSpec(params: Record<string, unknown>): ParseResult<LoaderSpec> {
  if (!isRecord(params)) return { ok: false, errors: ['params 必须是对象'] };
  const errors: string[] = [];
  const segments = parseSegments(params.segments, errors);
  const events = parseEvents(params.events, errors);

  if (!isNonNegInt(params.entry)) {
    errors.push('params.entry 必须是非负整数（入口地址）');
  }

  for (let i = 0; i < segments.length; i += 1) {
    for (let j = i + 1; j < segments.length; j += 1) {
      const a = segments[i];
      const b = segments[j];
      if (a.memsz === 0 || b.memsz === 0) continue;
      if (a.vaddr < b.vaddr + b.memsz && b.vaddr < a.vaddr + a.memsz) {
        errors.push(
          `段 ${a.name}（${formatHex(a.vaddr)}–${formatHex(a.vaddr + a.memsz)}）与段 ${b.name}` +
            `（${formatHex(b.vaddr)}–${formatHex(b.vaddr + b.memsz)}）的虚拟地址区间重叠`,
        );
      }
    }
  }

  if (errors.length === 0 && segments.length > 0) {
    const base = Math.min(...segments.map((s) => s.vaddr));
    const end = Math.max(...segments.map((s) => s.vaddr + s.memsz));
    const size = end - base;
    if (size > MAX_IMAGE_BYTES) {
      errors.push(
        `内存映像需要 ${size} 字节，超过本实验的上限 ${MAX_IMAGE_BYTES} 字节（1 MiB）；请缩小段的地址范围`,
      );
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { segments, entry: params.entry as number, events } };
}

/* ------------------------------------------------------------------ */
/* 状态与步骤                                                          */
/* ------------------------------------------------------------------ */

export type LoaderPhase = 'map' | 'load' | 'zero' | 'entry' | 'fetch' | 'event' | 'return';

export interface LoaderPlanItem {
  index: number;
  phase: LoaderPhase;
  title: string;
  event: LoaderEvent | null;
}

export interface LoaderStepRecord {
  index: number;
  phase: LoaderPhase;
  title: string;
  details: string[];
  pcBefore: number | null;
  pcAfter: number | null;
  eventId: string | null;
  error?: string;
}

export interface LoaderState {
  image: Uint8Array;
  base: number;
  size: number;
  /** 是否已按程序头表建立映射 */
  mapped: boolean;
  /** 已装入文件内容的段名 */
  loaded: string[];
  /** 已完成零初始化的段名 */
  zeroed: string[];
  pc: number | null;
  /** 被打断时保存的断点 */
  savedPc: number | null;
  /** 取指得到的指令字节 */
  ir: number[] | null;
  activeEvent: string | null;
}

export function imageRange(spec: LoaderSpec): { base: number; size: number } {
  if (spec.segments.length === 0) return { base: 0, size: 0 };
  const base = Math.min(...spec.segments.map((s) => s.vaddr));
  const end = Math.max(...spec.segments.map((s) => s.vaddr + s.memsz));
  return { base, size: end - base };
}

/** 地址落在哪个段里；没有则返回 null */
export function findSegment(spec: LoaderSpec, address: number): LoaderSegment | null {
  return spec.segments.find((s) => address >= s.vaddr && address < s.vaddr + s.memsz) ?? null;
}

export function buildPlan(spec: LoaderSpec): LoaderPlanItem[] {
  const plan: LoaderPlanItem[] = [];
  const push = (phase: LoaderPhase, title: string, event: LoaderEvent | null = null) => {
    plan.push({ index: plan.length, phase, title, event });
  };
  push('map', '按程序头表建立虚拟地址空间映射');
  push('load', '把文件内容装入各段的前 filesz 字节');
  push('zero', '把 memsz − filesz 的部分清零（.bss）');
  push('entry', `设置入口地址 PC ← ${formatHex(spec.entry)}`);
  push('fetch', `从 PC 取指（${FETCH_BYTES} 字节）`);
  for (const event of spec.events) {
    push('event', `事件打断：${event.name}`, event);
    push('return', `从「${event.name}」返回，恢复断点`, event);
  }
  return plan;
}

function cloneState(state: LoaderState): LoaderState {
  return {
    image: new Uint8Array(state.image),
    base: state.base,
    size: state.size,
    mapped: state.mapped,
    loaded: [...state.loaded],
    zeroed: [...state.zeroed],
    pc: state.pc,
    savedPc: state.savedPc,
    ir: state.ir ? [...state.ir] : null,
    activeEvent: state.activeEvent,
  };
}

function initialState(spec: LoaderSpec): LoaderState {
  const { base, size } = imageRange(spec);
  return {
    image: new Uint8Array(size),
    base,
    size,
    mapped: false,
    loaded: [],
    zeroed: [],
    pc: null,
    savedPc: null,
    ir: null,
    activeEvent: null,
  };
}

function byteText(bytes: number[]): string {
  return bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
}

/** 在给定状态下取指；越界、无执行权限、未装入一律报错 */
export function fetchAt(
  spec: LoaderSpec,
  state: LoaderState,
  address: number,
  length: number = FETCH_BYTES,
): Lookup<{ segment: LoaderSegment; bytes: number[] }> {
  if (!state.mapped) {
    return { ok: false, error: '尚未按程序头表建立映射，无法取指' };
  }
  if (!isNonNegInt(address)) {
    return { ok: false, error: `取指地址 ${address} 不是非负整数` };
  }
  const segment = findSegment(spec, address);
  if (!segment) {
    return {
      ok: false,
      error: `地址 ${formatHex(address)}（十进制 ${address}）不落在任何段的虚拟地址区间内`,
    };
  }
  const perms = readSegmentFlags(segment.flags);
  if (!perms.exec) {
    return {
      ok: false,
      error: `段 ${segment.name}（${perms.label}）没有执行权限，在 ${formatHex(address)} 取指会触发保护异常`,
    };
  }
  if (address + length > segment.vaddr + segment.memsz) {
    return {
      ok: false,
      error: `从 ${formatHex(address)} 取 ${length} 字节会越过段 ${segment.name} 的上界 ${formatHex(
        segment.vaddr + segment.memsz,
      )}`,
    };
  }
  if (!state.loaded.includes(segment.name) && segment.filesz > 0) {
    return { ok: false, error: `段 ${segment.name} 还没有装入文件内容，无法取指` };
  }
  const offset = address - state.base;
  const bytes = Array.from(state.image.slice(offset, offset + length));
  return { ok: true, value: { segment, bytes } };
}

/** 读内存映像里的一段字节；越界报错 */
export function readBytes(state: LoaderState, address: number, length: number): Lookup<number[]> {
  if (!isNonNegInt(address) || !isNonNegInt(length)) {
    return { ok: false, error: '地址与长度必须是非负整数' };
  }
  if (length === 0) return { ok: true, value: [] };
  const offset = address - state.base;
  if (offset < 0 || offset + length > state.size) {
    return {
      ok: false,
      error: `读取 ${formatHex(address)} 起的 ${length} 字节越出内存映像范围 ${formatHex(
        state.base,
      )}–${formatHex(state.base + state.size)}`,
    };
  }
  return { ok: true, value: Array.from(state.image.slice(offset, offset + length)) };
}

/** 纯函数：给定状态执行第 item 步，返回记录与新状态（出错时状态不变） */
export function applyStep(
  spec: LoaderSpec,
  state: LoaderState,
  item: LoaderPlanItem,
): { record: LoaderStepRecord; next: LoaderState } {
  const next = cloneState(state);
  const record: LoaderStepRecord = {
    index: item.index,
    phase: item.phase,
    title: item.title,
    details: [],
    pcBefore: state.pc,
    pcAfter: state.pc,
    eventId: item.event?.id ?? null,
  };
  const fail = (message: string) => {
    record.error = message;
    record.pcAfter = state.pc;
    return { record, next: state };
  };

  switch (item.phase) {
    case 'map': {
      next.mapped = true;
      for (const segment of spec.segments) {
        const perms = readSegmentFlags(segment.flags);
        const zero = segment.memsz - segment.filesz;
        record.details.push(
          `段 ${segment.name}：虚拟地址 ${formatHex(segment.vaddr)}–${formatHex(
            segment.vaddr + segment.memsz,
          )}（${segment.memsz} 字节），权限 ${perms.label}；` +
            `其中前 ${segment.filesz} 字节来自文件` +
            (zero > 0 ? `，后 ${zero} 字节待清零` : '，没有需要清零的部分'),
        );
      }
      record.details.push(
        `内存映像范围：${formatHex(state.base)}–${formatHex(state.base + state.size)}（${state.size} 字节）`,
      );
      break;
    }
    case 'load': {
      for (const segment of spec.segments) {
        if (segment.filesz === 0) continue;
        if (next.loaded.includes(segment.name)) continue;
        const offset = segment.vaddr - next.base;
        const data = segment.data ?? [];
        next.image.set(data, offset);
        next.loaded.push(segment.name);
        record.details.push(
          `段 ${segment.name}：把 ${segment.filesz} 字节装入 ${formatHex(segment.vaddr)}–${formatHex(
            segment.vaddr + segment.filesz,
          )}，内容为 ${byteText(data.slice(0, 8))}${data.length > 8 ? ' …' : ''}`,
        );
      }
      if (record.details.length === 0) {
        record.details.push('没有任何段需要从文件装入内容（filesz 全为 0）');
      }
      break;
    }
    case 'zero': {
      for (const segment of spec.segments) {
        const zero = segment.memsz - segment.filesz;
        if (zero <= 0) continue;
        if (next.zeroed.includes(segment.name)) continue;
        const start = segment.vaddr + segment.filesz - next.base;
        next.image.fill(0, start, start + zero);
        next.zeroed.push(segment.name);
        record.details.push(
          `段 ${segment.name}：把 ${formatHex(segment.vaddr + segment.filesz)}–${formatHex(
            segment.vaddr + segment.memsz,
          )}（${zero} 字节）清零`,
        );
      }
      if (record.details.length === 0) {
        record.details.push('没有任何段需要零初始化（memsz 与 filesz 相等）');
      }
      break;
    }
    case 'entry': {
      const segment = findSegment(spec, spec.entry);
      if (!segment) {
        return fail(
          `入口地址 ${formatHex(spec.entry)}（十进制 ${spec.entry}）不落在任何段的虚拟地址区间内`,
        );
      }
      const perms = readSegmentFlags(segment.flags);
      if (!perms.exec) {
        return fail(`入口地址 ${formatHex(spec.entry)} 落在段 ${segment.name}（${perms.label}），该段不可执行`);
      }
      next.pc = spec.entry;
      record.pcAfter = spec.entry;
      record.details.push(
        `PC ← ${formatHex(spec.entry)}（十进制 ${spec.entry}），落在段 ${segment.name} 的可执行区间内`,
      );
      break;
    }
    case 'fetch': {
      if (state.pc === null) {
        return fail('还没有设置入口地址，无法取指');
      }
      const result = fetchAt(spec, next, state.pc, FETCH_BYTES);
      if (!result.ok) return fail(result.error);
      next.ir = result.value.bytes;
      record.details.push(
        `取指周期：PC = ${formatHex(state.pc)} → MAR，读 M[${formatHex(state.pc)}] 的 ${FETCH_BYTES} 字节 → MDR → IR`,
      );
      record.details.push(`IR ← ${byteText(result.value.bytes)}（来自段 ${result.value.segment.name}）`);
      break;
    }
    case 'event': {
      const event = item.event;
      if (!event) return fail('该步骤没有关联事件');
      if (state.pc === null) {
        return fail('还没有设置入口地址，无法打断');
      }
      const segment = findSegment(spec, event.handler);
      if (!segment) {
        return fail(
          `事件「${event.name}」的处理程序入口 ${formatHex(event.handler)}（十进制 ${
            event.handler
          }）不落在任何段的虚拟地址区间内`,
        );
      }
      const perms = readSegmentFlags(segment.flags);
      if (!perms.exec) {
        return fail(
          `事件「${event.name}」的处理程序入口 ${formatHex(event.handler)} 落在段 ${segment.name}（${perms.label}），该段不可执行`,
        );
      }
      next.savedPc = state.pc;
      next.pc = event.handler;
      next.activeEvent = event.id;
      record.pcAfter = event.handler;
      record.details.push(
        `${event.kind === 'sync' ? '异常（同步，由当前指令引起）' : '中断（异步，与当前指令无关）'}：${event.name}`,
      );
      record.details.push(`保存断点：断点 ← ${formatHex(state.pc)}（被打断处的 PC）`);
      record.details.push(
        `查中断向量表${event.vector === null ? '' : `（向量号 ${event.vector}）`} → 处理程序入口 ${formatHex(
          event.handler,
        )}`,
      );
      record.details.push(`PC ← ${formatHex(event.handler)}，开始执行处理程序（段 ${segment.name}）`);
      break;
    }
    case 'return': {
      const event = item.event;
      if (state.savedPc === null) {
        return fail('没有保存过断点，无法返回');
      }
      next.pc = state.savedPc;
      next.savedPc = null;
      next.activeEvent = null;
      record.pcAfter = next.pc;
      record.details.push(
        `从「${event?.name ?? '事件'}」的处理程序返回：PC ← 断点 ${formatHex(next.pc)}`,
      );
      record.details.push('被打断的那条指令重新开始执行，程序继续往下跑');
      break;
    }
    default:
      return fail('未知步骤');
  }

  return { record, next };
}

/** 装入与执行的分步状态机；每一步都保留记录，可回退、可跳到任意步 */
export class Loader {
  private readonly spec: LoaderSpec;
  private readonly plan: LoaderPlanItem[];
  private state: LoaderState;
  private records: LoaderStepRecord[] = [];
  private cursor = 0;
  private stopped = false;

  constructor(spec: LoaderSpec) {
    this.spec = spec;
    this.plan = buildPlan(spec);
    this.state = initialState(spec);
  }

  get length(): number {
    return this.plan.length;
  }

  get planItems(): LoaderPlanItem[] {
    return this.plan;
  }

  get position(): number {
    return this.cursor;
  }

  /** 已走完所有步骤，或因出错而停下 */
  get halted(): boolean {
    return this.stopped || this.cursor >= this.plan.length;
  }

  get current(): LoaderState {
    return cloneState(this.state);
  }

  get history(): LoaderStepRecord[] {
    return this.records.slice(0, this.cursor);
  }

  /** 预览下一步（不改变状态） */
  peek(): LoaderStepRecord | null {
    if (this.cursor >= this.plan.length) return null;
    return applyStep(this.spec, this.state, this.plan[this.cursor]).record;
  }

  /** 前进一步；出错时返回带 error 的记录且**不推进** */
  step(): LoaderStepRecord | null {
    if (this.cursor >= this.plan.length) return null;
    const item = this.plan[this.cursor];
    const { record, next } = applyStep(this.spec, this.state, item);
    if (record.error) {
      this.stopped = true;
      return record;
    }
    this.state = next;
    this.records[this.cursor] = record;
    this.records.length = this.cursor + 1;
    this.cursor += 1;
    return record;
  }

  stepBack(): void {
    if (this.cursor === 0) return;
    const target = this.cursor - 1;
    this.reset();
    for (let i = 0; i < target; i += 1) {
      const record = this.step();
      if (!record || record.error) break;
    }
  }

  goto(index: number): void {
    if (!Number.isInteger(index) || index < 0 || index > this.plan.length) {
      throw new RangeError(`步骤 ${index} 越界（共 ${this.plan.length} 步）`);
    }
    this.reset();
    for (let i = 0; i < index; i += 1) {
      const record = this.step();
      if (!record || record.error) break;
    }
  }

  reset(): void {
    this.state = initialState(this.spec);
    this.records = [];
    this.cursor = 0;
    this.stopped = false;
  }

  /** 在当前状态下于任意地址取指（不推进步骤） */
  fetchAt(address: number, length: number = FETCH_BYTES): Lookup<{ segment: LoaderSegment; bytes: number[] }> {
    return fetchAt(this.spec, this.state, address, length);
  }

  readBytes(address: number, length: number): Lookup<number[]> {
    return readBytes(this.state, address, length);
  }
}
