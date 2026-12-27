import { useState } from 'react';
import { Choice, Explain, Flow, Slider, Tiles, hex } from './Parts';

export function ReturnPoint() {
  const [event,setEvent]=useState(0);
  const [len,setLen]=useState(3);
  const [step,setStep]=useState(1);
  const [page,setPage]=useState(9);
  const issue=0x1000;
  const after=issue+len;
  const events=[
    {at:'访问合法但未驻留的页',trigger:'当前读指令未完成',pc:issue,service:'补好页映射',why:'数据还没取到。恢复原来的指令位置，重试这一次访问。'},
    {at:'主动执行 INT 80H',trigger:'已提交系统调用',pc:0x1002,service:'处理请求',why:'本例的两字节 INT 指令已发出请求。按普通成功返回路径，下一条从 1002H 继续。'},
    {at:'设备完成通知',trigger:'本条顺序指令已完成',pc:after,service:'服务设备',why:'本条指令已经完成，在指令边界接受中断。普通返回从原先的后继位置继续。'},
    {at:'严重终止类异常',trigger:'执行已无法可靠恢复',pc:null,service:'报告严重故障',why:'这种情况不能假定仍有可用的精确断点，也不能把原指令机械地重做一次。'},
  ];
  const e=events[event];
  return <>
    <h3>把书签放回原指令，还是下一条？</h3>
    <p>用平坦分段的 IA-32 模型观察 1000H 处的指令。选择事件，再看进入处理程序前后分别留下了什么。这里假设可以恢复的情况都已得到正常处理。</p>
    <Choice label="事件" items={['缺页故障','主动陷入','设备中断','终止']} selected={event} set={setEvent}/>
    {event===0 && <Slider label="读数据的线性地址" min={8} max={15} value={page} set={setPage} format={v=>hex(v*4096)}/>}
    {event===2 && <Slider label="当前指令字节数" min={1} max={7} value={len} set={setLen}/>}
    <Choice label="观察时刻" items={['事件触发','进入处理程序','处理之后']} selected={step} set={setStep}/>
    <Flow steps={[
      ['触发位置',hex(issue),e.at],
      ['保存的返回位置',step===0?'尚未保存':e.pc?hex(e.pc):'不保证可恢复',e.trigger],
      [event===0?'CR2 · 出问题的地址':'处理动作',step===0?'等待响应':event===0?hex(page*4096):e.service,event===0?'记录数据地址，与指令地址分开':'取决于事件的性质'],
    ]}/>
    <Explain>{step===0?'先想一想，原来的指令已经完成了吗？换到「进入处理程序」核对保存的断点。':step===1?
      e.service+'。'+(e.pc?'处理成功后可恢复到 '+hex(e.pc)+'。':'此处不能假定正常返回。'):e.why}</Explain>
  </>;
}

export function CopyOnWrite() {
  const [step,setStep]=useState(1);
  const [update,setUpdate]=useState(9);
  const [who,setWho]=useState(1);
  const split=step>=3;
  const values=[0,1].map(i=>step===4&&who===i?update:7);
  return <>
    <h3>父子看到相同地址，改一份会影响另一份吗？</h3>
    <p>跟踪一个初始为 7 的私有变量。假设父子都存活，fork 后两边暂时共享页框 5，第一次写入时为写入方复制到页框 9。每页 4 KiB。</p>
    <Choice label="谁来写" items={['父进程','子进程']} selected={who} set={setWho}/>
    <Slider label="写入值" max={20} value={update} set={setUpdate}/>
    <Choice label="执行到" items={['创建前','fork 成功','尝试写入','内核分离','重试写入']} selected={step} set={setStep}/>
    <table className="mini-table"><thead><tr><th>进程</th><th>虚拟地址</th><th>物理页框</th><th>页表写权限</th><th>读到的值</th></tr></thead>
      <tbody>{['父','子'].map((name,i)=>i===1&&!step?null:<tr key={name} className={who===i&&step>=2?'mini-on':''}>
        <td>{name}</td><td>1234H</td><td>{split&&i===who?9:5}</td>
        <td>{step===0||split&&i===who?'可写':step===2&&i===who?'只读 · 触发缺页':'只读'}</td><td>{values[i]}</td></tr>)}</tbody>
    </table>
    <Tiles name="两个数据副本" plain active={split?[1]:[0]} values={[
      <><small>页框 5 · 5234H</small>7</>, <><small>页框 9 · 9234H</small>{split?values[who]:'尚未使用'}</>,
    ]}/>
    <Explain>{['这里还只有父进程，私有页允许写。','父子表项引用同一页框，暂时都设为只读。合法的私有写入由写时复制路径处理。',
      '页在主存，写入却因保护而触发页故障。原指令还没有写成。',
      '内核先复制原内容，再为写入方修改映射和权限，按要求同步旧翻译。此刻两份内容仍然都是 7。',
      '重试完成。写入方只改了分离后的页。另一方仍读到 7，即便两边看到的虚拟地址相同。'][step]}</Explain>
  </>;
}

