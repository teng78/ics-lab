/**
 * 字节序：把一个数值按小端或大端摆进模拟内存，再按同样的顺序读回来。
 *
 * 纯函数、无 React、无 DOM。位模式用 BigInt 保存（32 位以上不能靠 JS 位运算）。
 *
 * 约定：
 * - 内存是「基址 + 字节数组」的模拟内存，越界访问抛 EndianError，不截断；
 * - 地址一律按无符号整数比较；
 * - 数值允许写成无符号（0 … 2^(8·width)−1）或补码负数（−2^(8·width−1) … −1）。
 */

export type ByteOrder = 'little' | 'big';
export type ValueWidth = 1 | 2 | 4;

export interface MemorySpec {
  base: number;
  size: number;
  bytes?: Record<string, number[]>;
}

export class EndianError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EndianError';
  }
}

export interface EndianConfig {
  memory: { base: number; size: number; bytes: Record<string, number[]> };
  /** 数值存放在哪个地址（默认 memory.base） */
  address: number;
  value: number;
  width: ValueWidth;
  order: ByteOrder;
}

export interface NormalizedValue {
  /** 位模式（无符号，width 字节） */
  bits: bigint;
  unsigned: number;
  /** 按补码解释 */
  signed: number;
}

export function widthMask(width: ValueWidth): bigint {
  return (1n << BigInt(width * 8)) - 1n;
}

export function toHex(value: number | bigint, digits: number): string {
  const v = typeof value === 'bigint' ? value : BigInt(Math.trunc(value));
  const masked = v < 0n ? v & ((1n << BigInt(digits * 4)) - 1n) : v;
  return `0x${masked.toString(16).toUpperCase().padStart(digits, '0')}`;
}

export function addressHex(addr: number): string {
  return `0x${addr.toString(16).toUpperCase().padStart(8, '0')}`;
}

/** 校验数值能否放进 width 字节；放不下抛错，不截断 */
export function normalizeValue(value: unknown, width: ValueWidth): NormalizedValue {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new EndianError(`value 必须是整数，收到 ${JSON.stringify(value)}`);
  }
  const max = Number(widthMask(width));
  const min = -(max + 1) / 2;
  if (value > max || value < min) {
    throw new EndianError(
      `value ${value} 放不进 ${width} 字节（${width * 8} 位）：可用范围 ${min} … ${max}`,
    );
  }
  const bits = BigInt.asUintN(width * 8, BigInt(value));
  return {
    bits,
    unsigned: Number(bits),
    signed: Number(BigInt.asIntN(width * 8, bits)),
  };
}

/**
 * 把位模式拆成「从低地址到高地址」的字节序列。
 * 小端：最低有效字节放最低地址；大端：最高有效字节放最低地址。
 */
export function encodeBytes(bits: bigint, width: ValueWidth, order: ByteOrder): number[] {
  if (bits < 0n || bits > widthMask(width)) {
    throw new EndianError(`位模式超出 ${width} 字节`);
  }
  const out: number[] = [];
  for (let i = 0; i < width; i += 1) {
    const shift = order === 'little' ? BigInt(8 * i) : BigInt(8 * (width - 1 - i));
    out.push(Number((bits >> shift) & 0xffn));
  }
  return out;
}

/** 按同样的字节序把字节序列读回位模式；长度或字节值不合法直接报错 */
export function decodeBytes(bytes: readonly number[], order: ByteOrder): bigint {
  if (bytes.length !== 1 && bytes.length !== 2 && bytes.length !== 4) {
    throw new EndianError(`字节序列长度只能是 1、2 或 4，收到 ${bytes.length}`);
  }
  let bits = 0n;
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i];
    if (!Number.isInteger(b) || b < 0 || b > 255) {
      throw new EndianError(`第 ${i} 个字节必须是 0–255，收到 ${String(b)}`);
    }
    const shift = order === 'little' ? BigInt(8 * i) : BigInt(8 * (bytes.length - 1 - i));
    bits |= BigInt(b) << shift;
  }
  return bits;
}

export interface MemoryImage {
  base: number;
  size: number;
  bytes: Uint8Array;
  /** 初值里被本次写入覆盖的地址（界面要提示，不能静默覆盖） */
  overwritten: number[];
}

