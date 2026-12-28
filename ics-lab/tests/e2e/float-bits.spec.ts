import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const lesson = '/examples/float-bits.html';
const action = (page: Page, name: string, value?: string | number) =>
  page.locator('[data-act="' + name + '"]' + (value === undefined ? '' : '[data-v="' + value + '"]'));

async function submit(page: Page, text: string) {
  await page.fill('#input', text);
  await page.press('#input', 'Enter');
}

test('第四张卡、七个入口、教材互链、下载后离线使用', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#/examples');
  const card = page.locator('.example-list > li').nth(3);
  await expect(card.locator('.example__source')).toContainText('例题 04');
  await expect(card.locator('h2')).toHaveText('IEEE 754 浮点数双向转换');
  await expect.poll(() => card.locator('img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(960);
  for (const hash of ['f32-encode', 'f32-decode', 'f64-encode', 'f64-decode', 'special', 'round', 'quiz']) {
    await expect(card.locator('[href=".' + lesson + '#' + hash + '"]')).toHaveCount(1);
  }
  await card.locator('.example__source a').click();
  await expect(page).toHaveURL(/#\/unit\/u-2-3-3/);
  for (const [id, dir] of [['1', 'encode'], ['2', 'decode']]) {
    for (const w of [32, 64]) {
      await expect(page.locator('#ex-2-3-3-' + id + ' a[href=".' + lesson + '#f' + w + '-' + dir + '"]')).toBeVisible();
    }
  }
  await page.goto('/#/examples');
  await card.getByText('开始推演').click();
  await expect(action(page, 'next')).toBeInViewport();
  await expect(page.locator('.answer')).toBeInViewport();
  await page.getByRole('link', { name: '返回 ICS Lab 例题精选' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), card.getByText('下载 HTML').click()]);
  expect(download.suggestedFilename()).toBe('IEEE754浮点数双向转换-例题04.html');
  const path = test.info().outputPath('ieee754-offline.html');
  await download.saveAs(path);
  expect((await readFile(path)).equals(await readFile('public' + lesson))).toBe(true);
  await context.setOffline(true);
  await page.goto(pathToFileURL(path).href);
  await expect(page.locator('.actions.net')).toBeHidden();
  await action(page, 'mode', 'f64-encode').click();
  await expect(page.locator('.answer')).toContainText('402B 4000 0000 0000H');
  await page.locator('[data-nav="special"]').click();
  await action(page, 'bit', 31).click();
  await expect(page.locator('.verdict')).toContainText('NaN');
  expect(errors).toEqual([]);
});

test('四条推演、移位滑杆、按键操作与反向验算', async ({ page }) => {
  await page.goto(lesson);
  await expect(page.locator('.source')).toHaveText('教材例 2.22');
  await expect(page.locator('.arithmetic tr')).toHaveCount(2);
  await expect(page.locator('.binary-answer')).toContainText('−0.11');
  await action(page, 'next').click();
  await page.locator('#dot-range').press('Home');
  await expect(page.locator('.point-label')).toContainText('向右移 0 格');
  await page.locator('#dot-range').press('End');
  await expect(page.locator('.point-label')).toContainText('当前指数 −1');
  await action(page, 'step', 2).click();
  await expect(page.locator('.formula')).toContainText('−1 + 127 = 126');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.sig-demo')).toContainText('末尾补 22 个 0');
  await action(page, 'next').click();
  await expect(page.locator('.answer')).toContainText('BF40 0000H');
  await action(page, 'invert').click();
  await expect(page.locator('#input')).toHaveValue('BF400000');
  await expect(page.locator('.answer')).toContainText('−0.75');
  await action(page, 'mode', 'f32-decode').click();
  await expect(page.locator('.source')).toHaveText('教材例 2.23');
  await action(page, 'radix').click();
  await expect(page.locator('#input')).toHaveValue('1 10000001 01000000000000000000000');
  await action(page, 'step', 4).click();
  await expect(page.locator('.formula')).toContainText('−5');
  await action(page, 'mode', 'f64-encode').click();
  await expect(page.locator('.arithmetic tr')).toHaveCount(7);
  await expect(page.locator('.bigline')).toContainText('1101.101');
  await expect(action(page, 'bit')).toHaveCount(64);
  await action(page, 'mode', 'f64-decode').click();
  await action(page, 'step', 4).click();
  await expect(page.locator('.answer')).toContainText('−9.625');
  await expect(page).toHaveURL(/#f64-decode\?step=5$/);
  await page.reload();
  await expect(page.locator('.step[aria-current]')).toContainText('计算真值');
  await action(page, 'weights').click();
  await expect(page.locator('dialog .exact')).toHaveText('−9.625');
  await page.keyboard.press('Escape');
  await submit(page, '001111111111' + '0'.repeat(52));
  await expect(page.locator('.answer')).toContainText('3FF0 0000 0000 0000H');
  await action(page, 'bit', 0).click();
  await expect(page.locator('.answer')).toContainText('−1');
  await page.keyboard.press('ArrowRight');
  await expect(action(page, 'bit', 1)).toBeFocused();
  await submit(page, '010');
  await expect(page.locator('#error')).toContainText('64 位二进制');
  await expect(page.locator('.answer')).toContainText('−1');
  await action(page, 'reset').click();
  await expect(page.locator('.source')).toHaveText('配套例题 B');
});

test('阶码和尾数独立切换，区分无穷、NaN、正负零与非规格化数', async ({ page }) => {
  await page.goto(lesson + '#special');
  const tag = page.locator('.type-tag');
  await expect(tag).toHaveText('+∞');
  await action(page, 'field', 'f-1').click();
  await expect(tag).toHaveText('信号 NaN');
  await action(page, 'bit', 9).click();
  await expect(tag).toHaveText('静默 NaN');
  await expect(page.locator('.rule[aria-pressed=true]')).toContainText('非数');
  await action(page, 'field', 'e-0').click();
  await expect(tag).toHaveText('非规格化数');
  await action(page, 'field', 'f-0').click();
  await expect(tag).toHaveText('+0');
  await action(page, 'field', 's-1').click();
  await expect(tag).toHaveText('−0');
  await action(page, 'field', 'e-127').click();
  await expect(tag).toHaveText('规格化数');
  await expect(page.locator('.answer')).toContainText('−1');
  await action(page, 'special-width', 64).click();
  await action(page, 'preset', 'minsub').click();
  await expect(page).toHaveURL(/special\?w=64&v=0000000000000001/);
  await page.reload();
  await action(page, 'exact').click();
  await expect.poll(() => page.locator('dialog .exact').evaluate(el => el.textContent?.length)).toBe(1076);
  await action(page, 'close').click();
  await action(page, 'kind', 'pinf').click();
  await expect(page.locator('.answer')).toContainText('7FF0 0000 0000 0000H');
  await action(page, 'to-decode').click();
  await expect(page.locator('.step')).toHaveCount(4);
  await action(page, 'step', 3).click();
  await expect(page.locator('.formula')).toContainText('阶码全 1');
});

test('循环小数、GRS、就近取偶、数轴和极小值逐行运算', async ({ page }) => {
  await page.goto(lesson);
  await submit(page, '0.1');
  await expect(page.locator('.binary-answer')).toContainText('0011 循环出现');
  await action(page, 'step', 3).click();
  await expect(page.locator('.grs b')).toHaveText(['1', '1', '1']);
  await action(page, 'why-grs').click();
  await expect(page.locator('dialog')).toContainText('粘位');
  await action(page, 'close').click();
  await action(page, 'compare').click();
  await expect(page.locator('.round-card>.exact')).toHaveText([
    '0.100000001490116119384765625',
    '0.1000000000000000055511151231257827021181583404541015625',
  ]);
  await action(page, 'round-preset', '16777217').click();
  await expect(page.locator('.round-card>.exact')).toHaveText(['16777216', '16777217']);
  await expect(page.locator('.round-card').first()).toContainText('恰在中点');
  await page.getByRole('button', { name: '输入 24' }).click();
  await expect(page.locator('.round-card>.exact')).toHaveText(['33554432', '33554431']);
  await expect(page.locator('.bounds .math')).toHaveText(['33554430', '33554432']);
  await expect(page.locator('.bounds .chosen')).toHaveText('33554432');
  await page.getByRole('button', { name: '输入 127' }).click();
  await expect(page.locator('.round-card').first()).toContainText('7F80 0000H');
  await expect(page.locator('.round-card').last()).toContainText('340282366920938463463374607431768211456');
  await action(page, 'axis', 'one').click();
  await expect(page.locator('.gap sup')).toHaveText(['−24', '−24', '−23', '−23']);
  await action(page, 'axis-width', 64).click();
  await expect(page.locator('.gap sup')).toHaveText(['−53', '−53', '−52', '−52']);
  await action(page, 'axis', 'minnormal').click();
  await page.locator('.axis-read [data-v="-1"]').click();
  await expect(page.locator('.axis-mid')).toContainText('000F FFFF FFFF FFFFH');
  await action(page, 'axis-explain').click();
  await expect(page.locator('.type-tag')).toHaveText('非规格化数');
  await action(page, 'mode', 'f64-encode').click();
  await submit(page, '2^-1074');
  await action(page, 'compute', 'frac').click();
  await page.getByRole('button', { name: '末页' }).click();
  await expect(page.locator('dialog tbody tr').last().locator('td').first()).toHaveText('1074');
  await expect(page.locator('dialog tbody tr').last().locator('td').last()).toHaveText('1');
});

test('十题都有对应演示，错题可单独重做', async ({ page }) => {
  await page.goto(lesson + '#quiz');
  for (const [i, answer] of [0, 0, 2, 3, 0, 2, 1, 3, 1, 0].entries()) {
    await action(page, 'answer', answer).click();
    await expect(page.locator('.feedback a')).toHaveAttribute('href', /^#(f32-|f64-|round|special)/);
    if (i !== 9) await page.getByRole('button', { name: '下一题' }).click();
  }
  await expect(page.locator('.quiz')).toContainText('本轮答对 9 / 10 题');
  await action(page, 'retry').click();
  await action(page, 'answer', 1).click();
  await expect(page.locator('.quiz')).toContainText('本轮答对 10 / 10 题');
  await action(page, 'restart').click();
  await expect(page.locator('.quiz')).toContainText('已答 0 / 10');
});
