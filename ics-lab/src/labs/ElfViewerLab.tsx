import { useEffect, useMemo, useRef, useState } from 'react';
import {
  REGION_LABEL,
  addressToFileOffset,
  buildElfObject,
  fileOffsetToAddress,
  formatHex,
  locateSymbol,
  parseElfSpec,
  type ElfObject,
  type LocatedSymbol,
} from '../core/algorithms/elf/objects';
import type { LabProps } from './algoRegistry';
import './ElfViewerLab.css';

interface ViewerInit {
  /** 初始选中的符号名 */
  symbol?: string;
  /** 或者直接给符号下标（0 基） */
  symbolIndex?: number;
}

function parseNumberText(text: string): number | null {
  const t = text.trim();
  if (/^0[xX][0-9a-fA-F]+$/.test(t)) return Number.parseInt(t.slice(2), 16);
  if (/^\d+$/.test(t)) return Number.parseInt(t, 10);
  return null;
}

function hexDec(value: number | null): string {
  if (value === null) return '—';
  return `${formatHex(value)}（十进制 ${value}）`;
}

function bandStyle(start: number, size: number, base: number, total: number): { left: string; width: string } {
  if (total <= 0) return { left: '0%', width: '0%' };
  const left = ((start - base) / total) * 100;
  const width = Math.max((size / total) * 100, 1.2);
  return { left: `${left}%`, width: `${width}%` };
}

function regionClass(region: string): string {
  return `elflab__block elflab__block--${region}`;
}

