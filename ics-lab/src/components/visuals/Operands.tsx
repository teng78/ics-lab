import { useState } from 'react';
import { Bits, Choice, Explain, Flow, Slider, Tiles, binary, bit, hex } from './Parts';

const word = (n:bigint) => BigInt.asUintN(32,n);
const reg = (n:bigint) => hex(Number(word(n)),8);

export function Extend() {
  const [v,setV] = useState(0xf0);
  const samples = [0x00,0x70,0x7f,0x80,0xf0,0xfe,0xff];
  const signed = v - 256 * bit(v,7);
  return <>
    <h3>源字节装进大盒子，腾出的 24 位怎么填？</h3>
    <p>AL 占 8 位，ECX 占 32 位。每次都从 ECX = 11223344H 开始，三条指令各自独立执行。翻转 AL 最左边一位，看哪一行的高位会跟着变。</p>
    <Choice label="AL" items={samples.map(n=>hex(n))} selected={samples.indexOf(v)} set={i=>setV(samples[i])}/>
    <Bits label={'源字节 · '+hex(v)} value={v} high={7} flip={i=>setV(v^(1<<i))}/>
    <table className="mini-table">
      <thead><tr><th>AT&amp;T 写法</th><th>ECX 的高 24 位</th><th>低 8 位</th><th>合起来</th></tr></thead>
      <tbody>
        <tr><td>movb %al, %cl</td><td>保留 112233H</td><td>{hex(v)}</td><td>{hex(0x11223300+v,8)}</td></tr>
        <tr><td>movzbl %al, %ecx</td><td>补 000000H</td><td>{hex(v)}</td><td>{hex(v,8)}</td></tr>
        <tr className="mini-on"><td>movsbl %al, %ecx</td><td>复制符号位 {bit(v,7)} → {signed<0?'FFFFFF':'000000'}H</td><td>{hex(v)}</td><td>{hex(signed>>>0,8)}</td></tr>
      </tbody>
    </table>
    <Explain>零扩展保留无符号值 {v}，符号扩展保留补码值 {signed}。{signed<0?'两行末尾相同，但高 24 位完全不同。':'符号位恰好为 0，所以两种扩展相同。'}普通字节传送只盖住 CL。</Explain>
  </>;
}

export function Narrow() {
  const [size,setSize] = useState(1);
  const [selected,setSelected] = useState(0);
  const samples = [0x12345678,0xfffffffe,0x00008001];
  const n = samples[selected];
  const bytes = [0,1,2,3].map(i=>hex((n>>>(8*i))&255));
  const width = 1<<size;
  const value = n % 2**(8*width);
  const keep = Array.from({length:width},(_,i)=>i);
  return <>
    <h3>只从低地址端拿走几个字节</h3>
    <p>把 32 位整数按小端序放在地址 1000H 起的四个抽屉里。选择一次要读的宽度，蓝色格子就是本次取走的字节。</p>
    <Choice label="内存里的原数" items={samples.map(v=>hex(v,8))} selected={selected} set={setSelected}/>
    <Choice label="读取宽度" items={['movb · 1 B','movw · 2 B','movl · 4 B']} selected={size} set={setSize}/>
    <Tiles name="内存按地址从小到大" values={bytes.map((v,i)=><><small>{hex(0x1000+i)}</small>{v}</>)} active={keep} plain/>
    <Flow steps={[
      ['① 读内存',bytes.slice(0,width).join(' '),'从低地址到高地址'],
      ['② 按位权书写',bytes.slice(0,width).reverse().join(' '),'高位写在左边'],
      ['③ 本次读出的位串',hex(value,width*2),'保留低 '+width*8+' 位'],
    ]}/>
    <Explain>{width===4?'这次四个字节都读到了。试试只取一个字节或一个字。':'其余 '+(4-width)+' 个字节仍在内存里。只凭这 '+width+' 个字节，已经无法唯一确定原来的高位。'}读出的值若还要装进更宽的寄存器，需要另看扩展规则。</Explain>
  </>;
}

const intSamples = [-2147483648,-7,-1,0,1,7,2147483647];
export function Multiply() {
  const [a,setA]=useState(1);
  const [b,setB]=useState(3);
  const [signed,setSigned]=useState(1);
  const lo=BigInt(intSamples[a]);
  const x=signed?lo:word(lo), y=signed?BigInt(b):word(BigInt(b));
  const result=x*y;
  const hi=result>>32n;
  const fits=result===(signed?BigInt.asIntN(32,result):word(result));
  return <>
    <h3>一条乘法，低半部一样，高半部呢？</h3>
    <p>这里只看单操作数形式，指令显式写出 EBX，另一个乘数藏在 EAX。切换指令时寄存器里的位保持不变，观察同一串位按两种规则相乘。</p>
    <Choice label="指令" items={['mull %ebx','imull %ebx']} selected={signed} set={setSigned}/>
    <Choice label="EAX 的初值（补码）" items={intSamples.map(String)} selected={a} set={setA}/>
    <Slider label="EBX 的初值（补码）" min={-8} max={8} value={b} set={setB} format={v=>v+' · '+reg(BigInt(v))}/>
    <Flow steps={[
      ['① EAX × EBX',String(x)+' × '+String(y),reg(lo)+' × '+reg(BigInt(b))],
      ['② 完整的乘积',String(result),'保留全部 64 位'],
      ['③ EDX : EAX',reg(hi)+' : '+reg(result),'先写高 32 位，后写低 32 位'],
    ]}/>
    <Explain>CF = OF = {Number(!fits)}。{signed?'把低 32 位按补码再扩到 64 位，':'把低 32 位的前面补上 32 个零，'}{fits?'可以还原整个积，所以低半部足够。':'不能还原整个积，只留低半部就会溢出。'}试用 −7 乘 3，再切换指令。</Explain>
  </>;
}

