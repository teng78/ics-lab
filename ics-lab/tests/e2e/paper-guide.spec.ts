import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const paper = '#/papers/pp-2018ji';
const guide = paper + '/guide';

function titleFor(year: string) {
  if (year === '2021') return '2021 年计算机系统基础期末 A 卷逐题详解';
  if (year === '2017') return '2017 级计算机系统基础逐题详解';
  return year + ' 级计算机系统基础 A 卷逐题' + (['2013', '2014'].includes(year) ? '详解' : '精讲');
}

async function verifyDownload(page: Page, year: string) {
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('link', { name: '下载 MD · ' + year }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(titleFor(year).replaceAll(' ', '') + '.md');
  const original = await readFile(resolve('public/papers/' + paperIdFor(year) + '-guide.md'));
  expect((await readFile(await download.path())).equals(original)).toBe(true);
}

function paperIdFor(year: string) {
  return 'pp-' + year + (year === '2021' ? '' : 'ji');
}

async function headingInView(page: Page, id: string) {
  const heading = page.locator('#' + id);
  await expect(heading).toBeInViewport();
  await expect.poll(() => heading.evaluate(el =>
    el.getBoundingClientRect().top >= (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0)
  )).toBe(true);
}

for (const { year, tables } of [
  { year: '2013', tables: 24 }, { year: '2014', tables: 44 },
  { year: '2015', tables: 24 }, { year: '2017', tables: 31 }, { year: '2018', tables: 26 },
  { year: '2021', tables: 31 },
]) {
  test(year + ' 原卷、列表和精讲均能下载同一份 Markdown', async ({ page }) => {
    const href = '#/papers/' + paperIdFor(year);
    await page.goto('/#/papers');
    const row = page.locator('.papers__list tr').filter({ has: page.locator('a[href="' + href + '"]') });
    const label = ['2014', '2017'].includes(year) ? year + ' 级资料（按文件名）' : '年级 ' + year;
    await expect(row).toContainText(year === '2021' ? '2021 年 12 月' : label);
    await expect(row.locator('.pg-read')).toHaveAttribute('href', href + '/guide');
    await expect(row.locator('.pg-download')).toHaveAttribute('download', titleFor(year).replaceAll(' ', '') + '.md');
    await verifyDownload(page, year);
    await row.locator('.pg-read').click();
    await expect(page.locator('.pg-reader h1')).toHaveText(titleFor(year));
    await expect(page.locator('.pg-body table')).toHaveCount(tables);
    await verifyDownload(page, year);
    await page.getByRole('link', { name: '返回试卷' }).click();
    await expect(page.locator('.pg-links--detail .pg-read')).toHaveAttribute('href', href + '/guide');
    await verifyDownload(page, year);
  });
}

test('2013 级十三题和六处图表、长答可往返原题，首表能直达题目', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/#/papers/pp-2013ji');
  await expect(page.locator('.paper__question h3 .pg-jump')).toHaveCount(13);
  for (const [id, anchor] of [
    ...Array.from({ length: 13 }, (_, i) => ['Q' + (i + 1), 'q' + (i + 1)]),
    ['Q4-1', 'stack'], ['Q6-5', 'answer6'], ['Q7-1', 'layout'],
    ['Q8-2', 'groups'], ['Q9-1', 'symtab'], ['Q12-1', 'answer12'],
  ]) {
    const question = 'pp-2013ji-' + id;
    await page.locator('#' + question + ' > :is(h3,h4) .pg-jump').click();
    await headingInView(page, 'pg-' + anchor);
    if (anchor === 'stack') await expect(page.locator('#pg-stack + pre')).toContainText('EBP - 0x04');
    if (anchor === 'symtab') await expect(page.locator('#pg-symtab + .table-scroll tbody tr')).toHaveCount(5);
    await page.locator('#pg-' + anchor + ' .pg-origin').click();
    await headingInView(page, question);
  }
  await page.locator('.pg-read').click();
  const table = page.locator('#pg-top + .table-scroll');
  await expect(table.locator('th')).toHaveText(['题号', '分值', '最终答案']);
  await expect(table.locator('tbody tr')).toHaveCount(13);
  await table.getByRole('link', { name: '13', exact: true }).click();
  await headingInView(page, 'pg-q13');
  await expect(page.locator('.pg-outline [aria-current]')).toContainText('第十三题');
});

