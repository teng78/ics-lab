import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';

const blanks = [
  ['pp-2013ji', '2013级试题（无答案）.docx'],
  ['pp-2014ji', '2014级试题（无答案）.docx'],
  ['pp-2015ji', '2015级试题（无答案）.docx'],
  ['pp-2017ji', '2017级试题（无答案）.docx'],
  ['pp-2018ji', '2018级试题（无答案）.docx'],
  ['pp-2021', '2021期末（无答案）.docx'],
  ['pp-2023a', '2023期末试题（A卷）_空白.docx'],
] as const;

async function checkLink(link: Locator, id: string, name: string) {
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', './papers/' + id + '-blank.docx');
  await expect(link).toHaveAttribute('download', name);
}

test('往年卷列表的七份空白 Word 卷均按原名下载，文件与发布原件逐字节一致', async ({ page }) => {
  await page.goto('/#/papers');
  const list = page.locator('.papers__list');
  await expect(list.locator('a.pg-blank')).toHaveCount(blanks.length);
  for (const [id, name] of blanks) {
    const row = list.locator('tr').filter({ has: page.locator('a[href="#/papers/' + id + '"]') });
    const link = row.locator('a.pg-blank');
    await checkLink(link, id, name);
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
    expect(download.suggestedFilename()).toBe(name);
    const original = await readFile('public/papers/' + id + '-blank.docx');
    expect((await readFile(await download.path())).equals(original), name).toBe(true);
  }
});

test('原卷及已有的五份逐题精讲提供对应的空白卷，2024 年回忆卷不提供下载', async ({ page }) => {
  for (const [id, name] of blanks) {
    await page.goto('/#/papers/' + id);
    await checkLink(page.locator('.paper__head a.pg-blank'), id, name);
    if (id.endsWith('ji')) {
      await page.goto('/#/papers/' + id + '/guide');
      await checkLink(page.locator('.pg-reader a.pg-blank'), id, name);
    }
  }
  await page.goto('/#/papers/pp-2024');
  await expect(page.locator('.paper__head')).toBeVisible();
  await expect(page.locator('a.pg-blank')).toHaveCount(0);
});
