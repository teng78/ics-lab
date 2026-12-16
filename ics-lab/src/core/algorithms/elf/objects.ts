/**
 * ELF 目标文件对象模型（5.2）：节（链接视图）、段（执行视图）、文件偏移与虚拟地址。
 *
 * 纯 TypeScript：无 React、无 DOM、无副作用。所有数值与判定都在这里算出，
 * 界面只负责展示与交互。
 *
 * 教学假设（必须与讲义一致）：
 * - 节（section）是**链接视图**的单位，用「文件偏移 offset + 大小 size」占据文件空间；
 * - 段（segment）是**执行视图**的单位，用「虚拟地址 vaddr + memsz」占据内存空间，
 *   其中只有前 filesz 字节来自文件，其余（memsz − filesz）在装入时由内核清零；
 * - 符号的 value 依所在节的 addr 解释：
 *   addr = 0（可重定位文件）→ 节内偏移；addr > 0（可执行文件）→ 运行时虚拟地址。
 *   两种解释都越界时**报错**，不静默兜底、不截断。
 * - NOBITS 类型的节（如 .bss）不占文件空间，因此符号落在其中时没有文件偏移。
 */

export interface ElfSection {
  name: string;
  /** 节类型，如 PROGBITS / NOBITS / SYMTAB */
  type: string;
  /** 文件偏移（字节） */
  offset: number;
  /** 节大小（字节） */
  size: number;
  /** 运行时虚拟地址；不装入内存的节为 0 */
  addr: number;
  /** 节标志，如 "WA" / "AX" / "" */
  flags: string;
}

export interface ElfSymbol {
  name: string;
  value: number;
  /** 所在节名 */
  section: string;
  /** 绑定类型，如 GLOBAL / LOCAL / WEAK */
  binding: string;
}

export interface ElfSegment {
  name: string;
  /** 该段在文件中的起始偏移 */
  offset: number;
  /** 来自文件的字节数 */
  filesz: number;
  /** 装入后占用的内存字节数（≥ filesz） */
  memsz: number;
  /** 虚拟地址 */
  vaddr: number;
  /** 段标志，如 "R E" / "RW" */
  flags: string;
}

export interface ElfSpec {
  sections: ElfSection[];
  symbols: ElfSymbol[];
  /** 程序头表；缺省为空数组（只有链接视图） */
  segments: ElfSegment[];
  /** 符号 value 的解释方式；缺省按所在节 addr 自动判断 */
  symbolValueIs: 'auto' | 'section-offset' | 'address';
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };
export type Lookup<T> = { ok: true; value: T } | { ok: false; error: string };

export type RegionKind = 'code' | 'data' | 'rodata' | 'bss' | 'unmapped';

export const REGION_LABEL: Record<RegionKind, string> = {
  code: '代码区',
  data: '可写数据区',
  rodata: '只读数据区',
  bss: '零初始化数据区',
  unmapped: '不装入内存（只存在于文件里）',
};

/* ------------------------------------------------------------------ */
/* 基础工具                                                            */
/* ------------------------------------------------------------------ */

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isNonNegInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** 同时给十六进制与十进制用的十六进制格式化（超出 32 位也不截断） */
export function formatHex(value: number, digits = 8): string {
  if (!Number.isFinite(value)) return '—';
  const v = Math.trunc(value);
  const body = Math.abs(v).toString(16).toUpperCase().padStart(digits, '0');
  return v < 0 ? `-0x${body}` : `0x${body}`;
}

export function isNobitsType(type: string): boolean {
  return type.trim().toUpperCase() === 'NOBITS';
}

export interface SectionFlagInfo {
  alloc: boolean;
  write: boolean;
  exec: boolean;
  label: string;
}

/** 节标志：W = 可写，A = 装入内存，X = 可执行 */
export function readSectionFlags(flags: string): SectionFlagInfo {
  const f = flags.toUpperCase();
  const alloc = f.includes('A');
  const write = f.includes('W');
  const exec = f.includes('X');
  const parts: string[] = [];
  if (alloc) parts.push('装入内存');
  if (write) parts.push('可写');
  if (exec) parts.push('可执行');
  if (parts.length === 0) parts.push('不装入内存');
  return { alloc, write, exec, label: parts.join('、') };
}

