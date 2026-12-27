import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const lesson = '/examples/stack-frame.html';

test('第三张卡片、独立封面、下载后断网演示和返回入口', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#/examples');
  const card = page.locator('.example-list > li').nth(2);
  await expect(card).toContainText('例题 03');
  await expect(card).toContainText('第 4 章 · 本站原创');
  await expect(card.locator('h2')).toHaveText('main 调用 func');
  const cover = card.locator('img');
  await expect(cover).toHaveAttribute('src', './examples/stack-frame.webp');
  await expect.poll(() => cover.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(960);
  await card.getByText('开始推演').click();
  await expect(page.locator('#next')).toBeInViewport();
  await page.getByRole('link', { name: '返回 ICS Lab 例题精选' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), card.getByText('下载 HTML').click()]);
  expect(download.suggestedFilename()).toBe('main调用func-栈帧动画.html');
  const path = test.info().outputPath('stack-offline.html');
  await download.saveAs(path);
  await context.setOffline(true);
  await page.goto(pathToFileURL(path).href);
  await expect(page.locator('#back')).toBeHidden();
  await page.locator('#jumps [data-jump="12"]').click();
  await expect(page.locator('#axVal')).toHaveText('8');
  await expect(page.locator('#activeCpp')).toHaveText('int y = x + 3;');
  await expect(page.locator('#instructions [aria-current="step"]')).toBeInViewport();
  await expect(page.locator('[data-address="0x0FE8"]')).toContainText('[EBP+8]');
  await expect(page.locator('[data-address="0x0FDC"] b')).toHaveText('8');
  await page.locator('#reset').click();
  await expect(page.locator('#count')).toHaveText('0 / 25');
  expect(errors).toEqual([]);
});

test('从压参到返回，定格两次 leave，检查回退、清理参数和旧值', async ({ page }) => {
  await page.goto(lesson + '#trace');
  const state = async (n: number, bp: string, sp: string, ip: string) => {
    await expect(page.locator('#lab')).toHaveAttribute('data-step', String(n));
    await expect(page.locator('#bpVal')).toHaveText(bp);
    await expect(page.locator('#spVal')).toHaveText(sp);
    await expect(page.locator('#ipVal')).toHaveText(ip);
  };
  await state(0, '0x2000', '0x1000', '0x08048500');
  await page.keyboard.press('ArrowRight');
  await page.locator('#math button').first().click();
  await state(1, '0x2000', '0x0FFC', '0x08048500');
  await expect(page.locator('[data-address="0x0FFC"] b')).toHaveText('?');
  await page.locator('#math button').last().click();
  await expect(page.locator('[data-address="0x0FFC"] b')).toHaveText('0x2000');
  await page.locator('#jumps [data-jump="3"]').click();
  await state(3, '0x0FFC', '0x0FEC', '0x08048506');
  await page.locator('#jumps [data-jump="6"]').click();
  await state(6, '0x0FFC', '0x0FE4', '0x080484EC');
  await expect(page.locator('[data-address="0x0FE4"] b')).toHaveText('0x08048515');
  await page.locator('#jumps [data-jump="15"]').click();
  await state(15, '0x0FFC', '0x0FE8', '0x08048515');
  await page.locator('#prev').click();
  await page.locator('#math button').first().click();
  await state(14, '0x0FE0', '0x0FE0', '0x080484FE');
  await page.locator('#next').click();
  await state(14, '0x0FFC', '0x0FE4', '0x080484FF');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await state(16, '0x0FFC', '0x0FEC', '0x08048518');
  await expect(page.locator('[data-address="0x0FE8"]')).toHaveClass(/past/);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-address="0x0FF4"] b')).toHaveText('8');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('[data-address="0x0FF4"] b')).toHaveText('?');
  await page.keyboard.press('End');
  await state(25, '0x2000', '0x1004', '0x08048435');
  await expect(page.locator('#axVal')).toHaveText('9');
  await page.keyboard.press('ArrowLeft');
  await page.locator('#math button').first().click();
  await state(24, '0x0FFC', '0x0FFC', '0x08048530');
  await page.locator('#math button').last().click();
  await state(24, '0x2000', '0x1000', '0x08048531');
});

