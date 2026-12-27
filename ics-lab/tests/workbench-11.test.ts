import { describe, expect, it } from 'vitest';
import { ch11 } from '../src/core/algorithms/workbench/ch11';
import { initialValues } from '../src/core/algorithms/workbench/model';

function run(section:string, ...settings:number[]) {
  const model=ch11['11.'+section];
  return model.compute(settings.length?settings:initialValues(model));
}

describe('第 11 章 · 从请求到应答',()=>{
  it('11.1.1 同步调用计两次单程时延，计算结果只受参数与运算影响',()=>{
    expect(run('1.1').steps.map(row=>row[1])).toEqual(['Add(3, 3)','3 + 3 = 6','14 ms']);
    expect(run('1.1',1,3,8,7,2).steps[1][1]).toBe('3 − 8 = -5');
    expect(run('1.1',2,3,8,7,2).steps[2][1]).toBe('16 ms');
  });

  it('11.1.2 DMA 和链路单位差八倍，改变方向让两步互换',()=>{
    expect(run('1.2').steps.map(row=>row[1])).toEqual(['6 μs','96 μs','102 μs']);
    const receive=run('1.2',1,1200,200,2);
    expect(receive.steps.map(row=>row[1])).toEqual(['9.6 μs','6 μs','15.6 μs']);
    expect(receive.cells?.map(c=>c.value)).toEqual(['介质','网卡','主存']);
  });

  it('11.2.1 到达前一刻仍可能冲突，恰好到达时乙听到忙',()=>{
    expect(run('2.1').table?.rows.map(row=>row[2])).toEqual(['8 μs','5 μs']);
    expect(run('2.1',5,4).steps[2][1]).toBe('9 μs');
    expect(run('2.1',5,5).caution).toBe(false);
    expect(run('2.1',5,5).table?.rows[1][1]).toBe('尚未发');
    expect(run('2.1',5,0).table?.rows.map(row=>row[2])).toEqual(['5 μs','5 μs']);
  });

  it('11.2.2 交换机从源学习，未知单播和广播按各自原因泛洪',()=>{
    const frames=run('2.2',0,2,0);
    expect(frames.table?.rows.map(row=>row[4])).toEqual(['2、3、4、5','1','2']);
    expect(frames.steps[2][1]).toBe('6 份');
    expect(run('2.2',1,2,0).steps[2][1]).toBe('12 份');
    expect(run('2.2',0,0,1).steps[1][1]).toBe('2 口');
    expect(run('2.2',0,3,1).steps[1][1]).toBe('1、2、4、5 口');
  });

  it('11.2.3 存储转发时每段计一次发送加一次传播',()=>{
    expect(run('2.3').table?.rows.map(row=>row[4])).toEqual(['110 μs','220 μs','330 μs']);
    expect(run('2.3',0,1000,1,30).steps[3][1]).toBe('110 μs');
    expect(run('2.3',3,100,2,0).steps[3][1]).toBe('3.2 μs');
  });

  it('11.3.1 保留前导零，最高位为 1 仍按无符号数，复核表 11.3',()=>{
    for(const [address,hex] of [
      [[128,2,194,242],'0x8002C2F2'],[[192,171,0,123],'0xC0AB007B'],
      [[194,47,22,129],'0xC22F1681'],[[127,0,16,22],'0x7F001016'],
      [[0,0,0,1],'0x00000001'],[[255,255,255,255],'0xFFFFFFFF'],
    ] as const) {
      const result=run('3.1',...address);
      expect(result.steps[1][1]).toBe(hex);
      expect(result.steps[2][1]).toBe(String(Number(hex)));
    }
  });

  it('11.3.2 非字节边界 /19 与章末 /27 的八个分块',()=>{
    const result=run('3.2');
    expect(result.steps.map(row=>row[1])).toEqual(['255.255.224.0','172.16.0.0','172.16.31.255',8190]);
    expect(result.cells?.[1].value).toBe(257);
    expect(run('3.2',0,1,1,24).cells?.[1].value).toBe(1);
    for(let base=0;base<256;base+=32){
      const block=run('3.2',1,1,base+3,27);
      expect(block.steps.map(row=>row[1])).toEqual(['255.255.255.224','192.168.1.'+base,'192.168.1.'+(base+31),30]);
      expect(block.cells?.slice(2).map(c=>c.value)).toEqual(['192.168.1.'+(base+1),'192.168.1.'+(base+30)]);
      expect(run('3.2',1,1,base,27).caution).toBe(true);
      expect(run('3.2',1,1,base+31,27).caution).toBe(true);
    }
  });

  it('11.3.3 匹配在前，代价在后，无默认路由也可能无解',()=>{
    for(const [d,exit] of [[127,'A'],[128,'B'],[191,'B'],[192,'D'],[254,'D']] as const)
      expect(run('3.3',0,d,0,4,0).steps[2][1]).toBe('出口 '+exit);
    expect(run('3.3',0,201,0,12,0).steps[2][1]).toBe('出口 C');
    expect(run('3.3',0,201,0,8,0).steps[2][1]).toBe('出口 C');
    expect(run('3.3',0,201,1,4,0).steps[2][1]).toBe('出口 B');
    expect(run('3.3',1,201,0,4,0).steps[2][1]).toBe('出口 E');
    expect(run('3.3',1,201,0,4,1).steps[2][1]).toBe('无法转发');
  });

  it('11.3.4 两个首部之差会被短帧填充部分抵消',()=>{
    expect(run('3.4').steps.map(row=>row[1])).toEqual(['3 B','23 B','43 B','64 B']);
    expect(run('3.4',3,1).cells?.[4].value).toBe('15 B');
    expect(run('3.4',10,0).steps[3][1]).toBe('68 B');
    expect(run('3.4',10,1).steps[3][1]).toBe('64 B');
    expect(run('3.4',1460,0).steps[3][1]).toBe('1518 B');
    for(const [data,frame] of [[8,66],[4,64]] as const)
      expect(run('3.4',data,0).steps[3][1]).toBe(frame+' B');
  });

  it('11.4.1 只为已成功接收的连接计 fd，关闭会话不影响监听',()=>{
    const result=run('4.1',3,2,1);
    expect(result.steps[3][1]).toBe(2);
    expect(result.table?.rows.map(row=>row[3])).toEqual([3,'—',5,'—']);
    expect(run('4.1',0,5,1).steps[3][1]).toBe(1);
    expect(run('4.1',5,0,1).steps[3][1]).toBe(1);
    expect(run('4.1',5,5,0).steps[3][1]).toBe(6);
  });

  it('11.4.2 正确转换在两种主机上产生相同的网络字节，等字节数值能掩盖漏转',()=>{
    for(const host of [0,1]){
      expect(run('4.2',8000,host,0).steps[2][1]).toBe('1F 40');
      expect(run('4.2',8000,host,0).steps[3][1]).toBe(8000);
    }
    expect(run('4.2',8000,0,1).steps[3][1]).toBe(16415);
    expect(run('4.2',257,0,1).steps[3][1]).toBe(257);
    expect(run('4.2',258,0,1).steps[3][1]).toBe(513);
  });

  it('11.4.3 只见七个算式字符不提前应答，完整一行与分块方式无关',()=>{
    expect(run('4.3',1,5,3,7,1).steps[3][1]).toBe('尚未产生');
    for(let width=1;width<=8;width++){
      const result=run('4.3',1,5,3,width,8);
      expect(result.steps[3][1]).toBe('-15');
      expect(result.table?.rows.length).toBe(Math.ceil(8/width));
      expect(result.table?.rows.map(row=>row[2]).join('')).toBe('1+5-3*7↵');
      expect(result.table?.rows.reduce((s,row)=>s+Number(row[1]),0)).toBe(8);
    }
    expect(run('4.3',2,5,1,8,1).steps[3][1]).toBe('0');
  });

  it('所有控件的边界组合都能生成完整结果与合法表格',()=>{
    expect(Object.keys(ch11).length).toBe(12);
    for(const model of Object.values(ch11)){
      let cases:number[][]=[[]];
      for(const input of model.inputs){
        const bounds='choices' in input?input.choices.map((_,i)=>i):[input.min,input.max];
        cases=cases.flatMap(row=>bounds.map(value=>[...row,value]));
      }
      for(const values of cases){
        const output=model.compute(values);
        expect(JSON.stringify(output)).not.toMatch(/NaN|Infinity|undefined|null/);
        expect(output.steps.length).toBeGreaterThanOrEqual(3);
        if(output.table){
          const {rows,headers,active=[]}=output.table;
          expect(rows.length).toBeGreaterThan(0);
          expect(rows.every(row=>row.length===headers.length)).toBe(true);
          expect(active.every(i=>i>=0&&i<rows.length)).toBe(true);
        }
      }
    }
  });
});
