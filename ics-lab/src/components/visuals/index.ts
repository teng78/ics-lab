import type { ComponentType } from 'react';
import { Segment, ShortRead, TwoLevels } from './Memory';
import { Binary32, Byte, Compare } from './Numbers';
import { Address, Instruction, Layout, Relocate, Stack } from './Machine';
import { Bus, Expand, Locality, Replacement } from './Cache';
import { Buffering, CopyOnWrite, FileRead, ReturnPoint } from './Process';
import { Divide, Extend, Logic, Multiply, Narrow } from './Operands';
import { Sections } from './Elf';
import { Base, Character, ClockCode, Promote, Rounding, ShiftCount } from './Encoding';
import { CacheIndex, Permissions, TranslationTags, WritePolicy } from './Hierarchy';
import { Arguments, Interrupts, Loop, MemoryBus, Transfer } from './Walkthrough';

/** Supplementary visuals share a unit's concepts. The original lab remains selectable. */
type View = [label: string, component: ComponentType];
const segment: View = ['装入段寄存器', Segment];
const twoLevels: View = ['二级页表', TwoLevels];
const short: View = ['读一个 short', ShortRead];
const bits: View = ['翻转 8 位', Byte];
const float: View = ['拆解浮点数', Binary32];
const compare: View = ['比较标志位', Compare];
const instruction: View = ['跟踪 PC', Instruction];
const address: View = ['地址与内容', Address];
const stack: View = ['拖动栈帧', Stack];
const layout: View = ['重排结构体', Layout];
const reloc: View = ['修补 call', Relocate];
const bus: View = ['跨越边界', Bus];
const expand: View = ['拼接芯片', Expand];
const locality: View = ['切换行列', Locality];
const replace: View = ['FIFO 与 LRU', Replacement];
const fault: View = ['重试还是继续', ReturnPoint];
const fork: View = ['写时复制', CopyOnWrite];
const buffer: View = ['观察缓冲区', Buffering];
const read: View = ['短读与 EOF', FileRead];
const extend: View = ['零扩展与符号扩展', Extend];
const truncate: View = ['截断与低位读取', Narrow];
const mul: View = ['完整乘积', Multiply];
const div: View = ['商和余数', Divide];
const logic: View = ['按位掩码', Logic];
const sections: View = ['读节头表', Sections];
const base: View = ['进制转换', Base];
const clock: View = ['补码钟面', ClockCode];
const promote: View = ['类型转换', Promote];
const char: View = ['汉字区位码', Character];
const round: View = ['对阶与舍入', Rounding];
const shift: View = ['移位次数', ShiftCount];
const policy: View = ['通写与回写', WritePolicy];
const indexing: View = ['VIPT 容量', CacheIndex];
const tags: View = ['进程与快表', TranslationTags];
const rights: View = ['逐级检查权限', Permissions];
const memory: View = ['读写主存', MemoryBus];
const args: View = ['传值与传指针', Arguments];
const loop: View = ['数循环次数', Loop];
const interrupts: View = ['屏蔽与嵌套', Interrupts];
const transfer: View = ['中断与 DMA', Transfer];

