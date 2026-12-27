import { useState } from 'react';
import { Choice, Explain, Flow, Slider, Tiles, binary, hex } from './Parts';

export function Bus() {
  const [start,setStart]=useState(4);
  const [width,setWidth]=useState(2);
  const length=2**width;
  const stop=start+length-1;
  const values=Array.from({length:16},(_,i)=>hex(0x1230+i));
  return <>
    <h3>一次最多 8 B，为什么读 4 B 也可能要两趟？</h3>
    <p>每个小格代表一个字节地址，每次只能取得完整的一排 8 B。拖动起点，蓝格标出这次要的全部字节。</p>
    <Choice label="访问长度" items={['1 B','2 B','4 B','8 B']} selected={width} set={setWidth}/>
    <Slider label="首字节地址" max={7} value={start} set={setStart} format={n=>hex(0x1230+n)}/>
    {[0,1].map(i=><Tiles name={'第 '+(i+1)+' 排地址'} plain key={i}
      values={values.slice(i*8, i*8+8)} active={values.slice(0,8).flatMap((_,j)=>j+8*i>=start&&j+8*i<=stop?[j]:[])}/>)}
    <Flow steps={[
      ['起点所在排',hex(0x1230),hex(0x1230+start)+' ÷ 8 余 '+start],
      ['末字节',hex(0x1230+stop),hex(0x1230+start)+' + '+(length-1)+' B'],
      ['需要传送',stop>=8?'两排':'一排',stop>=8?'跨越 1238H':'末字节不超过 1237H'],
    ]}/>
    <Explain>MAR 报出地址，数据经 MDR 交接。在此模型中，{start} B 的排内起点偏移加上 {length} B 的长度{stop>=8?'超过':'没有超过'} 8 B。实际处理器还要看具体的访问和缓存机制。</Explain>
  </>;
}

export function Expand() {
  const [height,setHeight]=useState(2);
  const [width,setWidth]=useState(1);
  const [value,setValue]=useState(0x9123);
  const count=2**height;
  const across=2**width;
  const n=value%(count*16384);
  const row=n>>14;
  const inside=n&0x3fff;
  const max=count*16384-1;
  return <>
    <h3>把 16K × 4 位芯片拼成一面抽屉墙</h3>
    <p>先向右排宽，再向下加组。每个小格是一片芯片。这里按模块的字编号，每个地址对应一整组同时给出的位，只有 8 位宽时才与字节编号相同。</p>
    <Choice label="可选位置" items={['16K','32K','64K']} selected={height} set={setHeight}/>
    <Choice label="每个位置" items={['4 位','8 位','16 位']} selected={width} set={setWidth}/>
    <Slider label="模块内编号" value={n} max={max} set={setValue} format={v=>hex(v,4)}/>
    {Array.from({length:count},(_,i)=><Tiles key={i} name={'芯片组 '+i} plain
      values={Array.from({length:across},(_,j)=><><small>第 {i} 组 · 芯片 {j}</small>
        位 {4*j+3}～{4*j}<small>{i===row?'选中 '+hex(inside,4):'未选中'}</small></>)}
      active={i===row?Array.from({length:across},(_,j)=>j):[]}/>)}
    <Flow steps={[
      ['共需芯片',count*across+' 片',count+' 组 × 每组 '+across+' 片'],
      ['高 '+height+' 位选组',height?binary(row,height):'仅一组','选中第 '+row+' 组'],
      ['低 14 位选位置',hex(inside,4),'同组芯片共用片内地址'],
    ]}/>
    <Explain>编号 {hex(n,4)} = {row} × 4000H + {hex(inside,4)}。每片提供 4 位，这一次有 {across} 片共同提供 {across*4} 位。</Explain>
  </>;
}

