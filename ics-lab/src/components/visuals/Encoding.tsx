import { useState } from 'react';
import { Bits, Choice, Explain, Flow, Slider, Tiles, binary, bit, hex } from './Parts';

export function Base() {
  const [x,setX]=useState(45);
  const [tenths,setTenths]=useState(625);
  const digits:number[]=[], halves:number[]=[];
  const frac:number[]=[];
  let whole=x,rest=tenths;
  do {digits.push(whole%2);whole=Math.floor(whole/2);halves.push(whole);} while(whole>0);
  for(let i=0;i<8;i++) {
    const doubled=rest*2;
    frac.push(Math.trunc(doubled/1000));
    rest=doubled%1000;
  }
  const integral=binary(x,8);
  const raw=frac.join('');
  const nibble=(bits:string)=>[bits.slice(0,4),bits.slice(4)].map(group=>parseInt(group,2).toString(16).toUpperCase()).join('');
  return <>
    <h3>整数倒着读余数，小数顺着读进位</h3>
    <p>把数沿小数点剪开。左边每除一次 2 先露出最低位，右边每乘一次 2 则先露出最靠近小数点的那一位。</p>
    <Slider label="整数部分" value={x} set={setX} max={255}/>
    <Choice label="小数部分" items={['0','0.1','0.375','0.625','0.875']} selected={[0,100,375,625,875].indexOf(tenths)}
      set={i=>setTenths([0,100,375,625,875][i])}/>
    <div className="mini-grid">
      <table className="mini-table"><thead><tr><th>除以 2</th><th>商</th><th>余数 ↑</th></tr></thead>
        <tbody>{digits.map((d,i)=><tr key={i}><td>{i?halves[i-1]:x} ÷ 2</td><td>{halves[i]}</td><td className="is-done">{d}</td></tr>)}</tbody>
      </table>
      <table className="mini-table"><thead><tr><th>乘以 2</th><th>整数位 ↓</th><th>剩余</th></tr></thead>
        <tbody>{frac.map((d,i)=>{
          const old=(tenths*2**i)%1000;
          return <tr key={i}><td>{old/1000} × 2</td><td className="is-done">{d}</td><td>{old*2%1000/1000}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <Flow steps={[
      ['十进制',x+tenths/1000,'两边分别转换'],
      ['二进制前八位小数',integral.slice(0,4)+' '+integral.slice(4)+'.'+raw.slice(0,4)+' '+raw.slice(4)+(rest?'…':''),'从点向两侧每四位分为一组'],
      ['十六进制',nibble(integral)+'.'+nibble(raw)+(rest?'…':''),'两边分别补零或保留后续位'],
    ]}/>
    <Explain>{rest?'小数部分循环了。0.1 = 1/10，约分后的分母含有因子 5，有限个二进制小数位表示不完。':'小数剩余部分已经为 0，后面补多少个 0 都不改变真值。再选 0.1 看看能否写完。'}</Explain>
  </>;
}

export function ClockCode() {
  const [v,setV]=useState(-3);
  const [add,setAdd]=useState(5);
  const code=v & 15, end=(add+code)&15, mag=Math.abs(v);
  const value=end>=8?end-16:end;
  return <>
    <h3>用一圈 16 格的钟做四位补码加法</h3>
    <p>钟面只记得你停在哪里。选一个起点，再向前或向后走。蓝格是最后停下的编号，外圈数字表示同一串位按补码读出的值。</p>
    <div className="mini-sliders">
      <Slider label="起点" min={-8} max={7} value={add} set={setAdd}/>
      <Slider label="移动步数" min={-8} max={7} value={v} set={setV}/>
    </div>
    <div className="mini-grid">
      <div className="mini-clock" aria-label={'起点 '+add+'，终点 '+value}>
        {Array.from({length:16},(_,i)=>{
          const angle=i*Math.PI/8,at=(r:number)=>({left:50+Math.sin(angle)*r+'%',top:50-Math.cos(angle)*r+'%'});
          return <div key={i}>
            <span className={i===end?'clock-end':(add&15)===i?'clock-start':''} style={at(34)}>{i}</span>
            <small style={at(46)}>{i<8?i:i-16}</small>
          </div>;
        })}
        <b>{binary(end,4)}<small>补码读作 {value}</small></b>
      </div>
      <table className="mini-table">
        <thead><tr><th>对步数 {v} 编码</th><th>4 位结果</th></tr></thead>
        <tbody>
          <tr><td>原码</td><td>{v===-8?'超出范围':binary((v<0?8:0)+mag,4)}</td></tr>
          <tr><td>反码</td><td>{v===-8?'超出范围':binary(v<0?15-mag:mag,4)}</td></tr>
          <tr className="mini-on"><td>补码</td><td>{binary(code,4)}</td></tr>
          <tr><td>移码（偏置 8）</td><td>{binary(v+8,4)}</td></tr>
        </tbody>
      </table>
    </div>
    <Flow steps={[
      ['① 编号加法',(add&15)+' + '+code,'负数按模 16 取编号'],
      ['② 只取低四位',binary(end,4),'钟面第 '+end+' 格'],
      ['③ 补码读数',value,end>=8?end+' − 16':'最高位为 0'],
    ]}/>
    <Explain>数学结果为 {add+v}。{value===add+v?'结果在 −8 到 7 之间。':'已超出四位补码范围，发生有符号溢出。'}{v===-8?'三位数值位放不下 8，原码和反码都表示不了 −8。':'试把移动步数拨到 −8，留意编码表的变化。'}</Explain>
  </>;
}

export function Promote() {
  const [a,setA]=useState(-1);
  const [b,setB]=useState(1);
  const [kind,setKind]=useState(1);
  const [byte,setByte]=useState(250);
  const [add,setAdd]=useState(10);
  const x=kind===1?a>>>0:a;
  return <>
    <h3>运算前先统一类型，写回时再看容器</h3>
    <p>这里 int 和 unsigned int 为 32 位，unsigned char 为 8 位。切换右边操作数的类型，看看什么时候负数会被解释成很大的正数。</p>
    <Choice label="右侧变量的类型" items={['int','unsigned int','unsigned char']} selected={kind} set={setKind}/>
    <div className="mini-sliders"><Slider label="左侧 int" min={-8} max={8} value={a} set={setA}/>
      <Slider label="右侧值" max={255} value={b} set={setB}/></div>
    <Flow steps={[
      ['① 整数提升',kind===1?'int 与 unsigned int':'两个 int',kind===2?'int 能表示 0 到 255':'两边都不需要提升'],
      ['② 共同类型',kind===1?'unsigned int':'int',x===a?'两个值都保持不变':'左侧数按模 2³² 转换'],
      ['③ 小于关系',x+' < '+b,x<b?'真 · 表达式的值为 1':'假 · 表达式的值为 0'],
    ]}/>
    <div className="mini-sliders"><Slider label="第一个 unsigned char" max={255} value={byte} set={setByte}/>
      <Slider label="第二个 unsigned char" max={255} value={add} set={setAdd}/></div>
    <Explain>再看加法。两个 unsigned char 都先提升为 int，{byte} + {add} = <b>{byte+add}</b>。赋值给 8 位 unsigned char 时才按模 256 转换，最终存入 <b>{(byte+add)&255}</b>。</Explain>
  </>;
}

const chars = ['大','中','国','汉','字'];
const positions = [[20,83],[54,48],[25,90],[26,26],[55,54]];
export function Character() {
  const [idx,setIdx]=useState(0),[font,setFont]=useState(0),[width,setWidth]=useState(1);
  const pair=positions[idx];
  const map=(extra:number)=>pair.map(v=>hex(v+extra)).join(' ');
  const dots=[12,16,24,32][width];
  return <>
    <h3>两个编号分别变换，一个字可以有很多种写法</h3>
    <p>这里沿用课本里的 GB 2312 编码约定。选一个字，观察区号与位号的两条计算路径。换字体时再看一遍这两个编号。</p>
    <Choice label="所选汉字" items={chars} selected={idx} set={setIdx}/>
    <div className="mini-grid mini-char">
      <div className="mini-glyph" style={{fontFamily:['serif','sans-serif','KaiTi, STKaiti, cursive'][font]}}>{chars[idx]}</div>
      <div>
        <Choice label="字体" items={['衬线','无衬线','楷体']} selected={font} set={setFont}/>
        <Choice label="点阵边长" items={['12','16','24','32']} selected={width} set={setWidth}/>
        <small>实际轮廓取决于本机字体。点阵按每点 1 位、连续紧密存储计算，{dots} × {dots} ÷ 8 = {dots*dots/8} B。</small>
      </div>
    </div>
    <Tiles plain name="区位编号" values={pair.map((v,i)=><><small>{i?'位号':'区号'}</small>{v} → {hex(v)}</>)}/>
    <Flow steps={[
      ['① 区位编号',map(0),'分别换成十六进制'],
      ['② 国标码',map(0x20),'分别加 20H'],
      ['③ 双字节机内码',map(0xa0),'分别再加 80H'],
    ]}/>
    <Explain>机内码只用了两个字节。每个字的点阵另由字库提供。要从 {map(0xa0)} 还原区位，分别减 A0H，再按十进制读出第 {pair[0]} 区第 {pair[1]} 位。换成 UTF-8 时须改用相应的编码规则。</Explain>
  </>;
}

export function Rounding() {
  const [add,setAdd]=useState(4);
  const [size,setSize]=useState(1);
  const [mode,setMode]=useState(0);
  const exact=6+add/4;
  const step=4/2**size;
  const left=Math.floor(exact/step)*step;
  const right=left+step;
  const diff=exact-left;
  const tie=diff===step/2;
  const up=mode===0?diff>step/2 || tie && (left/step)%2===1:mode===1&&diff>0;
  const rounded=up?right:left;
  const fmt=(value:number)=>value===8?'1.'+'0'.repeat(size)+'₂ × 2³':'1.'+binary((value-4)/step,size)+'₂ × 2²';
  return <>
    <h3>二进制有效数只能保留一位小数时，7 为什么会舍入成 8？</h3>
    <p>用简化的二进制浮点模型看正数加法。6 写作 1.10₂ × 2²。另一个数也改写成乘 2² 的形式。先精确相加，最后再舍入。</p>
    <Slider label="另一个加数" value={add} max={7} set={setAdd} format={n=>String(n/4)}/>
    <Choice label="小数点后保留" items={['1 位','2 位','3 位','4 位']} selected={size-1} set={i=>setSize(i+1)}/>
    <Choice label="舍入规则" items={['最近，平分时取偶','向正无穷','向负无穷','向零']} selected={mode} set={setMode}/>
    <Flow steps={[
      ['① 对阶后相加','1.1000 + 0.'+binary(add,4),'两项都乘 2²'],
      ['② 精确结果','1.'+binary(8+add,4)+'₂ × 2²','十进制 '+exact],
      ['③ 保留 '+size+' 位小数',fmt(rounded),'十进制 '+rounded],
    ]}/>
    <Tiles plain name="上下相邻的刻度" active={[Number(up)]}
      values={[left,right].map(v=><><small>{v}　距离 {Math.abs(v-exact)}</small>{fmt(v)}</>)}/>
    <Explain>{diff===0?'和正好落在刻度上，不需要改变。':mode===0 ? tie?'恰在两个刻度正中间。保留部分的二进制末位为 0 的那个是偶数。':'选择离精确值最近的刻度。':
      mode===1?'正数往更大方向取。':'对这里的正数，向零与向负无穷都会取较小刻度。'}{rounded===8?'进位产生 10.0₂ × 2²，重新规格化为 1.0₂ × 2³。':''}</Explain>
  </>;
}

export function ShiftCount() {
  const [n,setN]=useState(33);
  const [v,setV]=useState(3);
  const [op,setOp]=useState(0);
  const count=n&31,raw=v>>>0;
  const result=[raw<<count,raw>>>count,raw>>count][op]>>>0;
  return <>
    <h3>CL 中写了 33，32 位移位器会拿几位？</h3>
    <p>设目的操作数为 32 位 EAX。下方按 x86 的 SHL、SHR、SAR 指令演示。调到 31、32 和 33，观察哪几位控制实际次数。</p>
    <Choice label="指令" items={['SHL 左移','SHR 逻辑右移','SAR 算术右移']} selected={op} set={setOp}/>
    <Choice label="EAX 补码值" items={['−7','−1','1','3']} selected={[-7,-1,1,3].indexOf(v)} set={i=>setV([-7,-1,1,3][i])}/>
    <Slider label="CL" max={255} value={n} set={setN}/>
    <Bits label="CL 的八位" value={n} high={7} flip={i=>setN(n^(1<<i))}/>
    <Flow steps={[
      ['① 次数',binary(n,8).slice(0,3)+' | '+binary(count,5),'只保留低五位，实际移 '+count+' 位'],
      ['② 原数',hex(raw,8),'最高位为 '+bit(raw,31)],
      ['③ 写回',hex(result,8),'按补码读作 '+(result|0)],
    ]}/>
    <Explain>实际次数为 {n} &amp; 31 = {count}。{!count?'次数为零，操作数和标志都不变。':op===2?'左端补旧的符号位。':op===1?'左端补零。':'右端补零。'}这里描述的是机器指令，C 表达式的移位次数超出类型宽度时不能用这条规则推断结果。</Explain>
  </>;
}
