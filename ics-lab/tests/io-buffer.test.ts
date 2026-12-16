import { describe, expect, it } from 'vitest';
import {
  BufferParamError,
  IoBufferSim,
  checkStatusPrediction,
  checkSyscallPrediction,
  deviceByteAt,
  formatBytes,
  parseBufferParams,
  type BufferParams,
} from '../src/core/algorithms/io/buffer';

function sim(params: BufferParams): IoBufferSim {
  return new IoBufferSim(parseBufferParams(params as unknown as Record<string, unknown>));
}

function runAll(m: IoBufferSim): void {
  while (m.step()) {
    /* 播到最后一帧 */
  }
}

describe('9.2 缓冲区：一次库函数调用与底层 I/O 次数的关系由模拟得出', () => {
  const BASIC: BufferParams = {
    bufferSize: 8,
    ops: [
      { kind: 'read', n: 20, label: '第一次 fread(20)' },
      { kind: 'read', n: 4, label: '第二次 fread(4)' },
      { kind: 'read', n: 1, label: '第三次 fread(1)' },
    ],
  };

  it('缓冲区容量 8 字节、请求 20 字节：1 次库函数调用触发 3 次底层 read()', () => {
    const m = sim(BASIC);
    const first = m.callResultOf(0)!;
    expect(first.requested).toBe(20);
    expect(first.returned).toBe(20);
    expect(first.status).toBe('complete');
    expect(first.syscalls).toBe(3);
    expect(first.shortSyscalls).toBe(0);
  });

  it('第二次调用把缓冲区里剩下的 4 字节用完，底层 I/O 次数为 0', () => {
    const m = sim(BASIC);
    const second = m.callResultOf(1)!;
    expect(second.syscalls).toBe(0);
    expect(second.returned).toBe(4);
    expect(second.status).toBe('complete');
  });

  it('第三次调用缓冲区已空，再触发 1 次底层 read()，并顺手带回 8 字节', () => {
    const m = sim(BASIC);
    const third = m.callResultOf(2)!;
    expect(third.syscalls).toBe(1);
    expect(third.returned).toBe(1);
    runAll(m);
    expect(m.snapshot.buffer).toHaveLength(7);
    expect(m.snapshot.devicePos).toBe(32);
  });

  it('整段跑完：3 次库函数调用对应 4 次底层 I/O（全部是 read）', () => {
    const m = sim(BASIC);
    runAll(m);
    const s = m.summary;
    expect(s.libCalls).toBe(3);
    expect(s.syscalls).toBe(4);
    expect(s.readSyscalls).toBe(4);
    expect(s.writeSyscalls).toBe(0);
    expect(s.shortReads).toBe(0);
    expect(s.bytesRead).toBe(25);
    expect(m.callResults.map((r) => r.syscalls)).toEqual([3, 0, 1]);
  });

  it('每帧都带完整快照，帧数与内容由模拟给出', () => {
    const m = sim(BASIC);
    // 8（第一次调用）+ 3（第二次）+ 4（第三次）
    expect(m.length).toBe(15);
    const firstFill = m.frames.find((f) => f.kind === 'fill')!;
    expect(firstFill.isSyscall).toBe(true);
    expect(firstFill.requested).toBe(8);
    expect(firstFill.returned).toBe(8);
    expect(firstFill.isShort).toBe(false);
    expect(formatBytes(firstFill.bytes!)).toBe('ABCDEFGH');
    expect(m.frames.filter((f) => f.isSyscall)).toHaveLength(4);
  });

  it('设备数据是确定性生成的：第 0 字节是 A，第 25 字节是 Z', () => {
    expect(deviceByteAt(0)).toBe(0x41);
    expect(deviceByteAt(25)).toBe(0x5a);
    expect(deviceByteAt(26)).toBe(0x41);
  });
});

