/**
 * 9.2 用户空间 I/O 缓冲区模拟（stdio 风格）。
 *
 * 纯 TypeScript，无 React / DOM；界面上的每个数值与判定都由本文件算出。
 *
 * 教学模型：
 * - 用户程序只调用库函数（fread / fwrite），库函数在用户空间维护一个容量为
 *   `bufferSize` 字节的缓冲区；缓冲区空（读）或满（写）时才发起底层 read() / write()。
 * - 底层 I/O 一次最多处理 `chunk` 字节：请求 `count` 字节却只得到 `k < count` 字节
 *   就是短读（short read）/ 短写（short write），库函数必须再发一次系统调用。
 * - 设备侧数据由 `deviceByteAt(offset)` 确定性生成（'A' 起循环），只用于动画显示，
 *   不参与任何判定。
 * - EOF：底层 read() 返回 0。库函数一旦见过 EOF 就记在流上，后续读请求直接返回，
 *   不再发起系统调用（glibc 的行为）。
 * - 错误：底层 read() 返回 -1。错误是「一次性」的——下一次底层读会重新尝试；
 *   若本次调用已经拷到部分字节，库函数返回已得到的字节数（短读），否则返回错误。
 * - ops 里的 `eof` / `error` 是设备侧事件，不计入库函数调用次数。
 * - 写方向：字节先进缓冲区，缓冲区满才刷出；序列结束时仍留在缓冲区里的字节
 *   不会自动写出（需要 fflush 或进程结束）。
 *
 * 非法参数一律抛 BufferParamError，由界面显示，不做静默兜底。
 */

export class BufferParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BufferParamError';
  }
}

export type BufferOpKind = 'read' | 'write' | 'eof' | 'error';

export interface BufferOp {
  kind: BufferOpKind;
  /** read / write 请求的字节数（必填）；eof / error 不需要 */
  n?: number;
  label: string;
}

export interface BufferParams {
  bufferSize: number;
  ops: BufferOp[];
  /** 设备单次底层 I/O 的字节上限（短读 / 短写的来源），缺省等于 bufferSize */
  chunk?: number;
  /** 设备总共还能提供多少字节，缺省视为无限（只有显式 eof 操作才会结束） */
  deviceBytes?: number;
}

export interface NormalizedBufferParams {
  bufferSize: number;
  chunk: number;
  deviceBytes: number;
  ops: BufferOp[];
}

export const MAX_BUFFER_SIZE = 4096;
export const MAX_OP_BYTES = 4096;
export const MAX_OPS = 64;

const OP_KINDS: BufferOpKind[] = ['read', 'write', 'eof', 'error'];

function isPositiveInt(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1;
}

