import { useState } from 'react';
import { Choice, Explain, Flow, Slider, Tiles, binary, hex } from './Parts';

export function MemoryBus() {
  const [i,setI]=useState(0),[mode,setMode]=useState(0);
  const [v,setV]=useState(0x41),[step,setStep]=useState(2);
  const bytes=[0x80,0x35,0x20,0x7a];
  const old=bytes[i], address=0x20+i;
  const data=mode===1?v:old;
  const changed=step===2 && mode===1;
  return <>
    <h3>CPU 送出的是货架号，还是货物？</h3>
    <p>看一台按字节编址、数据线宽 8 位的教学机。选好单元后，把阶段从左点到右。这里将总线握手等细节合并成三个动作。</p>
    <Choice label="访存操作" items={['读数据','写数据','取指令']} selected={mode} set={setMode}/>
    <Choice label="地址" items={bytes.map((_,i)=>hex(0x20+i))} selected={i} set={setI}/>
    {mode===1 && <Slider label="写入的新字节" max={255} value={v} set={setV} format={n=>hex(n)}/>}
    <Choice label="执行到" items={['① 选地址','② 发命令','③ 完成传送']} selected={step} set={setStep}/>
    <Tiles name="主存的四个单元" plain active={[i]} values={bytes.map((b,j)=>
      <><small>地址 {hex(0x20+j)}</small>{hex(changed&&i===j?v:b)}</>)}/>
    <Flow steps={[
      ['① 地址线',hex(address),(mode===2?'PC → ':'')+'MAR → 主存'],
      ['② 控制线',step===0?'待发出':mode===1?'写':'读',step===0?'地址已经选好':'控制器接收请求'],
      ['③ 数据线',step<2?'未完成':hex(data),mode===1?'MDR → 主存':mode===2?'主存 → MDR → IR':'主存 → MDR'],
    ]}/>
    <Explain>{step<2?'继续到第 ③ 步再看传送结果。':changed?'地址仍是 '+hex(address)+'，内容从 '+hex(old)+' 变为 '+hex(v)+'。':
      '本次从 '+hex(address)+' 取出 '+hex(old)+'。'+(mode===2?'接下来由指令译码器按指令格式解释这串位。':'CPU 不会自动把这个值再当作地址访问一次。')}每种选择都从同一张初始表重新演示。</Explain>
  </>;
}

export function Arguments() {
  const [mode,setMode]=useState(0);
  const [step,setStep]=useState(3);
  const [a,setA]=useState(3),[b,setB]=useState(8);
  const pointers=mode!==0, through=mode===2;
  const x=pointers?'&a':String(a),y=pointers?'&b':String(b);
  const p=through?'*p':pointers?'p':'x',q=through?'*q':pointers?'q':'y';
  const actions=['刚传入','t = '+p,p+' = '+q,q+' = t'];
  return <>
    <h3>换两张位置卡，还是换两个盒子里的东西？</h3>
    <p>C 的形参接收传入值的副本。选一种交换方法，按三条赋值的顺序移动，比较调用者的盒子和函数内的副本。</p>
    <Choice label="做法" items={['传入 a、b','交换 p、q','交换 *p、*q']} selected={mode} set={setMode}/>
    <div className="mini-sliders">
      <Slider label="原始 a" max={20} value={a} set={setA}/><Slider label="原始 b" max={20} value={b} set={setB}/>
    </div>
    <Choice label="执行到" items={actions} selected={step} set={setStep}/>
    <Tiles plain name="函数持有的副本" active={through||step<2?[]:[step-2]}
      values={[<><small>{pointers?'p':'x'} 的值</small>{!through && step>=2?y:x}</>,
        <><small>{pointers?'q':'y'} 的值</small>{!through && step===3?x:y}</>,
        <><small>临时变量 t</small>{step===0?'未赋值':through?a:x}</>]}/>
    <Tiles plain name="调用者的原对象" active={through && step>=2?[step-2]:[]}
      values={[<><small>a 的内容</small>{through && step>=2?b:a}</>,<><small>b 的内容</small>{through && step===3?a:b}</>]}/>
    <Explain>{through?'指针 p 始终指向 a，q 始终指向 b。赋值左边带 *，写的是原盒子。':
      pointers?'指针形参里装的是地址的副本。只交换 p、q，函数返回时这两张卡就撤走了，原盒子没动。':
        'x、y 各自有一份数值。这里改写的只有形参，a 和 b 仍保存原值。'}{step===2?'此时两个目标看起来一样，第一份旧值还在 t 里。':''}</Explain>
  </>;
}

