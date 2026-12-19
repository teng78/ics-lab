import { expect, test, type Page } from '@playwright/test';

const unit = '/#/unit/u-3-2-3';
const note = '.unit__notes textarea';

async function prepareReplace(page: Page) {
  await page.goto(unit);
  await page.locator(note).fill('尚未备份的笔记');
  await page.goto('/#/backup');
  await page.getByLabel(/整体替换/).check();
}

async function upload(page: Page, records: unknown) {
  await page.locator('input[type="file"]').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ app: 'ics-lab', schemaVersion: 1, exportedAt: Date.now(), records })),
  });
  await expect(page.locator('.backup [role="alert"]')).toContainText('导入失败');
}

test('拒绝缺少记录或记录损坏的备份，保留现有笔记', async ({ page }) => {
  await prepareReplace(page);
  await upload(page, undefined);
  await upload(page, []);
  await upload(page, { 'note:u-3-2-3': { unitId: 'u-3-2-3', text: 42 } });
  await page.goto(unit);
  await expect(page.locator(note)).toHaveValue('尚未备份的笔记');
  await page.reload();
  await expect(page.locator(note)).toHaveValue('尚未备份的笔记');
});

test('整体替换中途事务取消时，清空和写入一起回滚', async ({ page }) => {
  await prepareReplace(page);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      const request = put.call(this, value, key);
      this.transaction.abort();
      return request;
    };
  });
  await upload(page, { 'note:u-3-2-3': { unitId: 'u-3-2-3', text: '另一条笔记', updatedAt: 1 } });
  await page.reload();
  await expect(page.locator('.backup__status')).toBeVisible();
  await page.goto(unit);
  await expect(page.locator(note)).toHaveValue('尚未备份的笔记');
});

test('刷新后以 IndexedDB 为准，过期镜像不能撤销已读标记', async ({ page }) => {
  await page.goto(unit);
  await page.getByRole('button', { name: '标记已读' }).click();
  await page.evaluate(() => {
    localStorage.setItem('ics-lab:mirror', JSON.stringify({
      'progress:u-3-2-3': { unitId: 'u-3-2-3', read: false, updatedAt: 1 },
    }));
  });
  await page.reload();
  await expect(page.getByRole('button', { name: '取消已读' })).toBeVisible();
});

test('无法持久化时立即提醒，并保留刚录入的内容', async ({ page }) => {
  await page.goto(unit);
  await expect(page.locator(note)).toBeVisible();
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = function () {
      throw new DOMException('空间不足', 'QuotaExceededError');
    };
  });
  await page.locator(note).fill('还可以导出这条笔记');
  await expect(page.getByText(/当前无法保存/).first()).toBeVisible();
  await expect(page.locator(note)).toHaveValue('还可以导出这条笔记');
});
