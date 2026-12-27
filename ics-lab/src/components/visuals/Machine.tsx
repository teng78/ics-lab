import { useState } from 'react';
import { Choice, Explain, Flow, Slider, Tiles, hex } from './Parts';

export function Instruction() {
  const [take,setTake]=useState(0);
  const [phase,setPhase]=useState(0);
  const stages=[
    ['0100H','尚未取指','41','PC 指出下一次取指地址，内存里存放的是指令编码。'],
    ['0100H','读入 3 B 指令','41','在这个教学模型里，一次取回整条指令，先把指令与其地址分清。'],
    ['0100H','寄存器加一','41','控制器根据译码结果，选中保存 41 的寄存器，安排加法和写回。'],
    ['0100H','寄存器加一','42','数据通路得到 41 + 1，把 42 写回。程序计数器还要单独更新。'],
    ['0103H','上一条完成','42','顺序后继为 0100H + 3。这里的 3 由第一条的指令长度决定。'],
    ['0103H','读入 2 B 分支','42','这一条的两个候选位置是顺序后继 0105H 和分支目标 0120H。'],
    [take?'0120H':'0105H','分支完成','42',take?'分支条件为真，目标 0120H 成为下一次取指地址。':'分支条件为假，顺序后继 0105H 成为下一次取指地址。'],
  ];
  const [pc,ir,register,why]=stages[phase];
  return <>
    <h3>让书签在两条指令之间移动</h3>
    <p>这台教学机把更新 PC 的动作放在每条指令最后。第一条长 3 B，给数据寄存器加一。第二条长 2 B，检查一个独立的输入条件。</p>
    <Choice label="分支条件" items={['不成立','成立']} selected={take} set={setTake}/>
    <Tiles name="指令区" plain values={['0100H','0103H','0105H','0120H'].map((s,i)=>
      <><small>{s}</small>{['寄存器加一','条件分支','顺序后继','跳转目标'][i]}</>)} active={[['0100H','0103H','0105H','0120H'].indexOf(pc)]}/>
    <Slider label="观察时刻" value={phase} max={6} set={setPhase} format={n=>['就绪','取指','译码','写回','更新 PC','读分支','选后继'][n]}/>
    <Flow steps={[['PC · 书签',pc,phase===0?'等待从这里取指':'指令位置'],['IR · 内容',ir,'指令的语义'],['数据寄存器',register,'十进制数值']]}/>
    <div className="mini-options"><button type="button" disabled={!phase} onClick={()=>setPhase(phase-1)}>退一步</button>
      <button type="button" className="mini-action" onClick={()=>setPhase((phase+1)%7)}>{phase===6?'回到取指前':'执行一步'}</button></div>
    <Explain>{why}</Explain>
  </>;
}

export function Address() {
  const [index,setIndex]=useState(3);
  const [offset,setOffset]=useState(8);
  const [v,setV]=useState(42);
  const [op,setOp]=useState(0);
  const cell = index + offset/4;
  const address = 0x1000 + cell*4;
  const memory = [17,28,39,54,68,42,51,24].map((val,i)=>i===5?v:val);
  return <>
    <h3>沿着同一条地址表达式，LEA 走到哪里停？</h3>
    <p>设 EBX = 1000H，比例因子为 4。下方每一格是一个 4 B 整数，格子上方是它所在的地址。用滑块单独改变 1014H 的内容，观察地址和数值能否分别改变。</p>
    <div className="mini-sliders">
      <Slider label="下标 ECX" max={5} value={index} set={setIndex}/>
      <Slider label="位移（字节）" max={8} step={4} value={offset} set={setOffset}/>
    </div>
    <Tiles name="连续的 4 B 整数" plain values={memory.map((val,i)=><><small>{hex(0x1000+i*4)}</small>{val}</>)} active={[cell]}/>
    <Slider label="改写 1014H 处的整数" value={v} max={99} set={setV}/>
    <Choice label="执行" items={['LEA 计算地址','MOV 读取内容']} selected={op} set={setOp}/>
    <Flow steps={[
      ['① 基址加变址','1000H + '+index+' × 4','每个元素 4 B'],
      ['② 再加位移',hex(address),'多走 '+offset+' B'],
      ['③ 写入 EAX',op?memory[cell]:hex(address),op?'读取选中格的十进制整数':'保留格子的地址'],
    ]}/>
    <Explain><code>{op?'movl':'leal'} {offset}(%ebx,%ecx,4), %eax</code>。{cell===5 ? op ?
      '此处读取的就是 1014H 的内容，拖动改写滑块会改变结果。' :
      '拖动改写滑块只改变内存内容，LEA 算出的地址不会变。' :
      '当前选中的是另一个位置。只改 1014H 处的数，不会让这里的地址或内容改变。'}</Explain>
  </>;
}