function isNonNegativeInt(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

/** 设备在偏移 offset 处交付的字节：'A'、'B'、… 循环 */
export function deviceByteAt(offset: number): number {
  return 0x41 + (((offset % 26) + 26) % 26);
}

/** 用户第 index 个写出的字节：'a'、'b'、… 循环 */
export function writeByteAt(index: number): number {
  return 0x61 + (((index % 26) + 26) % 26);
}

/** 把字节数组渲染成可读字符串：可打印字符原样，其余写成 \xNN */
export function formatBytes(bytes: number[]): string {
  if (bytes.length === 0) return '（空）';
  return bytes
    .map((b) => (b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : `\\x${b.toString(16).padStart(2, '0').toUpperCase()}`))
    .join('');
}

export function parseBufferParams(raw: Record<string, unknown>): NormalizedBufferParams {
  const bufferSize = raw.bufferSize;
  if (!isPositiveInt(bufferSize)) {
    throw new BufferParamError(`params.bufferSize 必须是正整数（缓冲区容量，单位：字节），收到「${String(bufferSize)}」`);
  }
  if (bufferSize > MAX_BUFFER_SIZE) {
    throw new BufferParamError(
      `params.bufferSize = ${bufferSize} 超出支持范围 1–${MAX_BUFFER_SIZE} 字节（动画逐字节渲染，过大的缓冲区无法显示）`,
    );
  }

  const rawChunk = raw.chunk;
  let chunk = bufferSize;
  if (rawChunk !== undefined) {
    if (!isPositiveInt(rawChunk) || rawChunk > MAX_BUFFER_SIZE) {
      throw new BufferParamError(
        `params.chunk（设备单次底层 I/O 的字节上限）必须是 1–${MAX_BUFFER_SIZE} 的整数，收到「${String(rawChunk)}」`,
      );
    }
    chunk = rawChunk;
  }

  const rawDevice = raw.deviceBytes;
  let deviceBytes = Number.POSITIVE_INFINITY;
  if (rawDevice !== undefined) {
    if (!isNonNegativeInt(rawDevice) || rawDevice > MAX_OP_BYTES * MAX_OPS) {
      throw new BufferParamError(
        `params.deviceBytes（设备可提供的字节总数）必须是 0–${MAX_OP_BYTES * MAX_OPS} 的整数，收到「${String(rawDevice)}」`,
      );
    }
    deviceBytes = rawDevice;
  }

  const rawOps = raw.ops;
  if (!Array.isArray(rawOps) || rawOps.length === 0) {
    throw new BufferParamError('params.ops 必须是非空数组（每次库函数调用或设备事件一条）');
  }
  if (rawOps.length > MAX_OPS) {
    throw new BufferParamError(`params.ops 最多支持 ${MAX_OPS} 条操作，收到 ${rawOps.length} 条`);
  }

  const ops: BufferOp[] = [];
  for (let i = 0; i < rawOps.length; i += 1) {
    const item = rawOps[i];
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new BufferParamError(`params.ops[${i}] 必须是对象 { kind, n?, label }`);
    }
    const op = item as Record<string, unknown>;
    const kind = op.kind;
    if (typeof kind !== 'string' || !OP_KINDS.includes(kind as BufferOpKind)) {
      throw new BufferParamError(
        `params.ops[${i}].kind 必须是 'read' | 'write' | 'eof' | 'error'，收到「${String(kind)}」`,
      );
    }
    const label = op.label;
    if (typeof label !== 'string' || label.trim().length === 0) {
      throw new BufferParamError(`params.ops[${i}].label 必须是非空字符串`);
    }
    const n = op.n;
    if (kind === 'read' || kind === 'write') {
      if (!isPositiveInt(n)) {
        throw new BufferParamError(
          `params.ops[${i}]（${kind}）必须给出 n：1–${MAX_OP_BYTES} 的整数（单位：字节），收到「${String(n)}」`,
        );
      }
      if (n > MAX_OP_BYTES) {
        throw new BufferParamError(
          `params.ops[${i}]（${kind}）的 n = ${n} 超出支持范围 1–${MAX_OP_BYTES} 字节`,
        );
      }
    } else if (n !== undefined && !isPositiveInt(n)) {
      throw new BufferParamError(
        `params.ops[${i}]（${kind}）是设备侧事件，不需要 n；若给出必须是正整数，收到「${String(n)}」`,
      );
    }
    ops.push({ kind: kind as BufferOpKind, label: label.trim(), n: isPositiveInt(n) ? n : undefined });
  }

  return { bufferSize, chunk, deviceBytes, ops };
}

export interface BufferSnapshot {
  /** 缓冲区容量（字节） */
  capacity: number;
  /** 缓冲区当前内容（按字节顺序；未消费的字节排在前面） */
  buffer: number[];
  /** 设备已经交付的字节数（读方向） */
  devicePos: number;
  /** 设备可提供的字节总数；Infinity 表示无限 */
  deviceBytes: number;
  /** 已排队的设备事件：下一次底层读会返回 0 */
  eofPending: boolean;
  /** 已排队的设备事件：下一次底层读会返回 -1 */
  errorPending: boolean;
  /** 库函数是否已经见过 EOF（之后不再发起底层读） */
  eofSeen: boolean;
  /** 底层读返回 -1 的次数 */
  errors: number;
  /** 库函数调用次数（只统计 read / write 操作） */
  libCalls: number;
  /** 底层 I/O 总次数（read + write） */
  syscalls: number;
  readSyscalls: number;
  writeSyscalls: number;
  /** 请求 count 字节却只得到更少的次数 */
  shortReads: number;
  shortWrites: number;
  /** 用户实际从库函数拿到的字节数 */
  bytesRead: number;
  /** 用户交给库函数的字节数 */
  bytesWritten: number;
  /** 真正写到底层的字节数 */
  bytesFlushed: number;
}