export interface SegmentFlagInfo {
  read: boolean;
  write: boolean;
  exec: boolean;
  label: string;
}

/** 段标志：R = 可读，W = 可写，X 或 E = 可执行（readelf 打印成 "R E"） */
export function readSegmentFlags(flags: string): SegmentFlagInfo {
  const f = flags.toUpperCase();
  const read = f.includes('R');
  const write = f.includes('W');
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

function parseSections(raw: unknown, errors: string[]): ElfSection[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    errors.push('params.sections 必须是非空数组（每个元素描述一个节）');
    return [];
  }
  const out: ElfSection[] = [];
  const seen = new Set<string>();
  raw.forEach((item, i) => {
    const label = `params.sections[${i}]`;
    if (!isRecord(item)) {
      errors.push(`${label} 必须是对象`);
      return;
    }
    let ok = true;
    const { name, type, offset, size, addr, flags } = item;
    if (!isNonEmptyString(name)) {
      errors.push(`${label}.name 必须是非空字符串`);
      ok = false;
    }
    if (typeof type !== 'string' || type.trim().length === 0) {
      errors.push(`${label}.type 必须是非空字符串（如 PROGBITS / NOBITS）`);
      ok = false;
    }
    if (!isNonNegInt(offset)) {
      errors.push(`${label}.offset 必须是非负整数（文件偏移，单位字节）`);
      ok = false;
    }
    if (!isNonNegInt(size)) {
      errors.push(`${label}.size 必须是非负整数（单位字节）`);
      ok = false;
    }
    if (!isNonNegInt(addr)) {
      errors.push(`${label}.addr 必须是非负整数（虚拟地址）`);
      ok = false;
    }
    if (typeof flags !== 'string') {
      errors.push(`${label}.flags 必须是字符串（如 "WA" / "AX" / ""）`);
      ok = false;
    }
    if (!ok) return;
    const sectionName = (name as string).trim();
    if (seen.has(sectionName)) {
      errors.push(`节名「${sectionName}」重复出现（params.sections[${i}]）`);
      return;
    }
    seen.add(sectionName);
    out.push({
      name: sectionName,
      type: (type as string).trim(),
      offset: offset as number,
      size: size as number,
      addr: addr as number,
      flags: flags as string,
    });
  });
  return out;
}

function parseSymbols(raw: unknown, sections: ElfSection[], errors: string[]): ElfSymbol[] {
  if (!Array.isArray(raw)) {
    errors.push('params.symbols 必须是数组（每个元素描述一个符号）');
    return [];
  }
  const names = new Set(sections.map((s) => s.name));
  const out: ElfSymbol[] = [];
  raw.forEach((item, i) => {
    const label = `params.symbols[${i}]`;
    if (!isRecord(item)) {
      errors.push(`${label} 必须是对象`);
      return;
    }
    let ok = true;
    const { name, value, section, binding } = item;
    if (!isNonEmptyString(name)) {
      errors.push(`${label}.name 必须是非空字符串`);
      ok = false;
    }
    if (!isNonNegInt(value)) {
      errors.push(`${label}.value 必须是非负整数`);
      ok = false;
    }
    if (!isNonEmptyString(section)) {
      errors.push(`${label}.section 必须是非空字符串（符号所在节名）`);
      ok = false;
    }
    if (typeof binding !== 'string' || binding.trim().length === 0) {
      errors.push(`${label}.binding 必须是非空字符串（如 GLOBAL / LOCAL / WEAK）`);
      ok = false;
    }
    if (!ok) return;
    const sectionName = (section as string).trim();
    if (sections.length > 0 && !names.has(sectionName)) {
      errors.push(`${label} 的符号「${(name as string).trim()}」引用了不存在的节「${sectionName}」`);
      return;
    }
    out.push({
      name: (name as string).trim(),
      value: value as number,
      section: sectionName,
      binding: (binding as string).trim(),
    });
  });
  return out;
}

