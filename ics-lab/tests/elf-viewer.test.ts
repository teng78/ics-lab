import { describe, expect, it } from 'vitest';
import {
  addressToFileOffset,
  buildElfObject,
  fileOffsetToAddress,
  formatHex,
  isNobitsType,
  locateSymbol,
  parseElfSpec,
  readSectionFlags,
  readSegmentFlags,
} from '../src/core/algorithms/elf/objects';

/**
 * 可执行文件样板（数值取自教材 5.4 的 main.o / swap.o 链接结果）：
 * .text 从 0x8048380 开始，swap 在 0x8048394，buf 在 0x8049620。
 */
const EXEC_PARAMS: Record<string, unknown> = {
  sections: [
    { name: '.text', type: 'PROGBITS', offset: 0x100, size: 0x2a, addr: 0x8048380, flags: 'AX' },
    { name: '.rodata', type: 'PROGBITS', offset: 0x12a, size: 0x10, addr: 0x80483aa, flags: 'A' },
    { name: '.data', type: 'PROGBITS', offset: 0x180, size: 0x0c, addr: 0x8049620, flags: 'WA' },
    { name: '.bss', type: 'NOBITS', offset: 0x18c, size: 0x10, addr: 0x804962c, flags: 'WA' },
    { name: '.symtab', type: 'SYMTAB', offset: 0x190, size: 0x40, addr: 0, flags: '' },
  ],
  symbols: [
    { name: 'main', value: 0x8048380, section: '.text', binding: 'GLOBAL' },
    { name: 'swap', value: 0x8048394, section: '.text', binding: 'GLOBAL' },
    { name: 'buf', value: 0x8049620, section: '.data', binding: 'GLOBAL' },
    { name: 'bufp0', value: 0x8049628, section: '.data', binding: 'GLOBAL' },
    { name: 'count', value: 0x804962c, section: '.bss', binding: 'GLOBAL' },
  ],
  segments: [
    { name: 'LOAD-text', offset: 0x100, filesz: 0x3a, memsz: 0x3a, vaddr: 0x8048380, flags: 'R E' },
    { name: 'LOAD-data', offset: 0x180, filesz: 0x0c, memsz: 0x1c, vaddr: 0x8049620, flags: 'RW' },
  ],
};

/** 可重定位文件：所有节的 addr 都是 0，只有链接视图 */
const RELOC_PARAMS: Record<string, unknown> = {
  sections: [
    { name: '.text', type: 'PROGBITS', offset: 0x34, size: 0x12, addr: 0, flags: 'AX' },
    { name: '.data', type: 'PROGBITS', offset: 0x46, size: 0x08, addr: 0, flags: 'WA' },
    { name: '.symtab', type: 'SYMTAB', offset: 0x4e, size: 0x30, addr: 0, flags: '' },
  ],
  symbols: [
    { name: 'main', value: 0, section: '.text', binding: 'GLOBAL' },
    { name: 'swap', value: 0x0e, section: '.text', binding: 'GLOBAL' },
    { name: 'buf', value: 0, section: '.data', binding: 'GLOBAL' },
  ],
};

function objectOf(params: Record<string, unknown>) {
  const parsed = parseElfSpec(params);
  if (!parsed.ok) throw new Error(`参数不合法：${parsed.errors.join('；')}`);
  return buildElfObject(parsed.value);
}

function errorsOf(params: Record<string, unknown>): string[] {
  const parsed = parseElfSpec(params);
  return parsed.ok ? [] : parsed.errors;
}

