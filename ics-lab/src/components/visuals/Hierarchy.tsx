import { useState } from 'react';
import { Choice, Explain, Flow, Slider, Tiles, binary, hex } from './Parts';

export function WritePolicy() {
  const [count,setCount]=useState(3);
  const [step,setStep]=useState(0);
  const [start,setStart]=useState(0);
  const [allocate,setAllocate]=useState(0);
  const loaded=!start || !allocate;
  const evict=!!step && loaded;
  const flush=loaded && evict && count>0;
  const newest=10+count;
  const resident=loaded && !evict;
  const dirty=resident && count>0;
  return <>
    <h3>改三次草稿，档案室会收到几张更新单？</h3>
    <p>初始值 10，每次写入依次为 11、12、13……。这里假设下层请求逐笔完成，只数下层写操作，忽略取块读、合并与一致性流量。</p>
    <Choice label="第一次写之前" items={['行已命中且干净','行不在 Cache']} selected={start}
      set={i=>{setStart(i);if(i && !count)setCount(1);}}/>
    {!!start && <Choice label="写缺失时" items={['写分配','非写分配']} selected={allocate} set={setAllocate}/>}
    <Slider label="连续写入次数" min={start} value={count} set={setCount} max={6}/>
    <Choice label="观察时刻" items={['最后一次写完','访问冲突块后']} selected={step} set={setStep}/>
    <table className="mini-table">
      <thead><tr><th>策略</th><th>本行副本</th><th>本行脏位</th><th>下层的值</th><th>累计下层写</th></tr></thead>
      <tbody>
        <tr><td>通写</td><td>{resident?newest:'无'}</td><td>无需脏位</td><td>{newest}</td><td>{count} 次</td></tr>
        <tr className="mini-on"><td>回写</td><td>{resident?newest:'无'}</td><td>{resident?Number(dirty):'—'}</td>
          <td>{dirty?10:newest}</td><td>{loaded?Number(flush):count} 次</td></tr>
      </tbody>
    </table>
    <Explain>{!loaded?'连续写缺失都直接发向下层，没把这块装进来，所以之后也没有本行的脏副本可写回。':
      !count?'没有修改，替换干净行无需写回。':evict?'回写策略在替换时把最后版本一次写回。先前对同一位置的修改不必逐次送到下层。':
        '回写策略先把改动留在本行，脏位置 1。选「访问冲突块后」观察下层何时追上来。'}写分配决定缺失时是否取块，通写或回写决定命中时怎样更新下层。</Explain>
  </>;
}