function readMemorySpec(raw: unknown): { base: number; size: number; bytes: Record<string, number[]> } {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new EndianError('params.memory 必须是 { base, size, bytes? } 对象');
  }
  const mem = raw as Record<string, unknown>;
  if (typeof mem.base !== 'number' || !Number.isInteger(mem.base) || mem.base < 0) {
    throw new EndianError(`params.memory.base 必须是非负整数，收到 ${JSON.stringify(mem.base)}`);
  }
  if (typeof mem.size !== 'number' || !Number.isInteger(mem.size) || mem.size <= 0) {
    throw new EndianError(`params.memory.size 必须是正整数，收到 ${JSON.stringify(mem.size)}`);
  }
  const bytes: Record<string, number[]> = {};
  const rawBytes = mem.bytes;
  if (rawBytes !== undefined && rawBytes !== null) {
    if (typeof rawBytes !== 'object' || Array.isArray(rawBytes)) {
      throw new EndianError('params.memory.bytes 必须是「十六进制地址 → 字节数组」的对象');
    }
    for (const [key, list] of Object.entries(rawBytes as Record<string, unknown>)) {
      if (!/^[0-9a-fA-F]+$/.test(key)) {
        throw new EndianError(`params.memory.bytes 的地址「${key}」不是十六进制（不含 0x）`);
      }
      const addr = Number.parseInt(key, 16);
      if (!Array.isArray(list) || list.some((b) => typeof b !== 'number' || !Number.isInteger(b) || b < 0 || b > 255)) {
        throw new EndianError(`params.memory.bytes[${key}] 必须是 0–255 的字节数组`);
      }
      const offset = addr - mem.base;
      if (offset < 0 || offset + list.length > mem.size) {
        throw new EndianError(
          `params.memory.bytes[${key}]（${list.length} 字节）越出模拟内存范围 ` +
            `${addressHex(mem.base)}–${addressHex(mem.base + mem.size - 1)}`,
        );
      }
      bytes[key.toLowerCase()] = [...(list as number[])];
    }
  }
  return { base: mem.base, size: mem.size, bytes };
}

/** 按配置把数值摆进内存并返回整块内存镜像；越界抛 EndianError */
export function buildMemoryImage(config: EndianConfig): MemoryImage {
  const { memory, address, width, order, value } = config;
  const normalized = normalizeValue(value, width);
  const end = memory.base + memory.size;
  if (address < memory.base || address + width > end) {
    throw new EndianError(
      `存放地址 ${addressHex(address)} 起的 ${width} 字节越出模拟内存范围 ` +
        `${addressHex(memory.base)}–${addressHex(end - 1)}`,
    );
  }
  const image = new Uint8Array(memory.size);
  for (const [key, list] of Object.entries(memory.bytes)) {
    if (!/^[0-9a-fA-F]+$/.test(key)) {
      throw new EndianError(`memory.bytes 的地址「${key}」不是十六进制（不含 0x）`);
    }
    const offset = Number.parseInt(key, 16) - memory.base;
    if (offset < 0 || offset + list.length > memory.size) {
      throw new EndianError(
        `memory.bytes[${key}]（${list.length} 字节）越出模拟内存范围 ` +
          `${addressHex(memory.base)}–${addressHex(memory.base + memory.size - 1)}`,
      );
    }
    list.forEach((b, i) => {
      if (!Number.isInteger(b) || b < 0 || b > 255) {
        throw new EndianError(`memory.bytes[${key}] 的第 ${i} 个字节必须是 0–255，收到 ${String(b)}`);
      }
      image[offset + i] = b;
    });
  }
  const overwritten: number[] = [];
  for (const [key, list] of Object.entries(memory.bytes)) {
    const offset = Number.parseInt(key, 16) - memory.base;
    for (let i = 0; i < list.length; i += 1) {
      const addr = memory.base + offset + i;
      if (addr >= address && addr < address + width) overwritten.push(addr);
    }
  }
  const bytes = encodeBytes(normalized.bits, width, order);
  bytes.forEach((b, i) => {
    image[address - memory.base + i] = b;
  });
  return { base: memory.base, size: memory.size, bytes: image, overwritten: overwritten.sort((a, b) => a - b) };
}

/** 从内存镜像里按 order 读回 width 字节；越界抛错 */
export function readValue(image: MemoryImage, address: number, width: ValueWidth, order: ByteOrder): bigint {
  if (address < image.base || address + width > image.base + image.size) {
    throw new EndianError(
      `读取地址 ${addressHex(address)} 起的 ${width} 字节越出模拟内存范围 ` +
        `${addressHex(image.base)}–${addressHex(image.base + image.size - 1)}`,
    );
  }
  const slice = Array.from(image.bytes.slice(address - image.base, address - image.base + width));
  return decodeBytes(slice, order);
}

export interface EndianCell {
  /** 内存地址 */
  address: number;
  /** 该地址上的字节 */
  byte: number;
  /** 这个字节是数值的第几个字节（0 = 最低有效字节） */
  byteIndexInValue: number;
  /** 这个字节在数值里的位权，如 2^8 */
  weight: string;
}

export function endianCells(bits: bigint, width: ValueWidth, order: ByteOrder, address: number): EndianCell[] {
  const bytes = encodeBytes(bits, width, order);
  return bytes.map((byte, i) => {
    const byteIndexInValue = order === 'little' ? i : width - 1 - i;
    return {
      address: address + i,
      byte,
      byteIndexInValue,
      weight: `2^${8 * byteIndexInValue}`,
    };
  });
}

export interface EndianStep {
  index: number;
  key: 'split' | 'place' | 'readback';
  title: string;
  lines: string[];
}

