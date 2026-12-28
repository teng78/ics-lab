import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const paper = '#/papers/pp-2018ji';
const guide = paper + '/guide';

async function verifyDownload(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('link', { name: '下载 MD' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('2018级计算机系统基础A卷逐题精讲.md');
  const original = await readFile(resolve('public/papers/pp-2018ji-guide.md'));
  expect((await readFile(await download.path())).equals(original)).toBe(true);
}

async function headingInView(page: Page, id: string) {
  const heading = page.locator('#' + id);
  await expect(heading).toBeInViewport();
  await expect.poll(() => heading.evaluate(el =>
    el.getBoundingClientRect().top >= (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0)
  )).toBe(true);
}

test('在对应的往年卷列表行、试卷和精讲页均可下载同一份 Markdown', async ({ page }) => {
  await page.goto('/#/papers');
  const row = page.locator('.papers__list tr').filter({ has: page.locator('a[href="' + paper + '"]') });
  await expect(row).toContainText('年级 2018');
  await expect(row.locator('.pg-read')).toHaveAttribute('href', guide);
  await verifyDownload(page);
  await row.locator('.pg-read').click();
  await expect(page.locator('.pg-reader h1')).toContainText('2018 级计算机系统基础 A 卷逐题精讲');
  await expect(page.locator('.pg-body table')).toHaveCount(26);
  await verifyDownload(page);
  await page.getByRole('link', { name: '返回试卷' }).click();
  await expect(page.locator('.pg-links--detail .pg-read')).toHaveAttribute('href', guide);
  await verifyDownload(page);
});

test('大题、选择小题和同一标题下的两个链接均能跳转，刷新后仍定位到当前题', async ({ page }) => {
  await page.goto('/' + paper);
  await expect(page.locator('.pg-jump')).toHaveCount(20);
  await page.locator('#pp-2018ji-Q4 .pg-jump').click();
  await headingInView(page, 'pg-q4');
  await expect(page.locator('.pg-outline [aria-current]')).toContainText('栈帧');
  await page.reload();
  await headingInView(page, 'pg-q4');
  await page.locator('#pg-q4 .pg-origin').click();
  await headingInView(page, 'pp-2018ji-Q4');
  await page.locator('#pp-2018ji-Q10-6 .pg-jump').click();
  await headingInView(page, 'pg-m6');
  await page.locator('#pg-m6 .pg-origin').click();
  await headingInView(page, 'pp-2018ji-Q10-6');
  await page.locator('.pg-read').click();
  for (const anchor of ['cache', 'q8', 'cache']) {
    await page.locator('.pg-body a[href$="?at=' + anchor + '"]').first().click();
    await headingInView(page, 'pg-q8');
    await expect(page.locator('.pg-outline [aria-current]')).toContainText('代码 Cache');
  }
  await page.locator('.pg-outline a').first().click();
  await headingInView(page, 'pg-answers');
  await page.locator('.pg-body a[href$="?at=stack"]').first().click();
  await headingInView(page, 'pg-stack');
});

test('检索进入精讲，网络中断时可重试并保留下载入口', async ({ page }) => {
  await page.goto('/#/search?scope=papers&q=' + encodeURIComponent('2018级精讲'));
  let offline = true;
  await page.route('**/papers/pp-2018ji-guide.md', route =>
    offline ? route.fulfill({ status: 503, body: 'Unavailable' }) : route.continue()
  );
  await page.locator('.search__hits a[href="' + guide + '"]').click();
  await expect(page.locator('.pg-reader [role=alert]')).toContainText('暂时无法打开');
  await expect(page.locator('.pg-download')).toHaveAttribute('href', './papers/pp-2018ji-guide.md');
  offline = false;
  await page.getByRole('button', { name: '重新加载' }).click();
  await expect(page.locator('.pg-origin')).toHaveCount(20);
  await expect(page.locator('.pg-outline a')).toHaveCount(13);
});
