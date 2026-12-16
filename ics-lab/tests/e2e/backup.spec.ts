import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

/**
 * 版本化备份：导出带 app / schemaVersion 的 JSON，清空后用「整体替换」导入能恢复。
 */

test('导出备份、清空、导入后记录恢复', async ({ page }) => {
  await page.goto('/#/unit/u-3-2-3');
  await expect(page.locator('article.unit h1')).toContainText('3.2.3');
  await page.getByRole('button', { name: '标记已读' }).click();
  await page.locator('.unit__notes textarea').fill('备份恢复测试');

  await page.goto('/#/backup');
  await expect(page.locator('h1')).toHaveText('备份与恢复');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '导出 JSON 备份' }).click(),
  ]);
  const path = await download.path();
  expect(path).toBeTruthy();

  const backup = JSON.parse(await readFile(path as string, 'utf8')) as {
    app: string;
    schemaVersion: number;
    records: Record<string, unknown>;
  };
  expect(backup.app).toBe('ics-lab');
  expect(backup.schemaVersion).toBe(1);
  expect(Object.keys(backup.records).length).toBeGreaterThan(0);

  await page.getByRole('button', { name: '清空本机全部记录…' }).click();
  await page.getByRole('button', { name: '确认清空' }).click();
  await expect(page.locator('.backup__status')).toContainText('当前 0 条记录');

  await page.getByLabel(/整体替换/).check();
  await page.locator('input[type="file"]').setInputFiles(path as string);
  await expect(page.locator('.backup__status')).not.toContainText('当前 0 条记录');

  await page.goto('/#/unit/u-3-2-3');
  await expect(page.locator('.unit__notes textarea')).toHaveValue('备份恢复测试');
  await expect(page.getByRole('button', { name: '取消已读' })).toBeVisible();
});