export function Locality() {
  const [order,setOrder]=useState(0);
  const [capacity,setCapacity]=useState(0);
  const [step,setStep]=useState(5);
  const count=2**capacity;
  const history:number[]=[];
  const events=Array.from({length:16},(_,i)=>{
    const row=order?i%4:i>>2;
    const col=order?i>>2:i%4;
    const prior=history.indexOf(row);
    const evicted=prior<0&&history.length===count?history.at(-1):undefined;
    if(prior>=0) history.splice(prior,1);
    history.unshift(row);
    history.splice(count);
    return {row,col,hit:prior>=0,evicted,lines:[...history]};
  });
  const curr=events[step-1];
  const misses=events.slice(0,step).filter(x=>!x.hit).length;
  return <>
    <h3>16 个数一个都没少读，缺失次数为什么能差四倍？</h3>
    <p>二维 int 数组按行存放，起点对齐，每行 4 个数恰好装满一个 16 B 块。Cache 全相联、初始为空，按 LRU 替换。切换遍历方向，或把滑块拖到第 16 步比较总数。</p>
    <Choice label="遍历方向" items={['按行读','按列读']} selected={order} set={setOrder}/>
    <Choice label="Cache 容量" items={['1 块','2 块','4 块']} selected={capacity} set={setCapacity}/>
    <Slider label="已读取" min={1} max={16} value={step} set={setStep} format={v=>v+' / 16'}/>
    <div className="mini-grid">
      <table className="mini-table"><thead><tr>{[0,1,2,3].map(c=><th key={c}>列 {c}</th>)}</tr></thead>
        <tbody>{[0,1,2,3].map(r=><tr key={r}>{[0,1,2,3].map(c=>{
          const when=events.findIndex(e=>e.row===r&&e.col===c)+1;
          return <td key={c} className={when===step?'is-here':when<step?'is-done':''}>{when===step?'当前':when<step?'✓ ':'待 '}{' '+when}</td>;
        })}</tr>)}</tbody>
      </table>
      <div><b>Cache 里的块</b><div className="mini-hint">从左到右依次是最近到最久使用</div>
        <Tiles name="当前 LRU 顺序" plain values={Array.from({length:count},(_,i)=>curr.lines[i]===undefined?'空':'行 '+curr.lines[i])} active={[0]}/>
        <b>命中 {step-misses} 次　缺失 {misses} 次</b>
        <div className="mini-hint">完整走完 16 步会缺失 {events.filter(e=>!e.hit).length} 次</div>
      </div>
    </div>
    <Explain>读取 a[{curr.row}][{curr.col}]，偏移 {(curr.row*4+curr.col)*4} B。{curr.hit?'这一行刚才还在 Cache，直接命中。':
      curr.evicted===undefined?'该行还没有装入，用一个空位装入整行。':'未命中，换出第 '+curr.evicted+' 行，装入第 '+curr.row+' 行。'}</Explain>
  </>;
}

export function Replacement() {
  const [path,setPath]=useState(0);
  const [step,setStep]=useState(4);
  const trace=['ABACA','ABACB','ABCABC','ABBAAC'][path];
  function run(lru:boolean) {
    const queue:string[]=[];
    let hits=0;
    return Array.from(trace.slice(0,Math.min(step,trace.length)), x=>{
      const index=queue.indexOf(x);
      let event='';
      if(index>=0) {
        hits++;
        event='命中 '+x;
        if(lru) {queue.splice(index,1);queue.push(x);}
      } else {
        event=queue.length===2?'淘汰 '+queue.shift():'填入 '+x;
        queue.push(x);
      }
      return {queue:queue.join(' → '), hits, event};
    });
  }
  const fifo=run(false),lru=run(true);
  return <>
    <h3>同一串访问，让 FIFO 和 LRU 各自选人离开</h3>
    <p>两路空组，A、B、C 都只进这一组。箭头左端是下一次满组时先被换走的块。点访问序列中的字母查看当时状态。</p>
    <Choice label="访问序列" items={['ABACA','ABACB','ABCABC','ABBAAC']} selected={path} set={i=>{setPath(i);setStep(4);}}/>
    <Choice label="执行到" items={Array.from(trace,(c,i)=> (i+1)+' · '+c)} selected={step-1} set={i=>setStep(i+1)}/>
    <table className="mini-table"><thead><tr><th>读入</th><th>FIFO</th><th>动作</th><th>LRU</th><th>动作</th></tr></thead>
      <tbody>{fifo.map((f,i)=><tr key={i} className={i===step-1?'mini-on':''}><td>{trace[i]}</td><td>{f.queue}</td><td>{f.event}</td><td>{lru[i].queue}</td><td>{lru[i].event}</td></tr>)}</tbody>
    </table>
    <Explain>目前 FIFO 命中 {fifo[step-1].hits} 次，LRU 命中 {lru[step-1].hits} 次。{fifo[step-1].queue!==lru[step-1].queue?
      '两边次序已不同。FIFO 保留进入次序，LRU 把刚刚命中的块移到右边。':'两边暂时排成同样的顺序。只有命中一个较早进入的块时，才容易看出规则差别。'}</Explain>
  </>;
}