export function Loop() {
  const [limit,setLimit]=useState(3);
  const [mode,setMode]=useState(0);
  const [phase,setPhase]=useState(100);
  const leftEarly=mode===2 && limit>1;
  const checks=leftEarly?2:limit+1;
  const current=Math.min(phase,checks);
  let bodies=0,updates=0,outputs=0;
  const rows=Array.from({length:checks},(_,i)=>{
    const enter=i<limit;
    const stop=i===1 && mode===2 && enter;
    const skip=i===1 && mode===1 && enter;
    if (i<current && enter) {
      bodies++; if (!stop) updates++; if(!stop && !skip) outputs++;
    }
    return <tr key={i} className={current===i+1?'mini-on':''}>
      <td>{i+1}</td><td>{i} &lt; {limit} · {enter?'真':'假'}</td>
      <td>{!enter?'退出':stop?'break':skip?'continue':'输出 '+i}</td>
      <td>{!enter || stop?'不再更新':'++i → '+(i+1)}</td>
    </tr>;
  });
  return <>
    <h3>执行三次循环体，一共要验几次票？</h3>
    <p>逐次走过 for (i = 0; i &lt; n; ++i)。每轮循环体先检查特殊情况，再输出 i。数字按源码求值过程计数，优化后的机器指令条数可能不同。</p>
    <Slider label="上限 n" value={limit} max={6} set={n=>{setLimit(n);setPhase(100);}}/>
    <Choice label="循环体开头" items={['正常执行','i 等于 1 时 continue','i 等于 1 时 break']} selected={mode} set={i=>{setMode(i);setPhase(100);}}/>
    <Slider label="走到第几次判断" value={current} min={1} max={checks} set={setPhase}/>
    <table className="mini-table">
      <thead><tr><th>判断序号</th><th>条件</th><th>执行什么</th><th>是否更新</th></tr></thead>
      <tbody>{rows.slice(0,current)}</tbody>
    </table>
    <Tiles plain name="累计次数" values={[current,bodies,outputs,updates].map((v,i)=>
      <><small>{['条件判断','进入循环体','实际输出','更新 i'][i]}</small>{v} 次</>)}/>
    <Explain>{current<checks?'还会回到条件判断。再走一步，留意 i 的新值。':leftEarly?'break 直接离开整个循环，跳过本轮更新，也不再做下一次判断。':
      '最后一次判断为假，没有再进入循环体。'+(mode===1 && limit>1?'continue 跳过这一次输出，仍要执行 ++i。':'')}</Explain>
  </>;
}

