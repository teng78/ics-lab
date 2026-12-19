import { expect, test, type Page } from '@playwright/test';

/**
 * 本机学习记录：笔记 / 书签 / 已读在刷新后仍在；答错进错题本，「回到出错现场」能还原初态与步骤。
 */

const UNIT = '/#/unit/u-3-2-3';

async function openUnit(page: Page): Promise<void> {
  await page.goto(UNIT);
  await expect(page.locator('article.unit h1')).toContainText('3.2.3');
}

test('笔记、书签、已读在刷新后仍在', async ({ page }) => {
  await openUnit(page);
  await page.locator('.unit__notes textarea').fill('第 3 步和第 4 步数值相同，但来源不同。');
  await page.getByRole('button', { name: '标记已读' }).click();
  await page.getByRole('button', { name: '加书签' }).click();
  await expect(page.getByRole('button', { name: '取消已读' })).toBeVisible();
  await expect(page.getByRole('button', { name: '取消书签' })).toBeVisible();

  await page.reload();
  await expect(page.locator('.unit__notes textarea')).toHaveValue('第 3 步和第 4 步数值相同，但来源不同。');
  await expect(page.getByRole('button', { name: '取消已读' })).toBeVisible();
  await expect(page.getByRole('button', { name: '取消书签' })).toBeVisible();
});

test('答错后进错题本，回到出错现场能还原初态与步骤', async ({ page }) => {
  await openUnit(page);

  const exercise = page.locator('#u-3-2-3-x3');
  await exercise.locator('input[type="radio"]').first().check();
  await exercise.getByRole('button', { name: '提交' }).click();
  await expect(exercise.locator('.exercise__result.is-wrong')).toContainText('已记入错题本');

  await page.goto('/#/wrong');
  await expect(page.locator('h1')).toHaveText('错题本');
  await expect(page.locator('.wrong__prompt').first()).toContainText('0x1008');

  await page.getByRole('link', { name: '回到出错现场' }).first().click();
  await expect(page.locator('.unit__replay')).toContainText('实验 lab-3-2-3-addressing，第 3 步');
  await expect(page.locator('button[title="修改 0x1008"]')).toHaveText('2A');
  await expect(page.locator('.lab__stats')).toContainText('已执行 2 步');
  await expect(page.locator('.lab').first()).toBeInViewport();
  await page.getByRole('link',{ name:'互动实验',exact:true }).click();
  await expect(page.locator('button[title="修改 0x1008"]')).toHaveText('2A');
  await expect(page.locator('.lab__stats')).toContainText('已执行 2 步');
});