describe('5.2 区分节 / 段 / 文件偏移 / 内存地址', () => {
  it('节是链接视图：按文件偏移排布，文件大小只算真正占空间的节', () => {
    const object = objectOf(EXEC_PARAMS);
    expect(object.fileSize).toBe(0x1d0);
    const text = object.sections.find((s) => s.name === '.text')!;
    expect(text.offset).toBe(0x100);
    expect(text.fileEnd).toBe(0x12a);
    expect(text.flagsInfo).toEqual({ alloc: true, write: false, exec: true, label: '装入内存、可执行' });
    expect(isNobitsType('NOBITS')).toBe(true);
  });

  it('段是执行视图：虚拟地址 + memsz，零填充区由 memsz − filesz 决定', () => {
    const object = objectOf(EXEC_PARAMS);
    const data = object.segments.find((g) => g.name === 'LOAD-data')!;
    expect(data.vaddr).toBe(0x8049620);
    expect(data.memsz).toBe(0x1c);
    expect(data.fileEnd).toBe(0x18c);
    expect(data.memEnd).toBe(0x804963c);
    expect(data.zeroRange).toEqual({ start: 0x804962c, end: 0x804963c });
    expect(data.flagsInfo).toEqual({ read: true, write: true, exec: false, label: '可读、可写' });
    const text = object.segments.find((g) => g.name === 'LOAD-text')!;
    expect(text.zeroRange).toBeNull();
  });

  it('节 ↔ 段的对应关系由地址区间与文件区间同时包含算出', () => {
    const object = objectOf(EXEC_PARAMS);
    const byName = new Map(object.sections.map((s) => [s.name, s]));
    expect(byName.get('.text')!.segmentIndexes).toEqual([0]);
    expect(byName.get('.rodata')!.segmentIndexes).toEqual([0]);
    expect(byName.get('.data')!.segmentIndexes).toEqual([1]);
    expect(byName.get('.bss')!.segmentIndexes).toEqual([1]);
    // .symtab 不装入内存，不属于任何段
    expect(byName.get('.symtab')!.segmentIndexes).toEqual([]);
    expect(object.segments[0].sectionNames).toEqual(['.text', '.rodata']);
    expect(object.segments[1].sectionNames).toEqual(['.data', '.bss']);
    expect(object.warnings).toEqual([]);
  });

  it('区域判定：代码区 / 只读数据区 / 可写数据区 / 零初始化区 / 不装入内存', () => {
    const object = objectOf(EXEC_PARAMS);
    const region = (name: string) => object.sections.find((s) => s.name === name)!.region;
    expect(region('.text')).toBe('code');
    expect(region('.rodata')).toBe('rodata');
    expect(region('.data')).toBe('data');
    expect(region('.bss')).toBe('bss');
    expect(region('.symtab')).toBe('unmapped');
  });

  it('内存映像范围覆盖所有装入内存的节与段', () => {
    const object = objectOf(EXEC_PARAMS);
    expect(object.memoryBase).toBe(0x8048380);
    expect(object.memoryEnd).toBe(0x804963c);
  });

  it('地址与偏移的换算：0x8048394 ↔ 文件偏移 0x114', () => {
    const object = objectOf(EXEC_PARAMS);
    const forward = addressToFileOffset(object, 0x8048394);
    expect(forward.ok).toBe(true);
    if (forward.ok) {
      expect(forward.value.section.name).toBe('.text');
      expect(forward.value.offset).toBe(0x114);
    }
    const backward = fileOffsetToAddress(object, 0x114);
    expect(backward.ok).toBe(true);
    if (backward.ok) {
      expect(backward.value.section.name).toBe('.text');
      expect(backward.value.address).toBe(0x8048394);
    }
  });

  it('落在 .bss 的地址没有文件偏移；落在 .symtab 的偏移没有运行时地址', () => {
    const object = objectOf(EXEC_PARAMS);
    const bss = addressToFileOffset(object, 0x804962c);
    expect(bss.ok).toBe(false);
    if (!bss.ok) expect(bss.error).toMatch(/NOBITS/);

    const symtab = fileOffsetToAddress(object, 0x1c0);
    expect(symtab.ok).toBe(true);
    if (symtab.ok) {
      expect(symtab.value.section.name).toBe('.symtab');
      expect(symtab.value.address).toBeNull();
    }
  });

  it('越界的地址与偏移报错，不截断', () => {
    const object = objectOf(EXEC_PARAMS);
    const far = addressToFileOffset(object, 0x9000000);
    expect(far.ok).toBe(false);
    if (!far.ok) expect(far.error).toMatch(/不落在任何装入内存的节/);

    const beyond = fileOffsetToAddress(object, 0x500);
    expect(beyond.ok).toBe(false);
    if (!beyond.ok) expect(beyond.error).toMatch(/不落在任何节的文件区间内/);

    const negative = addressToFileOffset(object, -1);
    expect(negative.ok).toBe(false);
  });
});

