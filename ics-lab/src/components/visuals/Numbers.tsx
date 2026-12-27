import { useState } from 'react';
import { Bits, Choice, Explain, Flow, Slider, binary, bit, hex } from './Parts';

const signed = (v: number) => v >= 128 ? v - 256 : v;

export function Byte() {
  const [v, setV] = useState(0x81);
  const [count, setCount] = useState(1);
  const s = signed(v);
  const ar = s >> count;
  const q = Math.trunc(s / (2 ** count));
  const logical = v >>> count;
  const samples = [0x41, 0x7f, 0x81, 0xF9, 0xFF];
  return <>
    <h3>点亮同一排灯，给最高位换一张标签</h3>
    <p>每个方格都能翻转。先试 7FH，再点最左一位。下面是固定 8 位机器运算，不经过 C 的整数提升。</p>
    <Choice label="选择字节" items={samples.map(v=>hex(v))} selected={samples.indexOf(v)} set={i=>setV(samples[i])}/>
    <Bits label={'第 7 位到第 0 位 · ' + hex(v)} value={v} high={7} flip={i=>setV(v ^ (1<<i))}/>
    <Flow steps={[
      ['无符号整数', v, (v & 127) + ' + ' + (v >= 128 ? 128 : 0)],
      ['有符号补码', s, (v & 127) + ' − ' + (v >= 128 ? 128 : 0)],
      ['ASCII', v>=128 ? '超出 7 位' : v>=33 && v<127 ? '“' + String.fromCharCode(v) + '”' : v===32 ? '空格' : '控制字符',
        v>=128 ? '需另给编码约定' : '字符编号 ' + v],
    ]}/>
    <Slider label="向右移几位" max={7} value={count} set={setCount}/>
    <Flow steps={[
      ['逻辑右移 · 补 0', binary(logical,8), '无符号值 ' + logical],
      ['算术右移 · 补 ' + bit(v,7), binary(ar & 255,8), '补码值 ' + ar],
      ['补码整数向零取整', q, s + ' ÷ ' + 2**count + ' 取整数部分'],
    ]}/>
    <Explain>{ar !== q ? '负数有余数时，算术右移会向下取整。若要得到向零取整的商，可以把这个负数先加 ' + (2 ** count - 1) + '，再算术右移 ' + count + ' 位。' :
      s < 0 ? '这个负数刚好整除，所以算术右移和向零取整相同。改变一位再比较。' :
        '最高位是 0。此时两种右移补进来的都是 0，结果相同。'}</Explain>
  </>;
}

const fpSamples = ['1.5', '−5', '最小规格化正数', '最大非规格化正数', '+∞', 'NaN'];
const words = [0x3fc00000, 0xc0a00000, 0x800000, 0x7fffff, 0x7f800000, 0x7fc00000];

export function Binary32() {
  const [v,setV] = useState(words[0]);
  const flip = (i:number) => setV((v ^ (1 << i)) >>> 0);
  const minus = bit(v,31);
  const sign = minus ? '−' : '+';
  const exp = (v >>> 23) & 255;
  const frac = v & 0x7fffff;
  const normal = exp > 0 && exp < 255;
  const power = exp ? exp - 127 : -126;
  const special = exp === 255;
  const kind = special ? frac ? 'NaN' : '无穷' : normal ? '规格化数' : frac ? '非规格化数' : '零';
  const data = new DataView(new ArrayBuffer(4));
  data.setUint32(0,v);
  const raw = data.getFloat32(0);
  const result = Object.is(raw,-0) ? '−0' : raw === Infinity ? '+∞' : raw === -Infinity ? '−∞' : String(raw);
  return <>
    <h3>翻一位，观察阶码、隐藏位和数值</h3>
    <p>任意位都可以点击。比较相邻的最小规格化正数和最大非规格化正数，看小数点前的隐藏位怎样从 1 变成 0。再把正无穷的末位翻成 1。</p>
    <Choice label="binary32" items={fpSamples} selected={words.indexOf(v)} set={i=>setV(words[i])}/>
    <div className="mini-bit-line">
      <Bits label="符号" value={v} high={31} low={31} flip={flip}/>
      <Bits label={'阶码 · ' + exp} value={v} high={30} low={23} flip={flip}/>
      <Bits label={'尾数字段 · ' + hex(frac,6)} value={v} high={22} flip={flip}/>
    </div>
    <Flow steps={[
      ['① 符号与类别', special && frac ? kind : sign + kind, '机器码 ' + hex(v,8)],
      ['② 解释阶码', special ? '保留编码' : power, special ? '全 1，先判特殊值' : exp ? exp + ' − 127' : '采用 1 − 127，不再减一'],
      ['③ 有效数', special ? '不按普通数解码' : (normal ? '1' : '0') + ' + ' + frac + '/2²³',
        special ? frac ? '尾数字段非零' : '尾数字段全零' : normal ? '补上隐藏的 1' : '小数点前补 0'],
    ]}/>
    <Explain>{special ? '阶码全为 1 时，由尾数字段是否为零区分无穷和 NaN。' :
      sign + '(' + (normal ? '1' : '0') + ' + ' + frac + '/2²³) × 2^(' + power + ')'} 结果为 <b>{result}</b>。</Explain>
  </>;
}