export type FrameKind =
  | 'device' // eof / error 设备事件生效
  | 'lib-call' // 进入一次库函数调用
  | 'fill' // 底层 read() 成功，缓冲区被填入
  | 'copy' // 缓冲区 → 用户缓冲（读）或 用户缓冲 → 缓冲区（写）
  | 'flush' // 底层 write() 成功，缓冲区被刷出
  | 'eof' // 底层 read() 返回 0，或库函数直接返回 EOF
  | 'error' // 底层 read() 返回 -1
  | 'result'; // 库函数返回

export type CallStatus = 'complete' | 'short' | 'eof' | 'error';

export interface CallResult {
  opIndex: number;
  label: string;
  kind: 'read' | 'write';
  /** 请求的字节数 */
  requested: number;
  /** 库函数返回值（读：实际拿到的字节数；写：被接受的字节数） */
  returned: number;
  status: CallStatus;
  /** 这次库函数调用触发的底层 I/O 次数 —— 由模拟得出，不是常量 */
  syscalls: number;
  /** 其中短读 / 短写的次数 */
  shortSyscalls: number;
  message: string;
}

export interface BufferFrame {
  index: number;
  opIndex: number;
  opLabel: string;
  opKind: BufferOpKind;
  kind: FrameKind;
  title: string;
  notes: string[];
  /** 本帧是否是一次底层 I/O（read / write 系统调用） */
  isSyscall: boolean;
  /** 本帧是否是短读 / 短写 */
  isShort: boolean;
  /** 底层 I/O 请求的字节数 */
  requested?: number;
  /** 底层 I/O 实际返回的字节数（-1 表示错误，0 表示 EOF） */
  returned?: number;
  /** 本帧搬动的字节 */
  bytes?: number[];
  /** 本帧在缓冲区里占据的下标区间 [from, to) */
  range?: { from: number; to: number };
  /** 仅 result 帧：本轮调用与底层 I/O 的对应关系 */
  callResult?: CallResult;
  /** 本帧执行完后的状态快照 */
  snapshot: BufferSnapshot;
}

function initialSnapshot(config: NormalizedBufferParams): BufferSnapshot {
  return {
    capacity: config.bufferSize,
    buffer: [],
    devicePos: 0,
    deviceBytes: config.deviceBytes,
    eofPending: false,
    errorPending: false,
    eofSeen: false,
    errors: 0,
    libCalls: 0,
    syscalls: 0,
    readSyscalls: 0,
    writeSyscalls: 0,
    shortReads: 0,
    shortWrites: 0,
    bytesRead: 0,
    bytesWritten: 0,
    bytesFlushed: 0,
  };
}

function cloneSnapshot(s: BufferSnapshot): BufferSnapshot {
  return { ...s, buffer: [...s.buffer] };
}

interface FrameDraft {
  opIndex: number;
  opLabel: string;
  opKind: BufferOpKind;
  kind: FrameKind;
  title: string;
  notes: string[];
  isSyscall: boolean;
  isShort: boolean;
  requested?: number;
  returned?: number;
  bytes?: number[];
  range?: { from: number; to: number };
  callResult?: CallResult;
}

