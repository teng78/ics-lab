import { test, expect, type Locator, type Page } from '@playwright/test';

const demo = (page: Page, no: string) => page.goto('/#/unit/u-'+ no.replaceAll('.','-')+'?view=demo');
async function slide(input: Locator, value: number) {
  await input.evaluate((node,n)=>{
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!;
    setter.call(node,String(n));
    node.dispatchEvent(new Event('input',{bubbles:true}));
  },value);
}

test('直接按难点进入图解，过滤小节后仍打开对应面板',async ({page})=>{
  await page.goto('/#/chapter/7?a=summary');
  const group=page.getByRole('group',{name:'按难点打开图解'});
  await group.getByRole('button',{name:/装入段寄存器/}).click();
  await expect(page.getByRole('dialog').locator('.mini-view')).toContainText('DS 隐藏部分');
  await page.keyboard.press('Escape');
  await page.getByRole('combobox',{name:'按小节筛选'}).selectOption('7.3');
  await group.getByRole('button',{name:/VIPT 容量/}).click();
  await expect(page.getByRole('dialog').locator('.mini-view')).toContainText('64 组');
  await page.keyboard.press('Escape');
  await page.goto('/#/chapter/2?a=summary');
  await group.getByRole('button',{name:/再看/}).click();
  await group.getByRole('button',{name:/商和余数/}).click();
  await expect(page.getByRole('dialog').locator('.mini-view')).toContainText('商 -2，余 -1');
  await expect(page.getByRole('dialog').getByRole('link',{name:'单独打开'})).toHaveAttribute('href',/panel=1/);
});

test('从章速记搜索并遮住释义，查段表，越界，重置，返回定义',async ({page})=>{
  await page.goto('/#/chapter/7?a=summary');
  await expect(page.locator('.sidebar [aria-current=page]')).toHaveText('概念速记与演示');
  const search=page.getByRole('searchbox',{name:'在本章查概念'});
  await search.fill('gdtr');
  const row=page.locator('.concept-table tbody tr').filter({hasText:'GDT、LDT 存在哪里'});
  await expect(row).toBeVisible();
  await page.getByRole('button',{name:'遮住释义自测'}).click();
  await expect(row.locator('.concept-question')).toBeHidden();
  await row.locator('.recall-reveal').click();
  await row.locator('summary').click();
  await expect(row.locator('.concept-question p')).toContainText('LLDT');
  const trigger=row.locator('.demo-trigger');
  await trigger.click();
  const dialog=page.getByRole('dialog');
  await expect(dialog).toContainText('4020H');
  await dialog.getByText('001FH · TI = 1',{exact:true}).click();
  await expect(dialog).toContainText('2018H');
  await expect(dialog).toContainText('4020H');
  await dialog.getByRole('button',{name:'装入 DS',exact:true}).click();
  await expect(dialog).toContainText('6020H');
  await dialog.getByRole('button',{name:'改表中基址'}).click();
  await expect(dialog).toContainText('仍在用旧的基址');
  await expect(dialog).toContainText('6020H');
  await dialog.getByRole('button',{name:'装入 DS',exact:true}).click();
  await expect(dialog).toContainText('7020H');
  await dialog.getByRole('button',{name:'DPL 3 → 0'}).click();
  await dialog.getByRole('button',{name:'装入 DS',exact:true}).click();
  await expect(dialog).toContainText('装入失败');
  await slide(dialog.getByRole('slider'),255);
  await expect(dialog).toContainText('#GP');
  await dialog.getByRole('button',{name:'恢复初始条件'}).click();
  await expect(dialog).toContainText('4020H');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await row.locator('a').click();
  await expect(page.locator('#def-segmented')).toBeInViewport();
});

test('知识关系图从第 4 步打开，切换演示并分享当前实验',async ({page})=>{
  await page.goto('/#/graph?path=read&step=4');
  const thread=page.locator('.thread');
  await expect(thread.locator('h3')).toHaveText('19H × 80H + 7AH = CFAH');
  await thread.locator('.demo-trigger').click();
  const dialog=page.getByRole('dialog');
  await expect(dialog).toContainText('2D4AH');
  await dialog.getByText('对照 · 大端',{exact:true}).click();
  await expect(dialog).toContainText('4A2DH');
  await dialog.getByText('假设缺页',{exact:true}).click();
  await expect(dialog.locator('.mini-feedback')).toContainText('停在翻译阶段');
  await expect(dialog.locator('.mini-tiles')).toHaveCount(0);
  await dialog.getByRole('button',{name:'二级页表',exact:true}).click();
  await expect(dialog.locator('.mini-flow')).toContainText('9024H');
  const direct=dialog.getByRole('link',{name:'单独打开'});
  await expect(direct).toHaveAttribute('href',/panel=1/);
  const [tab]=await Promise.all([page.waitForEvent('popup'),direct.click()]);
  await expect(tab.locator('.mini-view')).toContainText('1004H');
  await expect(tab.locator('.mini-view')).toContainText('500CH');
  await slide(tab.getByRole('slider',{name:'页内偏移'}),4095);
  await expect(tab.locator('.mini-view')).toContainText('09FFFH');
  await tab.getByRole('button',{name:'尚未驻留',exact:true}).click();
  await expect(tab.locator('.mini-flow')).toContainText('等待缺页处理');
  await tab.getByRole('button',{name:'本节实验',exact:true}).click();
  await expect(tab.locator('.lab')).toBeVisible();
  await tab.close();
  await page.keyboard.press('Escape');
  await thread.getByText('下一步',{exact:true}).click();
  await expect(thread.locator('h3')).toContainText('第 E 行');
  await thread.locator('.stop-tools a').click();
  await expect(page.locator('#explain')).toBeInViewport();
  await expect(page.locator('#explain h2')).toContainText('CFAH');
});

