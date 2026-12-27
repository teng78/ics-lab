import { useState } from 'react';
import { Choice, Explain, Flow, Slider, Tiles, binary, hex } from './Parts';

export function Segment() {
  const [table, setTable] = useState(0);
  const [bases, setBases] = useState([0x4000, 0x6000]);
  const [offset, setOffset] = useState(0x20);
  const [dpls, setDpls] = useState([3,3]);
  const dpl = dpls[table];
  const [loaded, setLoaded] = useState({table:0, base:0x4000});
  const [failed, setFailed] = useState(false);
  const select = (i: number) => { setTable(i); setFailed(false); };
  const tables = ['GDT', 'LDT'];
  const tableBase = [0x1000, 0x2000][table];
  const selector = (which: number) => hex(3 * 8 + which * 4 + 3, 4);
  const obsolete = bases[loaded.table] !== loaded.base;
  const limit = 0xFF;
  function reload() {
    setFailed(dpl < 3);
    if (dpl === 3) setLoaded({table, base:bases[table]});
  }
  function change() {
    setFailed(false);
    setBases(bases.map((v, i) => i === table ? v ^ 0x1000 : v));
  }
  return <>
    <h3>改了表，为什么这次读的还是老地址？</h3>
    <p>假设是 IA-32 保护模式，两个表都已就绪。索引固定为 3，CPL 与 RPL 均为 3，操作对象是存在的普通向上扩展数据段。试试先改表，再重新装入 DS。</p>
    <Choice label="准备装入" items={['001BH · TI = 0', '001FH · TI = 1']} selected={table} set={select}/>
    <Flow steps={[
      ['选择符 · 13 / 1 / 2 位', '0000000000011 ' + table + ' 11', '索引 3 · TI ' + table + ' · RPL 3'],
      [table ? 'LDTR 隐藏部分' : 'GDTR', hex(tableBase), tables[table] + ' 在内存中的线性基址'],
      [tables[table] + '[3] 的位置', hex(tableBase + 3*8), hex(tableBase) + ' + 3 × 8 B'],
    ]}/>
    <div className="mini-options">
      <b>内存中这一项</b>
      <strong>基址 {hex(bases[table])}</strong>
      <button type="button" onClick={change}>改表中基址</button>
      <button type="button" onClick={() => { setDpls(dpls.map((v,i)=>i!==table?v:v?0:3)); setFailed(false); }}>DPL {dpl} → {dpl ? 0 : 3}</button>
      <button type="button" className="mini-action" onClick={reload}>装入 DS</button>
    </div>
    <Explain caution={failed}>{failed ? '装入失败。max(3, 3) 大于 DPL 0，触发一般保护异常。原 DS 不变，下方仍显示原状态。' :
      loaded.table !== table ? '现在只改了候选选择符。还没有成功装入，CPU 继续使用下面这份 DS。' :
      obsolete || dpl < 3 ? '描述符已改动，DS 隐藏部分仍在用旧的基址和权限。点击「装入 DS」观察重新检查的结果。' :
      'DS 与所选表项一致。给出段内偏移时，直接使用隐藏部分里的基址和界限。'}</Explain>
    <Slider label="读 2 B 的段内偏移" max={256} value={offset} set={setOffset} format={v => hex(v,3)}/>
    <Flow stoppedAt={offset+1>limit?2:undefined} steps={[
      ['CPU · DS 可见部分', selector(loaded.table), tables[loaded.table] + '[3] 的选择符'],
      ['CPU · DS 隐藏部分', hex(loaded.base), '界限 00FFH · DPL 3 · 可读'],
      ['数据的线性地址', offset + 1 > limit ? '#GP' : hex(loaded.base + offset), offset + 1 > limit ?
        '末字节偏移 ' + hex(offset+1) + ' 已越界' : hex(loaded.base) + ' + ' + hex(offset) + '，之后才分页'],
    ]}/>
  </>;
}

