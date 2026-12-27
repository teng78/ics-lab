import { expect, test } from '@playwright/test';

test('打开目录中的单元后，首页能续读并显示真实进度', async ({ page }) => {
  await page.goto('/#/');
  await page.getByRole('button', {name: '展开第 3 章'}).click();
  await page.getByRole('link', {name: /3\.2\.3 寻址方式/}).click();
  await page.getByRole('button', {name: '标记已读'}).click();
  await expect(page.locator('.sidebar details[open]')).toHaveCount(1);
  await page.getByRole('link', {name: 'ICS Lab'}).click();
  await expect(page.getByRole('link', {name: '继续学习'})).toHaveAttribute('href', '#/unit/u-3-2-3');
  await expect(page.locator('.study-summary')).toContainText('1 / 193');
});

test('手机上先读讲义，可用目录切换、关闭和跳转实验', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#/unit/u-3-2-3');
  await expect(page.locator('.unit h1')).toBeVisible();
  await expect(page.locator('.sidebar')).toBeHidden();
  const menu = page.getByRole('button', {name:'打开目录'});
  await menu.click();
  await expect(page.locator('.sidebar [aria-current=page]')).toContainText('3.2.3');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await page.getByRole('link', {name:'互动实验', exact:true}).click();
  await expect(page.locator('article.unit .lab').first()).toBeInViewport();
  await expect(page.locator('article.unit .lab').first()).toBeVisible();
});

test('搜索结果定位正文，后退时恢复关键词', async ({page})=>{
  await page.goto('/#/search');
  const input = page.getByRole('searchbox');
  await input.fill('比例变址');
  const result = page.locator('.search__hits a[href*="u-3-2-3?a="]').first();
  await result.click();
  await expect(page.locator('.unit h1')).toContainText('3.2.3');
  const anchor = new URLSearchParams(page.url().split('?')[1]).get('a')!;
  await expect(page.locator('[id="' + anchor + '"]')).toBeInViewport();
  await page.goBack();
  await expect(input).toHaveValue('比例变址');
});

test('复习卡默认隐藏答案，能自评并筛选出已经掌握的卡片', async ({page}) => {
  await page.goto('/#/cards');
  const first = page.locator('.cards-page .card').first();
  await expect(first.getByRole('button', {name:'翻面'})).toBeVisible();
  await expect(first.locator('.card__back')).toHaveCount(0);
  await first.getByRole('button', {name:'翻面'}).click();
  await expect(first.locator('.card__back')).toBeVisible();
  await first.getByRole('button', {name:'掌握',exact:true}).click();
  await page.reload();
  await page.getByRole('button',{name:'掌握（1）'}).click();
  await expect(page.locator('.cards-page .card')).toHaveCount(1);
  await expect(first.getByText('掌握',{exact:true}).first()).toBeVisible();
});

test('汇编指令以内联代码显示，保留立即数和寄存器', async ({page}) => {
  await page.goto('/#/unit/u-3-2-3');
  await expect(page.locator('.callout--tip code').filter({hasText:'movl (%eax), %edx'})).toHaveCount(1);
  await expect(page.locator('.block--definition code').filter({hasText:'movl $20, %edx'})).toHaveCount(1);
});

test('在关系图中选择章节，只显示该章的前后关系', async ({page}) => {
  await page.goto('/#/graph');
  const chapter = page.getByRole('button',{name:/第 3 章 程序转换/});
  await chapter.click();
  await expect(chapter).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.graph__chapter-block')).toHaveCount(1);
  await expect(page.locator('.graph__links')).toContainText('第 1 章');
  await expect(page.locator('.graph__links')).toContainText('第 4 章');
  await expect(page.locator('.map-chooser path[marker-end]')).toHaveCount(await page.locator('.graph__links p').count());
  await page.getByRole('button',{name:'查看全部章节'}).click();
  await expect(page.locator('.graph__chapter-block')).toHaveCount(12);
});

test('手机上的汇编长选项可完整折行并勾选', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#/unit/u-4-1-3');
  const option = page.locator('.exercise__options label').filter({hasText:'leal -8(%ebp), %eax'}).first();
  await option.click();
  await expect(option.getByRole('radio')).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
