import { describe, expect, it } from 'vitest';
import {
  PagingError,
  applyPagingPatch,
  formatHex,
  parseAddressText,
  parsePagingParams,
  splitVirtualAddress,
  translate,
  type PagingParams,
} from '../src/core/algorithms/vm/paging';

/** 契约里的验收数据：4 KiB 页、VA 0x1234、VPN 1 → PFN 5 */
const ACCEPTANCE: PagingParams = {
  pageSize: 4096,
  entries: [
    { vpn: 0, pfn: 3, present: true },
    { vpn: 1, pfn: 5, present: true },
    { vpn: 2, pfn: 9, present: false },
  ],
  address: 0x1234,
  tlb: [{ vpn: 0, pfn: 3 }],
};

describe('7.1 / 7.2 页式地址转换（验收数据）', () => {
  it('4 KiB 页、VA 0x1234、VPN 1 → PFN 5 时 PA = 0x5234', () => {
    const r = translate(ACCEPTANCE);
    expect(r.pageSize).toBe(4096);
    expect(r.offsetBits).toBe(12);
    expect(r.va.vpn).toBe(1);
    expect(r.va.offset).toBe(0x234);
    expect(r.pfn).toBe(5);
    expect(r.pa).toBe(0x5234);
    expect(r.paHex).toBe('0x00005234');
    expect(r.outcome).toBe('page-walk');
  });

  it('虚拟地址拆分：VPN 占第 31–12 位，页内偏移占第 11–0 位', () => {
    const r = translate(ACCEPTANCE);
    expect(r.va.address.hex).toBe('0x00001234');
    expect(r.va.address.dec).toBe('4660');
    expect(r.va.vpnHex).toBe('0x00001');
    expect(r.va.offsetHex).toBe('0x234');
    expect(r.vpnBits).toBe(20);
    expect(r.pfnBits).toBe(20);
  });

  it('页内偏移在转换前后不变：PA mod 4096 = VA mod 4096', () => {
    const r = translate(ACCEPTANCE);
    expect(r.pa! % 4096).toBe(ACCEPTANCE.address % 4096);
  });

  it('步骤固定为 6 步，顺序为 拆分 → 快表 → 慢表 → 装入位 → 权限 → 物理地址', () => {
    const r = translate(ACCEPTANCE);
    expect(r.steps.map((s) => s.id)).toEqual(['split', 'tlb', 'walk', 'present', 'permission', 'pa']);
    expect(r.steps).toHaveLength(6);
  });
});

describe('快表（TLB）命中与未命中', () => {
  it('快表里有 VPN 1 → 命中，不查慢表，PA 仍为 0x5234', () => {
    const r = translate({ ...ACCEPTANCE, tlb: [{ vpn: 1, pfn: 5 }] });
    expect(r.tlbSearched).toBe(true);
    expect(r.tlbHit).toBe(true);
    expect(r.outcome).toBe('tlb-hit');
    expect(r.steps[1].status).toBe('ok');
    expect(r.steps[2].status).toBe('skipped');
    expect(r.pa).toBe(0x5234);
  });

  it('快表里没有 VPN 1 → 未命中，但页面驻留，不是缺页', () => {
    const r = translate({ ...ACCEPTANCE, tlb: [{ vpn: 0, pfn: 3 }] });
    expect(r.tlbHit).toBe(false);
    expect(r.outcome).not.toBe('page-fault');
    expect(r.outcome).toBe('page-walk');
    expect(r.steps[1].status).toBe('miss');
    expect(r.steps[3].status).toBe('ok');
    expect(r.pa).toBe(0x5234);
  });

  it('快表为空数组 → 未命中', () => {
    const r = translate({ ...ACCEPTANCE, tlb: [] });
    expect(r.tlbHit).toBe(false);
    expect(r.steps[1].status).toBe('miss');
    expect(r.pa).toBe(0x5234);
  });

  it('params.tlb 缺省 → 不查快表，直接查慢表', () => {
    const noTlb: PagingParams = { pageSize: ACCEPTANCE.pageSize, entries: ACCEPTANCE.entries, address: ACCEPTANCE.address };
    const r = translate(noTlb);
    expect(r.tlbSearched).toBe(false);
    expect(r.steps[1].status).toBe('skipped');
    expect(r.pa).toBe(0x5234);
  });

  it('快表与慢表不一致时给出标记，物理地址以快表为准', () => {
    const r = translate({ ...ACCEPTANCE, tlb: [{ vpn: 1, pfn: 7 }] });
    expect(r.tlbInconsistent).toBe(true);
    expect(r.outcome).toBe('tlb-hit');
    expect(r.pa).toBe(7 * 4096 + 0x234);
    expect(r.steps[2].lines.join('')).toContain('不一致');
  });
});

describe('缺页、非法地址与访问越权', () => {
  it('装入位 P = 0 → 缺页异常，没有物理地址（不编造）', () => {
    const r = translate({ ...ACCEPTANCE, address: 2 * 4096 + 0x10 });
    expect(r.va.vpn).toBe(2);
    expect(r.outcome).toBe('page-fault');
    expect(r.pa).toBeNull();
    expect(r.paHex).toBeNull();
    expect(r.steps[3].status).toBe('fault');
    expect(r.steps[5].status).toBe('fault');
    expect(r.summary).toContain('缺页');
  });

  it('页表里没有该 VPN → 非法地址，没有物理地址', () => {
    const r = translate({ ...ACCEPTANCE, address: 9 * 4096 });
    expect(r.outcome).toBe('invalid-vpn');
    expect(r.pte).toBeNull();
    expect(r.pa).toBeNull();
    expect(r.steps[2].status).toBe('fault');
  });

  it('只读页上的写操作 → 访问越权（页故障异常）', () => {
    const params: PagingParams = {
      ...ACCEPTANCE,
      entries: [{ vpn: 1, pfn: 5, present: true, writable: false }],
      access: 'write',
      tlb: [],
    };
    const r = translate(params);
    expect(r.outcome).toBe('protection-fault');
    expect(r.pa).toBeNull();
    expect(r.steps[4].status).toBe('fault');
  });

  it('只读页上的读操作正常转换', () => {
    const params: PagingParams = {
      ...ACCEPTANCE,
      entries: [{ vpn: 1, pfn: 5, present: true, writable: false }],
      access: 'read',
      tlb: [],
    };
    const r = translate(params);
    expect(r.outcome).toBe('page-walk');
    expect(r.pa).toBe(0x5234);
  });
});