export function Stack() {
  const [step,setStep]=useState(2);
  const slots=['实参 7','返回地址','旧 EBP','为局部值留位','为局部值留位'];
  const top=[0,1,2,4,2,1,0][step];
  const fixed=step>=2 && step<=4;
  const pointer=0x1000-top*4;
  return <>
    <h3>实参没动，为什么相对 ESP 的偏移变了？</h3>
    <p>按 IA-32 常见的帧指针序言与近调用演算，每格 4 B。高地址在上，栈向低地址增长。固定观察存放实参的 1000H。</p>
    <Slider label="调用时刻" max={6} value={step} set={setStep} format={n=>['调用前','近 call','建立 EBP','留 8 B','收局部空间','弹出 EBP','近 ret'][n]}/>
    <table className="mini-table"><thead><tr><th>地址</th><th>本次调用占用</th><th>指针</th><th>相对 ESP</th></tr></thead>
      <tbody>{slots.map((name,i)=><tr key={i} className={i===0?'mini-on':''}>
        <td>{hex(0x1000-i*4,4)}</td><td>{i<=top?name:'—'}</td>
        <td>{[i===top && 'ESP', fixed && i===2 && 'EBP'].filter(Boolean).join(' · ') || '—'}</td>
        <td>{i<=top?'+'+4*(top-i)+' B':'—'}</td>
      </tr>)}</tbody>
    </table>
    <Flow steps={[
      ['ESP 当前值',hex(pointer,4),'栈顶指向在用空间的低端'],
      ['用 ESP 找参数','ESP + ' + 4*top,hex(pointer,4)+' + '+4*top+' B'],
      ['同一位置','1000H',fixed?'也可以写 EBP + 8':'本次的 EBP 未建立或已恢复'],
    ]}/>
    <Explain>{['栈顶正好是参数。','返回地址入栈，原参数相对栈顶多出 4 B。','保存旧 EBP 后，栈上有两格夹在参数的起点和当前 ESP 之间。','ESP 又减 8，参数位置仍为 1000H。此时 EBP 没动。','把 ESP 恢复到 EBP，局部空间不再使用。','旧 EBP 已恢复，栈顶是返回地址。','ret 取走返回地址。按本例的调用者清理约定，实参还留在栈顶。'][step]}</Explain>
  </>;
}

export function Layout() {
  const [order,setOrder]=useState(0);
  const [mode,setMode]=useState(0);
  const widths = [[1,4,1],[4,1,1],[1,1,4]][order];
  const bytes: string[]=[];
  const starts: number[]=[];
  const packed=mode===1;
  let char=0;
  for (const w of widths) {
    while (!packed && bytes.length % w) bytes.push('内空');
    starts.push(bytes.length);
    const label=w===4?'int':++char===1?'a':'b';
    for(let i=0;i<w;i++) bytes.push(label);
  }
  while(!packed && bytes.length%4) bytes.push('尾空');
  const padding=(s:string)=>s.endsWith('空');
  return <>
    <h3>把三个成员重新排队，看看空格去哪了</h3>
    <p>a、b 各占 1 B。int 占 4 B，常规布局要求 4 B 对齐。每格 1 B，斜线表示填充。试着先改顺序，再切换成紧凑布局。</p>
    <Choice label="声明顺序" items={['a · int · b','int · a · b','a · b · int']} selected={order} set={setOrder}/>
    <Choice label="对齐规则" items={['常规对齐','按 1 B 紧凑排列']} selected={mode} set={setMode}/>
    <Tiles name="结构体布局" values={bytes} active={bytes.flatMap((v,i)=>v==='int'?[i]:[])}
      muted={bytes.flatMap((v,i)=>padding(v)?[i]:[])}/>
    <Flow steps={[
      ['各成员起点',starts.join(' / '),'按上方声明顺序，单位 B'],
      ['整个结构体',bytes.length+' B','有效 6 B，填充 '+(bytes.length-6)+' B'],
      ['数组第 2 项的起点',hex(0x1000+bytes.length),'首项地址 1000H + 整体大小'],
    ]}/>
    <Explain>{packed?'紧凑布局节省空间，却可能使 int 落在不对齐的位置。数组中还要看各项的步长。':
      '仅按字段本身加起来总是 6 B。改变顺序会改变每个成员之前的填充，末尾仍要补到 4 B 的整数倍。'}</Explain>
  </>;
}

export function Relocate() {
  const [target,setTarget]=useState(0x1020);
  const [delta,setDelta]=useState(0);
  const shift=delta*0x1000;
  const p=0x1001 + shift;
  const s=target + shift;
  const next=p+4;
  const disp = s-next;
  const bytes=Array.from({length:4},(_,i)=>hex((disp>>>(i*8))&255).slice(0,-1));
  return <>
    <h3>四字节位移，为什么要先减 4？</h3>
    <p>这里是一条 IA-32 的 E8 近调用。拖动目标到指令前后，再把整段代码一起搬走。观察 PC 相对距离能否保持不变。</p>
    <Slider label="目标在原布局中的地址" min={0xf80} max={0x1080} value={target} set={setTarget} format={v=>hex(v,4)}/>
    <Choice label="一起平移" items={['原位置','加 1000H','加 2000H']} selected={delta} set={setDelta}/>
    <Tiles name="指令的小端编码" plain values={['E8',...bytes].map((v,i)=>
      <><small>{hex(p-1+i)}</small>{v}<small>{['操作码','P · 位移低字节','位移','位移','位移高字节'][i]}</small></>)} active={[1,2,3,4]}/>
    <Flow steps={[
      ['字段开始位置 P',hex(p),'操作码之后的第一格'],
      ['执行时的基准',hex(next),'四格位移之后，P + 4'],
      ['写回的位移', (disp<0?'−':'')+hex(Math.abs(disp)),hex(s,4)+' − '+hex(next)],
    ]}/>
    <Explain>链接器写入 S + A − P，A = −4。处理器从 {hex(next)} 起跳，{disp<0?'减去':'加上'} {hex(Math.abs(disp))} 到达 {hex(s,4)}。{s>=p && s<next?'此时数值落在位移字段里，只用来观察差值。':'上面蓝色四格按小端排列。'}</Explain>
  </>;
}
