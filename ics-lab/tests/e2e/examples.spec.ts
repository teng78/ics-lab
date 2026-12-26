import { expect, test } from '@playwright/test';
import { pathToFileURL } from 'node:url';

test('例题精选首题包含完整推演，可返回列表，下载的 HTML 可离线使用', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#/');
  await page.getByRole('navigation', { name: '主导航' }).getByText('例题精选').click();
  await expect(page.locator('h1')).toHaveText('例题精选');
  const first = page.locator('.example-list > li').first();
  await expect(first).toContainText('例题 01');
  await expect(first).toContainText('第 7 章 · 习题 4');
  await first.getByText('开始推演').click();
  await expect(page).toHaveURL(/\/examples\/memory-library\.html$/);
  await expect(page.locator('.tracegroup')).toHaveCount(6);
  await page.locator('.dots button').nth(4).click();
  await expect(page.locator('.trstep.active')).toContainText('CFAH → 4AH');
  await page.getByRole('button', {name: '下一步'}).click();
  await expect(page.locator('.trstep.active')).toContainText('CFBH → 2DH');
  await expect(page.locator('.laststrip')).toContainText('2D4AH');
  await page.getByText('图书馆类比', { exact: true }).click();
  await page.getByRole('button', {name:'再借一次'}).click();
  await expect(page.locator('.explain')).toContainText('便签有效');
  await page.locator('nav').getByText('地址计算').click();
  await page.getByRole('button', {name: '大端'}).click();
  await expect(page.locator('.result strong')).toHaveText('4A2DH');
  await page.locator('nav').getByText('二级页表').click();
  await expect(page.locator('.walkgrid')).toContainText('0x003FCC08');
  await page.getByRole('button', { name: '模拟读取' }).click();
  await expect(page.locator('#feedback')).toContainText('读取成功');
  await page.locator('nav').getByText('原题自测').click();
  await page.locator('.choice').nth(1).click();
  await expect(page.locator('.feedback')).toContainText('答对了');
  await page.getByRole('link', { name: '返回 ICS Lab 例题精选' }).click();
  await expect(page.locator('h1')).toHaveText('例题精选');

  const [download] = await Promise.all([page.waitForEvent('download'), first.getByText('下载 HTML').click()]);
  const saved = test.info().outputPath('download.html');
  await download.saveAs(saved);
  await context.setOffline(true);
  await page.goto(pathToFileURL(saved).href);
  await expect(page.locator('.laststrip')).toContainText('2D4AH');
  await expect(page.locator('.to-index')).toBeHidden();
  await page.getByRole('button', {name:'思路图', exact:true}).click();
  await expect.poll(() => page.locator('dialog img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(900);
  await page.keyboard.press('Escape');
  await page.locator('nav').getByText('图书馆类比').click();
  await expect.poll(() => page.locator('.picture img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(900);
  expect(errors).toEqual([]);
});

test('手机目录、章节概览和搜索结果可进入例题', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#/');
  await page.getByRole('button', {name:'打开目录'}).click();
  await page.locator('.drawer').getByRole('link', {name:'例题精选', exact:true}).click();
  await expect(page.locator('h1')).toHaveText('例题精选');
  await page.locator('.example__source a').first().click();
  await expect(page.locator('h1')).toContainText('第 7 章');
  await page.locator('.chapter-examples').getByText('内存图书馆', {exact:false}).click();
  await expect(page.locator('.traceboard')).toBeVisible();
  await page.goto('/#/search?q=067AH');
  await page.locator('.search__hits a').filter({hasText: '内存图书馆'}).first().click();
  for (const tab of ['题图跟读', '图书馆类比', '地址计算', '二级页表', '原题自测']) {
    await page.locator('nav').getByText(tab, {exact:true}).click();
    await expect(page.locator('nav a[aria-current="page"]')).toHaveText(tab);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
  await page.setViewportSize({width:320,height:700});
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
