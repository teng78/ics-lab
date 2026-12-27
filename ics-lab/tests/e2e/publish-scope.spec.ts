import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

/**
 * 发布范围在运行时的表现：
 *   - 被排除的节点没有路由、索引或空入口；
 *   - 进度分母来自清单解析结果；
 *   - 单元被停用后，旧的学习记录不会在备份恢复时被静默丢弃（重新放行即可继续）。
 */

const EXCLUDED = 'u-13-1-1';

test('被排除的单元没有路由与索引', async ({ page }) => {
  await page.goto(`/#/unit/${EXCLUDED}`);
  await expect(page.locator('h1')).toHaveText('没有这个单元');
  await expect(page.locator('article.unit')).toHaveCount(0);

  await page.goto('/#/');
  await expect(page.locator(`a[href*="${EXCLUDED}"]`)).toHaveCount(0);

  await page.goto('/#/progress');
  await expect(page.locator(`.progress a[href*="${EXCLUDED}"]`)).toHaveCount(0);
});

test('进度分母来自清单解析结果', async ({ page }) => {
  await page.goto('/#/progress');
  await expect(page.locator('.progress__summary')).toContainText('/ 193');
});

test('停用单元的记录在备份恢复后仍在', async ({ page }) => {
  const dir = await mkdtemp(join(tmpdir(), 'ics-lab-backup-'));
  const file = join(dir, 'backup.json');
  await writeFile(
    file,
    JSON.stringify({
      app: 'ics-lab',
      schemaVersion: 1,
      exportedAt: Date.now(),
      records: {
        [`progress:${EXCLUDED}`]: { unitId: EXCLUDED, read: true, updatedAt: 1 },
        [`note:${EXCLUDED}`]: { unitId: EXCLUDED, text: '停用前写的笔记', updatedAt: 1 },
        [`bookmark:${EXCLUDED}`]: { unitId: EXCLUDED, anchor: null, at: 1, updatedAt: 1 },
      },
    }),
    'utf8',
  );

  await page.goto('/#/backup');
  await page.getByLabel(/整体替换/).check();
  await page.locator('input[type="file"]').setInputFiles(file);
  await expect(page.locator('[role="status"]')).toContainText('导入完成');

  await page.reload();
  await expect(page.locator('.backup__status')).not.toContainText('当前 0 条记录');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '导出 JSON 备份' }).click(),
  ]);
  const restored = JSON.parse(await readFile((await download.path()) as string, 'utf8')) as {
    records: Record<string, unknown>;
  };
  expect(Object.keys(restored.records)).toEqual(
    expect.arrayContaining([`progress:${EXCLUDED}`, `note:${EXCLUDED}`, `bookmark:${EXCLUDED}`]),
  );
  expect((restored.records[`note:${EXCLUDED}`] as { text: string }).text).toBe('停用前写的笔记');
  for (const path of ['notes','bookmarks']) {
    await page.goto('/#/' + path);
    await expect(page.locator('.page h1')).toHaveText(path === 'notes' ? '笔记' : '书签');
    await expect(page.locator('a[href*="' + EXCLUDED + '"]')).toHaveCount(0);
  }
});