test('第 4 章与搜索入口、两种语法、C++ 源码和下载的汇编都能对应到动画', async ({ page }) => {
  await page.goto('/#/chapter/4');
  await page.locator('.chapter-examples a').filter({ hasText: 'main 调用 func' }).click();
  await expect(page.locator('#lab')).toHaveAttribute('data-pane', 'trace');
  await page.goto('/#/search?q=main.cpp');
  await page.locator('.search__hits a').filter({ hasText: 'main 调用 func' }).first().click();
  await expect(page).toHaveURL(/stack-frame\.html#code$/);
  await page.locator('#cpp [data-line="8"]').click();
  await expect(page.locator('#listing .selected')).toHaveCount(4);
  await expect(page.locator('#matchNote')).toContainText('5～6、16～17');
  for (const [id, name, text] of [
    ['downloadCpp', 'main.cpp', 'int b = func(a);'],
    ['downloadAsm', 'main.s', '.intel_syntax noprefix'],
    ['downloadEntry', 'entry.s', 'call main'],
    ['downloadAsm', 'main-att.s', '8(%ebp), %eax'],
  ]) {
    if (id === 'downloadEntry') await page.locator('#compileNote summary').click();
    if (name === 'main-att.s') await page.locator('#att').click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#' + id).click()]);
    expect(download.suggestedFilename()).toBe(name);
    const data = await readFile(await download.path(), 'utf8');
    expect(data).toContain(text);
  }
  await expect(page.locator('#listing [data-jump="10"]')).toContainText('movl 8(%ebp), %eax');
  await page.locator('#listing [data-jump="10"]').click();
  await expect(page.locator('#axVal')).toHaveText('5');
  await expect(page.locator('#mobileCode')).toHaveText('movl 8(%ebp), %eax');
  await page.locator('#intel').click();
  await expect(page.locator('#instructions [aria-current] code')).toHaveText('mov eax, [ebp+8]');
  await page.locator('.views [href="#frames"]').click();
  await page.locator('#allRows').click();
  await expect(page.locator('#frameRows button')).toHaveCount(26);
  await page.locator('#frameRows [data-jump="24"]').click();
  await expect(page.locator('#spVal')).toHaveText('0x1000');
});

test('小屏查看各面板、答题回看和保留作答进度', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto(lesson);
  for (const pane of ['trace', 'code', 'frames', 'quiz']) {
    await page.locator('.views [data-pane="' + pane + '"]').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.locator('[data-q="0"][data-answer="1"]').click();
  await expect(page.locator('#score')).toContainText('答对 0 题');
  for (const [i, answer] of [0, 2, 1, 0, 2, 1].entries()) {
    await page.locator('[data-q="' + i + '"][data-answer="' + answer + '"]').click();
  }
  await expect(page.locator('#score')).toContainText('全部正确');
  await page.locator('#questions [data-jump="10"]').click();
  await expect(page.locator('#mobileCode')).toHaveText('mov eax, [ebp+8]');
  await page.goBack();
  await expect(page.locator('#score')).toContainText('全部正确');
  await page.locator('#quizReset').click();
  await expect(page.locator('#score')).toContainText('已答 0 / 6');
});

test('播放、暂停、拖动和单条重演都使用同一条时间轴', async ({ page }) => {
  await page.goto(lesson);
  const lab = page.locator('#lab');
  await page.locator('#rate').selectOption('2');
  await page.locator('#play').click();
  await expect(lab).toHaveAttribute('data-playing', 'true');
  await expect(lab).toHaveAttribute('data-step', '1');
  await page.locator('#play').click();
  await expect(lab).toHaveAttribute('data-playing', 'false');
  const range = page.locator('#scrub');
  await range.evaluate(el => {
    const input = el as HTMLInputElement;
    input.value = String(Number(input.max) * 0.5);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(lab).toHaveAttribute('data-step', '13');
  await page.locator('[data-replay="12"]:visible').click();
  await expect(lab).toHaveAttribute('data-playing', 'false');
  await expect(lab).toHaveAttribute('data-step', '12');
  await expect(page.locator('[data-address="0x0FDC"] b')).toHaveText('8');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#mobileAsm').click();
  await expect(lab).toHaveAttribute('data-playing', 'true');
  await expect(lab).toHaveAttribute('data-playing', 'false');
  await expect(lab).toHaveAttribute('data-step', '12');
});
