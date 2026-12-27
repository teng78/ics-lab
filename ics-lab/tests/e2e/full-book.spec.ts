import { expect,test } from '@playwright/test';

test('全书、原有范围、星标与新增三章使用同一份进度，筛选链接可分享',async({page})=>{
  await page.goto('/#/');
  const filters=page.getByRole('group',{name:'筛选课程目录'});
  const unitLinks=page.locator('.chapter-index .unit-list a');
  await expect(filters.locator('small')).toHaveText(['193','125','34','34']);
  await filters.getByText('星标内容',{exact:false}).first().click();
  await expect(page).toHaveURL(/scope=star/);
  await expect(unitLinks).toHaveCount(34);
  await expect(unitLinks.locator('.book-star')).toHaveCount(34);
  await page.reload();
  await expect(unitLinks).toHaveCount(34);
  await unitLinks.filter({hasText:'逻辑地址到线性地址'}).click();
  await expect(page.locator('article.unit .unit__crumb .book-star')).toContainText('★ 所属节 7.5 标星');
  await expect(page.locator('article.unit h1')).toContainText('7.5.1');
  await page.keyboard.press('r');
  await expect(page.getByRole('button',{name:'取消已读'}).first()).toBeVisible();
  await page.goBack();
  await expect(page.locator('.scope-status')).toContainText('1 / 34');
  await filters.locator('button').last().click();
  await expect(unitLinks).toHaveCount(34);
  await expect(unitLinks.locator('.book-star')).toHaveCount(0);
  await expect(page.locator('.scope-status')).toContainText('0 / 34');
  await expect(page.locator('.home-start span')).toContainText('10.1.1');
  await filters.locator('button').nth(1).click();
  await expect(page.locator('.chapter-row')).toHaveCount(9);
  await page.getByRole('button',{name:'全部展开'}).click();
  await expect(unitLinks).toHaveCount(125);
  await filters.locator('button').first().click();
  await expect(page.locator('.chapter-row')).toHaveCount(12);
  await expect(page.locator('.progress-line')).toContainText('1 / 193');
});

test('星标讲义与往年卷能按小问双向定位',async({page})=>{
  for(const [id,ref] of [
    ['u-7-5-1','pp-2013ji-Q6-5'],['u-7-5-2','pp-2013ji-Q6-5'],
    ['u-5-5-4','pp-2018ji-Q9-1'],['u-8-3-3','pp-2018ji-Q9-1'],
  ]){
    await page.goto('/#/unit/'+id);
    await page.locator('.block__refs a').filter({hasText:ref}).click();
    const item=page.locator('.paper__sub#'+ref);
    await expect(item).toBeInViewport();
    await item.locator('a[href="#/unit/'+id+'"]').click();
    await expect(page.locator('article.unit h1')).toContainText(id.slice(2).replaceAll('-','.'));
  }
});