function parseSegments(raw: unknown, errors: string[]): ElfSegment[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    errors.push('params.segments 必须是数组（程序头表，可省略）');
    return [];
  }
  const out: ElfSegment[] = [];
  const seen = new Set<string>();
  raw.forEach((item, i) => {
    const label = `params.segments[${i}]`;
    if (!isRecord(item)) {
      errors.push(`${label} 必须是对象`);
      return;
    }
    let ok = true;
    const { name, offset, filesz, memsz, vaddr, flags } = item;
    if (!isNonEmptyString(name)) {
      errors.push(`${label}.name 必须是非空字符串`);
      ok = false;
    }
    if (!isNonNegInt(offset)) {
      errors.push(`${label}.offset 必须是非负整数（文件偏移，单位字节）`);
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
    if (!isNonNegInt(vaddr)) {
      errors.push(`${label}.vaddr 必须是非负整数（虚拟地址）`);
      ok = false;
    }
    if (typeof flags !== 'string') {
      errors.push(`${label}.flags 必须是字符串（如 "R E" / "RW"）`);
      ok = false;
    }
    if (!ok) return;
    if ((memsz as number) < (filesz as number)) {
      errors.push(`${label} 的 memsz（${memsz}）小于 filesz（${filesz}），段不能比文件内容还小`);
      return;
    }
    const segName = (name as string).trim();
    if (seen.has(segName)) {
      errors.push(`段名「${segName}」重复出现（params.segments[${i}]）`);
      return;
    }
    seen.add(segName);
    out.push({
      name: segName,
      offset: offset as number,
      filesz: filesz as number,
      memsz: memsz as number,
      vaddr: vaddr as number,
      flags: flags as string,
    });
  });
  return out;
}

