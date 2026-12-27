import { describe, expect, it } from 'vitest';
import { workbenchFor, workbenchNumbers } from '../src/core/algorithms/workbench';
import { initialValues, restoreValues, type Result } from '../src/core/algorithms/workbench/model';
import { isStarred, loadAllUnits, readingLists } from '../src/content';

const units=await loadAllUnits();
function run(num:string,...values:number[]) {
  const m=workbenchFor(num)!;
  return m.compute(values.length===0?initialValues(m):values);
}
const s=(num:string,...values:number[])=>run(num,...values).steps.map(step=>step[1]);

describe('全书新增的实验和教材范围',()=>{
  it('保留前九章原 125 个入口，星号为单独 34 项，另有高章 34 项',()=>{
    expect(readingLists.map(x=>x.units.length)).toEqual([193,125,34,34]);
    expect([...new Set(readingLists.slice(1).flatMap(x=>x.units.map(u=>u.unitId)))]).toHaveLength(193);
    const added=units.filter(u=>isStarred(u)||u.chapter>=10);
    expect(added.map(u=>u.bookNumber).sort()).toEqual(workbenchNumbers().sort());
    for (const u of added) {
      expect(u.content.blocks.some(b=>b.kind==='example'),u.bookNumber).toBe(true);
      expect(u.labs[0].params.number).toBe(u.bookNumber);
      expect(u.exercises.length).toBeGreaterThanOrEqual(3);
      expect(u.cards.length).toBeGreaterThanOrEqual(3);
      for (const q of u.exercises) {
        expect(q.solution.length).toBeGreaterThan(0);
        if (q.kind==='choice') expect(q.options?.some(x=>x.label===q.answer)).toBe(true);
      }
      for (const block of u.content.blocks) {
        if (block.kind!=='definition') continue;
        const page=block.source?.page??0;
        expect(page,u.bookNumber).toBeGreaterThanOrEqual(u.pages[0]);
        expect(page,u.bookNumber).toBeLessThanOrEqual(u.pages[u.pages.length-1]);
      }
    }
  });
  it('只接受完整且在实验离散范围内的分享参数，包括负数和浮点步长',()=>{
    const m=workbenchFor('3.3.5')!;
    expect(restoreValues(m,'-5,-0.5,4,1')).toEqual([-5,-.5,4,1]);
    for(const invalid of ['','-5,0,1,','-5,0,1','-5,0,1,0,0','10,1,1,1','0,0.6,1,1',
      '0,0,5,0','0,0,0,-1','0,NaN,0,0','1e2,0,1,1','1.000000001,0,1,1','-1,0,0,0'.repeat(80)]) {
      expect(restoreValues(m,invalid),invalid).toBeUndefined();
    }
  });
  it.each(workbenchNumbers())('%s 默认、极值和单控件变动均有中间过程和有效输出',num=>{
    const m=workbenchFor(num)!;
    const first=initialValues(m);
    const edge=m.inputs.map(i=>'choices' in i?[0,i.choices.length-1]:[i.min,i.max]);
    const points=[first,...[0,1].map(side=>edge.map(e=>e[side]))];
    for(const [i,pair] of edge.entries()){
      expect(first[i]).toBeGreaterThanOrEqual(pair[0]);
      expect(first[i]).toBeLessThanOrEqual(pair[1]);
      for (const n of pair) points.push(first.map((x,j)=>j===i?n:x));
    }
    const initial=JSON.stringify(m.compute(first));
    for(const values of points)expect(restoreValues(m,values.join(','))).toEqual(values);
    let varied=false;
    for (const p of points) {
      const r:Result=m.compute(p);
      const str=JSON.stringify(r);
      if(str!==initial)varied=true;
      expect(str).not.toMatch(/NaN|undefined|Infinity|\bnull\b/);
      expect(r.steps.length).toBeGreaterThanOrEqual(3);
      expect(r.cells?.length||r.table?.rows.length).toBeTruthy();
      r.table?.rows.forEach(row=>expect(row.length).toBe(r.table!.headers.length));
      r.table?.active?.forEach(i=>expect(i>=0&&i<r.table!.rows.length).toBe(true));
    }
    expect(varied).toBe(true);
  });
});

