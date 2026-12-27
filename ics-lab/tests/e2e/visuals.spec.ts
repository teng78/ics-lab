import { test, expect, type Page } from '@playwright/test';

const start = async (page:Page, no:string, id='') => {
  await page.goto('/#/unit/u-'+no.replaceAll('.','-')+'?view=demo'+(id?'&d='+id:''));
  const view = page.locator('.mini-view');
  const click = (name:string) => view.getByRole('button',{ name, exact:true }).click();
  const set = async (name:string,n:number) => {
    await view.getByRole('slider',{name,exact:true}).evaluate((el,n)=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(el,String(n));
      el.dispatchEvent(new Event('input',{bubbles:true}));
    },n);
  };
  return { view, set, click, flow:view.locator('.mini-flow').last(), result:view.locator('.mini-flow li:last-child b').last() };
};

test('PC 选择后继、MAR 与 MDR、8 B 传送边界',async({page})=>{
  const machine=await start(page,'1.1.3');
  await machine.set('观察时刻',6);
  await expect(machine.flow).toContainText('0105H');
  await machine.click('成立');
  await expect(machine.flow).toContainText('0120H');
  const bus=await start(page,'1.1.2');
  await expect(bus.result).toHaveText('80H');
  await bus.click('写数据');
  await expect(bus.result).toHaveText('41H');
  await expect(bus.view.locator('.mini-on')).toContainText('20H41H');
  const edge=await start(page,'2.5.1');
  await expect(edge.result).toHaveText('一排');
  await edge.set('首字节地址',5);
  await expect(edge.result).toHaveText('两排');
});

test('补码、混合比较、编码、IEEE 754 和舍入',async({page})=>{
  const clock=await start(page,'2.1.4');
  await expect(clock.result).toHaveText('2');
  await clock.set('移动步数',-8);
  await expect(clock.result).toHaveText('-3');
  await expect(clock.view.locator('td').filter({hasText:'超出范围'})).toHaveCount(2);
  const type=await start(page,'2.2.2');
  await expect(type.result).toHaveText('4294967295 < 1');
  await type.click('unsigned char');
  await expect(type.result).toHaveText('-1 < 1');
  await expect(type.view.locator('.mini-feedback')).toContainText('最终存入 4');
  const code=await start(page,'2.4.3');
  await expect(code.result).toHaveText('B4H F3H');
  await code.click('中');
  await expect(code.result).toHaveText('D6H D0H');
  const ieee=await start(page,'2.3.3');
  await ieee.click('+∞');
  await expect(ieee.view.locator('.mini-feedback b')).toHaveText('+∞');
  await ieee.click('翻转第 0 位');
  await expect(ieee.view.locator('.mini-feedback b')).toHaveText('NaN');
  await ieee.click('最小规格化正数');
  await ieee.click('翻转第 23 位');
  await ieee.click('翻转第 31 位');
  await expect(ieee.view.locator('.mini-feedback b')).toHaveText('−0');
  const fp=await start(page,'2.6.7');
  await expect(fp.result).toHaveText('1.0₂ × 2³');
  await fp.click('向零');
  await expect(fp.result).toHaveText('1.1₂ × 2²');
  await fp.click('2 位');
  await expect(fp.result).toHaveText('1.11₂ × 2²');
});

test('第 3 章按概念进入窄传送、精确乘除和移位演示',async({page})=>{
  const ext=await start(page,'3.3.1','def-3-3-1-movs-movz');
  await ext.click('FEH');
  await expect(ext.view.locator('tbody tr td:last-child')).toHaveText(['112233FEH','000000FEH','FFFFFFFEH']);
  const narrow=await start(page,'3.3.1','def-3-3-1-truncate');
  await expect(narrow.result).toHaveText('5678H');
  const mul=await start(page,'3.3.2','def-3-3-2-mul-imul');
  await expect(mul.result).toHaveText('FFFFFFFFH : FFFFFFEBH');
  await mul.click('mull %ebx');
  await expect(mul.result).toHaveText('00000002H : FFFFFFEBH');
  await mul.click('-1');
  await mul.set('EBX 的初值（补码）',-1);
  await expect(mul.result).toHaveText('FFFFFFFEH : 00000001H');
  const div=await start(page,'3.3.2','def-3-3-2-div');
  await expect(div.result).toHaveText('商 -2，余 -1');
  await div.click('高位清零');
  await expect(div.result).toHaveText('商 1431655763，余 0');
  await div.click('CDQ 符号扩展');
  await div.click('-2147483648');
  await div.set('EBX 的初值（补码）',-1);
  await expect(div.result).toHaveText('商装不下');
  await div.set('EBX 的初值（补码）',0);
  await expect(div.result).toHaveText('除数为 0');
  const bits=await start(page,'3.3.3','def-3-3-3-shift-count');
  await expect(bits.result).toHaveText('00000006H');
  await bits.set('CL',32);
  await expect(bits.result).toHaveText('00000003H');
});