describe('9.2 短读分支', () => {
  it('设备一次只交付 3 字节：读 10 字节要发 4 次系统调用，且每次都是短读', () => {
    const m = sim({
      bufferSize: 8,
      chunk: 3,
      ops: [{ kind: 'read', n: 10, label: 'fread(10)' }],
    });
    const result = m.callResultOf(0)!;
    expect(result.syscalls).toBe(4);
    expect(result.shortSyscalls).toBe(4);
    expect(result.returned).toBe(10);
    expect(result.status).toBe('complete');
    runAll(m);
    expect(m.snapshot.devicePos).toBe(12);
    expect(m.snapshot.buffer).toHaveLength(2);
    expect(m.snapshot.shortReads).toBe(4);
    expect(m.frames.filter((f) => f.kind === 'fill').every((f) => f.isShort)).toBe(true);
  });

  it('设备数据快用完时也会短读：先短读 2 字节，再读返回 0（EOF）', () => {
    const m = sim({
      bufferSize: 4,
      deviceBytes: 6,
      ops: [{ kind: 'read', n: 10, label: 'fread(10)' }],
    });
    const result = m.callResultOf(0)!;
    expect(result.syscalls).toBe(3);
    expect(result.shortSyscalls).toBe(1);
    expect(result.returned).toBe(6);
    expect(result.status).toBe('short');
    const eofFrame = m.frames.find((f) => f.kind === 'eof')!;
    expect(eofFrame.isSyscall).toBe(true);
    expect(eofFrame.returned).toBe(0);
  });
});

describe('9.2 EOF 分支', () => {
  const EOF_OPS: BufferParams = {
    bufferSize: 4,
    ops: [
      { kind: 'read', n: 4, label: 'fread(4)' },
      { kind: 'eof', label: '设备到达文件末尾' },
      { kind: 'read', n: 4, label: 'fread(4)' },
      { kind: 'read', n: 4, label: 'fread(4)' },
    ],
  };

  it('eof 是设备事件，不计入库函数调用次数', () => {
    const m = sim(EOF_OPS);
    runAll(m);
    expect(m.summary.libCalls).toBe(3);
    expect(m.frames.filter((f) => f.opKind === 'eof')).toHaveLength(1);
    expect(m.frames.find((f) => f.opKind === 'eof')!.isSyscall).toBe(false);
  });

  it('缓冲区空时底层 read() 返回 0，库函数返回 0 并记下 EOF', () => {
    const m = sim(EOF_OPS);
    const third = m.callResultOf(2)!;
    expect(third.status).toBe('eof');
    expect(third.returned).toBe(0);
    expect(third.syscalls).toBe(1);
  });

  it('见过 EOF 之后库函数不再发起系统调用：这次调用的底层 I/O 次数为 0', () => {
    const m = sim(EOF_OPS);
    const fourth = m.callResultOf(3)!;
    expect(fourth.status).toBe('eof');
    expect(fourth.returned).toBe(0);
    expect(fourth.syscalls).toBe(0);
    runAll(m);
    expect(m.summary.syscalls).toBe(2);
    expect(m.snapshot.eofSeen).toBe(true);
  });
});

describe('9.2 错误分支', () => {
  it('底层 read() 返回 -1：库函数返回错误，缓冲区内容不变', () => {
    const m = sim({
      bufferSize: 4,
      ops: [
        { kind: 'read', n: 4, label: 'fread(4)' },
        { kind: 'error', label: '设备报错' },
        { kind: 'read', n: 2, label: 'fread(2)' },
        { kind: 'read', n: 2, label: 'fread(2)' },
      ],
    });
    const failed = m.callResultOf(2)!;
    expect(failed.status).toBe('error');
    expect(failed.returned).toBe(0);
    expect(failed.syscalls).toBe(1);

    const errorFrame = m.frames.find((f) => f.kind === 'error')!;
    expect(errorFrame.isSyscall).toBe(true);
    expect(errorFrame.returned).toBe(-1);

    // 错误只生效一次，下一次调用重新尝试并成功
    const retried = m.callResultOf(3)!;
    expect(retried.status).toBe('complete');
    expect(retried.returned).toBe(2);
    expect(retried.syscalls).toBe(1);

    runAll(m);
    expect(m.snapshot.errors).toBe(1);
    expect(m.summary.libCalls).toBe(3);
    expect(m.summary.syscalls).toBe(3);
  });

  it('出错前已拷到部分字节：按短读返回已得到的字节数', () => {
    const m = sim({
      bufferSize: 8,
      chunk: 3,
      ops: [
        { kind: 'read', n: 5, label: 'fread(5)' },
        { kind: 'error', label: '设备报错' },
        { kind: 'read', n: 5, label: 'fread(5)' },
      ],
    });
    const first = m.callResultOf(0)!;
    expect(first.syscalls).toBe(2);
    expect(first.returned).toBe(5);

    const second = m.callResultOf(2)!;
    expect(second.status).toBe('short');
    expect(second.returned).toBe(1);
    expect(second.syscalls).toBe(1);
  });
});