describe('5.2 点击符号定位所在对象与区域', () => {
  it('可执行文件：符号值是运行时地址，定位到节 / 段 / 文件偏移 / 区域', () => {
    const object = objectOf(EXEC_PARAMS);
    const main = locateSymbol(object, 0);
    expect(main.errors).toEqual([]);
    expect(main.valueKind).toBe('address');
    expect(main.section?.name).toBe('.text');
    expect(main.sectionOffset).toBe(0);
    expect(main.fileOffset).toBe(0x100);
    expect(main.address).toBe(0x8048380);
    expect(main.segments.map((g) => g.name)).toEqual(['LOAD-text']);
    expect(main.region).toBe('code');
    expect(main.inFileImage).toBe(true);

    const swap = locateSymbol(object, 1);
    expect(swap.sectionOffset).toBe(0x14);
    expect(swap.fileOffset).toBe(0x114);
    expect(swap.address).toBe(0x8048394);

    const buf = locateSymbol(object, 2);
    expect(buf.section?.name).toBe('.data');
    expect(buf.fileOffset).toBe(0x180);
    expect(buf.address).toBe(0x8049620);
    expect(buf.region).toBe('data');
    expect(buf.segments.map((g) => g.name)).toEqual(['LOAD-data']);

    const bufp0 = locateSymbol(object, 3);
    expect(bufp0.sectionOffset).toBe(8);
    expect(bufp0.fileOffset).toBe(0x188);
  });

  it('.bss 里的符号：落在段的零填充部分，没有文件偏移', () => {
    const object = objectOf(EXEC_PARAMS);
    const count = locateSymbol(object, 4);
    expect(count.errors).toEqual([]);
    expect(count.section?.name).toBe('.bss');
    expect(count.region).toBe('bss');
    expect(count.address).toBe(0x804962c);
    expect(count.fileOffset).toBeNull();
    expect(count.fileOffsetReason).toMatch(/NOBITS/);
    expect(count.inFileImage).toBe(false);
    expect(count.segments.map((g) => g.name)).toEqual(['LOAD-data']);
  });

  it('可重定位文件：符号值是节内偏移，addr = 0 时不给运行时地址', () => {
    const object = objectOf(RELOC_PARAMS);
    expect(object.segments).toEqual([]);
    const swap = locateSymbol(object, 1);
    expect(swap.errors).toEqual([]);
    expect(swap.valueKind).toBe('section-offset');
    expect(swap.sectionOffset).toBe(0x0e);
    expect(swap.fileOffset).toBe(0x42);
    expect(swap.address).toBeNull();
    expect(swap.addressReason).toMatch(/addr = 0/);
    expect(swap.segments).toEqual([]);
    expect(swap.region).toBe('code');
  });

  it('符号值越出所在节时报错，不做静默兜底', () => {
    const object = objectOf({
      ...RELOC_PARAMS,
      symbols: [{ name: 'main', value: 0x100, section: '.text', binding: 'GLOBAL' }],
    });
    const located = locateSymbol(object, 0);
    expect(located.errors.length).toBe(1);
    expect(located.errors[0]).toMatch(/超出节 \.text 的大小/);
    expect(located.address).toBeNull();
    expect(located.fileOffset).toBeNull();
  });

  it('符号下标越界报错', () => {
    const object = objectOf(EXEC_PARAMS);
    const located = locateSymbol(object, 99);
    expect(located.errors[0]).toMatch(/越界/);
  });

  it('符号引用不存在的节在参数校验阶段就被拒绝', () => {
    const errors = errorsOf({
      sections: EXEC_PARAMS.sections,
      symbols: [{ name: 'ghost', value: 0, section: '.nope', binding: 'GLOBAL' }],
    });
    expect(errors.some((e) => e.includes('不存在的节「.nope」'))).toBe(true);
  });
});

describe('5.2 参数校验：非法输入必须报错', () => {
  it('缺少 sections / symbols 时报错', () => {
    expect(errorsOf({}).some((e) => e.includes('params.sections'))).toBe(true);
    expect(errorsOf({ sections: EXEC_PARAMS.sections }).some((e) => e.includes('params.symbols'))).toBe(true);
  });

  it('负数、非整数、缺字段都报错', () => {
    const errors = errorsOf({
      sections: [{ name: '.text', type: 'PROGBITS', offset: -1, size: 1.5, addr: 0, flags: 'AX' }],
      symbols: [],
    });
    expect(errors.some((e) => e.includes('offset 必须是非负整数'))).toBe(true);
    expect(errors.some((e) => e.includes('size 必须是非负整数'))).toBe(true);
  });

  it('重复节名、memsz < filesz 都报错', () => {
    const dup = errorsOf({
      sections: [
        { name: '.text', type: 'PROGBITS', offset: 0, size: 4, addr: 0, flags: 'AX' },
        { name: '.text', type: 'PROGBITS', offset: 4, size: 4, addr: 0, flags: 'AX' },
      ],
      symbols: [],
    });
    expect(dup.some((e) => e.includes('重复出现'))).toBe(true);

    const bad = errorsOf({
      sections: [{ name: '.text', type: 'PROGBITS', offset: 0, size: 4, addr: 0, flags: 'AX' }],
      symbols: [],
      segments: [{ name: 'LOAD', offset: 0, filesz: 8, memsz: 4, vaddr: 0x1000, flags: 'R' }],
    });
    expect(bad.some((e) => e.includes('memsz'))).toBe(true);
  });

  it('symbolValueIs 只接受三个取值', () => {
    const errors = errorsOf({ ...EXEC_PARAMS, symbolValueIs: 'whatever' });
    expect(errors.some((e) => e.includes('symbolValueIs'))).toBe(true);
  });

  it('标志解析：节看 A/W/X，段看 R/W/X（readelf 也打印成 R E）', () => {
    expect(readSectionFlags('WA')).toEqual({ alloc: true, write: true, exec: false, label: '装入内存、可写' });
    expect(readSectionFlags('').label).toBe('不装入内存');
    expect(readSegmentFlags('R E')).toEqual({ read: true, write: false, exec: true, label: '可读、可执行' });
    expect(readSegmentFlags('RWX').exec).toBe(true);
    expect(formatHex(0x8048394)).toBe('0x08048394');
  });
});

describe('5.2 结构性提示（不是错误）', () => {
  it('装入内存却没有任何段覆盖的节会给出提示', () => {
    const object = objectOf({
      sections: [{ name: '.text', type: 'PROGBITS', offset: 0, size: 4, addr: 0x1000, flags: 'AX' }],
      symbols: [],
    });
    expect(object.warnings.some((w) => w.includes('没有任何段'))).toBe(true);
  });

  it('NOBITS 节不参与文件区间重叠判定', () => {
    const object = objectOf(EXEC_PARAMS);
    expect(object.warnings.some((w) => w.includes('文件区间重叠'))).toBe(false);
  });
});
