/**
 * 静态链接的符号解析（5.3）：未定义符号、重复定义、静态库顺序问题。
 *
 * 纯 TypeScript：无 React、无 DOM。所有结论都由这里的扫描过程推出，
 * 界面只负责展示与让学生改顺序。
 *
 * 教学假设（与讲义一致）：
 * - 链接器按命令行给出的顺序从左到右扫描模块；
 * - 普通目标模块（.o）**无条件**进入链接，其定义全部登记到全局符号表；
 * - 静态库（.a）只有在扫描到它时，库里存在**当前仍处于未解析状态**的符号，
 *   才会被抽取；一旦扫描过去就不会回头（除非使用 --start-group 之类），
 *   这正是「静态库顺序问题」的来源；
 * - 本模型把一个静态库模块当作**一个归档成员**处理：
 *   只要它定义的某个全局符号当前未解析，就整体抽取。
 * - 强符号（global）重复定义报错；弱符号（weak）可被强符号覆盖；
 *   局部符号（local）不进全局符号表，也不参与重复定义判定。
 */

export type SymbolBinding = 'global' | 'local' | 'weak';

export interface ModuleDefine {
  symbol: string;
  value: number;
  section: string;
  binding: SymbolBinding;
}

export interface LinkModule {
  name: string;
  defines: ModuleDefine[];
  refs: string[];
  isStaticLib: boolean;
}

export interface LinkSpec {
  modules: LinkModule[];
  /** 链接命令行上的模块顺序；必须是 modules 名字的一个排列 */
  order: string[];
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export interface SymbolEntry {
  symbol: string;
  module: string;
  value: number;
  section: string;
  binding: SymbolBinding;
}

export type StepAction = 'load' | 'extract' | 'skip';

export type DiagnosticKind = 'undefined' | 'duplicate' | 'order';

export interface LinkDiagnostic {
  kind: DiagnosticKind;
  symbol: string;
  /** 涉及的模块（重复定义时是多个定义者；未定义时是引用者） */
  modules: string[];
  message: string;
}

export interface ResolveStep {
  /** 0 基，对应 order[index] */
  index: number;
  module: string;
  isStaticLib: boolean;
  action: StepAction;
  /** 本步登记进全局符号表的定义 */
  defined: SymbolEntry[];
  /** 本步新增的未解析引用 */
  newRefs: string[];
  /** 本步被满足的引用（此前未解析、现在有定义了） */
  satisfied: string[];
  /** 本步产生的诊断（重复定义等） */
  diagnostics: LinkDiagnostic[];
  /** 本步之后的全局符号表快照 */
  table: SymbolEntry[];
  /** 本步之后仍未解析的引用（保持首次出现顺序） */
  unresolved: string[];
  notes: string[];
}

export interface ResolveResult {
  steps: ResolveStep[];
  /** 全部扫描完成后的全局符号表 */
  table: SymbolEntry[];
  /** 全部扫描完成后仍未解析的引用 */
  unresolved: string[];
  diagnostics: LinkDiagnostic[];
  /** 被抽取的静态库模块 */
  extracted: string[];
  /** 被跳过的静态库模块 */
  skipped: string[];
  /** 每个未解析引用由哪些模块提出 */
  refSources: Record<string, string[]>;
  ok: boolean;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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

const BINDINGS: SymbolBinding[] = ['global', 'local', 'weak'];

/* ------------------------------------------------------------------ */
/* 参数校验                                                            */
/* ------------------------------------------------------------------ */

function parseDefines(raw: unknown, label: string, errors: string[]): ModuleDefine[] {
  if (!Array.isArray(raw)) {
    errors.push(`${label}.defines 必须是数组`);
    return [];
  }
  const out: ModuleDefine[] = [];
  raw.forEach((item, i) => {
    const itemLabel = `${label}.defines[${i}]`;
    if (!isRecord(item)) {
      errors.push(`${itemLabel} 必须是对象`);
      return;
    }
    const { symbol, value, section, binding } = item;
    let ok = true;
    if (!isNonEmptyString(symbol)) {
      errors.push(`${itemLabel}.symbol 必须是非空字符串`);
      ok = false;
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      errors.push(`${itemLabel}.value 必须是有限数值（符号在节内的偏移或运行时地址）`);
      ok = false;
    }
    if (typeof section !== 'string' || section.trim().length === 0) {
      errors.push(`${itemLabel}.section 必须是非空字符串（符号所在节名）`);
      ok = false;
    }
    let bindingValue: SymbolBinding = 'global';
    if (binding !== undefined) {
      if (typeof binding !== 'string' || !BINDINGS.includes(binding as SymbolBinding)) {
        errors.push(`${itemLabel}.binding 只能是 "global" / "local" / "weak"`);
        ok = false;
      } else {
        bindingValue = binding as SymbolBinding;
      }
    }
    if (!ok) return;
    out.push({
      symbol: (symbol as string).trim(),
      value: value as number,
      section: (section as string).trim(),
      binding: bindingValue,
    });
  });
  return out;
}

function parseRefs(raw: unknown, label: string, errors: string[]): string[] {
  if (!Array.isArray(raw)) {
    errors.push(`${label}.refs 必须是字符串数组（该模块引用的外部符号）`);
    return [];
  }
  const out: string[] = [];
  raw.forEach((item, i) => {
    if (!isNonEmptyString(item)) {
      errors.push(`${label}.refs[${i}] 必须是非空字符串`);
      return;
    }
    out.push(item.trim());
  });
  return out;
}

/** 解析并校验 params；不合法时给出可读的中文错误 */
export function parseLinkSpec(params: Record<string, unknown>): ParseResult<LinkSpec> {
  if (!isRecord(params)) return { ok: false, errors: ['params 必须是对象'] };
  const errors: string[] = [];

  const rawModules = params.modules;
  const modules: LinkModule[] = [];
  if (!Array.isArray(rawModules) || rawModules.length === 0) {
    errors.push('params.modules 必须是非空数组（每个元素是一个目标模块或静态库）');
  } else {
    const seen = new Set<string>();
    rawModules.forEach((item, i) => {
      const label = `params.modules[${i}]`;
      if (!isRecord(item)) {
        errors.push(`${label} 必须是对象`);
        return;
      }
      const { name, defines, refs, isStaticLib } = item;
      if (!isNonEmptyString(name)) {
        errors.push(`${label}.name 必须是非空字符串`);
        return;
      }
      const moduleName = name.trim();
      if (seen.has(moduleName)) {
        errors.push(`模块名「${moduleName}」重复出现（${label}）`);
        return;
      }
      seen.add(moduleName);
      if (isStaticLib !== undefined && typeof isStaticLib !== 'boolean') {
        errors.push(`${label}.isStaticLib 必须是布尔值`);
        return;
      }
      modules.push({
        name: moduleName,
        defines: parseDefines(defines, label, errors),
        refs: parseRefs(refs, label, errors),
        isStaticLib: isStaticLib === true,
      });
    });
  }

  const orderResult = checkOrder(params.order, modules);
  let order: string[] = [];
  if (orderResult.ok) {
    order = orderResult.value;
  } else {
    errors.push(orderResult.error);
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { modules, order } };
}

/** 校验模块顺序是否为 modules 的一个排列；组件改顺序时也用它把关 */
export function checkOrder(
  raw: unknown,
  modules: LinkModule[],
): { ok: true; value: string[] } | { ok: false; error: string } {
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'params.order 必须是字符串数组（链接命令行上的模块顺序）' };
  }
  const names = new Set(modules.map((m) => m.name));
  const order: string[] = [];
  const unknown: string[] = [];
  const duplicated: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') {
      return { ok: false, error: 'params.order 只能包含字符串（模块名）' };
    }
    const name = item.trim();
    if (!names.has(name)) {
      unknown.push(name);
      continue;
    }
    if (order.includes(name)) {
      duplicated.push(name);
      continue;
    }
    order.push(name);
  }
  const missing = modules.map((m) => m.name).filter((n) => !order.includes(n));
  const problems: string[] = [];
  if (unknown.length > 0) problems.push(`未定义的模块：${unknown.join('、')}`);
  if (duplicated.length > 0) problems.push(`重复出现的模块：${duplicated.join('、')}`);
  if (missing.length > 0) problems.push(`漏掉的模块：${missing.join('、')}`);
  if (problems.length > 0) {
    return { ok: false, error: `params.order 必须是全部模块的一个排列——${problems.join('；')}` };
  }
  return { ok: true, value: order };
}

