import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

// 直接检查可下载 HTML 中的同一份计算逻辑，避免另写一个实现充当被测对象。
const html = readFileSync(resolve('public/examples/segment-pass.html'), 'utf8');
const source = html.match(/<script id="machine">([\s\S]*?)<\/script>/)?.[1];
if (!source) throw new Error('独立 HTML 缺少计算模块');
const m = runInNewContext(source + '\nMachine', {}, { timeout: 1000 });

describe('分段实验 · IA-32 保护模式', () => {
  it('16 位选择符的索引、TI 和 RPL 均可逆', () => {
    for (let s = 0; s <= 0xffff; s++) {
      const { index, ti, rpl } = m.split(s);
      if (index !== Math.floor(s / 8) || ti !== Math.floor(s / 4) % 2 ||
          rpl !== s % 4 || m.make(index, ti, rpl) !== s) {
        throw new Error('选择符拆分不一致 ' + s);
      }
    }
    expect(m.parse('001Bh', 65535)).toBe(27);
    expect(m.parse('0x10000', 65535)).toBeNull();
    expect(m.parse('1+2')).toBeNull();
    expect(m.parse('0')).toBe(0);
  });

  it('TI 决定查哪张表，GDT 的空选择符和 LDT 的首项有不同语义', () => {
    const t = m.newTables();
    expect(m.record(t, 27)).toMatchObject({ address: 0x1018, tableLimit: 47 });
    expect(m.record(t, 31)).toMatchObject({ address: 0x1818, tableLimit: 39 });
    expect(m.loadDS(t, 3, 3).unusable).toBe(true);
    expect(m.access(m.loadDS(t, 3, 3), 0, 1, false).fault).toBe('#GP');
    expect(m.loadDS(t, 7, 3).hidden.base).toBe(0x5000);
    for (const sel of [0x2b, 0x2f, 0x33, 0xffff]) expect(m.loadDS(t, sel, 3).fault).toBe('#GP');
    expect(m.loadDS(t, 15, 3).fault).toBe('#NP');
  });

  it('先检查身份和请求权限，普通数据段读写权限在访问时生效', () => {
    const t = m.newTables();
    for (let d = 0; d < 4; d++) {
      t[0].rows[1].dpl = d;
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
        expect(m.loadDS(t, 8 + r, c).fault).toBe(c <= d && r <= d ? undefined : '#GP');
      }
    }
    const ro = m.loadDS(t, 19, 3);
    expect(m.access(ro, 32, 4, false).address).toBe(0x3020);
    expect(m.access(ro, 32, 4, true).fault).toBe('#GP');
  });

  it('装入 DS 设置 A 位，改写主存后仍按原有的基址和限界访问', () => {
    const t = m.newTables(), entry = t[0].rows[3];
    expect(m.descriptorBytes(entry)).toEqual([255, 0, 0, 64, 0, 0xf2, 0x40, 0]);
    const ds = m.loadDS(t, 27, 3);
    expect(m.descriptorBytes(entry)[5]).toBe(0xf3);
    Object.assign(entry, { base: 0x89abcdef, limit: 0x56789, g: 1 });
    expect(m.descriptorBytes(entry)).toEqual([0x89, 0x67, 0xef, 0xcd, 0xab, 0xf3, 0xc5, 0x89]);
    expect(m.access(ds, 32, 4, false).address).toBe(0x4020);
    expect(ds.hidden.max).toBe(255);
    expect(m.loadDS(t, 27, 3).hidden).toMatchObject({ base: 0x89abcdef, max: 0x56789fff });
  });

  it('检查整个操作数的末字节，4 GiB 边界不被有符号截断', () => {
    const t = m.newTables();
    for (const sel of [27, 35, 39]) {
      const ds = m.loadDS(t, sel, 3);
      const max = sel === 27 ? 0xff : sel === 35 ? 0xffffffff : 0x1fff;
      for (const bytes of [1, 2, 4]) {
        expect(m.access(ds, max - bytes + 1, bytes, false).end).toBe(max);
        if (max - bytes + 2 <= 0xffffffff) {
          expect(m.access(ds, max - bytes + 2, bytes, false).fault).toBe('#GP');
        }
      }
    }
  });
});

describe('第七章习题 6 · 指令和数据使用不同的虚页', () => {
  it('指令 TLB 必须比对正确组的有效标记，然后计算页目录项、页表项和 Cache 组', () => {
    expect(m.codePath()).toMatchObject({
      vpn: 0x8048, tag: 0x2012, set: 0, tlb: { way: -1, frame: null },
      di: 32, pi: 72, offset: 0xc08, pde: 0x3d080, pte: 0x5c8120, pa: 0x3fcc08,
      cacheSet: 96, cacheOffset: 8, cacheTag: 0x3fc, block: 0x3fcc00,
    });
    expect(m.iLookup(0x08049000)).toMatchObject({ set: 1, way: 1, frame: 0x028b0 });
    expect(m.iLookup((0x2010 * 4 + 2) * 4096).way).toBe(-1);
  });

  it('2000 个 long 全部落在对应的三段页内范围，首尾下标可验证', () => {
    expect(m.slices()).toEqual([
      { vpn: 0x8049, offset: 768, bytes: 3328, first: 0, last: 831 },
      { vpn: 0x804a, offset: 0, bytes: 4096, first: 832, last: 1855 },
      { vpn: 0x804b, offset: 0, bytes: 576, first: 1856, last: 1999 },
    ]);
    for (let i = 0; i < 2000; i++) {
      const a = m.dataPath(i), la = 0x8049300 + i * 4;
      if (a.la !== la || a.vpn * 4096 + a.offset !== la || a.pageNo !== (i < 832 ? 0 : i < 1856 ? 1 : 2)) {
        throw new Error('下标地址与页号不一致 ' + i);
      }
    }
    expect(m.dataPath(50).la).toBe(0x080493c8);
    expect(m.dataPath(1200).la).toBe(0x0804a5c0);
    for (const invalid of [-1, 0.5, 2000]) expect(() => m.dataPath(invalid)).toThrow();
  });
});