export function Interrupts() {
  const [arrival,setArrival]=useState(1);
  const [enable,setEnable]=useState(1);
  const [mask,setMask]=useState(0);
  const [hold,setHold]=useState(0);
  const winner=mask?'A':hold?'B':'A';
  const open=!!enable && !mask;
  const first=!arrival ? (enable?winner:'暂缓'):'A 正在服务';
  return <>
    <h3>同时举手时谁先，已经发言后谁能插进来？</h3>
    <p>用两个普通可屏蔽中断做教学模型。A、B 的请求都会保留，屏蔽字按 A、B 排列，1 表示屏蔽。处理期间假定控制器允许按当前屏蔽字决定是否嵌套，其他条件均满足。</p>
    <Choice label="到达情况" items={['A、B 同时请求','A 服务中，B 到达']} selected={arrival} set={setArrival}/>
    <Choice label="同时请求的响应顺序" items={['A 在前','B 在前']} selected={hold} set={setHold}/>
    <Choice label="CPU 普通中断开关" items={['IF = 0','IF = 1']} selected={enable} set={setEnable}/>
    <Choice label="屏蔽 B" items={['允许 B','屏蔽 B']} selected={mask} set={setMask}/>
    <Flow steps={[
      ['① 屏蔽字 A B',binary((arrival?2:0)+mask,2),arrival?'A 服务期间屏蔽自身':'A 可参加仲裁'],
      ['② 当前情况',first,!arrival?'先看能否响应，再做仲裁':'已经进入 A 的处理程序'],
      ['③ 结果',arrival?open?'A → B → A':'B 等待':enable?'先响应 '+winner:'两者都等待',arrival?open?'B 返回后恢复 A 的现场':'先完成 A，之后重新检查':'仅展示第一轮响应'],
    ]}/>
    <Explain>{!enable?'IF 关闭，普通可屏蔽中断暂时不能进入。NMI 不受这个普通开关控制。':
      mask?'虽然总开关已开，B 对应位为 1，当前仍进不来。':arrival?'改变同时到达的响应顺序，嵌套结果依然相同。本模型中能否嵌套取决于当前的开关与屏蔽条件。':
        '此时双方都能参加仲裁，才轮到响应优先级决定先后。'}</Explain>
  </>;
}

export function Transfer() {
  const [notify,setNotify]=useState(1);
  const [source,setSource]=useState(1);
  const [size,setSize]=useState(4);
  const [end,setEnd]=useState(2);
  const count=size*4;
  const steps=[
    ['① 准备',source?'驱动设置缓冲区和传送长度':'驱动准备接收数据','CPU'],
    ['② 设备就绪',source?'设备开始传输':notify?'整批就绪，发一次中断请求':'CPU 查询到整批就绪',source?'设备':notify?'设备 → CPU':'CPU'],
    ['③ 搬完 '+count+' B',source?'硬件搬完 '+size+' 个 4 B 数据单元':'CPU 从接口读 '+size+' 次，每次 4 B，再存入缓冲区',source?'DMA 硬件':'CPU'],
    ['④ 交给后续处理',source?notify?'收到完成中断，驱动确认结果':'CPU 查询到传输完成':'驱动确认本批已经搬完','CPU / 驱动'],
    ['⑤ 唤醒', '等待者进入就绪队列，何时运行还要看调度','操作系统'],
  ];
  return <>
    <h3>谁搬箱子，谁来通知？</h3>
    <p>假定输入接口可以一次备好整批数据。CPU 搬时每次读 4 B，DMA 路径只在完成时通知一次或更新一次状态。这里只比较角色与顺序，不把步骤数当成耗时。</p>
    <Choice label="搬运者" items={['CPU 读数据寄存器','DMA 硬件']} selected={source} set={setSource}/>
    <Choice label="通知方式" items={['轮询','中断']} selected={notify} set={setNotify}/>
    <div className="mini-sliders">
      <Slider label="数据长度" min={1} max={16} value={size} set={setSize} format={v=>v*4+' B'}/>
      <Slider label="执行到第几步" min={1} max={5} value={end+1} set={v=>setEnd(v-1)}/>
    </div>
    <table className="mini-table">
      <thead><tr><th style={{width:'26%'}}>阶段</th><th>发生什么</th><th style={{width:'20%'}}>谁在做</th></tr></thead>
      <tbody>{steps.map(([phase,what,who],i)=><tr key={i} className={i===end?'mini-on':''}><td>{phase}</td>
        <td>{i>end?'尚未发生':what}</td><td>{i>end?'—':who}</td></tr>)}</tbody>
    </table>
    <Explain>到这一步，CPU 为搬运负载直接读数据寄存器 <b>{source||end<2?0:size} 次</b>。{source?'DMA 负责数据搬运，驱动仍负责配置、必要的地址映射和一致性处理。':notify?'中断只能告诉 CPU 可以开始，数据仍需 CPU 搬。':'查询状态和搬运数据都要由 CPU 参与。'}{end===4?'被唤醒和已经得到 CPU 运行是两个时刻。':''}</Explain>
  </>;
}
