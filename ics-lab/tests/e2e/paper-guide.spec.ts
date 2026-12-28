import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const paper = '#/papers/pp-2018ji';
const guide = paper + '/guide';

async function verifyDownload(page: Page, year: string) {
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('link', { name: '下载 MD · ' + year }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(year + '级计算机系统基础A卷逐题精讲.md');
  const original = await readFile(resolve('public/papers/pp-' + year + 'ji-guide.md'));
  expect((await readFile(await download.path())).equals(original)).toBe(true);
}

async function headingInView(page: Page, id: string) {
  const heading = page.locator('#' + id);
  await expect(heading).toBeInViewport();
  await expect.poll(() => heading.evaluate(el =>
    el.getBoundingClientRect().top >= (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0)
  )).toBe(true);
}

for (const { year, tables } of [{ year: '2015', tables: 24 }, { year: '2018', tables: 26 }]) {
  test(year + ' 级原卷、列表和精讲均能下载同一份 Markdown', async ({ page }) => {
    const href = '#/papers/pp-' + year + 'ji';
    await page.goto('/#/papers');
    const row = page.locator('.papers__list tr').filter({ has: page.locator('a[href="' + href + '"]') });
    await expect(row).toContainText('年级 ' + year);
    await expect(row.locator('.pg-read')).toHaveAttribute('href', href + '/guide');
    await expect(row.locator('.pg-download')).toHaveAttribute('download', year + '级计算机系统基础A卷逐题精讲.md');
    await verifyDownload(page, year);
    await row.locator('.pg-read').click();
    await expect(page.locator('.pg-reader h1')).toContainText(year + ' 级计算机系统基础 A 卷逐题精讲');
    await expect(page.locator('.pg-body table')).toHaveCount(tables);
    await verifyDownload(page, year);
    await page.getByRole('link', { name: '返回试卷' }).click();
    await expect(page.locator('.pg-links--detail .pg-read')).toHaveAttribute('href', href + '/guide');
    await verifyDownload(page, year);
  });
}

test('2015 级十二道大题及栈帧图、页表加分步骤、Cache 块图分别定位到本卷原题', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/#/papers/pp-2015ji');
  await expect(page.locator('.paper__question h3 .pg-jump')).toHaveCount(12);
  for (const [id, text, anchor] of [
    ['Q6-1', '栈帧图', 'stack'], ['Q9-3', '页表加分步骤', 'bonus'], ['Q10-4', 'Cache 块图', 'blocks'],
  ]) {
    const question = 'pp-2015ji-' + id;
    await page.locator('#' + question).getByRole('link', { name: text }).click();
    await headingInView(page, 'pg-' + anchor);
    await page.locator('#pg-' + anchor + ' .pg-origin').click();
    await headingInView(page, question);
  }
  await page.locator('#pp-2015ji-Q12 h3 .pg-jump').click();
  await headingInView(page, 'pg-q12');
  await page.reload();
  await headingInView(page, 'pg-q12');
  const active = page.locator('.pg-outline [aria-current]');
  await expect(active).toContainText('十二');
  await expect(active).toBeInViewport({ ratio: 0.95 });
  await page.locator('.pg-body a[href$="?at=top"]').click();
  await headingInView(page, 'pg-top');
  await expect(active).toContainText('全卷速查');
  await expect(active).toBeInViewport({ ratio: 0.95 });
  await page.locator('.pg-body a[href$="?at=book"]').click();
  await headingInView(page, 'pg-book');
  await expect(active).toContainText('教材定位');
  await expect(active).toBeInViewport({ ratio: 0.95 });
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