export function CacheIndex() {
  const [cap,setCap]=useState(2);
  const [way,setWay]=useState(3);
  const [line,setLine]=useState(1);
  const [mode,setMode]=useState(1);
  const [off,setOff]=useState(0x180);
  const capacity=8<<cap, ways=1<<way, block=32<<line;
  const sets=capacity*1024/ways/block;
  const indexBits=Math.log2(sets), low=Math.log2(block);
  const extra=Math.max(0,indexBits+low-12);
  const virtual=mode===1 || mode===2;
  const virtualTag=mode>=2;
  const addresses=[0x4000+off,0x5000+off];
  const phys=0x9000+off;
  const idx=(a:number)=>Math.floor(a/block)%sets;
  const diff=virtual && idx(addresses[0])!==idx(addresses[1]);
  return <>
    <h3>翻译没结束，能不能先取出候选行？</h3>
    <p>页大小固定为 4 KiB。两条虚页都映射到物理页框 9，用它们读同一字节。先试 32 KiB、8 路、64 B 块，再仅改成 4 路。这里用连续低位选组，不计额外的别名处理。</p>
    <Choice label="查找方式" items={['PIPT','VIPT','VIVT','PIVT']} selected={mode} set={setMode}/>
    <Choice label="数据容量" items={['8 KiB','16 KiB','32 KiB','64 KiB']} selected={cap} set={setCap}/>
    <Choice label="每组路数" items={['1 路','2 路','4 路','8 路','16 路']} selected={way} set={setWay}/>
    <Choice label="块大小" items={['32 B','64 B','128 B']} selected={line} set={setLine}/>
    <Slider label="页内偏移" max={4095} value={off} set={setOff} format={n=>hex(n,3)}/>
    <Flow steps={[
      ['① 组数',sets+' 组',capacity*1024+' ÷ '+ways+' ÷ '+block],
      ['② 选组需要的低位',indexBits+' + '+low+' = '+(indexBits+low)+' 位','索引位 + 块内偏移位'],
      ['③ 页内共 12 位',extra?'多取了 '+extra+' 位':'都在页内','这种简单 VIPT 的容量上限 '+ways*4+' KiB'],
    ]}/>
    <table className="mini-table">
      <thead><tr><th>虚拟地址</th><th>物理地址</th><th>{virtual?'虚拟':'物理'}索引</th><th>{virtualTag?'虚拟':'物理'}标记源</th></tr></thead>
      <tbody>{addresses.map((a,i)=><tr key={i}><td>{hex(a)}</td><td>{hex(phys)}</td>
        <td>{binary(idx(virtual?a:phys),indexBits)} · 第 {idx(virtual?a:phys)} 组</td><td>来自 {hex(virtualTag?a:phys)}</td></tr>)}</tbody>
    </table>
    <Explain>{virtual?'虚拟索引可先选组。':'物理索引以翻译后的地址为准。'}{virtualTag?'虚拟标记还要处理不同进程的同名地址和同一页的多个别名。':'物理标记要等翻译结果才能核对。'}
      {diff?'这两个别名选到了不同组。同一物理块若出现两份副本，写入后需要额外处理才能保持一致。':'这两个别名会选到同一组。'}{mode!==1?'切回 VIPT 再看页内位数对容量的约束。':''}</Explain>
  </>;
}

export function TranslationTags() {
  const [who,setWho]=useState(0);
  const [shared,setShared]=useState(0);
  const [entries,setEntries]=useState([9,0]);
  const [frames,setFrames]=useState([9,12]);
  const [off,setOff]=useState(0x20);
  const changing=(a:number[],n:number,v:number)=>a.map((old,i)=>i===n?v:old);
  const alter=(i:number)=>{
    setShared(i); setEntries([0,0]); setFrames(i?[9,9]:[9,12]);
  };
  const cached=entries[who];
  const valid=!!cached && cached===frames[who];
  const outOfDate=!!cached && !valid;
  return <>
    <h3>两个人都来找第 5 页，该拿哪张便签？</h3>
    <p>假定一个带 ASID 的快表，页大小 4 KiB，不考虑全局页。切到乙，试着填入翻译。再改一张页表，观察为什么系统还要同步旧记录。</p>
    <Choice label="重新指定映射" items={['分开存放','映射到同一共享页']} selected={shared} set={alter}/>
    <Choice label="当前进程" items={['甲 · ASID 1','乙 · ASID 2']} selected={who} set={setWho}/>
    <Slider label="页内偏移" max={4095} value={off} set={setOff} format={n=>hex(n,3)}/>
    <table className="mini-table">
      <thead><tr><th>ASID</th><th>虚页号</th><th>内存中的页表项</th><th>TLB 内的页框号</th></tr></thead>
      <tbody>{frames.map((f,i)=><tr key={i} className={who===i?'mini-on':''}><td>{i+1}</td><td>5</td>
        <td>页框 {hex(f)}</td><td>{entries[i]?hex(entries[i])+(entries[i]!==f?' · 需失效':''):'无记录'}</td></tr>)}</tbody>
    </table>
    <div className="mini-options">
      <button type="button" onClick={()=>setFrames(changing(frames,who,frames[who]^16))}>只改本进程页表</button>
      <button type="button" onClick={()=>setEntries(changing(entries,who,0))} disabled={!cached}>使本条翻译失效</button>
      <button type="button" onClick={()=>setEntries(changing(entries,who,frames[who]))} disabled={!!cached}>查表并填入 TLB</button>
    </div>
    <Flow steps={[
      ['① 虚拟地址',hex(0x5000+off),'查 ASID '+(who+1)+' 和虚页号 5'],
      ['② 快表',outOfDate?'旧翻译仍在':cached?'命中':'未命中',cached?'记录的是页框 '+hex(cached):'还需页表遍历'],
      ['③ 按当前页表应得到',hex(frames[who]*4096+off),outOfDate?'先同步，不使用旧记录':valid?'命中后可直接拼回偏移':'下次命中前要先填入'],
    ]}/>
    <Explain>{outOfDate?'快表不会在每次命中时自动重读页表。这里把过渡状态暂停给你看，真实系统必须按体系结构要求使相关处理器上的旧翻译失效。':
      frames[0]===frames[1]?'两张页表可以把同一物理页分享给两个进程。ASID 区分地址空间，是否共享还要看映射。':
        '同一虚拟地址在不同进程里能对应不同物理地址。没有 ASID 一类的区分手段时，切换地址空间要使不再适用的快表项失效。'}</Explain>
  </>;
}