function buildFrames(config: NormalizedBufferParams): BufferFrame[] {
  const frames: BufferFrame[] = [];
  const s = initialSnapshot(config);

  const push = (draft: FrameDraft) => {
    frames.push({ ...draft, index: frames.length, snapshot: cloneSnapshot(s) });
  };

  config.ops.forEach((op, opIndex) => {
    if (op.kind === 'eof') {
      s.eofPending = true;
      push({
        opIndex,
        opLabel: op.label,
        opKind: 'eof',
        kind: 'device',
        title: '设备事件：到达文件末尾（EOF）',
        notes: [
          '这是一次设备侧事件，不计入库函数调用次数。',
          '下一次底层 read() 将返回 0；库函数见过 EOF 后不再发起系统调用。',
        ],
        isSyscall: false,
        isShort: false,
      });
      return;
    }
    if (op.kind === 'error') {
      s.errorPending = true;
      push({
        opIndex,
        opLabel: op.label,
        opKind: 'error',
        kind: 'device',
        title: '设备事件：下一次底层 read() 将失败',
        notes: [
          '这是一次设备侧事件，不计入库函数调用次数。',
          '下一次底层 read() 将返回 -1；错误只生效一次，之后的读会重新尝试。',
        ],
        isSyscall: false,
        isShort: false,
      });
      return;
    }

    s.libCalls += 1;
    if (op.kind === 'read') runRead(op, opIndex, s, config, push);
    else runWrite(op, opIndex, s, config, push);
  });

  return frames;
}

type Pusher = (draft: FrameDraft) => void;

function runRead(
  op: BufferOp,
  opIndex: number,
  s: BufferSnapshot,
  config: NormalizedBufferParams,
  push: Pusher,
): void {
  const n = op.n as number;
  push({
    opIndex,
    opLabel: op.label,
    opKind: 'read',
    kind: 'lib-call',
    title: `库函数调用：fread(buf, 1, ${n}, fp)`,
    notes: [
      `这是第 ${s.libCalls} 次库函数调用，请求 ${n} 字节。`,
      `缓冲区里现有 ${s.buffer.length} 字节可用；不够时才发起底层 read()。`,
    ],
    isSyscall: false,
    isShort: false,
  });

  let remaining = n;
  let got = 0;
  let syscalls = 0;
  let shortSyscalls = 0;
  let status: CallStatus = 'complete';
  let message = `读满 ${n} 字节，本次调用没有被打断。`;

  while (remaining > 0) {
    if (s.buffer.length > 0) {
      const m = Math.min(remaining, s.buffer.length);
      const bytes = s.buffer.splice(0, m);
      got += m;
      remaining -= m;
      s.bytesRead += m;
      push({
        opIndex,
        opLabel: op.label,
        opKind: 'read',
        kind: 'copy',
        title: `从缓冲区拷出 ${m} 字节到用户缓冲`,
        notes: [
          `这 ${m} 字节是之前某次底层 read() 顺手带回来的，本次调用不必再发系统调用。`,
          `缓冲区还剩 ${s.buffer.length} 字节；本次调用已拿到 ${got}/${n} 字节。`,
        ],
        isSyscall: false,
        isShort: false,
        bytes,
        range: { from: 0, to: m },
      });
      continue;
    }

    if (s.eofSeen) {
      status = got > 0 ? 'short' : 'eof';
      message =
        got > 0
          ? `缓冲区耗尽后库函数已记录 EOF，直接返回：只拿到 ${got}/${n} 字节（短读），不再发起底层 read()。`
          : '库函数已记录 EOF，直接返回 0，不再发起底层 read()。';
      push({
        opIndex,
        opLabel: op.label,
        opKind: 'read',
        kind: 'eof',
        title: '库函数直接返回 EOF（不再发起底层 read()）',
        notes: [message],
        isSyscall: false,
        isShort: false,
      });
      break;
    }

    const count = config.bufferSize;
    s.syscalls += 1;
    s.readSyscalls += 1;
    syscalls += 1;

    if (s.errorPending) {
      s.errorPending = false;
      s.errors += 1;
      status = got > 0 ? 'short' : 'error';
      message =
        got > 0
          ? `底层 read() 返回 -1，但此前已拷到 ${got} 字节，库函数按短读返回 ${got}/${n}。`
          : '底层 read() 返回 -1，库函数返回错误，用户缓冲没有拿到任何字节。';
      push({
        opIndex,
        opLabel: op.label,
        opKind: 'read',
        kind: 'error',
        title: `底层 read(fd, buf, ${count}) 返回 -1（设备错误）`,
        notes: [
          `缓冲区空，库函数向内核请求 ${count} 字节。`,
          '设备报错：系统调用返回 -1，缓冲区内容保持不变。',
        ],
        isSyscall: true,
        isShort: false,
        requested: count,
        returned: -1,
      });
      break;
    }

    if (s.eofPending || s.devicePos >= s.deviceBytes) {
      s.eofPending = false;
      s.eofSeen = true;
      status = got > 0 ? 'short' : 'eof';
      message =
        got > 0
          ? `底层 read() 返回 0（EOF），库函数按短读返回 ${got}/${n}。`
          : '底层 read() 返回 0（EOF），库函数返回 0。';
      push({
        opIndex,
        opLabel: op.label,
        opKind: 'read',
        kind: 'eof',
        title: `底层 read(fd, buf, ${count}) 返回 0（EOF）`,
        notes: [
          `缓冲区空，库函数向内核请求 ${count} 字节。`,
          '设备已到文件末尾：返回 0 表示这次没有任何字节可读。',
        ],
        isSyscall: true,
        isShort: false,
        requested: count,
        returned: 0,
      });
      break;
    }

    const available = s.deviceBytes - s.devicePos;
    const k = Math.min(count, config.chunk, available);
    const bytes = Array.from({ length: k }, (_, i) => deviceByteAt(s.devicePos + i));
    s.devicePos += k;
    s.buffer.push(...bytes);
    const short = k < count;
    if (short) {
      s.shortReads += 1;
      shortSyscalls += 1;
    }
    push({
      opIndex,
      opLabel: op.label,
      opKind: 'read',
      kind: 'fill',
      title: `底层 read(fd, buf, ${count}) 返回 ${k} 字节${short ? '（短读）' : ''}`,
      notes: short
        ? [
            `请求 ${count} 字节，设备一次只交付 ${k} 字节：这就是短读。`,
            `库函数不能把它当成错误，只能拿到多少用多少，不够就再发一次系统调用。`,
          ]
        : [`请求 ${count} 字节，设备一次交满，缓冲区被填满。`],
      isSyscall: true,
      isShort: short,
      requested: count,
      returned: k,
      bytes,
      range: { from: s.buffer.length - k, to: s.buffer.length },
    });
  }

  push({
    opIndex,
    opLabel: op.label,
    opKind: 'read',
    kind: 'result',
    title: `fread 返回 ${got} 字节（请求 ${n} 字节）`,
    notes: [
      message,
      `这次库函数调用一共触发 ${syscalls} 次底层 read()${shortSyscalls > 0 ? `，其中 ${shortSyscalls} 次是短读` : ''}。`,
    ],
    isSyscall: false,
    isShort: false,
    callResult: {
      opIndex,
      label: op.label,
      kind: 'read',
      requested: n,
      returned: got,
      status,
      syscalls,
      shortSyscalls,
      message,
    },
  });
}