export function TwoLevels() {
  const [dir, setDir] = useState(1);
  const [row, setRow] = useState(3);
  const [offset, setOffset] = useState(36);
  const [present, setPresent] = useState(0);
  const table = dir === 1 ? 0x5000 : 0x6000;
  const frame = (dir === 1 ? 6 : 18) + row;
  const va = dir * 2 ** 22 + row * 4096 + offset;
  return <>
    <h3>两级页表里，哪一次才拿到页框？</h3>
    <p>从 CR3 给出的目录物理基址 1000H 出发。按 32 位、每页 4 KiB、每项 4 B 的普通两级分页推演，假设快表未命中，访问权限允许。拖动偏移，看看上面两级会不会重查不同的行。</p>
    <div className="mini-sliders">
      <Slider label="目录索引" min={1} max={2} value={dir} set={setDir}/>
      <Slider label="页表索引" max={7} value={row} set={setRow}/>
      <Slider label="页内偏移" max={4095} value={offset} set={setOffset} format={v=>hex(v,3)}/>
    </div>
    <Tiles name="32 位线性地址" plain values={[<>目录 · 10 位<br/>{binary(dir,10)}</>,<>页表 · 10 位<br/>{binary(row,10)}</>,<>偏移 · 12 位<br/>{binary(offset,12)}</>]} active={[2]}/>
    <Choice label="当前页表项" selected={present} items={['已驻留', '尚未驻留']} set={setPresent}/>
    <Flow stoppedAt={present?1:undefined} steps={[
      ['① 目录项位置',hex(0x1000+dir*4),'1000H + ' + dir + ' × 4，读出二级表基址 ' + hex(table)],
      ['② 页表项位置',hex(table+row*4),hex(table) + ' + ' + row + ' × 4，' + (present ? '装入位为 0' : '读出页框号 ' + hex(frame))],
      ['③ 目标物理地址',present ? '等待缺页处理' : hex(frame*4096+offset,5),present ? '暂时不能读目标字节' : hex(frame) + ' × 1000H + ' + hex(offset,3)],
    ]}/>
    <Explain caution={!!present}>线性地址为 {hex(va,8)}。{present ? '这个合法页尚未驻留。操作系统准备好映射后才能重试。' :
      '前两次读到的是地址翻译信息。拿最后这个物理地址，才能定位请求的数据。逻辑上的三次访问不一定都到达 DRAM。'}</Explain>
  </>;
}

export function ShortRead() {
  const [offset, setOffset] = useState(0x7A);
  const [hit, setHit] = useState(0);
  const [endian, setEndian] = useState(0);
  const bytes = [0x55,0x45,0x4A,0x2D];
  const index = offset - 0x78;
  const first = bytes[index], second = bytes[index+1];
  const pa = 0x19 * 128 + offset;
  const blocked = hit === 2;
  const assemble = endian === 0 ? second*256+first : first*256+second;
  return <>
    <h3>从 067AH 追到两个字节</h3>
    <p>沿用第 7 章习题 4 的第 E 行。每个页框有 128 B，128 写成十六进制就是 80H。页框从 0 编号，19H 号页框前有 19H 个整页，所以起点是 19H × 80H = C80H。再加页内偏移，就到了目标字节。</p>
    <Choice label="翻译条件" items={['原题 · TLB 未命中', '假设 TLB 有效命中', '假设缺页']} selected={hit} set={setHit}/>
    <Slider label="虚拟起始地址" min={0x78} max={0x7a} value={offset} format={v=>hex(0x600+v,4)} set={setOffset}/>
    <Flow stoppedAt={blocked?1:undefined} steps={[
      ['① TLB · 第 0 组', hit === 1 ? '命中' : '未命中', '虚页 0CH 拆成标记 03H 和组号 0'],
      ['② 页表 · 0CH', blocked ? '装入位 0' : '页框 19H', hit === 1 ? '本次可跳过走表' : blocked ? '需要操作系统处理' : '装入位 1，页在主存'],
      ['③ 物理地址',blocked ? '尚未得到' : hex(pa),blocked ? '不能沿用旧页框' : '19H × 80H + ' + hex(offset)],
    ]}/>
    {blocked ? <Explain caution>缺页使本次读停在翻译阶段。此时不能推断目标数据在 Cache 中是否命中。</Explain> : <>
      <b>④ 标记 33H · 第 E 行有效 · 原图从字节 3 排到字节 0</b>
      <Tiles name="原图第 E 行" plain values={[3,2,1,0].map(i => <><small>字节 {i} · {hex(0xCF8+i)}</small>
        {hex(bytes[i])}<small>{i===index?'先读':i===index+1?'后读':'未选取'}</small></>)} active={[3-index,2-index]}/>
      <Choice label="解释顺序" selected={endian} set={setEndian} items={['x86 小端', '对照 · 大端']}/>
      <Explain>⑤ {hex(pa)} 取到 {hex(first)}，用作{endian ? '高' : '低'}字节。⑥ {hex(pa+1)} 取到 {hex(second)}，用作{endian ? '低' : '高'}字节。拼出的 short 是 <b>{hex(assemble,4)}</b>。</Explain>
    </>}
  </>;
}