/* ------------------------------------------------------------------ */
/* 符号解析                                                            */
/* ------------------------------------------------------------------ */

function defineMessage(symbol: string, a: SymbolEntry, b: ModuleDefine, module: string): string {
  return (
    `符号 ${symbol} 被重复定义：模块 ${a.module}（${a.section}，值 ${formatHex(a.value)}，${a.binding}）` +
    ` 与模块 ${module}（${b.section}，值 ${formatHex(b.value)}，${b.binding}）都是强符号`
  );
}

/**
 * 按 order 从左到右扫描模块，得到每一步的符号表快照与诊断。
 * 解析顺序完全由 order 与算法决定，界面不写死任何结论。
 */
export function resolveLink(spec: LinkSpec): ResolveResult {
  const byName = new Map(spec.modules.map((m) => [m.name, m]));
  const table = new Map<string, SymbolEntry>();
  const unresolved: string[] = [];
  const refSources: Record<string, string[]> = {};
  const steps: ResolveStep[] = [];
  const diagnostics: LinkDiagnostic[] = [];
  const extracted: string[] = [];
  const skipped: string[] = [];

  spec.order.forEach((moduleName, index) => {
    const module = byName.get(moduleName);
    const step: ResolveStep = {
      index,
      module: moduleName,
      isStaticLib: module?.isStaticLib ?? false,
      action: 'load',
      defined: [],
      newRefs: [],
      satisfied: [],
      diagnostics: [],
      table: [],
      unresolved: [],
      notes: [],
    };
    if (!module) {
      step.action = 'skip';
      step.notes.push(`模块「${moduleName}」不存在`);
      steps.push(step);
      return;
    }

    if (module.isStaticLib) {
      const needed = module.defines.filter(
        (d) => d.binding !== 'local' && unresolved.includes(d.symbol),
      );
      if (needed.length === 0) {
        step.action = 'skip';
        skipped.push(module.name);
        step.notes.push(
          `扫描到静态库 ${module.name} 时，它定义的全局符号都不在未解析集合里，因此整个库被跳过`,
        );
      } else {
        step.action = 'extract';
        extracted.push(module.name);
        step.notes.push(
          `静态库 ${module.name} 定义了当前未解析的符号 ${needed
            .map((d) => d.symbol)
            .join('、')}，被抽取出来参与链接`,
        );
      }
    } else {
      step.action = 'load';
      step.notes.push(`目标模块 ${module.name} 无条件进入链接`);
    }

    if (step.action !== 'skip') {
      for (const def of module.defines) {
        if (def.binding === 'local') {
          step.notes.push(`局部符号 ${def.symbol}（${module.name}）不进全局符号表`);
          continue;
        }
        const existing = table.get(def.symbol);
        if (!existing) {
          const entry: SymbolEntry = {
            symbol: def.symbol,
            module: module.name,
            value: def.value,
            section: def.section,
            binding: def.binding,
          };
          table.set(def.symbol, entry);
          step.defined.push(entry);
          continue;
        }
        if (existing.binding === 'global' && def.binding === 'global') {
          const message = defineMessage(def.symbol, existing, def, module.name);
          const diagnostic: LinkDiagnostic = {
            kind: 'duplicate',
            symbol: def.symbol,
            modules: [existing.module, module.name],
            message,
          };
          step.diagnostics.push(diagnostic);
          diagnostics.push(diagnostic);
          step.notes.push(message);
          continue;
        }
        if (existing.binding === 'weak' && def.binding === 'global') {
          const entry: SymbolEntry = {
            symbol: def.symbol,
            module: module.name,
            value: def.value,
            section: def.section,
            binding: def.binding,
          };
          table.set(def.symbol, entry);
          step.defined.push(entry);
          step.notes.push(`强符号 ${def.symbol}（${module.name}）覆盖了 ${existing.module} 的弱符号定义`);
          continue;
        }
        step.notes.push(
          `符号 ${def.symbol} 保留 ${existing.module} 的 ${existing.binding} 定义，忽略 ${module.name} 的 ${def.binding} 定义`,
        );
      }

      for (const ref of module.refs) {
        if (!refSources[ref]) refSources[ref] = [];
        if (!refSources[ref].includes(module.name)) refSources[ref].push(module.name);
        if (table.has(ref)) {
          if (!step.satisfied.includes(ref)) step.satisfied.push(ref);
          continue;
        }
        if (!unresolved.includes(ref)) {
          unresolved.push(ref);
          step.newRefs.push(ref);
        }
      }

      // 本模块的定义可能满足此前累积的未解析引用（保持首次出现顺序）
      const stillUnresolved: string[] = [];
      for (const symbol of unresolved) {
        if (table.has(symbol)) {
          if (!step.satisfied.includes(symbol)) step.satisfied.push(symbol);
        } else {
          stillUnresolved.push(symbol);
        }
      }
      unresolved.length = 0;
      unresolved.push(...stillUnresolved);
    }

    step.table = [...table.values()];
    step.unresolved = [...unresolved];
    steps.push(step);
  });

  const finalTable = [...table.values()];

  // 未定义符号：扫描结束后仍未解析的引用
  for (const symbol of unresolved) {
    const sources = refSources[symbol] ?? [];
    const orderNotes: string[] = [];
    for (const skippedName of skipped) {
      const lib = byName.get(skippedName);
      if (lib?.defines.some((d) => d.binding !== 'local' && d.symbol === symbol)) {
        orderNotes.push(skippedName);
      }
    }
    if (orderNotes.length > 0) {
      const message =
        `符号 ${symbol} 未定义：模块 ${sources.join('、')} 引用了它，` +
        `而定义它的静态库 ${orderNotes.join('、')} 在被扫描到时还没有出现这个引用，` +
        `库被整个跳过——这是静态库顺序问题（把库放到引用它的模块之后即可）`;
      const diagnostic: LinkDiagnostic = {
        kind: 'order',
        symbol,
        modules: [...sources, ...orderNotes],
        message,
      };
      diagnostics.push(diagnostic);
      continue;
    }
    const message = `符号 ${symbol} 未定义：模块 ${sources.join('、')} 引用了它，但没有任何模块定义它`;
    diagnostics.push({ kind: 'undefined', symbol, modules: sources, message });
  }

  return {
    steps,
    table: finalTable,
    unresolved: [...unresolved],
    diagnostics,
    extracted,
    skipped,
    refSources,
    ok: diagnostics.length === 0,
  };
}