export function Divide() {
  const [a,setA]=useState(1);
  const [b,setB]=useState(3);
  const [signed,setSigned]=useState(1);
  const [prep,setPrep]=useState(1);
  const lo=BigInt(intSamples[a]);
  const high=prep && lo<0n ? -1n : 0n;
  const combined=word(high)<<32n | word(lo);
  const x=signed?BigInt.asIntN(64,combined):combined;
  const y=signed?BigInt(b):word(BigInt(b));
  const q=y===0n ? null : x/y;
  const r=y===0n ? null : x%y;
  const overflow=q!==null && (signed ? BigInt.asIntN(32,q)!==q : word(q)!==q);
  return <>
    <h3>除法之前，EDX 里装了什么？</h3>
    <p>把 EDX 和 EAX 想成一张对折的纸，展开才是完整的 64 位被除数。先用 −7 除以 3，再把高半部清零，观察商的变化。</p>
    <Choice label="指令" items={['divl %ebx','idivl %ebx']} selected={signed} set={setSigned}/>
    <Choice label="EAX 的初值（补码）" items={intSamples.map(String)} selected={a} set={setA}/>
    <Choice label="准备 EDX" items={['高位清零','CDQ 符号扩展']} selected={prep} set={setPrep}/>
    <Slider label="EBX 的初值（补码）" min={-8} max={8} value={b} set={setB} format={v=>v+' · '+reg(BigInt(v))}/>
    <Flow stoppedAt={q===null||overflow?2:undefined} steps={[
      ['① EDX : EAX',reg(high)+' : '+reg(lo),prep?'复制 EAX 的第 31 位':'将高 32 位置 0'],
      ['② 实际相除',String(x)+' ÷ '+String(y),signed?'按补码解释，商向零取整':'按无符号数解释'],
      ['③ '+(q===null||overflow?'除法异常':'写回商和余数'),q===null?'除数为 0':overflow?'商装不下':'商 '+q+'，余 '+r,
          q===null || overflow ? '#DE，不能写回结果' : 'EAX = '+reg(q)+'，EDX = '+reg(r!)],
    ]}/>
    <Explain caution={q===null||overflow}>{q===null?'除数为零，除法无法完成。':overflow?'数学上的商是 '+q+'，超出了指定类型的 32 位范围，同样触发 #DE。':
      '验算得到 '+q+' × ('+y+') + ('+r+') = '+x+'。'}{lo<0n && !!signed!==!!prep?'这里高半部的准备与低 32 位的原意不匹配。切换 EDX 的准备方式再比较。':
      '如果只从一个 32 位数出发，有符号除法通常先用 CDQ，无符号除法通常先清零 EDX。'}</Explain>
  </>;
}

export function Logic() {
  const [a,setA]=useState(0xa4);
  const [b,setB]=useState(4);
  const [op,setOp]=useState(0);
  const result=[a&b,a&b,a|b,a^b][op];
  const zero=Number(result===0);
  return <>
    <h3>同一张掩码，筛选完要写回吗？</h3>
    <p>把 AL 想成八个开关。点下面两排的任意一位，把掩码只留一盏灯，再比较 TEST 和 AND 的区别。</p>
    <Choice label="指令" items={['TEST','AND','OR','XOR']} selected={op} set={setOp}/>
    <Bits label={'AL · '+hex(a)} value={a} high={7} flip={i=>setA(a^(1<<i))}/>
    <Bits label={'掩码 · '+hex(b)} value={b} high={7} flip={i=>setB(b^(1<<i))}/>
    <Flow steps={[
      ['逐位运算',binary(result,8),['与','与','或','异或'][op]+' 的结果为 '+hex(result)],
      ['标志位','ZF = '+zero+'，SF = '+bit(result,7),'CF 和 OF 都清零'],
      ['执行后的 AL',binary(op?result:a,8),op?'写回 '+hex(result):'保留原值 '+hex(a)],
    ]}/>
    <Explain>{['TEST 只更新标志。','AND 把掩码为 0 的位清零。','OR 把掩码为 1 的位置 1。','XOR 把掩码为 1 的位翻转。'][op]}此时若紧跟 JE，{zero?'ZF = 1，跳转。':'ZF = 0，不跳转。'}</Explain>
  </>;
}
