/**
 * 实验注册表：lab.kind → React 组件。
 *
 * 约定：
 * - 互动不许预设答案，真实实现在 `src/core/algorithms/*`，组件只负责界面与反馈；
 * - 未注册的 kind 渲染成「尚未实现」，并会被覆盖闸门抓到，绝不静默兜底成空实验。
 */

import type { ComponentType } from 'react';
import type { LabSpec } from '../content/types';
import { AluFlagsLab } from './AluFlagsLab';
import { BitInspectorLab } from './BitInspectorLab';
import { BoundsDemoLab } from './BoundsDemoLab';
import { BuildPipelineLab } from './BuildPipelineLab';
import { CacheSimLab } from './CacheSimLab';
import { CallStackLab } from './CallStackLab';
import { ContextSwitchLab } from './ContextSwitchLab';
import { ControlFlowLab } from './ControlFlowLab';
import { DiskTimingLab } from './DiskTimingLab';
import { DramLab } from './DramLab';
import { ElfViewerLab } from './ElfViewerLab';
import { EndianViewerLab } from './EndianViewerLab';
import { EventCardsLab } from './EventCardsLab';
import { HelloTimelineLab } from './HelloTimelineLab';
import { Ieee754Lab } from './Ieee754Lab';
import { IoBufferLab } from './IoBufferLab';
import { IoPathLab } from './IoPathLab';
import { LayerPairingLab } from './LayerPairingLab';
import { LayoutViewerLab } from './LayoutViewerLab';
import { LoaderLab } from './LoaderLab';
import { LocalityLab } from './LocalityLab';
import { PagingLab } from './PagingLab';
import { RelocationLab } from './RelocationLab';
import { SymbolResolverLab } from './SymbolResolverLab';
import { TlbCacheLab } from './TlbCacheLab';
import { VnStepperLab } from './VnStepperLab';
import { X86StepperLab } from './X86StepperLab';
import { WorkbenchLab } from './WorkbenchLab';

export interface LabProps {
  spec: LabSpec;
  /** 从错题本重放：覆盖初始状态并跳到指定步骤 */
  replay?: { init?: unknown; step?: number };
}

const registry: Record<string, ComponentType<LabProps>> = {
  'workbench': WorkbenchLab,
  'vn-stepper': VnStepperLab,
  'build-pipeline': BuildPipelineLab,
  'layer-pairing': LayerPairingLab,
  'bit-inspector': BitInspectorLab,
  'x86-stepper': X86StepperLab,
  'call-stack': CallStackLab,
  'control-flow': ControlFlowLab,
  'layout-viewer': LayoutViewerLab,
  'bounds-demo': BoundsDemoLab,
  'ieee754': Ieee754Lab,
  'endian-viewer': EndianViewerLab,
  'alu-flags': AluFlagsLab,
  'elf-viewer': ElfViewerLab,
  'symbol-resolver': SymbolResolverLab,
  'relocation': RelocationLab,
  'loader': LoaderLab,
  'locality': LocalityLab,
  'dram': DramLab,
  'disk-timing': DiskTimingLab,
  'cache-sim': CacheSimLab,
  'paging': PagingLab,
  'tlb-cache': TlbCacheLab,
  'context-switch': ContextSwitchLab,
  'event-cards': EventCardsLab,
  'io-buffer': IoBufferLab,
  'io-path': IoPathLab,
  'hello-timeline': HelloTimelineLab,
};

export function resolveLab(kind: string): ComponentType<LabProps> | null {
  return Object.prototype.hasOwnProperty.call(registry, kind) ? registry[kind] : null;
}

export function registeredKinds(): string[] {
  return Object.keys(registry).sort();
}