describe('星标单元逐节验证',()=>{
  it('3.3.5 TOP 循环，存储并弹栈与普通存储的区别',()=>{
    expect(s('3.3.5')).toEqual([2,6,2.5,'未写入']);
    expect(s('3.3.5',3,2.5,4,1)).toEqual([0,0,'空',5.5]);
    expect(s('3.3.5',3,2.5,4,0)).toEqual([1,7,5.5,5.5]);
  });
  it('3.3.6 向量轮次向下取整，余数逐次收尾',()=>{
    expect(s('3.3.6')).toEqual([16,'2 组','3 对',5]);
    expect(s('3.3.6',3,100)).toEqual([8,'12 组','4 对',16]);
  });
  it('3.3.7 交换源和向零截断',()=>{
    expect(s('3.3.7')).toEqual(['double',1,-5.5,-5]);
    expect(s('3.3.7',2,1,7.75,2.25)).toEqual(['float',4,5.5,5]);
  });
  it('4.1.7 两组独立计数，整数队和浮点队可分别溢出',()=>{
    expect(run('4.1.7').table?.rows.map(x=>x[3])).toEqual(['RDI','XMM0','RSI','XMM1','RDX']);
    expect(s('4.1.7',1,1)).toEqual(['2 个','9 个','1 个']);
    expect(s('4.1.7',2,2)[2]).toBe('1 个');
  });
  it('5.5.1 只计相同代码省掉的副本',()=>expect(s('5.5.1')).toEqual(['56 页','20 页','36 页']));
  it('5.5.2 映射失败或解析失败不会转入入口',()=>{
    expect(s('5.5.2',0,1)[2]).toBe('9320H');
    for(const f of [1,2,3])expect(s('5.5.2',f,1)[3]).toBe('停在入口前');
  });
  it('5.5.3 查找失败仍需释放本次引用',()=>{
    expect(run('5.5.3',2,2).table?.rows.map(r=>r[2])).toEqual([2,3,3,2]);
    expect(run('5.5.3',2,1).table?.rows.map(r=>r[2])).toEqual([2,2,2,2]);
  });
  it('5.5.4 模块内位移固定，二次调用不进解析器',()=>{
    expect(s('5.5.4')).toEqual(['80H','2300H','9200H','1 次']);
    expect(s('5.5.4',1,1,2)).toEqual(['80H','5300H','A200H','0 次']);
  });
  it('5.6.1 宏仅覆盖被启用的文件，识别转发循环',()=>{
    expect(s('5.6.1')[2]).toBe('2 次');
    expect(run('5.6.1',1,1,1).caution).toBe(true);
  });
  it('5.6.2 内联后计算仍在，调用消失',()=>{
    expect(s('5.6.2',8,3,2,1)).toEqual(['11 次',8,8,99]);
    expect(s('5.6.2',8,3,0,1)).toEqual(['11 次',11,11,99]);
  });
  it('5.6.3 候选次序只影响尚需查找的调用',()=>{
    expect(s('5.6.3')).toEqual([4,4,4,100]);
    expect(s('5.6.3',1,0,4)).toEqual([4,0,4,100]);
    expect(s('5.6.3',2,0,4)).toEqual([4,0,0,100]);
  });
  it('6.3.3 穷举全部 256 对位串，只有从 0 恢复到 1 才需擦除或换页',()=>{
    for(let old=0;old<16;old++)for(let goal=0;goal<16;goal++)
      expect(run('6.3.3',old,goal).caution).toBe((old&goal)!==goal);
  });
  it('6.3.4 回收先扣除迁移，写放大含主机写',()=>expect(s('6.3.4')).toEqual(['2 页','6 页','5 页','1.67 倍']));
  it('6.4.5 普通、双字和突发总线',()=>expect(run('6.4.5').table?.rows.map(r=>r[4])).toEqual([48,24,15]));
  it('6.4.6 换序和容量对冲突的影响',()=>{
    expect(s('6.4.6',0,1,32,10).slice(2)).toEqual(['8 次','112 拍']);
    expect(s('6.4.6',1,1,32,10).slice(2)).toEqual(['32 次','352 拍']);
    expect(s('6.4.6',1,2,32,10).slice(2)).toEqual(['8 次','112 拍']);
  });
  it('7.5.1 TI、隐藏缓存和最后一字节检查',()=>{
    expect(s('7.5.1')).toEqual(['GDT','1018H','允许','4028H']);
    expect(s('7.5.1',1,0,1,40)[3]).toBe('9028H');
    expect(s('7.5.1',1,0,2,40)[3]).toBe('A028H');
    expect(run('7.5.1',0,0,0,252).caution).toBe(false);
    expect(run('7.5.1',0,0,0,253).caution).toBe(true);
  });
  it('7.5.2 表项步长为 4，页框步长为 4096',()=>{
    expect(s('7.5.2')).toEqual(['1004H','500CH','19H','1907AH']);
    expect(s('7.5.2',1,3,122,1)[1]).toBe('未访问');
    expect(s('7.5.2',1,3,122,3)[3]).toBe('页故障');
  });
  it('7.6.1 共享 L3 只计一次',()=>expect(s('7.6.1',3)).toEqual(['131072 行',8192,'13 位','8192 KiB']));
  it('7.6.2 48 位地址不会被 JS 的 32 位操作截断',()=>{
    expect(s('7.6.2')).toEqual([4,11,10,'1B2CAH']);
    expect(run('7.6.2',255,511,511,4095).caption).toContain('7FFFC01FFFFF');
  });
  it('7.6.3 私有写不更新乙，共享写更新乙，写只读会失败',()=>{
    expect([0,1,2,3].map(x=>s('7.6.3',x,9)[3])).toEqual([3,9,3,3]);
    expect(run('7.6.3',2,9).caution).toBe(true);
  });
  it('7.7.1 碎片与总量不足分开',()=>{
    expect(s('7.7.1')[3]).toBe('外部碎片');
    expect(s('7.7.1',21,1,1)[3]).toBe('可以分配');
    expect(s('7.7.1',60,1,1)[3]).toBe('总量不足');
  });
  it('7.7.2 首次和最佳适配与最小尺寸',()=>{
    expect(s('7.7.2')).toEqual(['24 B','A','24 B','11 B']);
    expect(s('7.7.2',2,13,1)).toEqual(['24 B','B','32 B','19 B']);
  });
  it('7.7.3 环和可达性',()=>{
    expect(s('7.7.3',0,0)[2]).toBe('B、C、D');
    expect(s('7.7.3',0,3)[2]).toBe('无');
  });
  it('7.7.4 存活、范围和初始化缺一不可',()=>{
    for(const [f,n,i] of [[1,5,0],[0,5,5],[0,3,4]])expect(run('7.7.4',f,n,i).caution).toBe(true);
    expect(run('7.7.4',0,3,2).caution).toBe(false);
  });
  it('8.3.1 IDT 界限检查整扇门',()=>{
    expect(s('8.3.1')).toEqual(['8 B','0070H','0077H','整项在表内']);
    expect(run('8.3.1',2,128,1).caution).toBe(true);
  });
  it('8.3.2 自动入栈和两类门对 IF 的处理',()=>{
    expect(s('8.3.2')).toEqual(['进入成功','24 B',0,'故障指令']);
    expect(s('8.3.2',1,1,1,1,0)).toEqual(['进入成功','12 B',1,'后续指令']);
    expect(run('8.3.2',2,0,1,1,0).caution).toBe(true);
  });
  it('8.3.3 系统调用号、向量与短传输',()=>expect(s('8.3.3')).toEqual(['80H',4,6,6]));
  it('8.4.1 第二次 fork 的可达分支',()=>expect([0,1,2,3].map(k=>s('8.4.1',0,k,5)[3])).toEqual([4,3,3,2]));
  it('8.4.2 暂无状态和无匹配孩子的返回值不同',()=>{
    expect(s('8.4.2',0,1,1)[1]).toBe('0');
    expect(s('8.4.2',3,2,1)[1]).toBe('−1');
    expect(s('8.4.2',0,2,1).slice(1,3)).toEqual(['42','退出码 7']);
  });
  it('8.4.3 成功换映像，失败回到旧代码',()=>{
    expect(s('8.4.3')).toEqual([41,'demo','新的 main',3]);
    expect(s('8.4.3',2,1,2)[2]).toBe('处理失败');
  });
  it('8.5.1 标准信号阻塞期间合并',()=>expect([s('8.5.1'),s('8.5.1',3,1,0),s('8.5.1',3,0,1)].map(x=>x[3])).toEqual([1,3,0]));
  it('8.5.2 进程组和重设时钟',()=>expect(s('8.5.2')).toEqual([21,'21、22','22 秒','第 13 秒']));
  it('8.5.3 屏蔽有别于忽略，特殊信号不能改处置',()=>{
    expect(s('8.5.3',0,2,1)[1]).toBe('待处理');
    expect(s('8.5.3',0,1,1)[1]).toBe('丢弃并继续');
    expect(run('8.5.3',1,2,1).caution).toBe(true);
  });
  it('8.5.4 恢复零改一，过期目标不执行跳转',()=>{
    expect(s('8.5.4')[2]).toBe(1);
    expect(s('8.5.4',1,5,1)[2]).toBe(5);
    expect(run('8.5.4',2,0,0).caution).toBe(true);
  });
});