test('传值与指针、循环退出及结构体填充',async({page})=>{
  const args=await start(page,'4.1.3');
  const cells=args.view.locator('.mini-tiles').last().locator('div');
  await args.click('交换 p、q');
  await expect(cells).toHaveText(['a 的内容3','b 的内容8']);
  await args.click('交换 *p、*q');
  await expect(cells).toHaveText(['a 的内容8','b 的内容3']);
  const loop=await start(page,'4.2.2');
  await loop.click('i 等于 1 时 continue');
  await expect(loop.view.locator('.mini-tiles div')).toHaveText(['条件判断4 次','进入循环体3 次','实际输出2 次','更新 i3 次']);
  await loop.click('i 等于 1 时 break');
  await expect(loop.view.locator('.mini-tiles div').first()).toHaveText('条件判断2 次');
  const layout=await start(page,'4.3.2');
  await expect(layout.result).toHaveText('100CH');
  await layout.click('int · a · b');
  await expect(layout.result).toHaveText('1008H');
  await layout.click('按 1 B 紧凑排列');
  await expect(layout.result).toHaveText('1006H');
});

test('文件偏移独立于运行地址，重定位位移随整体平移保持不变',async({page})=>{
  const elf=await start(page,'5.2.2');
  await expect(elf.flow).toContainText('没有对应字节');
  await elf.click('.rodata');
  await elf.set('节内偏移',3);
  await expect(elf.flow.locator('li b')).toHaveText(['1E8H','9FH','2003H']);
  await elf.click('整体移高 4000H');
  await expect(elf.flow.locator('li b')).toHaveText(['1E8H','9FH','6003H']);
  const rel=await start(page,'5.4.2');
  await expect(rel.flow).toContainText('1BH');
  await rel.click('加 2000H');
  await expect(rel.flow).toContainText('1BH');
  await rel.set('目标在原布局中的地址',0x1000);
  await expect(rel.flow).toContainText('−05H');
});

test('容量、脏位和别名，核对芯片、Cache 与 VIPT 的计算',async({page})=>{
  const mem=await start(page,'6.2.5');
  await expect(mem.flow).toContainText('选中第 2 组');
  await expect(mem.result).toHaveText('1123H');
  await mem.click('16 位');
  await expect(mem.flow).toContainText('16 片');
  const write=await start(page,'6.4.4');
  const last=write.view.locator('tbody tr:last-child td');
  await expect(last).toHaveText(['回写','13','1','10','0 次']);
  await write.click('访问冲突块后');
  await expect(last).toHaveText(['回写','无','—','13','1 次']);
  await write.click('行不在 Cache');
  await write.click('非写分配');
  await expect(last).toHaveText(['回写','无','—','13','3 次']);
  const cache=await start(page,'7.3.3');
  await expect(cache.result).toHaveText('都在页内');
  await cache.click('4 路');
  await expect(cache.result).toHaveText('多取了 1 位');
  await expect(cache.view.locator('.mini-feedback')).toContainText('两个别名选到了不同组');
});

test('快表按进程区分、失效与重填，段越界优先于分页检查',async({page})=>{
  const tags=await start(page,'7.2.4','def-asid');
  await expect(tags.result).toHaveText('9020H');
  await tags.click('乙 · ASID 2');
  await expect(tags.flow).toContainText('未命中');
  await tags.click('查表并填入 TLB');
  await expect(tags.result).toHaveText('C020H');
  await tags.click('只改本进程页表');
  await expect(tags.flow).toContainText('旧翻译仍在');
  await tags.click('使本条翻译失效');
  await tags.click('查表并填入 TLB');
  await expect(tags.result).toHaveText('1C020H');
  await tags.click('甲 · ASID 1');
  await expect(tags.result).toHaveText('9020H');
  const access=await start(page,'7.4');
  await expect(access.result).toHaveText('#PF');
  await access.click('读');
  await expect(access.result).toHaveText('允许读');
  await access.set('起始偏移',4095);
  await expect(access.flow).toContainText('#GP');
  await expect(access.result).toHaveText('未进入');
});

test('中断、DMA、EOF 和流缓冲的边界',async({page})=>{
  const irq=await start(page,'8.2.3');
  await expect(irq.result).toHaveText('A → B → A');
  await irq.click('屏蔽 B');
  await expect(irq.result).toHaveText('B 等待');
  await irq.click('A、B 同时请求');
  await irq.click('IF = 0');
  await expect(irq.result).toHaveText('两者都等待');
  const dma=await start(page,'9.3.2');
  await expect(dma.view.locator('.mini-feedback b')).toHaveText('0 次');
  await dma.click('CPU 读数据寄存器');
  await expect(dma.view.locator('.mini-feedback b')).toHaveText('4 次');
  const file=await start(page,'9.2.3');
  await expect(file.flow).toContainText('本次短读');
  await file.set('第几次读取',4);
  await expect(file.flow).toContainText('到达 EOF');
  const stream=await start(page,'9.2.4');
  await stream.set('进度',10);
  await stream.click('全缓冲');
  await expect(stream.result).toHaveText('3 批');
  await stream.click('无缓冲');
  await expect(stream.result).toHaveText('9 批');
});