function runWrite(
  op: BufferOp,
  opIndex: number,
  s: BufferSnapshot,
  config: NormalizedBufferParams,
  push: Pusher,
): void {
  const n = op.n as number;
  push({
    opIndex,
    opLabel: op.label,
    opKind: 'write',
    kind: 'lib-call',
    title: `库函数调用：fwrite(buf, 1, ${n}, fp)`,
    notes: [
      `这是第 ${s.libCalls} 次库函数调用，要写出 ${n} 字节。`,
      `缓冲区容量 ${config.bufferSize} 字节，现有 ${s.buffer.length} 字节；写满才触发底层 write()。`,
    ],
    isSyscall: false,
    isShort: false,
  });

  let remaining = n;
  let syscalls = 0;
  let shortSyscalls = 0;
  let status: CallStatus = 'complete';
  let message = `库函数接受了全部 ${n} 字节。`;

  while (remaining > 0) {
    if (s.buffer.length >= config.bufferSize) {
      const count = config.bufferSize;
      s.syscalls += 1;
      s.writeSyscalls += 1;
      syscalls += 1;
      const accepted = Math.min(count, config.chunk);
      const bytes = s.buffer.splice(0, accepted);
      s.bytesFlushed += accepted;
      const short = accepted < count;
      if (short) {
        s.shortWrites += 1;
        shortSyscalls += 1;
      }
      push({
        opIndex,
        opLabel: op.label,
        opKind: 'write',
        kind: 'flush',
        title: `底层 write(fd, buf, ${count}) 实际写出 ${accepted} 字节${short ? '（短写）' : ''}`,
        notes: short
          ? [
              `缓冲区已满，库函数请求写出 ${count} 字节，设备只接收 ${accepted} 字节：这就是短写。`,
              `剩下的 ${count - accepted} 字节仍留在缓冲区，库函数要再发一次 write()。`,
            ]
          : [`缓冲区已满，库函数一次把 ${count} 字节交给内核。`],
        isSyscall: true,
        isShort: short,
        requested: count,
        returned: accepted,
        bytes,
        range: { from: 0, to: accepted },
      });
      continue;
    }

    const space = config.bufferSize - s.buffer.length;
    const m = Math.min(space, remaining);
    const bytes = Array.from({ length: m }, (_, i) => writeByteAt(s.bytesWritten + i));
    s.buffer.push(...bytes);
    s.bytesWritten += m;
    remaining -= m;
    push({
      opIndex,
      opLabel: op.label,
      opKind: 'write',
      kind: 'copy',
      title: `把 ${m} 字节放进缓冲区（未写满，不触发底层 I/O）`,
      notes: [
        `缓冲区现有 ${s.buffer.length}/${config.bufferSize} 字节。`,
        `本次调用还剩 ${remaining} 字节待写入。`,
      ],
      isSyscall: false,
      isShort: false,
      bytes,
      range: { from: s.buffer.length - m, to: s.buffer.length },
    });
  }

  const leftover = s.buffer.length;
  if (leftover > 0) {
    message = `库函数接受了全部 ${n} 字节；其中 ${leftover} 字节仍留在缓冲区，没有写到底层（要 fflush 或进程结束才写出）。`;
  }

  push({
    opIndex,
    opLabel: op.label,
    opKind: 'write',
    kind: 'result',
    title: `fwrite 返回 ${n} 字节`,
    notes: [
      message,
      `这次库函数调用一共触发 ${syscalls} 次底层 write()${shortSyscalls > 0 ? `，其中 ${shortSyscalls} 次是短写` : ''}。`,
    ],
    isSyscall: false,
    isShort: false,
    callResult: {
      opIndex,
      label: op.label,
      kind: 'write',
      requested: n,
      returned: n,
      status,
      syscalls,
      shortSyscalls,
      message,
    },
  });
}

