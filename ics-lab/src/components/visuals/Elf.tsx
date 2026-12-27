import { useState } from 'react';
import { Choice, Explain, Flow, Slider, hex } from './Parts';

// Section indices, offsets and sizes from the readelf -S excerpt for test.o in 5.2.2.
const sections = [
  {id:1,name:'.text',off:0x34,size:0x5b,base:0x1000,usage:'函数的机器指令'},
  {id:3,name:'.data',off:0x90,size:0x0c,base:0x3000,usage:'可写的非零初值'},
  {id:4,name:'.bss',off:0x9c,size:0x0c,base:0x300c,usage:'留给零初值的空间'},
  {id:5,name:'.rodata',off:0x9c,size:0x04,base:0x2000,usage:'只读数据'},
];

export function Sections() {
  const [idx,setIdx]=useState(2);
  const [pos,setPos]=useState(0);
  const [shift,setShift]=useState(0);
  const item=sections[idx];
  const start=item.base+shift*0x4000;
  const noData=item.name==='.bss';
  return <>
    <h3>两个节都写着 9CH，会抢同一块空间吗？</h3>
    <p>下表节号、偏移和大小取自 5.2.2 的 test.o。节头表就像书的目录，120H 是目录起点，每条目录占 40 B。最右列是为了演示另设的链接布局，原文件里还没有这些运行地址。</p>
    <Choice label="选择节" items={sections.map(s=>s.name)} selected={idx} set={i=>{setIdx(i);setPos(0);}}/>
    <table className="mini-table">
      <thead><tr><th>节号和名称</th><th>文件偏移</th><th>节大小</th><th>文件中的内容</th><th>假设的内存起点</th></tr></thead>
      <tbody>{sections.map((s,i)=><tr key={s.id} className={idx===i?'mini-on':''}>
        <td>[{s.id}] {s.name}</td><td>{hex(s.off)}</td><td>{s.size} B</td>
        <td>{s.name==='.bss'?'0 B · NOBITS':hex(s.off)+' – '+hex(s.off+s.size-1)}</td>
        <td>{hex(s.base+shift*0x4000)}</td></tr>)}</tbody>
    </table>
    <div className="mini-sliders">
      <Slider label="节内偏移" value={pos} max={item.size-1} set={setPos} format={v=>hex(v)}/>
      <Choice label="布局" items={['原布局','整体移高 4000H']} selected={shift} set={setShift}/>
    </div>
    <Flow steps={[
      ['① 节头表项的文件位置',hex(0x120+item.id*40),'120H + '+item.id+' × 28H'],
      ['② 该字节在 test.o 中',noData?'没有对应字节':hex(item.off+pos),noData?'NOBITS 仅记录大小':hex(item.off)+' + '+hex(pos)],
      ['③ 假设的运行地址',hex(start+pos),hex(start)+' + '+hex(pos)+' · '+item.usage],
    ]}/>
    <Explain>{noData?'.bss 的 Off 是名义偏移，文件里 9CH 开始的四个字节属于 .rodata。运行时仍要为 .bss 准备 12 B 初值为零的空间。':'试着移动布局。文件中目录项和数据的位置都不变，改变的是所选字节的运行地址。'}节头表项记录的是节的信息，和节里的数据分开放。</Explain>
  </>;
}