export function Permissions() {
  const [start,setStart]=useState(4094),[width,setWidth]=useState(1);
  const [write,setWrite]=useState(1),[segment,setSegment]=useState(0);
  const [page,setPage]=useState(1);
  const len=1<<width,last=start+len-1;
  const over=last>4095;
  const stop=over || !!(write && segment);
  const pf=page===2 || page===3 || !!(page===1 && write);
  return <>
    <h3>允许进这个段，能不能改页里的两个字节？</h3>
    <p>在 IA-32 保护模式下模拟用户态通过 DS 访问普通向上扩展数据段。基址为 4000H，界限为 0FFFH，恰好覆盖一个 4 KiB 页。忽略对齐检查，假设页目录权限允许。</p>
    <div className="mini-sliders">
      <Slider label="起始偏移" min={4088} max={4095} value={start} set={setStart} format={v=>hex(v,4)}/>
      <Choice label="宽度" items={['1 B','2 B','4 B']} selected={width} set={setWidth}/>
    </div>
    <Choice label="操作" items={['读','写']} selected={write} set={setWrite}/>
    <Choice label="段允许" items={['读写','只读']} selected={segment} set={setSegment}/>
    <Choice label="页的状态" items={['用户可读写','用户只读','仅内核','未驻留']} selected={page} set={setPage}/>
    <Tiles name="段尾和界限外" plain values={Array.from({length:11},(_,i)=><><small>{i<8?'段内':'段外'}</small>{hex(4088+i,4)}</>)}
      muted={[8,9,10]} active={Array.from({length:len},(_,i)=>start-4088+i)}/>
    <Flow stoppedAt={stop?1:pf?2:undefined} steps={[
      ['① 最后一个字节',hex(last,4),hex(start,4)+' + '+len+' − 1'],
      ['② 分段检查',stop?'#GP':'通过',over?'超出界限 0FFFH':stop?'段不允许写':'起始线性地址为 '+hex(0x4000+start)],
      ['③ 分页检查',stop?'未进入':pf?'#PF':'允许'+(write?'写':'读'),stop?'先处理段异常':
        page===3?'页不在内存':page===2?'用户态无权访问':pf?'当前页不允许写':'满足本次访问条件'],
    ]}/>
    <Explain caution={stop||pf}>{stop?'从段内开始也可能越界，检查时要算到最后一个字节。段检查已经阻止这次访问，改变页权限不能让它通过。':
      pf?page===3?'假定是合法却未驻留的页，系统可以准备好映射并重试。':'这是页级保护异常，页可以已经在内存中。处理方式由操作系统根据具体映射决定。':
        '这次分段和分页都通过。再试从 0FFFH 开始读两个字节，即使这一页可读写也会在段界限处被拦下。'}</Explain>
  </>;
}