test('分享当前演示只携带数值，链接能恢复条件，越界时回退',async({page})=>{
  // Exercise the manual-copy fallback too, without touching the system clipboard.
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await page.goto('/#/unit/u-7-5-2?view=demo');
  await page.getByRole('button',{name:'页表项缺席'}).click();
  const figure=page.locator('[data-figure=paging]');
  await expect(figure).toContainText('未访问');
  await page.getByRole('button',{name:'复制演示链接'}).click();
  const href=await page.getByRole('textbox',{name:'当前演示链接'}).inputValue();
  expect(href).toMatch(/#\/unit\/u-7-5-2\?view=demo&v=1,3,122,2$/);
  await page.goto(href);
  await expect(page.locator('.bench-title')).toContainText('已载入分享参数');
  await expect(figure).toContainText('P = 0');
  await page.goto(href.replace('122,2','4095,0'));
  await expect(figure).toContainText('19FFFH');
  await page.goto(href.replace('122,2','4096,0'));
  await expect(page.locator('.lab--workbench')).toContainText('已使用默认条件');
  await expect(figure).toContainText('1907AH');
});

test('可达图、地址位和逐步等待图都能从图中核对',async({page})=>{
  await page.goto('/#/unit/u-7-7-3?view=demo');
  await page.getByRole('button',{name:'切断'}).click();
  const graph=page.locator('[data-figure=mark]');
  await expect(graph.locator('text').filter({hasText:'可回收'})).toHaveCount(3);
  await page.getByRole('button',{name:'指向 D'}).click();
  await expect(graph.locator('text').filter({hasText:'可回收'})).toHaveCount(0);
  await page.goto('/#/unit/u-11-3-2?view=demo');
  const host=page.locator('.bench-cells>div').nth(1).locator('b');
  await expect(host).toHaveText('257');
  await page.getByRole('button',{name:'翻转 IPv4 第 8 位，主机位'}).click();
  await expect(host).toHaveText('1');
  await page.goto('/#/unit/u-12-3-4?view=demo');
  const locks=page.locator('[data-figure=locks]');
  await expect(locks).toContainText('形成等待环');
  await locks.getByRole('button',{name:'上一步'}).click();
  await expect(locks).toContainText('无等待环');
  await expect(locks).toContainText('B 等 A 释放');
  await locks.getByRole('button',{name:'下一步'}).click();
  await expect(locks).toContainText('形成等待环');
  await page.getByRole('button',{name:'先 a 后 b'}).click();
  await expect(locks).toContainText('无等待环');
  await expect(locks).toContainText('持锁 无');
});

test('二级页表的精确输入、预测、对照和重置，独立页保留完整实验',async({page})=>{
  await page.goto('/#/unit/u-7-5-2?view=demo');
  const lab=page.locator('[data-topic="7.5.2"]');
  const result=lab.locator('.bench-output');
  await expect(result).toContainText('1907AH');
  await lab.getByRole('button',{name:'留作对照'}).click();
  await lab.getByRole('button',{name:'遮住结果'}).click();
  await expect(result).toBeHidden();
  const precise=lab.getByRole('spinbutton',{name:'页内偏移精确输入'});
  await precise.fill('4095');
  await precise.press('Enter');
  await lab.getByRole('button',{name:'看计算结果'}).click();
  await expect(result).toContainText('19FFFH');
  await expect(lab.locator('.bench-compare')).toContainText('1907AH');
  await precise.fill('4096');
  await precise.press('Enter');
  await expect(precise).toHaveValue('4095');
  await lab.getByRole('button',{name:'写只读页'}).click();
  await expect(result).toContainText('CR2 记录 00403FFFH');
  await lab.getByRole('button',{name:'重置实验'}).click();
  await expect(result).toContainText('1907AH');
  await expect(lab.locator('.bench-compare')).toHaveCount(0);
});

test('附录从原速查表切换，GCC 组合命令，GDB 对照两种单步路径',async({page})=>{
  await page.goto('/#/sheets');
  await page.getByRole('link',{name:'附录 A · GCC'}).click();
  await expect(page.locator('.cmd-shell code')).toContainText('gcc -S');
  await page.getByRole('button',{name:/汇编.*demo.o/}).click();
  await page.getByLabel('优化级别').selectOption('-O2');
  await page.getByLabel('-DLIMIT=8 定义宏').check();
  await expect(page.locator('.cmd-shell code')).toHaveText('gcc -c -O2 -Wall -g -DLIMIT=8 demo.c -o demo.o');
  await page.getByRole('link',{name:'附录 B · GDB'}).click();
  const step=(name:string)=>page.getByRole('button',{name,exact:true}).click();
  const status=page.locator('.cmd-stop');
  await step('run');await step('next');await step('step');
  await expect(status).toContainText('twice · 第 2 行');
  await expect(status).toContainText('#1 main()');
  await step('finish');
  await expect(status).toContainText('out = 6');
  await step('run');await step('next');await step('next');
  await expect(status).toContainText('main · 第 8 行');
  await page.getByRole('button',{name:'第 2 行断点'}).click();
  await step('run');await step('continue');
  await expect(status).toContainText('twice · 第 2 行');
  await page.goto('/#/search?q=-fPIC');
  await page.locator('a[href="#/sheets/gcc?q=-fPIC"]').click();
  await expect(page.getByRole('searchbox',{name:'查找附录命令'})).toHaveValue('-fPIC');
  await expect(page.locator('.cmd-table tbody tr')).toHaveCount(1);
  await expect(page.locator('.cmd-table')).toContainText('libshape.so');
});
