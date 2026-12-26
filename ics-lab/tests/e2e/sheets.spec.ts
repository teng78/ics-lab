import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const sheets = [
  { title: 'IA-32 寄存器位数', filename: 'IA-32_寄存器位数速查.pdf', pdf: './sheets/ia32-registers.pdf', example: 'ECX' },
  { title: '汇编指令', filename: '汇编指令速查表_开卷手抄版.pdf', pdf: './sheets/assembly.pdf', example: 'movl' },
  { title: 'C 语言数据类型', filename: 'C语言数据类型_字节与位数速查_A4上半页.pdf', pdf: './sheets/c-types.pdf', example: 'long double' },
];

test('左侧目录切换速查表，预览可查找、缩放，下载保留原文件', async ({ page }) => {
  await page.goto('/#/unit/u-6-1-2');
  const link = page.locator('.sidebar a[href="#/sheets"]');
  await link.click();
  await expect(page.locator('h1')).toHaveText('速查表');
  const nav = page.getByRole('navigation', { name: '切换速查表' });
  const input = page.getByRole('searchbox', { name: '在本表中查找' });
  for (const item of sheets) {
    const tab = nav.getByRole('link', { name: item.title });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-current', 'page');
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.sheets__text text').first()).toContainText(item.title);
    await expect(page.locator('.sheets__paper img')).toHaveAttribute('alt', item.filename);
    await expect(page.getByText('打开原件')).toHaveAttribute('href', item.pdf);
    await input.fill(item.example);
    await expect(page.locator('.sheets__text rect.active')).toBeInViewport();
    await input.press('Enter');
    await expect(page.locator('.sheets__find [role=status]')).toContainText('2 /');
    await page.getByRole('button', { name: '放大', exact: true }).click();
    await expect(page.getByRole('button', { name: '重置缩放' })).toHaveText('125%');
    await expect(page.locator('.sheets__text rect.active')).toBeInViewport();
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByText('下载 PDF').click()]);
    expect(download.suggestedFilename()).toBe(item.filename);
    expect(readFileSync(await download.path()).equals(readFileSync(resolve('public', item.pdf)))).toBeTruthy();
    await download.delete();
  }
});

test('首页与站内搜索都能打开速查表，重新载入后仍定位到搜索结果', async ({ page }) => {
  await page.goto('/#/');
  await page.locator('.tool-list a[href="#/sheets"]').click();
  await expect(page.locator('.sheets__text')).toBeVisible();
  await page.goto('/#/search?q=XMM7');
  await page.locator('.search__hits a[href^="#/sheets/"]').first().click();
  await page.reload();
  await expect(page.locator('.sheets__find input')).toHaveValue('XMM7');
  await expect(page.locator('.sheets__text rect.active')).toBeInViewport();
  await page.locator('.sheets__find input').fill('NOT_IN_THIS_SHEET');
  await expect(page.locator('.sheets__find [role=status]')).toHaveText('未找到');
});