export function ElfViewerLab({ spec, replay }: LabProps) {
  const parsed = useMemo(() => parseElfSpec(spec.params), [spec]);
  const object = useMemo<ElfObject | null>(
    () => (parsed.ok ? buildElfObject(parsed.value) : null),
    [parsed],
  );

  const [position, setPosition] = useState(0);
  const [addrText, setAddrText] = useState('');
  const [offText, setOffText] = useState('');
  const [addrResult, setAddrResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [offResult, setOffResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const applied = useRef(false);

  const maxStep = object ? object.spec.symbols.length : 0;

  useEffect(() => {
    if (!object || applied.current) return;
    applied.current = true;
    const init = replay?.init as ViewerInit | undefined;
    let start = 0;
    if (init && typeof init === 'object') {
      if (typeof init.symbolIndex === 'number') {
        if (!Number.isInteger(init.symbolIndex) || init.symbolIndex < 0 || init.symbolIndex >= maxStep) {
          setMessage(
            `replay.init.symbolIndex = ${init.symbolIndex} 越界（共 ${maxStep} 个符号），已停在初始状态`,
          );
          return;
        }
        start = init.symbolIndex + 1;
      } else if (typeof init.symbol === 'string') {
        const index = object.spec.symbols.findIndex((s) => s.name === init.symbol);
        if (index < 0) {
          setMessage(`replay.init.symbol「${init.symbol}」不在符号表里，已停在初始状态`);
          return;
        }
        start = index + 1;
      }
    }
    if (replay?.step !== undefined) {
      if (!Number.isInteger(replay.step) || replay.step < 0) {
        setMessage(`replay.step = ${replay.step} 不是非负整数，已停在初始状态`);
        return;
      }
      if (replay.step > maxStep) {
        setMessage(`replay.step = ${replay.step} 超出可查看的符号数 ${maxStep}，已停在最后一步`);
        start = maxStep;
      } else {
        start = replay.step;
      }
    }
    setPosition(start);
  }, [object, replay, maxStep]);

  if (!object) {
    return (
      <section className="lab lab--invalid" data-lab-kind={spec.kind}>
        <h4>{spec.title}</h4>
        <p className="lab__missing" role="alert">
          实验参数不合法：
        </p>
        <ul className="lab__missing">
          {parsed.ok ? <li>未知原因</li> : parsed.errors.map((e) => <li key={e}>{e}</li>)}
        </ul>
      </section>
    );
  }

  const located: LocatedSymbol | null = position > 0 ? locateSymbol(object, position - 1) : null;
  const hitSection = located?.section?.name ?? null;
  const hitSegments = new Set((located?.segments ?? []).map((g) => g.name));

  const fileSections = [...object.sections].sort((a, b) => a.offset - b.offset);
  const memSections = object.sections
    .filter((s) => s.flagsInfo.alloc && s.size > 0)
    .sort((a, b) => a.addr - b.addr);
  const memorySpan = object.memoryEnd - object.memoryBase;

  const jumpTo = (step: number) => {
    if (!Number.isInteger(step) || step < 0) {
      setMessage(`步骤 ${step} 不是非负整数`);
      return;
    }
    if (step > maxStep) {
      setMessage(`第 ${step} 步越界：只有 ${maxStep} 个符号可查看，已停在当前步`);
      return;
    }
    setPosition(step);
    setMessage(null);
  };

  const runAddrLookup = () => {
    const value = parseNumberText(addrText);
    if (value === null) {
      setAddrResult({ ok: false, text: `「${addrText}」不是地址（可写 4096 或 0x1000）` });
      return;
    }
    const result = addressToFileOffset(object, value);
    if (!result.ok) {
      setAddrResult({ ok: false, text: result.error });
      return;
    }
    setAddrResult({
      ok: true,
      text: `地址 ${hexDec(value)} 落在节 ${result.value.section.name}，对应文件偏移 ${hexDec(
        result.value.offset,
      )}`,
    });
  };

  const runOffsetLookup = () => {
    const value = parseNumberText(offText);
    if (value === null) {
      setOffResult({ ok: false, text: `「${offText}」不是偏移（可写 116 或 0x74）` });
      return;
    }
    const result = fileOffsetToAddress(object, value);
    if (!result.ok) {
      setOffResult({ ok: false, text: result.error });
      return;
    }
    const address = result.value.address;
    setOffResult({
      ok: true,
      text:
        address === null
          ? `文件偏移 ${hexDec(value)} 落在节 ${result.value.section.name}，该节不装入内存，运行时没有对应地址`
          : `文件偏移 ${hexDec(value)} 落在节 ${result.value.section.name}，对应虚拟地址 ${hexDec(address)}`,
    });
  };

  return (
    <section className="lab lab--elf" data-lab-kind={spec.kind}>
      <header className="lab__head">
        <h4>{spec.title}</h4>
        <p className="lab__question">{spec.question}</p>
        {spec.tasks && spec.tasks.length > 0 && (
          <ol className="lab__tasks">
            {spec.tasks.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        )}
      </header>

      <div className="elflab__axes">
        <div className="elflab__axis">
          <h5>文件视图（链接视图：按节排布，坐标是文件偏移）</h5>
          <p className="lab__hint">
            文件大小 {hexDec(object.fileSize)}；节按文件偏移从低到高排列。
          </p>
          <div className="elflab__band">
            {fileSections.map((s) => (
              <div
                key={s.name}
                className={[regionClass(s.region), hitSection === s.name ? 'is-hit' : '']
                  .filter(Boolean)
                  .join(' ')}
                style={bandStyle(s.offset, s.size, 0, object.fileSize)}
                title={`${s.name}：文件偏移 ${formatHex(s.offset)}，${s.size} 字节`}
              >
                <span>{s.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="elflab__axis">
          <h5>内存视图（执行视图：按段排布，坐标是虚拟地址）</h5>
          <p className="lab__hint">
            内存映像 {hexDec(object.memoryBase)} – {hexDec(object.memoryEnd)}，共 {memorySpan} 字节。
          </p>
          {object.segments.length === 0 ? (
            <p className="lab__hint">params.segments 未给出：只有链接视图，无法画出执行视图的段。</p>
          ) : (
            <div className="elflab__band">
              {object.segments
                .slice()
                .sort((a, b) => a.vaddr - b.vaddr)
                .map((g) => (
                  <div
                    key={g.name}
                    className={[
                      'elflab__block',
                      'elflab__block--segment',
                      hitSegments.has(g.name) ? 'is-hit' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    style={bandStyle(g.vaddr, g.memsz, object.memoryBase, memorySpan)}
                    title={`${g.name}：虚拟地址 ${formatHex(g.vaddr)}，${g.memsz} 字节`}
                  >
                    <span>{g.name}</span>
                  </div>
                ))}
            </div>
          )}
          {memSections.length > 0 && (
            <div className="elflab__band elflab__band--sections">
              {memSections.map((s) => (
                <div
                  key={s.name}
                  className={[regionClass(s.region), hitSection === s.name ? 'is-hit' : '']
                    .filter(Boolean)
                    .join(' ')}
                  style={bandStyle(s.addr, s.size, object.memoryBase, memorySpan)}
                  title={`${s.name}：虚拟地址 ${formatHex(s.addr)}，${s.size} 字节`}
                >
                  <span>{s.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="elflab__tables">
        <div className="elflab__panel">
          <h5>节头表（链接视图）</h5>
          <table>
            <thead>
              <tr>
                <th>节名</th>
                <th>类型</th>
                <th>文件偏移</th>
                <th>大小（字节）</th>
                <th>虚拟地址</th>
                <th>标志</th>
                <th>所在段</th>
              </tr>
            </thead>
            <tbody>
              {object.sections.map((s) => (
                <tr key={s.name} className={hitSection === s.name ? 'is-hit' : ''}>
                  <th scope="row">{s.name}</th>
                  <td>{s.type}</td>
                  <td>
                    {formatHex(s.offset)}
                    <span className="lab__dec">（十进制 {s.offset}）</span>
                  </td>
                  <td>
                    {formatHex(s.size)}
                    <span className="lab__dec">（十进制 {s.size}）</span>
                  </td>
                  <td>
                    {formatHex(s.addr)}
                    <span className="lab__dec">（十进制 {s.addr}）</span>
                  </td>
                  <td>
                    {s.flags || '（无）'}：{s.flagsInfo.label}
                  </td>
                  <td>
                    {s.segmentIndexes.length === 0
                      ? '不属于任何段'
                      : s.segmentIndexes.map((i) => object.segments[i].name).join('、')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="elflab__panel">
          <h5>程序头表（执行视图）</h5>
          {object.segments.length === 0 ? (
            <p className="lab__hint">
              params.segments 未给出：这是一个只有链接视图的对象（可重定位文件），装入程序不会用到程序头表。
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>段名</th>
                  <th>文件偏移</th>
                  <th>filesz（字节）</th>
                  <th>memsz（字节）</th>
                  <th>虚拟地址</th>
                  <th>权限</th>
                  <th>覆盖的节</th>
                  <th>零填充区</th>
                </tr>
              </thead>
              <tbody>
                {object.segments.map((g) => (
                  <tr key={g.name} className={hitSegments.has(g.name) ? 'is-hit' : ''}>
                    <th scope="row">{g.name}</th>
                    <td>
                      {formatHex(g.offset)}
                      <span className="lab__dec">（十进制 {g.offset}）</span>
                    </td>
                    <td>
                      {formatHex(g.filesz)}
                      <span className="lab__dec">（十进制 {g.filesz}）</span>
                    </td>
                    <td>
                      {formatHex(g.memsz)}
                      <span className="lab__dec">（十进制 {g.memsz}）</span>
                    </td>
                    <td>
                      {formatHex(g.vaddr)}
                      <span className="lab__dec">（十进制 {g.vaddr}）</span>
                    </td>
                    <td>
                      {g.flags || '（无）'}：{g.flagsInfo.label}
                    </td>
                    <td>{g.sectionNames.length === 0 ? '（无）' : g.sectionNames.join('、')}</td>
                    <td>
                      {g.zeroRange
                        ? `${formatHex(g.zeroRange.start)}–${formatHex(g.zeroRange.end)}（${
                            g.zeroRange.end - g.zeroRange.start
                          } 字节）`
                        : '（无）'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="elflab__symbols">
        <h5>符号表：点一个符号，看它落在哪个对象、哪个区域</h5>
        <div className="elflab__symbol-buttons">
          <button
            type="button"
            className={position === 0 ? 'is-selected' : ''}
            onClick={() => jumpTo(0)}
          >
            不选符号
          </button>
          {object.spec.symbols.map((symbol, i) => (
            <button
              type="button"
              key={`${symbol.name}-${i}`}
              className={position === i + 1 ? 'is-selected' : ''}
              onClick={() => jumpTo(i + 1)}
            >
              {symbol.name}
              <span className="lab__dec">（{symbol.binding}）</span>
            </button>
          ))}
        </div>
        <div className="lab__controls">
          <button type="button" onClick={() => jumpTo(position - 1)} disabled={position === 0}>
            上一步
          </button>
          <button type="button" onClick={() => jumpTo(position + 1)} disabled={position >= maxStep}>
            下一步
          </button>
          <button type="button" onClick={() => jumpTo(0)}>
            重置
          </button>
          <label className="lab__jump">
            跳到第
            <input
              type="number"
              min={0}
              max={maxStep}
              value={position}
              onChange={(e) => jumpTo(Number.parseInt(e.target.value || '0', 10))}
            />
            步
          </label>
        </div>
        <p className="lab__stats">
          第 {position} / {maxStep} 步；每一步查看一个符号，0 表示还没有选中任何符号。
        </p>
        {message && (
          <p className="lab__error" role="alert">
            {message}
          </p>
        )}
      </div>

      {located && (
        <div className="elflab__locate">
          <h5>
            符号 {located.symbol.name} 落在哪里
          </h5>
          {located.errors.length > 0 ? (
            <ul className="lab__error" role="alert">
              {located.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          ) : (
            <table>
              <tbody>
                <tr>
                  <th scope="row">所在节（对象）</th>
                  <td>
                    {located.section?.name}（类型 {located.section?.type}，{located.section?.size} 字节）
                  </td>
                </tr>
                <tr>
                  <th scope="row">所在段（对象）</th>
                  <td>
                    {located.segments.length === 0
                      ? '不属于任何段（不装入内存）'
                      : located.segments.map((g) => g.name).join('、')}
                  </td>
                </tr>
                <tr>
                  <th scope="row">所在区域</th>
                  <td>
                    {REGION_LABEL[located.region]}
                    {located.segments.length > 0 &&
                      (located.inFileImage ? '，落在段的「来自文件」部分' : '，落在段的零填充部分')}
                  </td>
                </tr>
                <tr>
                  <th scope="row">符号值怎么解释</th>
                  <td>
                    {located.valueKind === 'section-offset'
                      ? '节内偏移（所在节 addr = 0，可重定位文件的约定）'
                      : '运行时虚拟地址（所在节 addr ≠ 0，可执行文件的约定）'}
                  </td>
                </tr>
                <tr>
                  <th scope="row">节内偏移</th>
                  <td>{hexDec(located.sectionOffset)}</td>
                </tr>
                <tr>
                  <th scope="row">文件偏移</th>
                  <td>
                    {located.fileOffset === null
                      ? `—（${located.fileOffsetReason ?? '文件里没有对应内容'}）`
                      : hexDec(located.fileOffset)}
                  </td>
                </tr>
                <tr>
                  <th scope="row">虚拟地址</th>
                  <td>
                    {located.address === null
                      ? `—（${located.addressReason ?? '没有对应地址'}）`
                      : hexDec(located.address)}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="elflab__convert">
        <h5>两个坐标轴互查</h5>
        <div className="elflab__convert-row">
          <label>
            虚拟地址
            <input
              value={addrText}
              size={12}
              placeholder="0x8048394"
              onChange={(e) => setAddrText(e.target.value)}
            />
          </label>
          <button type="button" onClick={runAddrLookup}>
            查文件偏移
          </button>
          {addrResult && (
            <span className={addrResult.ok ? 'lab__message' : 'lab__error'} role="status">
              {addrResult.text}
            </span>
          )}
        </div>
        <div className="elflab__convert-row">
          <label>
            文件偏移
            <input
              value={offText}
              size={12}
              placeholder="0x74"
              onChange={(e) => setOffText(e.target.value)}
            />
          </label>
          <button type="button" onClick={runOffsetLookup}>
            查虚拟地址
          </button>
          {offResult && (
            <span className={offResult.ok ? 'lab__message' : 'lab__error'} role="status">
              {offResult.text}
            </span>
          )}
        </div>
        <p className="lab__hint">
          越界或不落在任何节里的地址 / 偏移会报错，不会被悄悄截断。
        </p>
      </div>

      {object.warnings.length > 0 && (
        <div className="elflab__warnings">
          <h5>结构提示</h5>
          <ul className="lab__notes">
            {object.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {spec.notes && spec.notes.length > 0 && (
        <ul className="lab__assumptions">
          {spec.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