test('手机搜索 2013 级详解，跳到第六题完整作答、刷新并返回答案表', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/search?scope=papers&q=' + encodeURIComponent('2013级详解'));
  await page.locator('.search__hits a[href="#/papers/pp-2013ji/guide"]').click();
  const table = page.locator('#pg-top + .table-scroll');
  await table.locator('a[href$="?at=answer6"]').click();
  await headingInView(page, 'pg-answer6');
  await page.reload();
  await headingInView(page, 'pg-answer6');
  await page.locator('.pg-body a[href$="?at=top"]').first().click();
  await headingInView(page, 'pg-top');
  expect(await table.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

test('2014 级七道大题和二十三个小问分别跳转，区分原卷中两个「3」和三段输出程序', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/#/papers/pp-2014ji');
  await expect(page.locator('.paper__question > h3 .pg-jump')).toHaveCount(7);
  await expect(page.locator('.paper__sub > h4 .pg-jump')).toHaveCount(23);
  for (const [id, anchor, heading] of [
    ['Q2', 'q2', '从 C 源码到 add'], ['Q2-3', 'q23', '画出 add 的栈帧'],
    ['Q2-4', 'q24', 'EFLAGS 和 jle'], ['Q3-2', 'q32', '待重定位字段'],
    ['Q6-3', 'q63', 'CPU 读取 067AH'], ['Q7-1', 'q7a', '两个字符串都没有换行'],
    ['Q7-2', 'q7b', '只有 stderr'], ['Q7-3', 'q7c', '只有 stdout'],
  ]) {
    const original = 'pp-2014ji-' + id;
    await page.locator('#' + original + ' > :is(h3,h4) .pg-jump').click();
    await headingInView(page, 'pg-' + anchor);
    await expect(page.locator('#pg-' + anchor)).toContainText(heading);
    await page.locator('#pg-' + anchor + ' .pg-origin').click();
    await headingInView(page, original);
  }
});

test('2014 级从搜索到全卷直接答案、栈帧图和教材索引，刷新后可回到对应原题', async ({ page }) => {
  await page.goto('/#/search?scope=papers&q=' + encodeURIComponent('2014级详解'));
  await page.locator('.search__hits a[href="#/papers/pp-2014ji/guide"]').click();
  await expect(page.locator('#pg-top')).toHaveText('全卷直接答案');
  await page.locator('.pg-body a[href$="?at=stack"]').first().click();
  await headingInView(page, 'pg-stack');
  await page.reload();
  await headingInView(page, 'pg-stack');
  await expect(page.locator('#pg-stack + p + pre')).toContainText('i = 0xFFFFFFFF');
  await page.locator('#pg-stack .pg-origin').click();
  await headingInView(page, 'pp-2014ji-Q2-3');
  await page.locator('.pg-read').click();
  await page.locator('.pg-outline a[href$="?at=book"]').click();
  await expect(page.locator('#pg-book')).toBeInViewport();
  await page.locator('.pg-body a[href$="?at=top"]').last().click();
  await headingInView(page, 'pg-top');
});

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

test('2017 级原题与详解按小问往返，节、装载段、数组分块和命中率分别定位', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/#/papers/pp-2017ji');
  await expect(page.locator('.paper__question > h3 .pg-jump')).toHaveCount(10);
  await expect(page.locator('.paper__sub > h4 .pg-jump')).toHaveCount(33);
  for (const [id, anchor, text] of [
    ['Q3-2', 'q3-2', '第一次执行第 18 行'], ['Q3-5', 'paging', '分段、分页'],
    ['Q6-1', 'q6-1', '画到每一个字节'], ['Q7-2', 'q7-2', '节和段'],
    ['Q7-4', 'q7-4', '谁定义'], ['Q7-5', 'q7-5', '符号与装载段'],
    ['Q9-3', 'arrayblocks', '33 个块'], ['Q9-5', 'stackaddr', '入口 ESP'],
    ['Q9-7', 'hit', '为什么是 510'], ['Q10-2', 'q10-2', '用户态进入内核态'],
  ]) {
    const question = 'pp-2017ji-' + id;
    await page.locator('#' + question + ' > h4 .pg-jump').click();
    await headingInView(page, 'pg-' + anchor);
    await expect(page.locator('#pg-' + anchor)).toContainText(text);
    await page.locator('#pg-' + anchor + ' .pg-origin').click();
    await headingInView(page, question);
  }
});

test('手机从搜索进入 2017 级答案汇总，跳转到命中率推演并刷新', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/search?scope=papers&q=' + encodeURIComponent('2017级详解'));
  await page.locator('.search__hits a[href="#/papers/pp-2017ji/guide"]').click();
  await expect(page.locator('#pg-top')).toHaveText('全卷直接答案');
  await page.locator('.pg-body a[href$="?at=hit"]').first().click();
  await headingInView(page, 'pg-hit');
  await page.reload();
  await headingInView(page, 'pg-hit');
  await page.locator('#pg-hit .pg-origin').click();
  await headingInView(page, 'pp-2017ji-Q9-7');
});

test('2021 期末从答案速查跳到第四题，按小问往返原题和详解', async ({ page }) => {
  await page.goto('/#/search?scope=papers&q=' + encodeURIComponent('2021期末答案'));
  await page.locator('.search__hits a[href="#/papers/pp-2021/guide"]').click();
  await expect(page.locator('#pg-top')).toHaveText('全卷直接答案');
  await page.locator('.pg-heading a[href$="?at=q4"]').click();
  await headingInView(page, 'pg-q4');
  await page.locator('#pg-q4-2 .pg-origin').click();
  await headingInView(page, 'pp-2021-Q4-2');
  await expect(page.locator('.paper__question > h3 .pg-jump')).toHaveCount(8);
  await expect(page.locator('.paper__sub > h4 .pg-jump')).toHaveCount(23);
  await page.locator('#pp-2021-Q6-4 .pg-jump').click();
  await headingInView(page, 'pg-lru');
  await page.reload();
  await headingInView(page, 'pg-lru');
  await page.locator('#pg-lru .pg-origin').click();
  await headingInView(page, 'pp-2021-Q6-4');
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
