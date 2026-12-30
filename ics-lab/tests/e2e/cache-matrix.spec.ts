import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const lesson = '/examples/cache-matrix.html';
const frame = (page: Page, n: number) => page.locator('#frames [data-go="' + n + '"]');

test('第五张卡能打开原卷、各问、详解，下载后离线可重放', async ({ page, context }) => {
  await page.goto('/#/examples');
  const card = page.locator('.example-list > li').nth(4);
  await expect(card.locator('h2')).toHaveText('矩阵求和与 Cache 缺失率');
  await expect.poll(() => card.locator('img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(960);
  await card.locator('.example__source a').click();
  await expect(page).toHaveURL(/pp-2014ji\?q=pp-2014ji-Q5$/);
  await page.locator('.pg-example[href$="#column96"]').click();
  await expect(page.locator('#counter')).toHaveText('第 129 / 12288 次');
  await page.locator('#openProblem').click();
  await expect(page.locator('dialog pre')).toHaveCount(2);
  await expect(page.getByRole('dialog')).toContainText('sum2_matrix');
  await page.keyboard.press('Escape');
  await page.locator('#reading').click();
  await expect(page).toHaveURL(/guide\?at=q53$/);
  await page.locator('.pg-example[href$="#row64"]').click();
  await expect(page.locator('#counter')).toHaveText('第 1 / 8192 次');

  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[download]').click()]);
  expect(download.suggestedFilename()).toBe('矩阵求和与Cache缺失率-例题05.html');
  const file = test.info().outputPath(download.suggestedFilename());
  await download.saveAs(file);
  expect((await readFile(file)).equals(await readFile('public' + lesson))).toBe(true);
  await context.setOffline(true);
  await page.goto(pathToFileURL(file).href + '#column96?step=4098');
  await expect(page.locator('#detail')).toContainText('块 1528');
  await page.locator('#prev').click();
  await expect(page.locator('#stats .stat').nth(3)).toContainText('0');
  await expect(page.locator('.net:visible')).toHaveCount(0);
});

test('按行的两问分别展示八个整数和用完后的行号互换', async ({ page }) => {
  await page.goto(lesson + '#row64');
  await expect(page.locator('#detail .cells button')).toHaveText(['0','1','2','3','4','5','6','7']);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#address')).toContainText('dest[63][0]');
  await expect(page.locator('#detail')).toContainText('块 1016');
  await frame(page, 16).click();
  await expect(page.locator('#address')).toContainText('命中');
  await expect(page.locator('#detail .read')).toHaveText('7');
  await page.locator('#next').click();
  await expect(page.locator('#detail .read')).toHaveText('8');
  await expect(page.locator('#address')).toContainText('首次缺失');
  await frame(page, 8192).click();
  await expect(page.locator('#stats b')).toHaveText(['8192','7168','1024','0','12.5%','12.5%']);
  await page.locator('.tab[data-mode=row128]').click();
  await frame(page, 8193).click();
  await expect(page.locator('#address')).toContainText('块 1536');
  await expect(page.locator('#detail')).toContainText('块 512');
  await page.locator('#query').click();
  await expect(page.locator('#history')).toContainText('dest[64][0…7]');
  await expect(page.locator('#history')).toContainText('src[64][0…7]');
  await page.locator('#close').click();
  await frame(page, 16384).click();
  await expect(page.locator('#stats b')).toHaveText(['16384','14336','2048','1024','12.5%','12.5%']);
});

test('按列跨过 127 次读取后命中，检查第 504 行和 128 列反例', async ({ page }) => {
  await page.goto(lesson + '#column96');
  await expect(page.locator('#address')).toContainText('127');
  await expect(page.locator('#band button.first')).toHaveCount(12);
  await frame(page, 128).click();
  await expect(page.locator('#occupy')).toHaveText('已占 128 / 1024');
  await page.locator('#next').click();
  await expect(page.locator('#detail .read')).toHaveText('1');
  await expect(page.locator('#stats b')).toHaveText(['129','1','128','0','99.22%','12.5%']);
  await page.locator('#detail .cells button').last().click();
  await expect(page.locator('#counter')).toContainText('897 /');
  await expect(page.locator('#detail .read')).toHaveText('7');
  await page.locator('#band [data-col="8"]').click();
  await expect(page.locator('#counter')).toContainText('1025 /');
  await expect(page.locator('#address')).toContainText('首次缺失');
  await frame(page, 4098).click();
  await page.reload();
  await expect(page.locator('#address')).toContainText('src[42][0…7]');
  await expect(page.locator('#detail .read')).toHaveText('32');
  await page.locator('#query').click();
  await page.locator('#history [data-go="981"]').click();
  await expect(page.locator('#detail .read')).toHaveText('7');
  await page.locator('#experiment [data-compare="128"]').click();
  await expect(page.locator('.slot').first()).toContainText('第 0 行不变');
  await expect(page.locator('.slot').last()).toContainText('换出块 0');
  await page.locator('#experiment [data-compare="129"]').click();
  await expect(page.locator('.slot').first()).toContainText('命中');
  await expect(page.locator('.slot').last()).toContainText('换入块 0');
  await frame(page, 12288).click();
  await expect(page.locator('#stats b')).toHaveText(['12288','10752','1536','512','12.5%','12.5%']);
});

test('首屏全景直接显示 1024 行 × 8 个 int，可按格定位第 1019 行并回放', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(lesson + '#row64?step=56');
  const map = page.locator('#map');
  await expect(map).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#cacheRows [data-line]')).toHaveCount(0);
  await expect(page.locator('#cacheScroll')).toBeHidden();
  type Grid = { left: number; top: number; dx: number; dy: number; cols: number; rows: number; unit: number };
  const { grid, width, height } = await map.evaluate(el => ({
    grid: (el as HTMLCanvasElement & { geom: Grid }).geom, width: el.clientWidth, height: el.clientHeight,
  }));
  expect(width).toBeGreaterThan(1000);
  expect(height).toBeGreaterThan(250);
  expect(grid).toMatchObject({ cols: 16, rows: 64 });
  const cell = (line: number, slot: number) => ({
    x: grid.left + Math.floor(line / grid.rows) * grid.dx + (slot + 0.5) * grid.unit,
    y: grid.top + (line % grid.rows + 0.5) * grid.dy,
  });
  await map.hover({ position: cell(1019, 3) });
  await expect(page.locator('#tip')).toBeVisible();
  await expect(page.locator('#tip')).toContainText('行 1019');
  await expect(page.locator('#tip')).toContainText('dest[63][27]');
  await expect(page.locator('#tip')).toContainText('已读');
  await expect(page.locator('#detail')).toContainText('本行已读 4 / 8');
  await map.hover({ position: cell(1019, 4) });
  await expect(page.locator('#tip')).toContainText('dest[63][28]');
  await expect(page.locator('#tip')).toContainText('已装入，待读');
  await map.click({ position: cell(1019, 0) });
  await expect(page.locator('#counter')).toContainText('50 /');
  await expect(page.locator('#detail .read')).toHaveText('24');
  await page.locator('#query').click();
  await expect(page.locator('#history')).toContainText('dest[63][24…31]');
  await page.locator('#close').click();
  await expect(page.locator('#detail .cells button')).toHaveCount(8);
  await page.locator('#detail .cells button').nth(3).click();
  await expect(page.locator('#counter')).toContainText('56 /');
  await expect(page.locator('#detail .read')).toHaveText('27');
  await expect(page.locator('#stats')).toBeInViewport({ ratio: 1 });
  await map.click({ position: cell(1023, 7) });
  await expect(page.locator('#history')).toContainText('空行');
  await expect(page.locator('#lineNo')).toHaveValue('1023');
});

test('展开后逐行列出 1024 × 8 个 int，点单元回放，点行号查记录', async ({ page }) => {
  await page.goto(lesson + '#row64?step=56');
  await page.locator('#expand').click();
  await expect(page.locator('#wideCache')).toBeVisible();
  const rows = page.locator('#cacheRows [data-line]');
  await expect(rows).toHaveCount(1024);
  expect(await rows.evaluateAll(items => items.every((row, index) =>
    row.getAttribute('data-line') === String(index) &&
    Array.from(row.querySelectorAll('[data-slot]'), cell => cell.getAttribute('data-slot')).join() === '0,1,2,3,4,5,6,7'
  ))).toBe(true);

  const row = page.locator('#cacheRows [data-line="1019"]');
  await expect(row.locator('[data-slot="3"].read')).toBeInViewport();
  await expect(row.locator('.read')).toHaveAttribute('title', /dest\[63\]\[27\]/);
  await expect(page.locator('#wideState')).toContainText('行 1019，格 3');
  await page.locator('#wideNext').click();
  await expect(page.locator('#wideState')).toContainText('src[0][28]');
  await page.locator('#widePrev').click();
  await page.fill('#seekLine', '0');
  await page.locator('#seek').click();
  await expect(page.locator('#cacheRows [data-line="0"] .line-index')).toBeInViewport();
  await page.locator('#followNow').click();
  await expect(row.locator('.read')).toBeInViewport();
  await row.locator('[data-slot="0"]').click();
  await expect(page.locator('#wideState')).toContainText('dest[63][24]');
  await row.locator('.line-index').click();
  await expect(page.locator('#history')).toContainText('dest[63][24…31]');
  await page.locator('#close').click();
  await page.locator('#cacheScroll').evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(page.locator('#cacheRows [data-line="1023"] [data-slot="7"]')).toBeInViewport();
  await page.locator('#collapse').click();
  await expect(page.locator('#cacheScroll')).toBeHidden();
  await expect(page.locator('#counter')).toContainText('50 /');
  await expect(page.locator('#detail .read')).toHaveText('24');
});

test('按列读取自动跟随到第 504 行，首次替换可前后还原整个块', async ({ page }) => {
  await page.goto(lesson + '#column96?step=129');
  await page.locator('#expand').click();
  const first = page.locator('#cacheRows [data-line="0"] [data-slot="1"].read');
  await expect(first).toBeInViewport();
  await expect(first).toHaveAttribute('title', /src\[0\]\[1\]/);
  await page.locator('#collapse').click();
  await frame(page, 4098).click();
  await page.locator('#expand').click();
  const row = page.locator('#cacheRows [data-line="504"]');
  await expect(row.locator('[data-slot="0"].read')).toBeInViewport();
  await expect(row.locator('.read')).toHaveAttribute('title', /dest\[63\]\[32\]/);
  await expect(row.locator('[data-slot="7"]')).toHaveAttribute('title', /dest\[63\]\[39\]/);
  await page.locator('#widePrev').click();
  await expect(row.locator('[data-slot="0"]')).toHaveAttribute('title', /src\[42\]\[0\]/);
  await expect(row.locator('[data-slot="7"]')).toHaveAttribute('title', /src\[42\]\[7\]/);
  await page.locator('#wideNext').click();
  await expect(row.locator('.read')).toHaveAttribute('title', /dest\[63\]\[32\]/);
  await expect(page.locator('#cacheRows .read')).toHaveCount(1);
});

test('可定位倒序矩阵、查行、回放空 Cache 和按步骤分享', async ({ page }) => {
  await page.goto(lesson);
  await page.locator('#locate').click();
  await page.selectOption('#name', 'dest');
  await page.fill('#row', '63');
  await page.fill('#col', '32');
  await page.locator('#goElem').click();
  await expect(page).toHaveURL(/column96\?step=4098$/);
  await expect(page.locator('#detail')).toContainText('Cache 第 504 行');
  await expect(page.locator('#detail')).toContainText('448 + 56 = 504');
  await page.locator('#rules').click();
  await expect(page.getByRole('dialog')).toContainText('48896');
  await page.locator('#close').click();
  await page.locator('#reset').click();
  await expect(page.locator('#occupy')).toHaveText('已占 0 / 1024');
  await page.selectOption('#speed','1024');
  await page.locator('#play').click();
  await expect.poll(() => page.locator('#scrub').inputValue().then(Number)).toBeGreaterThan(0);
  await page.locator('#play').click();
  await expect(page.locator('#play')).toHaveText('播放');
  await page.locator('a[href="#summary"]').click();
  await expect(page.locator('#results tr')).toHaveCount(3);
  await expect(page.locator('#summary')).toBeInViewport();
});