export function Buffering() {
  const [mode,setMode]=useState(1);
  const [step,setStep]=useState(3);
  const chars=['A','B','↵','C','D','E','F','G','↵'];
  let buf:string[]=[];
  const batches:string[]=[];
  function flush() { if (buf.length) batches.push(buf.join('')); buf=[]; }
  for(const ch of chars.slice(0,step)) {
    buf.push(ch);
    if (mode===2 || buf.length===4 || (mode===1 && ch==='↵')) flush();
  }
  if (step===10) flush();
  return <>
    <h3>把字符送到输出流，何时才会成批交给内核？</h3>
    <p>一个容量为 4 B 的简化输出缓冲区。每步写入一个字节，↵ 表示换行。末步显式刷新。这里仅数交给下层的批次，真实库的系统调用次数还受实现和写入结果影响。</p>
    <Choice label="输出模式" items={['全缓冲','行缓冲','无缓冲']} selected={mode} set={setMode}/>
    <Slider label="进度" max={10} value={step} set={setStep} format={n=>n===10?'显式刷新':'已写 '+n+' B'}/>
    <Tiles name="已写入的字符" plain values={chars} active={chars.flatMap((_,i)=>i<step?[i]:[])}/>
    <Flow steps={[
      ['① 程序发出',Math.min(step,9)+' B','每个字符一次调用'],
      ['② 流缓冲区',buf.join('')||'空',buf.length+' / 4 B 尚未交出'],
      ['③ 交给下层',batches.length+' 批',batches.length?batches.join(' · '):'尚未提交'],
    ]}/>
    <Explain>{step===10?'显式刷新把剩余内容交给下层，空缓冲区无需再交一次。':
      ['全缓冲在此模型中攒够四格才交付。换行也只占一格。','行缓冲遇到换行或攒满四格就交付。注意第 3 个字节发生了什么。','无缓冲直接交出这一次写入的字符。'][mode]} 到达内核还不能说明已经写入磁盘或显示完成。</Explain>
  </>;
}

export function FileRead() {
  const [size,setSize]=useState(4);
  const [step,setStep]=useState(3);
  const attempts=Math.ceil(10/size)+1;
  const done=Math.min(10,step*size);
  const start=Math.min(10,(step-1)*size);
  const n=done-start;
  return <>
    <h3>短读与 EOF，哪一次才返回 0？</h3>
    <p>普通文件固定为 10 B，从位置 0 开始。每次都请求相同字节数，只有文件末尾可能不足。把一次请求的字节数调大，观察返回值和下一次起点。</p>
    <Slider label="每次请求" min={1} max={10} value={size} set={v=>{setSize(v);setStep(1);}} format={n=>n+' B'}/>
    <Slider label="第几次读取" min={1} max={attempts} value={step} set={setStep}/>
    <Tiles name="文件中的字节" values={Array.from('ABCDEFGHIJ')} active={Array.from({length:n},(_,i)=>start+i)}
      muted={Array.from({length:start},(_,i)=>i)}/>
    <Flow steps={[
      ['开始位置',start,'文件末尾为 10'],
      ['实际返回',n+' B',n===0?'到达 EOF':n<size?'本次短读':'满足请求'],
      ['下次位置',done,start+' + '+ n],
    ]}/>
    <Explain>{n===0?'这次仍请求正数字节，已经没有数据，read 返回 0。':
      n<size?'读到的这几字节仍然有效。再发一次正长度读取，才会得到 0。':'本次拿到了完整的一批。若想判断下一次能否继续取到数据，还要再读。'}</Explain>
  </>;
}