export interface GotoResult {
  ok: boolean;
  error?: string;
}

/** 逐帧播放的缓冲区模拟器；每帧都带完整快照，因此可以任意回退 */
export class IoBufferSim {
  readonly config: NormalizedBufferParams;
  readonly frames: BufferFrame[];
  private cursor = 0;

  constructor(config: NormalizedBufferParams) {
    this.config = config;
    this.frames = buildFrames(config);
  }

  /** 总帧数 */
  get length(): number {
    return this.frames.length;
  }

  /** 已经播放的帧数 */
  get position(): number {
    return this.cursor;
  }

  get done(): boolean {
    return this.cursor >= this.frames.length;
  }

  /** 当前帧（尚未播放任何帧时为 null） */
  get currentFrame(): BufferFrame | null {
    return this.cursor > 0 ? this.frames[this.cursor - 1] : null;
  }

  /** 当前状态快照 */
  get snapshot(): BufferSnapshot {
    return this.currentFrame ? this.currentFrame.snapshot : initialSnapshot(this.config);
  }

  /** 下一帧（只读预览，不改变状态） */
  get nextFrame(): BufferFrame | null {
    return this.cursor < this.frames.length ? this.frames[this.cursor] : null;
  }

  /** 下一次库函数调用（read / write）的操作序号；下一个待播放的帧不是调用时为 null */
  get nextCallOpIndex(): number | null {
    const frame = this.nextFrame;
    if (!frame || frame.kind !== 'lib-call') return null;
    return frame.opIndex;
  }

  step(): BufferFrame | null {
    if (this.cursor >= this.frames.length) return null;
    this.cursor += 1;
    return this.frames[this.cursor - 1];
  }