describe('参数校验（不合法就报错，不截断、不兜底）', () => {
  it('页大小不是 2 的幂', () => {
    const r = parsePagingParams({ ...ACCEPTANCE, pageSize: 4000 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain('2 的幂');
  });

  it('页大小不是正整数', () => {
    expect(parsePagingParams({ ...ACCEPTANCE, pageSize: 0 }).ok).toBe(false);
    expect(parsePagingParams({ ...ACCEPTANCE, pageSize: 1.5 }).ok).toBe(false);
  });

  it('地址超出虚拟地址空间时报错而不是截断', () => {
    const r = parsePagingParams({ ...ACCEPTANCE, address: 2 ** 32 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain('越界');
  });

  it('页大小不小于地址空间时报错', () => {
    const r = parsePagingParams({ ...ACCEPTANCE, pageSize: 4096, vaBits: 12 });
    expect(r.ok).toBe(false);
  });

  it('页表项 / 快表项字段非法', () => {
    expect(parsePagingParams({ ...ACCEPTANCE, entries: 'nope' }).ok).toBe(false);
    expect(parsePagingParams({ ...ACCEPTANCE, entries: [{ vpn: 1, pfn: 5 }] }).ok).toBe(false);
    expect(parsePagingParams({ ...ACCEPTANCE, entries: [{ vpn: 1, pfn: 5, present: true }, { vpn: 1, pfn: 6, present: true }] }).ok).toBe(false);
    expect(parsePagingParams({ ...ACCEPTANCE, entries: [{ vpn: -1, pfn: 5, present: true }] }).ok).toBe(false);
    expect(parsePagingParams({ ...ACCEPTANCE, tlb: [{ vpn: 1, pfn: 5 }, { vpn: 1, pfn: 6 }] }).ok).toBe(false);
    expect(parsePagingParams({ ...ACCEPTANCE, access: 'exec' }).ok).toBe(false);
  });

  it('translate 对非法参数抛 PagingError', () => {
    expect(() => translate({ ...ACCEPTANCE, pageSize: 4000 })).toThrow(PagingError);
  });
});

describe('交互补丁与 replay.init', () => {
  it('切换装入位后结果随之改变', () => {
    const patched = applyPagingPatch(ACCEPTANCE, { entries: [{ vpn: 1, pfn: 5, present: false }] });
    expect(patched.ok).toBe(true);
    if (patched.ok) {
      expect(translate(patched.value).outcome).toBe('page-fault');
    }
  });

  it('补丁不合法时报错，不改动原参数', () => {
    const bad = applyPagingPatch(ACCEPTANCE, { address: 2 ** 40 });
    expect(bad.ok).toBe(false);
    const unknown = applyPagingPatch(ACCEPTANCE, { pageSize: 8192 });
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.error).toContain('不支持的字段');
  });

  it('补丁可以覆盖地址、访存方式与快表', () => {
    const patched = applyPagingPatch(ACCEPTANCE, { address: 0x2000, access: 'write', tlb: [{ vpn: 2, pfn: 9 }] });
    expect(patched.ok).toBe(true);
    if (patched.ok) {
      const r = translate(patched.value);
      expect(r.va.vpn).toBe(2);
      expect(r.tlbHit).toBe(true);
      expect(r.access).toBe('write');
    }
  });
});

describe('工具函数', () => {
  it('formatHex 按位宽补齐', () => {
    expect(formatHex(0x5234, 32)).toBe('0x00005234');
    expect(formatHex(0x5234, 12)).toBe('0x5234');
  });

  it('parseAddressText 支持十进制与 0x 十六进制，非法输入报错', () => {
    expect(parseAddressText('0x1234')).toEqual({ ok: true, value: 0x1234 });
    expect(parseAddressText('4660')).toEqual({ ok: true, value: 4660 });
    expect(parseAddressText('  0X5234 ')).toEqual({ ok: true, value: 0x5234 });
    expect(parseAddressText('').ok).toBe(false);
    expect(parseAddressText('12ab').ok).toBe(false);
    expect(parseAddressText('-1').ok).toBe(false);
  });

  it('splitVirtualAddress 对 2^32 以上的地址同样精确', () => {
    const split = splitVirtualAddress(0x7fff12345678, 4096, 48);
    expect(split.vpn).toBe(0x7fff12345);
    expect(split.offset).toBe(0x678);
  });

  it('48 位地址空间下 PA 计算精确', () => {
    const params: PagingParams = {
      pageSize: 4096,
      vaBits: 48,
      paBits: 48,
      entries: [{ vpn: 0x7fff12345, pfn: 0x1234, present: true }],
      address: 0x7fff12345678,
    };
    const r = translate(params);
    expect(r.pa).toBe(0x1234678);
    expect(r.paHex).toBe('0x000001234678');
  });
});