export function Compare() {
  const [a,setA]=useState(255);
  const [b,setB]=useState(1);
  const [op,setOp]=useState(0);
  const add=op===2;
  const raw=add?a+b:a-b;
  const trunc=raw & 255;
  const math=add?signed(a)+signed(b):signed(a)-signed(b);
  const cf=Number(raw<0 || raw>255);
  const of=Number(math < -128 || math>127);
  const zf=Number(trunc===0);
  const sf=bit(trunc,7);
  const symbol=add?' + ':' − ';
  const relation=(x:number,y:number)=>x===y?' = ':x>y?' > ':' < ';
  return <>
    <h3>一对 8 位操作数，两个判断结果</h3>
    <p>按 AT&amp;T 语法，第二个操作数 AL 接收运算结果。CMP 像给减法加了一个盖子，只让标志出来。试试让 AL 和 BL 在 7FH 与 80H 两边跨过去。</p>
    <Choice label="指令" items={['CMP 比较','SUB 相减','ADD 相加']} selected={op} set={setOp}/>
    <div className="mini-sliders">
      <Slider label="AL" value={a} set={setA} max={255} format={v=>hex(v)}/>
      <Slider label="BL" value={b} set={setB} max={255} format={v=>hex(v)}/>
    </div>
    <Flow steps={[
      ['无符号算术',a+symbol+b+' = '+raw,'CF = ' + cf + (cf ? add ? '，发生进位' : '，发生借位' : '，范围内')],
      ['补码算术',signed(a)+symbol+'('+signed(b)+') = '+math,'OF = '+of + (of ? '，超出 −128 到 127' : '，范围内')],
      ['低 8 位', binary(trunc,8), 'SF = '+sf+'，ZF = '+zf+'，结果为 '+hex(trunc)],
    ]}/>
    {add ? <Explain>AL 写回 {hex(trunc)}，无符号读作 {trunc}，补码读作 {signed(trunc)}。{of!==cf?'CF 和 OF 不同，它们分别检查两种解释下的范围。':'两个标志这次相同。试把 AL 调到 7FH、BL 调到 01H。'}</Explain> : <>
      <div className="mini-hint">假定后面的条件跳转直接使用本次标志。</div>
      <Flow steps={[
        ['无符号比较',a + relation(a,b) + b, cf ? 'JB · 有借位' : zf ? 'JE · 相等' : 'JA · 无借位且不等'],
        ['有符号比较',signed(a) + relation(signed(a),signed(b)) + signed(b), sf!==of ? 'JL · SF ≠ OF' : zf ? 'JE · 相等' : 'JG · SF = OF 且非零'],
        ['执行后的 AL', hex(op===0?a:trunc),op===0 ? 'CMP 不写回' : 'SUB 写回差值'],
      ]}/>
    </>}
  </>;
}