  stepBack(): BufferFrame | null {
    if (this.cursor === 0) return null;
    this.cursor -= 1;
    return this.cursor > 0 ? this.frames[this.cursor - 1] : null;
  }

  /** 跳到「已播放 index 帧」的状态；越界时报错并停在当前步 */
  goto(index: number): GotoResult {
    if (!Number.isInteger(index) || index < 0 || index > this.frames.length) {
      return {
        ok: false,
        error: `第 ${index} 帧越界：可播放范围是 0–${this.frames.length}（0 表示初始状态）`,
      };
    }
    this.cursor = index;
    return { ok: true };
  }

  reset(): void {
    this.cursor = 0;
  }

  /** 某次操作占用的帧区间 [from, to]（含两端） */
  framesOfOp(opIndex: number): { from: number; to: number } | null {
    let from = -1;
    let to = -1;
    this.frames.forEach((f) => {
      if (f.opIndex !== opIndex) return;
      if (from < 0) from = f.index;
      to = f.index;
    });
    return from < 0 ? null : { from, to };
  }

  /** 某次库函数调用的结果（只有 read / write 操作有） */
  callResultOf(opIndex: number): CallResult | null {
    const frame = this.frames.find((f) => f.opIndex === opIndex && f.kind === 'result');
    return frame?.callResult ?? null;
  }

  /** 所有库函数调用的结果，按操作顺序 */
  get callResults(): CallResult[] {
    return this.frames.filter((f) => f.kind === 'result').map((f) => f.callResult as CallResult);
  }

  /** 序列跑完时的汇总：库函数调用次数与底层 I/O 次数的关系（由模拟得出） */
  get summary(): { libCalls: number; syscalls: number; readSyscalls: number; writeSyscalls: number; shortReads: number; shortWrites: number; bytesRead: number; bytesWritten: number; bytesFlushed: number; unflushed: number } {
    const last = this.frames[this.frames.length - 1]?.snapshot ?? initialSnapshot(this.config);
    return {
      libCalls: last.libCalls,
      syscalls: last.syscalls,
      readSyscalls: last.readSyscalls,
      writeSyscalls: last.writeSyscalls,
      shortReads: last.shortReads,
      shortWrites: last.shortWrites,
      bytesRead: last.bytesRead,
      bytesWritten: last.bytesWritten,
      bytesFlushed: last.bytesFlushed,
      unflushed: last.buffer.length,
    };
  }
}

export interface SyscallPrediction {
  correct: boolean;
  /** 模拟得到的真实次数 */
  expected: number;
  guessed: number;
  message: string;
}

/** 判定「这次库函数调用会触发几次底层 I/O」的预测；答案来自模拟结果 */
export function checkSyscallPrediction(result: CallResult, guess: number): SyscallPrediction {
  const correct = Number.isInteger(guess) && guess === result.syscalls;
  const message = correct
    ? `预测正确：这次「${result.label}」触发 ${result.syscalls} 次底层 I/O。`
    : `预测 ${Number.isInteger(guess) ? guess : '（不是整数）'} 次，实际是 ${result.syscalls} 次。${result.message}`;
  return { correct, expected: result.syscalls, guessed: guess, message };
}

export interface StatusPrediction {
  correct: boolean;
  expected: CallStatus;
  guessed: string;
  message: string;
}

const STATUS_LABEL: Record<CallStatus, string> = {
  complete: '读满 / 写完',
  short: '短读 / 短写',
  eof: 'EOF',
  error: '错误',
};

/** 判定「这次调用会以什么方式结束」的预测；答案来自模拟结果 */
export function checkStatusPrediction(result: CallResult, guess: string): StatusPrediction {
  const correct = guess === result.status;
  return {
    correct,
    expected: result.status,
    guessed: guess,
    message: correct
      ? `预测正确：这次「${result.label}」以「${STATUS_LABEL[result.status]}」结束。`
      : `预测「${STATUS_LABEL[guess as CallStatus] ?? guess}」，实际是「${STATUS_LABEL[result.status]}」。${result.message}`,
  };
}

export function statusLabel(status: CallStatus): string {
  return STATUS_LABEL[status];
}