/** 解析并校验 params；任何一处不合法都收集成可读的中文错误，不做静默兜底 */
export function parseElfSpec(params: Record<string, unknown>): ParseResult<ElfSpec> {
  if (!isRecord(params)) return { ok: false, errors: ['params 必须是对象'] };
  const errors: string[] = [];
  const sections = parseSections(params.sections, errors);
  const symbols = parseSymbols(params.symbols, sections, errors);
  const segments = parseSegments(params.segments, errors);

  const rawMode = params.symbolValueIs;
  let symbolValueIs: ElfSpec['symbolValueIs'] = 'auto';
  if (rawMode !== undefined) {
    if (rawMode === 'auto' || rawMode === 'section-offset' || rawMode === 'address') {
      symbolValueIs = rawMode;
    } else {
      errors.push('params.symbolValueIs 只能是 "auto" / "section-offset" / "address"');
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { sections, symbols, segments, symbolValueIs } };
}

/* ------------------------------------------------------------------ */
/* 对象模型                                                            */
/* ------------------------------------------------------------------ */

export interface SectionInfo extends ElfSection {
  flagsInfo: SectionFlagInfo;
  /** 文件偏移上界（offset + size） */
  fileEnd: number;
  /** 虚拟地址上界（addr + size） */
  addrEnd: number;
  /** 覆盖该节的段下标；不装入内存的节为空数组 */
  segmentIndexes: number[];
  region: RegionKind;
}

export interface SegmentInfo extends ElfSegment {
  flagsInfo: SegmentFlagInfo;
  /** 文件偏移上界（offset + filesz） */
  fileEnd: number;
  /** 虚拟地址上界（vaddr + memsz） */
  memEnd: number;
  /** 该段覆盖的节名（按文件偏移升序） */
  sectionNames: string[];
  /** 零填充区间 [vaddr + filesz, vaddr + memsz)；memsz = filesz 时为 null */
  zeroRange: { start: number; end: number } | null;
}

export interface ElfObject {
  spec: ElfSpec;
  sections: SectionInfo[];
  segments: SegmentInfo[];
  /** 文件总大小：所有节的文件偏移上界的最大值 */
  fileSize: number;
  /** 内存映像下界：所有装入内存的节 / 段的最小地址 */
  memoryBase: number;
  /** 内存映像上界（不含） */
  memoryEnd: number;
  /** 结构性提示（不是错误）：重叠、没有被段覆盖的节等 */
  warnings: string[];
}

function regionOf(section: ElfSection, flags: SectionFlagInfo): RegionKind {
  if (!flags.alloc) return 'unmapped';
  if (isNobitsType(section.type)) return 'bss';
  if (flags.exec) return 'code';
  if (flags.write) return 'data';
  return 'rodata';
}

function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/** 由参数推导出完整的对象模型：节 ↔ 段的对应关系、文件与内存两个坐标轴 */
export function buildElfObject(spec: ElfSpec): ElfObject {
  const sections: SectionInfo[] = spec.sections.map((s) => {
    const flagsInfo = readSectionFlags(s.flags);
    return {
      ...s,
      flagsInfo,
      fileEnd: s.offset + s.size,
      addrEnd: s.addr + s.size,
      segmentIndexes: [],
      region: regionOf(s, flagsInfo),
    };
  });

  const segments: SegmentInfo[] = spec.segments.map((g) => {
    const flagsInfo = readSegmentFlags(g.flags);
    return {
      ...g,
      flagsInfo,
      fileEnd: g.offset + g.filesz,
      memEnd: g.vaddr + g.memsz,
      sectionNames: [],
      zeroRange: g.memsz > g.filesz ? { start: g.vaddr + g.filesz, end: g.vaddr + g.memsz } : null,
    };
  });

  const warnings: string[] = [];

  sections.forEach((section) => {
    if (!section.flagsInfo.alloc) return;
    const nobits = isNobitsType(section.type);
    segments.forEach((segment, gi) => {
      const addrOk = section.addr >= segment.vaddr && section.addrEnd <= segment.memEnd;
      // NOBITS 节不占文件空间，只要求地址落在段的内存区间内
      const fileOk = nobits
        ? true
        : section.offset >= segment.offset && section.fileEnd <= segment.fileEnd;
      if (addrOk && fileOk) {
        section.segmentIndexes.push(gi);
        segment.sectionNames.push(section.name);
      }
    });
    if (section.segmentIndexes.length === 0) {
      warnings.push(
        `节 ${section.name} 标记为装入内存，但没有任何段同时覆盖它的地址区间与文件区间`,
      );
    }
  });

  segments.forEach((segment) => {
    segment.sectionNames.sort((a, b) => {
      const sa = sections.find((s) => s.name === a);
      const sb = sections.find((s) => s.name === b);
      return (sa?.offset ?? 0) - (sb?.offset ?? 0);
    });
    if (segment.sectionNames.length === 0) {
      warnings.push(`段 ${segment.name} 没有覆盖任何节`);
    }
    if (segment.zeroRange) {
      const covered = sections.some(
        (s) =>
          isNobitsType(s.type) &&
          s.flagsInfo.alloc &&
          rangesOverlap(s.addr, s.addrEnd, segment.zeroRange!.start, segment.zeroRange!.end),
      );
      if (!covered) {
        warnings.push(
          `段 ${segment.name} 的零填充区 ${formatHex(segment.zeroRange.start)}–${formatHex(
            segment.zeroRange.end,
          )} 没有被任何 NOBITS 节覆盖`,
        );
      }
    }
  });

  for (let i = 0; i < sections.length; i += 1) {
    for (let j = i + 1; j < sections.length; j += 1) {
      const a = sections[i];
      const b = sections[j];
      // NOBITS 节不占文件空间，不参与文件区间重叠判定
      if (isNobitsType(a.type) || isNobitsType(b.type)) continue;
      if (a.size > 0 && b.size > 0 && rangesOverlap(a.offset, a.fileEnd, b.offset, b.fileEnd)) {
        warnings.push(`节 ${a.name} 与 ${b.name} 的文件区间重叠`);
      }
    }
  }

  // 文件大小只由真正占文件空间的节决定
  const fileSize = sections
    .filter((s) => !isNobitsType(s.type))
    .reduce((m, s) => Math.max(m, s.fileEnd), 0);

  const allocSections = sections.filter((s) => s.flagsInfo.alloc && s.size > 0);
  const addrCandidates: number[] = [];
  allocSections.forEach((s) => addrCandidates.push(s.addr, s.addrEnd));
  segments.forEach((g) => addrCandidates.push(g.vaddr, g.memEnd));
  const memoryBase = addrCandidates.length > 0 ? Math.min(...addrCandidates) : 0;
  const memoryEnd = addrCandidates.length > 0 ? Math.max(...addrCandidates) : 0;

  return { spec, sections, segments, fileSize, memoryBase, memoryEnd, warnings };
}

/* ------------------------------------------------------------------ */
/* 符号定位                                                            */
/* ------------------------------------------------------------------ */

export interface LocatedSymbol {
  index: number;
  symbol: ElfSymbol;
  /** 符号所在节；节不存在时为 null */
  section: SectionInfo | null;
  /** value 被解释成什么 */
  valueKind: 'section-offset' | 'address';
  /** 符号在所在节内的偏移 */
  sectionOffset: number;
  /** 文件偏移；落在 NOBITS 节里时为 null（文件里没有对应内容） */
  fileOffset: number | null;
  /** 虚拟地址；所在节不装入内存时为 null */
  address: number | null;
  /** 覆盖该符号的段 */
  segments: SegmentInfo[];
  /** 符号是否落在段的「来自文件」部分（前 filesz 字节） */
  inFileImage: boolean;
  /** 虚拟地址为空的原因；地址存在时为 null */
  addressReason: string | null;
  /** 文件偏移为空的原因；偏移存在时为 null */
  fileOffsetReason: string | null;
  region: RegionKind;
  errors: string[];
}

function locateInSegments(object: ElfObject, address: number | null): SegmentInfo[] {
  if (address === null) return [];
  return object.segments.filter((g) => address >= g.vaddr && address < g.memEnd);
}

/** 点击符号 → 定位它所在的对象（节 / 段）与区域；越界一律报错，不截断 */
export function locateSymbol(object: ElfObject, index: number): LocatedSymbol {
  const symbol = object.spec.symbols[index];
  const empty: LocatedSymbol = {
    index,
    symbol: symbol ?? { name: `符号#${index}`, value: 0, section: '', binding: '' },
    section: null,
    valueKind: 'section-offset',
    sectionOffset: 0,
    fileOffset: null,
    address: null,
    segments: [],
    inFileImage: false,
    addressReason: null,
    fileOffsetReason: null,
    region: 'unmapped',
    errors: [],
  };
  if (!symbol) {
    empty.errors.push(`符号下标 ${index} 越界（共 ${object.spec.symbols.length} 个符号）`);
    return empty;
  }
  const section = object.sections.find((s) => s.name === symbol.section) ?? null;
  if (!section) {
    empty.errors.push(`符号 ${symbol.name} 所在节「${symbol.section}」不存在`);
    return empty;
  }
  empty.section = section;

  const mode = object.spec.symbolValueIs;
  const valueKind: 'section-offset' | 'address' =
    mode === 'auto' ? (section.addr === 0 ? 'section-offset' : 'address') : mode;
  empty.valueKind = valueKind;

  const errors: string[] = [];
  let sectionOffset = 0;
  let address: number | null = null;

  if (valueKind === 'section-offset') {
    if (symbol.value > section.size) {
      errors.push(
        `符号 ${symbol.name} 的值 ${formatHex(symbol.value)}（十进制 ${symbol.value}）超出节 ${section.name} 的大小 ` +
          `${formatHex(section.size)}（十进制 ${section.size}）`,
      );
    } else {
      sectionOffset = symbol.value;
      // addr = 0 表示链接前还没分配运行时地址（可重定位文件），此时不能给出地址
      address = section.flagsInfo.alloc && section.addr > 0 ? section.addr + sectionOffset : null;
    }
  } else {
    if (!section.flagsInfo.alloc) {
      errors.push(`节 ${section.name} 不装入内存，符号 ${symbol.name} 的值不能解释为虚拟地址`);
    } else if (symbol.value < section.addr || symbol.value > section.addrEnd) {
      errors.push(
        `符号 ${symbol.name} 的值 ${formatHex(symbol.value)}（十进制 ${symbol.value}）不在节 ${section.name} 的地址范围 ` +
          `${formatHex(section.addr)}–${formatHex(section.addrEnd)} 内`,
      );
    } else {
      sectionOffset = symbol.value - section.addr;
      address = symbol.value;
    }
  }

  const hasError = errors.length > 0;
  const fileOffset =
    hasError || isNobitsType(section.type) ? null : section.offset + sectionOffset;
  const segments = hasError ? [] : locateInSegments(object, address);
  const inFileImage =
    !hasError &&
    address !== null &&
    segments.some((g) => address >= g.vaddr && address < g.vaddr + g.filesz);

  let addressReason: string | null = null;
  if (address === null && errors.length === 0) {
    addressReason = section.flagsInfo.alloc
      ? `节 ${section.name} 的 addr = 0（链接前尚未分配运行时地址），符号值只能解释为节内偏移`
      : `节 ${section.name} 不装入内存，运行时没有对应地址`;
  }
  const fileOffsetReason =
    fileOffset === null && errors.length === 0
      ? `节 ${section.name} 是 NOBITS 类型，不占文件空间，文件里没有对应内容`
      : null;

  return {
    index,
    symbol,
    section,
    valueKind,
    sectionOffset,
    fileOffset,
    address,
    segments,
    inFileImage,
    addressReason,
    fileOffsetReason,
    region: section.region,
    errors,
  };
}

/* ------------------------------------------------------------------ */
/* 两个坐标轴之间的换算                                                */
/* ------------------------------------------------------------------ */

/** 虚拟地址 → 文件偏移 */
export function addressToFileOffset(
  object: ElfObject,
  address: number,
): Lookup<{ section: SectionInfo; offset: number }> {
  if (!isNonNegInt(address)) {
    return { ok: false, error: `地址 ${address} 不是非负整数` };
  }
  const section = object.sections.find(
    (s) => s.flagsInfo.alloc && s.size > 0 && address >= s.addr && address < s.addrEnd,
  );
  if (!section) {
    return {
      ok: false,
      error: `地址 ${formatHex(address)}（十进制 ${address}）不落在任何装入内存的节的地址范围内`,
    };
  }
  if (isNobitsType(section.type)) {
    return {
      ok: false,
      error: `地址 ${formatHex(address)} 落在 NOBITS 节 ${section.name} 中，文件里没有对应内容（由装入程序清零）`,
    };
  }
  return { ok: true, value: { section, offset: section.offset + (address - section.addr) } };
}

/** 文件偏移 → 虚拟地址 */
export function fileOffsetToAddress(
  object: ElfObject,
  offset: number,
): Lookup<{ section: SectionInfo; address: number | null }> {
  if (!isNonNegInt(offset)) {
    return { ok: false, error: `偏移 ${offset} 不是非负整数` };
  }
  const candidates = object.sections.filter(
    (s) => s.size > 0 && offset >= s.offset && offset < s.fileEnd,
  );
  if (candidates.length === 0) {
    return {
      ok: false,
      error: `文件偏移 ${formatHex(offset)}（十进制 ${offset}）不落在任何节的文件区间内（文件大小 ${formatHex(
        object.fileSize,
      )}）`,
    };
  }
  // 同时被多个节覆盖时，优先取装入内存的节（执行视图更关心它）
  const section = candidates.find((s) => s.flagsInfo.alloc) ?? candidates[0];
  if (!section.flagsInfo.alloc) {
    return { ok: true, value: { section, address: null } };
  }
  return { ok: true, value: { section, address: section.addr + (offset - section.offset) } };
}