describe('9.2 写方向：缓冲区写满才触发底层 write()', () => {
  it('写 10 字节、容量 4：2 次底层 write()，剩下 2 字节留在缓冲区', () => {
    const m = sim({ bufferSize: 4, ops: [{ kind: 'write', n: 10, label: 'fwrite(10)' }] });
    runAll(m);
    const s = m.summary;
    expect(s.libCalls).toBe(1);
    expect(s.writeSyscalls).toBe(2);
    expect(s.shortWrites).toBe(0);
    expect(s.bytesWritten).toBe(10);
    expect(s.bytesFlushed).toBe(8);
    expect(s.unflushed).toBe(2);
  });

  it('设备一次只接收 2 字节：出现短写，库函数要重发 write()', () => {
    const m = sim({ bufferSize: 4, chunk: 2, ops: [{ kind: 'write', n: 10, label: 'fwrite(10)' }] });
    const result = m.callResultOf(0)!;
    expect(result.syscalls).toBe(3);
    expect(result.shortSyscalls).toBe(3);
    runAll(m);
    expect(m.summary.bytesFlushed).toBe(6);
    expect(m.summary.unflushed).toBe(4);
    expect(m.frames.filter((f) => f.kind === 'flush').every((f) => f.isShort)).toBe(true);
  });
});

describe('9.2 回退与越界', () => {
  const OPS: BufferParams = {
    bufferSize: 8,
    ops: [
      { kind: 'read', n: 20, label: 'fread(20)' },
      { kind: 'read', n: 4, label: 'fread(4)' },
    ],
  };

  it('逐帧回退可以恢复任意时刻的缓冲区与计数器', () => {
    const m = sim(OPS);
    runAll(m);
    const end = m.snapshot;
    expect(end.syscalls).toBe(3);
    m.stepBack();
    expect(m.position).toBe(m.length - 1);
    m.goto(2);
    expect(m.snapshot.buffer).toHaveLength(8);
    expect(m.snapshot.syscalls).toBe(1);
    expect(m.snapshot.bytesRead).toBe(0);
    m.reset();
    expect(m.position).toBe(0);
    expect(m.snapshot.buffer).toHaveLength(0);
    expect(m.snapshot.syscalls).toBe(0);
  });

  it('跳到越界帧号：报错并停在当前步，不截断', () => {
    const m = sim(OPS);
    m.step();
    const before = m.position;
    const res = m.goto(999);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/越界/);
    expect(m.position).toBe(before);
    expect(m.goto(-1).ok).toBe(false);
    expect(m.goto(1.5).ok).toBe(false);
    expect(m.position).toBe(before);
    expect(m.goto(m.length).ok).toBe(true);
  });

  it('播完之后 step() 返回 null，nextCallOpIndex 在调用中途为 null', () => {
    const m = sim(OPS);
    expect(m.nextCallOpIndex).toBe(0);
    runAll(m);
    expect(m.step()).toBeNull();
    expect(m.done).toBe(true);
    expect(m.nextCallOpIndex).toBeNull();
  });
});