const topics: Record<string, View[]> = {
  '1.1.1': [bits, instruction], '1.1.2': [memory,instruction,bus], '1.1.3': [instruction,memory],
  '2.1.1': [bits], '2.1.2': [base,bits], '2.1.3': [float], '2.1.4': [clock,bits],
  '2.2.1': [bits,compare], '2.2.2': [promote,compare], '2.3.1': [float], '2.3.2': [float,round],
  '2.3.3': [float], '2.3.4': [float], '2.4.1': [logic,bits], '2.4.2': [bits],
  '2.4.3': [char], '2.5.1': [bus], '2.5.2': [short,truncate], '2.6.1': [logic], '2.6.2': [bits,shift],
  '2.6.3': [extend,truncate], '2.6.4': [compare], '2.6.5': [mul,div],
  '2.6.6': [bits,mul], '2.6.7': [round,float],
  '3.1.2': [instruction], '3.2.2': [extend], '3.2.3': [address], '3.2.4': [address, reloc],
  '3.3.1': [extend, truncate, address, stack], '3.3.2': [compare, mul, div], '3.3.3': [logic,shift,bits], '3.3.4': [compare, stack],
  '4.1.1': [stack], '4.1.3': [args,address], '4.1.5': [stack], '4.2.1': [compare],
  '4.2.2': [loop,locality], '4.3.1': [address, locality], '4.3.2': [layout], '4.3.4': [layout, bus],
  '5.2.1': [sections], '5.2.2': [sections], '5.4.1': [reloc], '5.4.2': [reloc],
  '5.7.2': [instruction, address], '5.7.3': [instruction],
  '5.7.4': [fault], '6.1.2': [memory,bus], '6.1.4': [locality], '6.2.2': [expand],
  '6.2.4': [expand, bus], '6.2.5': [expand], '6.4.1': [locality, replace],
  '6.4.2': [short,indexing], '6.4.3': [replace, locality], '6.4.4': [policy],
  '7.1.1': [twoLevels,rights], '7.1.2': [tags,rights], '7.1.3': [segment, twoLevels],
  '7.2.1': [short, twoLevels], '7.2.2': [sections,twoLevels], '7.2.3': [short, twoLevels], '7.2.4': [short,tags],
  '7.3.1': [twoLevels, short], '7.3.2': [short, twoLevels], '7.3.3': [indexing,tags], '7.4': [rights,segment],
  '8.1.1': [fork], '8.2.1': [fault], '8.2.2': [fault, fork], '8.2.3': [interrupts], '8.2.4': [fault,interrupts],
  '9.2.1': [stack], '9.2.2': [read], '9.2.3': [read], '9.2.4': [buffer],
  '9.3.2': [transfer], '9.3.3': [interrupts,transfer], '9.4.3': [transfer], '9.4.5': [interrupts],
  '9.5.1': [fault], '9.5.4': [fork,tags], '9.5.5': [buffer],
};

export function visualsFor(number: string, definition?: string): View[] {
  const options = topics[number] ?? [];
  if (definition === 'def-ptbr' || definition === 'def-paged') return [twoLevels];
  if (definition === 'def-7-3-1-cache-lookup') return [short];
  if (number === '7.1.3' && definition) return definition === 'def-segmented' ? [segment] : [];
  if (definition === 'def-three-page-sets') return [];
  if (definition === 'def-3-3-1-push-pop' || definition === 'def-3-3-4-call-ret') return [stack];
  if (definition === 'def-3-3-4-trap') return [fault];
  if (definition === 'def-3-3-1-lea') return [address];
  if (definition === 'def-3-3-1-movs-movz') return [extend,truncate];
  if (definition === 'def-3-3-1-truncate' || definition === 'def-bit-truncation') return [truncate,extend];
  if (definition === 'def-3-3-2-mul-imul') return [mul,div];
  if (definition === 'def-3-3-2-div' || definition === 'def-div-overflow') return [div,mul];
  if (definition === 'def-3-3-3-shift-count') return [shift,bits];
  if (definition === 'def-const-mul') return [mul];
  if (definition === 'def-exponent-overflow') return [float];
  if (definition === 'def-bus') return number === '1.1.2' ? [memory,bus] : [bus];
  if (definition === 'def-addressing') return [bus,memory];
  if (definition === 'def-asid' || definition === 'def-tlb-slowtable-consistency' || definition === 'def-9-5-4-tlb-sync') return [tags];
  if (definition === 'def-mmu-checks' || definition === 'def-kernel-user-space') return [rights];
  if (definition === 'def-loader-vma') return [twoLevels];
  if (definition === 'def-iee' || definition === 'def-9-3-3-mask-word') return [interrupts];
  if (definition === 'def-jump-table' || definition === 'def-thrashing' || definition === 'def-plru' ||
      definition === 'def-lru-bit' || definition === 'def-fully-associative' || definition === 'def-three-mappings' ||
      definition === 'def-set-associative' || definition === 'def-associativity' || definition === 'def-5-2-1-segment') return [];
  return options;
}