test('章内筛选、速记展开、题解和跨章回跳都保留正确小节',async ({page})=>{
  await page.goto('/#/chapter/2');
  await page.getByRole('button',{name:/看位权/}).click();
  await page.locator('.chapter-nav a[href$="a=summary"]').click();
  await expect(page.locator('.concept-table tbody tr:visible')).toHaveCount(6);
  await page.locator('.expand-concepts').click();
  await expect(page.locator('.concept-table tbody tr:visible')).toHaveCount(74);
  await page.getByRole('combobox',{name:'按小节筛选'}).selectOption('2.5');
  await expect(page.locator('.concept-table tbody tr:visible')).toHaveCount(9);
  await page.locator('.concept-table tbody tr').filter({hasText:'小端序'}).first().locator('a').click();
  await expect(page.locator('article.unit h1')).toContainText('2.5.2');
  await page.locator('.outline:visible a[href$="a=explain"]').click();
  const guide=page.locator('#explain');
  await guide.getByRole('button',{name:'遮住右栏'}).click();
  await guide.getByRole('button',{name:'核对第 1 行'}).click();
  await expect(guide.locator('.recall-reveal')).toHaveCount(2);
  await guide.locator('.try-change button').click();
  await expect(guide.locator('#explain-answer')).toContainText('4A2DH');
  await guide.locator('.explain-link').last().click();
  await expect(page.locator('article.unit h1')).toContainText('7.3.2');
  await expect(guide).toBeInViewport();
  const indent=await guide.locator('p').first().evaluate(el => {
    const style=getComputedStyle(el);
    return parseFloat(style.textIndent)/parseFloat(style.fontSize);
  });
  expect(indent).toBeCloseTo(2);
});

test('公式和定义旁边可单独演示，不触发阅读标记与原实验状态',async ({page})=>{
  await page.goto('/#/unit/u-3-2-3');
  const button=page.locator('.block--definition .demo-trigger').first();
  await button.click();
  await page.getByRole('dialog').getByText('MOV 读取内容',{exact:true}).click();
  const result=page.locator('.mini-flow li:last-child b');
  await expect(result).toHaveText('42');
  await slide(page.getByRole('slider',{name:'改写 1014H 处的整数'}),53);
  await expect(result).toHaveText('53');
  await page.getByRole('button',{name:'LEA 计算地址'}).click();
  await expect(result).toHaveText('1014H');
  await page.keyboard.press('r');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'标记已读'})).toBeVisible();
  await expect(page.locator('article.unit .lab')).toHaveCount(1);
});

test('搜索卡片直达答案，清除定位后可重新查看全章',async ({page})=>{
  await page.goto('/#/search?q=虚拟页表');
  await page.locator('.search__hits a[href*="chapter/7?a=summary"]').first().click();
  const rows=page.locator('.concept-table tbody tr:visible');
  await expect(rows).toHaveCount(1);
  await expect(rows.locator('.concept-question p')).toBeVisible();
  await page.getByRole('button',{name:'清除筛选'}).click();
  await expect(rows).toHaveCount(6);
  await expect(page).not.toHaveURL(/entry=/);
});

test('改变数组访问顺序、替换算法和写时复制的写入方',async ({page})=>{
  await demo(page,'6.1.4');
  const view=page.locator('.mini-view');
  await slide(view.getByRole('slider'),16);
  await expect(view).toContainText('命中 12 次');
  await view.getByText('按列读',{exact:true}).click();
  await expect(view).toContainText('缺失 16 次');
  await view.getByText('4 块',{exact:true}).click();
  await expect(view).toContainText('缺失 4 次');
  await demo(page,'6.4.3');
  await expect(view.locator('tr').last()).toContainText('淘汰 A');
  await expect(view.locator('tr').last()).toContainText('淘汰 B');
  await demo(page,'9.5.4');
  await view.getByText('父进程',{exact:true}).click();
  await view.getByText('重试写入',{exact:true}).click();
  await expect(view.locator('tbody tr').first().locator('td').last()).toHaveText('9');
  await expect(view.locator('tbody tr').last().locator('td').last()).toHaveText('7');
});
