import { describe, expect, it } from 'vitest';
import { ch12 } from '../src/core/algorithms/workbench/ch12';
import { initialValues } from '../src/core/algorithms/workbench/model';

const calculate = (unit:string,...inputs:number[]) => ch12['12.'+unit].compute(inputs);
const numbers = (first:number,last:number) => Array.from({length:last-first+1},(_,i)=>first+i);

describe('第 12 章工作台',()=>{
  it('11 个实验的默认、最小和最大输入都有完整步骤和等宽数据行',()=>{
    expect(Object.keys(ch12)).toHaveLength(11);
    for (const m of Object.values(ch12)) {
      const lo=m.inputs.map(x=>'choices' in x?0:x.min);
      const hi=m.inputs.map(x=>'choices' in x?x.choices.length-1:x.max);
      for (const inputs of [lo,hi,initialValues(m)]) {
        const r=m.compute(inputs);
        expect(r.steps.length).toBeGreaterThanOrEqual(3);
        expect(r.steps.length).toBeLessThanOrEqual(4);
        expect(r.table?.rows.length).toBeGreaterThan(0);
        for (const row of r.table!.rows) expect(row.length).toBe(r.table!.headers.length);
        expect(JSON.stringify(r)).not.toMatch(/NaN|undefined|Infinity|null/);
      }
    }
  });

  it('12.1 单核时隙相加，双核时隙取长，两核同时执行的时隙取短',()=>{
    for (const a of numbers(2,5)) for (const b of numbers(2,5)) {
      const one=calculate('1',a,b,0).table!;
      const two=calculate('1',a,b,1).table!;
      expect(one.rows).toHaveLength(a+b);
      expect(one.active).toHaveLength(0);
      expect(two.rows).toHaveLength(Math.max(a,b));
      expect(two.active).toHaveLength(Math.min(a,b));
      for (const t of [one,two]) {
        expect(t.rows.at(-1)?.slice(-2)).toEqual([0,0]);
        const operations=t.rows.flatMap(row=>row.slice(1,3)).filter(v=>/^[AB]/.test(String(v)));
        expect(new Set(operations).size).toBe(a+b);
      }
    }
  });

  it('12.2.1 退出只消除自己那一份引用，父进程漏关时仍有遗留项',()=>{
    for (const done of numbers(1,4)) for (const busy of numbers(0,4)) for (const leak of [0,1]) {
      const r=calculate('2.1',done,busy,leak);
      const table=r.table!;
      expect(table.rows).toHaveLength(done+busy);
      expect(table.rows.map(row=>row[4])).toEqual([...Array(done).fill(leak),...Array(busy).fill(1+leak)]);
      expect(r.steps[2][1]).toBe(busy+(done+busy)*leak);
      expect(table.active).toHaveLength(done*leak);
    }
  });

  it('12.2.2 各自进度跟随时间片，地址空间决定总数共享还是分开',()=>{
    for (const slices of numbers(1,8)) for (const q of numbers(1,4)) {
      const a=Math.ceil(slices/2)*q, b=Math.floor(slices/2)*q;
      const threads=calculate('2.2',slices,q,0);
      const processes=calculate('2.2',slices,q,1);
      expect(threads.table!.rows.at(-1)?.slice(-3)).toEqual([a,b,a+b]);
      expect(processes.table!.rows.at(-1)?.slice(-3)).toEqual([a,b,a+' / '+b]);
      expect(threads.steps[0][1]).toBe(slices-1);
      expect(threads.steps[3][1]).toBe(a+b);
      expect(processes.steps[3][1]).toBe(slices%2?b:a);
    }
  });

  it('12.2.3 只有 join 会等待，主线程提前从 main 返回才会中断工作',()=>{
    for (const main of [1,6,12]) for (const work of [1,6,12]) for (const mode of [0,1,2,3]) {
      const result=calculate('2.3',main,work,mode);
      const interrupted=mode===1 && main<work;
      expect(result.caution).toBe(interrupted);
      expect(result.steps[0][1]).toBe((mode?0:Math.max(0,work-main))+' ms');
      const times=result.table!.rows.map(r=>Number(r[0]));
      expect(times).toEqual([...times].sort((a,b)=>a-b));
      expect(times.at(-1)).toBe(mode===1?main:Math.max(main,work));
      expect(result.table!.rows.some(r=>r[1]==='工作线程')).toBe(!interrupted);
      if (mode===3) expect(result.steps[3][1]).toContain('分离');
    }
  });

  it('12.2.4 同步后的延迟读取仍可能取得后来工单，共享与独立槽结果不同',()=>{
    const late=(mode:number)=>calculate('2.4',mode,2,1).table!.rows.map(row=>row[4]);
    expect(late(0)).toEqual([11,11,11]);
    expect(late(1)).toEqual([11,8,11]);
    expect(late(2)).toEqual([5,8,11]);
    expect(calculate('2.4',0,0,0).table!.active).toEqual([]);
    for (const a of [0,1,2]) for (const b of [0,1]) {
      expect(calculate('2.4',2,a,b).table!.active).toHaveLength(0);
    }
  });

  it('12.3.1 穷举六步交错，20 种中 18 种丢失更新，完整互斥只剩两种',()=>{
    const all=new Set<string>(), protectedOrders=new Set<string>();
    let lost=0;
    for (const index of numbers(1,20)) {
      const r=calculate('3.1',8,index,0,3);
      const safe=calculate('3.1',8,index,1,6);
      const order=String(r.steps[0][1]);
      all.add(order);
      protectedOrders.add(String(safe.steps[0][1]));
      expect(order.split('A').length-1).toBe(3);
      for (const name of ['A','B']) {
        expect(r.table!.rows.filter(row=>row[1]===name).map(row=>row[2])).toEqual(['R 读取','I 加一','W 写回']);
      }
      expect(r.table!.active).toEqual([2]);
      expect(r.steps[1][1]).toBe(r.table!.rows[2][5]);
      expect(safe.steps[2][1]).toBe(10);
      expect(safe.steps[3][1]).toBe('0 / 2');
      if (r.steps[2][1]===9) lost++;
      else expect(r.steps[2][1]).toBe(10);
    }
    expect(all.size).toBe(20);
    expect(protectedOrders).toEqual(new Set(['AAABBB','BBBAAA']));
    expect(lost).toBe(18);
  });

  it('12.3.2 每一步的可领票与已领未发之和等于容量，先拿锁会在两种边界卡住',()=>{
    for (const size of numbers(1,5)) for (const fill of [0,1,2]) {
      const plates=[0,1,size][fill];
      for (const first of [0,1]) for (const lockFirst of [0,1]) {
        const r=calculate('3.2',size,fill,first,lockFirst);
        const stuck=!!lockFirst && ((!first && plates===size) || (!!first && plates===0));
        expect(r.caution).toBe(stuck);
        const rows=r.table!.rows;
        for (const row of rows) {
          const counts=[row[1],row[2],row[4]].map(Number);
          expect(counts.reduce((a,b)=>a+b,0)).toBe(size);
          expect(Math.min(...counts)).toBeGreaterThanOrEqual(0);
          expect(Number(row[5])).toBeGreaterThanOrEqual(0);
          expect(Number(row[5])).toBeLessThanOrEqual(size);
        }
        if (stuck) {
          expect(r.table!.active).toHaveLength(2);
          expect(rows.at(-1)?.[3]).toBe(first?'服务员':'厨师');
        } else expect(rows.at(-1)?.slice(1)).toEqual([size-plates,plates,'空闲',0,plates]);
      }
    }
  });

  it('12.3.3 内层写入能覆盖共享草稿，非递归锁阻止返回，独立存储保留原值',()=>{
    for (const mode of [0,3]) {
      expect(calculate('3.3',6,9,mode).steps[2][1]).toBe(10);
      expect(calculate('3.3',6,6,mode).caution).toBe(true);
    }
    expect(calculate('3.3',6,9,1).steps[2][1]).toBe('无法返回');
    for (const mode of [2,4]) {
      const result=calculate('3.3',6,9,mode);
      expect(result.steps[2][1]).toBe(7);
      expect(result.table!.rows.at(-2)?.[3]).toBe(10);
      expect(result.caution).toBe(false);
    }
  });

  it('12.3.4 同向取锁均可收尾，反向取锁只有在 A 尚未拿到 b 时形成等待环',()=>{
    for (const reverse of [0,1]) for (const first of [1,2,3,4]) {
      const r=calculate('3.4',reverse,first);
      const stuck=!!reverse && first===1;
      expect(r.caution).toBe(stuck);
      expect(r.steps[3][1]).toBe(stuck?0:2);
      const rows=r.table!.rows;
      expect(rows.at(-1)?.slice(2)).toEqual(stuck?['A','B','A → B','B → A']:['空','空','—','—']);
      if (!stuck) {
        expect(rows.filter(row=>String(row[1]).includes('取得'))).toHaveLength(4);
        expect(rows.filter(row=>String(row[1]).includes('释放'))).toHaveLength(4);
      }
    }
  });

  it('12.4.1 余数分给前几组能逐项覆盖，整数商截断会漏掉末尾',()=>{
    for (const n of numbers(1,24)) for (const t of numbers(1,8)) {
      const r=calculate('4.1',n,t,0);
      const bad=calculate('4.1',n,t,1);
      const target=(n-1)*n*(2*n-1)/6;
      const used=n-n%t;
      expect(r.steps[2][1]).toBe(target);
      expect(bad.steps[2][1]).toBe((used-1)*used*(2*used-1)/6);
      expect(bad.caution).toBe(n%t!==0);
      const sizes=r.table!.rows.map(row=>Number(row[2]));
      expect(sizes.reduce((a,b)=>a+b,0)).toBe(n);
      expect(Math.max(...sizes)-Math.min(...sizes)).toBeLessThanOrEqual(1);
      let start=0;
      for (const row of r.table!.rows) {
        const end=start+Number(row[2]);
        expect(row[1]).toBe('['+start+', '+end+')');
        start=end;
      }
      expect(start).toBe(n);
    }
    // Missing the sole element with value 0 leaves the sum unchanged.
    expect(calculate('4.1',1,4,1).caution).toBe(true);
    expect(calculate('4.1',10,3,0).table!.rows.map(row=>row[3])).toEqual([14,77,194]);
  });

  it('12.4.2 线性、全串行和开销反超三种情况，所有时间都按同一基准结算',()=>{
    for (const selected of numbers(0,4)) {
      const p=2**selected;
      const linear=calculate('4.2',0,selected,0);
      expect(linear.cells![0].value).toBe(p+' 倍');
      expect(linear.cells![1].value).toBe('100%');
      const serial=calculate('4.2',100,selected,0);
      expect(serial.steps[2][1]).toBe('100 ms');
      expect(serial.cells![0].value).toBe('1 倍');
      expect(serial.cells![1].value).toBe(100/p+'%');
    }
    const four=calculate('4.2',20,2,3);
    expect(four.steps[2][1]).toBe('49 ms');
    expect(four.steps[3][1]).toBe('5 倍');
    expect(four.cells![0].value).toBe('2.041 倍');
    expect(four.cells![1].value).toBe('51.02%');
    expect(four.cells![2].value).toBe('49 ms');
    expect(calculate('4.2',20,3,3).steps[2][1]).toBe('51 ms');
    expect(calculate('4.2',100,4,5).caution).toBe(true);
  });
});