/** 逐步推导：拆字节 → 按字节序摆地址 → 读回验证 */
export function endianSteps(config: EndianConfig, image: MemoryImage): EndianStep[] {
  const normalized = normalizeValue(config.value, config.width);
  const digits = config.width * 2;
  const highToLow = encodeBytes(normalized.bits, config.width, 'big');
  const placed = encodeBytes(normalized.bits, config.width, config.order);
  const readBack = readValue(image, config.address, config.width, config.order);

  const splitLines = [
    `数值 ${config.value}（无符号 ${normalized.unsigned}，补码 ${normalized.signed}）的位模式是 ` +
      `${toHex(normalized.bits, digits)}，共 ${config.width} 字节。`,
    `按权位从高到低拆开：${highToLow
      .map((b, i) => `字节${config.width - 1 - i}=0x${b.toString(16).toUpperCase().padStart(2, '0')}`)
      .join('，')}。`,
  ];

  const placeLines = [
    config.order === 'little'
      ? '小端：最低有效字节放在最低地址，最高效字节放在最高地址。'
      : '大端：最高有效字节放在最低地址，最有效字节顺序与书写顺序一致。',
    `从低地址到高地址依次是：${placed
      .map((b, i) => `${addressHex(config.address + i)}=0x${b.toString(16).toUpperCase().padStart(2, '0')}`)
      .join(' → ')}。`,
  ];

  const readLines = [
    `按${config.order === 'little' ? '小端' : '大端'}从 ${addressHex(config.address)} 读回 ${config.width} 字节：` +
      `${toHex(readBack, digits)}，与原位模式${readBack === normalized.bits ? '一致' : '不一致'}。`,
    `读回的无符号值 = ${Number(readBack)}，补码值 = ${Number(BigInt.asIntN(config.width * 8, readBack))}。`,
  ];

  return [
    { index: 0, key: 'split', title: `第 1 步：把数值拆成 ${config.width} 个字节`, lines: splitLines },
    { index: 1, key: 'place', title: '第 2 步：按字节序摆进内存', lines: placeLines },
    { index: 2, key: 'readback', title: '第 3 步：按同样顺序读回验证', lines: readLines },
  ];
}

/** 把界面输入框里的整数（十进制或 0x 十六进制）解析成数值；不合法抛错，不截断 */
export function parseValueText(text: unknown): number {
  if (typeof text !== 'string') {
    throw new EndianError('数值输入必须是字符串');
  }
  const m = /^([+-]?)(0[xX][0-9a-fA-F]+|[0-9]+)$/.exec(text.trim());
  if (!m) {
    throw new EndianError(`「${text}」不是整数（支持 305419896 或 0x12345678）`);
  }
  const sign = m[1] === '-' ? -1 : 1;
  const body = m[2];
  const parsed = body.toLowerCase().startsWith('0x')
    ? Number.parseInt(body.slice(2), 16)
    : Number.parseInt(body, 10);
  const value = sign * parsed;
  if (!Number.isSafeInteger(value)) {
    throw new EndianError(`「${text}」超出可精确表示的范围`);
  }
  return value;
}

/**
 * 读取 params（以及可选的 replay.init 覆盖）。
 *
 * 规则：
 * - memory / value / width / order 都可以被 replay.init 逐项覆盖；
 * - address 可选（契约外的扩展），默认取 memory.base；
 * - 任何一项不合法都返回中文错误，不静默兜底。
 */
export function parseEndianParams(
  params: unknown,
  init?: unknown,
): { ok: true; config: EndianConfig } | { ok: false; error: string } {
  if (params === null || typeof params !== 'object' || Array.isArray(params)) {
    return { ok: false, error: 'params 必须是对象' };
  }
  const base = params as Record<string, unknown>;
  const initObj =
    init !== null && typeof init === 'object' && !Array.isArray(init)
      ? (init as Record<string, unknown>)
      : null;
  const pick = (key: string): unknown =>
    initObj && initObj[key] !== undefined ? initObj[key] : base[key];

  try {
    const memory = readMemorySpec(pick('memory'));
    const width = pick('width');
    if (width !== 1 && width !== 2 && width !== 4) {
      return { ok: false, error: `params.width 必须是 1、2 或 4（字节），收到 ${JSON.stringify(width)}` };
    }
    const order = pick('order');
    if (order !== 'little' && order !== 'big') {
      return { ok: false, error: `params.order 必须是 "little" 或 "big"，收到 ${JSON.stringify(order)}` };
    }
    const value = pick('value');
    normalizeValue(value, width);
    const rawAddress = pick('address');
    let address = memory.base;
    if (rawAddress !== undefined && rawAddress !== null) {
      if (typeof rawAddress !== 'number' || !Number.isInteger(rawAddress) || rawAddress < 0) {
        return { ok: false, error: `params.address 必须是非负整数，收到 ${JSON.stringify(rawAddress)}` };
      }
      address = rawAddress;
    }
    const config: EndianConfig = {
      memory,
      address,
      value: value as number,
      width,
      order,
    };
    // 提前验一次越界，参数阶段就能报错，而不是等到界面渲染
    buildMemoryImage(config);
    return { ok: true, config };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