describe('9.2 预测判定由模拟结果给出', () => {
  it('底层 I/O 次数的预测按模拟结果判定', () => {
    const m = sim({
      bufferSize: 8,
      ops: [{ kind: 'read', n: 20, label: 'fread(20)' }],
    });
    const result = m.callResultOf(0)!;
    const ok = checkSyscallPrediction(result, 3);
    expect(ok.correct).toBe(true);
    expect(ok.expected).toBe(3);
    const bad = checkSyscallPrediction(result, 1);
    expect(bad.correct).toBe(false);
    expect(bad.message).toMatch(/实际是 3 次/);
  });

  it('结束方式的预测按模拟结果判定', () => {
    const m = sim({
      bufferSize: 4,
      ops: [
        { kind: 'read', n: 4, label: 'fread(4)' },
        { kind: 'eof', label: 'EOF' },
        { kind: 'read', n: 4, label: 'fread(4)' },
      ],
    });
    const result = m.callResultOf(2)!;
    expect(checkStatusPrediction(result, 'eof').correct).toBe(true);
    expect(checkStatusPrediction(result, 'complete').correct).toBe(false);
    expect(checkStatusPrediction(result, 'complete').expected).toBe('eof');
  });
});

describe('9.2 参数不合法必须报错，不静默兜底', () => {
  const base = { bufferSize: 8, ops: [{ kind: 'read', n: 4, label: '读 4 字节' }] };

  it('bufferSize 不是正整数或超出范围时报错', () => {
    expect(() => parseBufferParams({ ...base, bufferSize: 0 })).toThrow(BufferParamError);
    expect(() => parseBufferParams({ ...base, bufferSize: -8 })).toThrow(/正整数/);
    expect(() => parseBufferParams({ ...base, bufferSize: 2.5 })).toThrow(/正整数/);
    expect(() => parseBufferParams({ ...base, bufferSize: '8' })).toThrow(/正整数/);
    expect(() => parseBufferParams({ ...base, bufferSize: 100000 })).toThrow(/超出支持范围/);
  });

  it('read / write 缺 n 或 n 非法时报错', () => {
    expect(() => parseBufferParams({ bufferSize: 8, ops: [{ kind: 'read', label: '读' }] })).toThrow(/必须给出 n/);
    expect(() => parseBufferParams({ bufferSize: 8, ops: [{ kind: 'write', n: 0, label: '写' }] })).toThrow(
      /必须给出 n/,
    );
    expect(() => parseBufferParams({ bufferSize: 8, ops: [{ kind: 'read', n: 99999, label: '读' }] })).toThrow(
      /超出支持范围/,
    );
  });

  it('kind / label / ops 本身非法时报错', () => {
    expect(() => parseBufferParams({ bufferSize: 8, ops: [] })).toThrow(/非空数组/);
    expect(() => parseBufferParams({ bufferSize: 8, ops: [{ kind: 'flush', label: '刷出' }] })).toThrow(/kind/);
    expect(() => parseBufferParams({ bufferSize: 8, ops: [{ kind: 'read', n: 4, label: '  ' }] })).toThrow(
      /label/,
    );
    expect(() => parseBufferParams({ bufferSize: 8, ops: ['read'] })).toThrow(/必须是对象/);
  });

  it('chunk / deviceBytes 非法时报错，eof / error 的 n 也必须合法', () => {
    expect(() => parseBufferParams({ ...base, chunk: 0 })).toThrow(/chunk/);
    expect(() => parseBufferParams({ ...base, deviceBytes: -1 })).toThrow(/deviceBytes/);
    expect(() =>
      parseBufferParams({ bufferSize: 8, ops: [{ kind: 'eof', n: -3, label: 'EOF' }] }),
    ).toThrow(/不需要 n/);
  });

  it('合法参数被规范化：chunk 缺省等于 bufferSize，deviceBytes 缺省为无限', () => {
    const config = parseBufferParams(base);
    expect(config.chunk).toBe(8);
    expect(config.deviceBytes).toBe(Number.POSITIVE_INFINITY);
    expect(config.ops[0]).toEqual({ kind: 'read', label: '读 4 字节', n: 4 });
  });
});
