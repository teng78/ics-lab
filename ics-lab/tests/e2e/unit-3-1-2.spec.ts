import { expect, test, type Page } from '@playwright/test';

/**
 * 3.1.2 的实验验收：默认初态下第 4 步跳转；用「改初值」把 ECX 改成 20 后不再跳转。
 * 所有断言都读界面上的真实状态。
 */

const UNIT = '/#/unit/u-3-1-2';

async function openUnit(page: Page): Promise<void> {
  await page.goto(UNIT);
  await expect(page.locator('article.unit h1')).toContainText('3.1.2');
}

function regHex(page: Page, reg: string) {
  return page.locator(`.lab__regs tr:has(th:text-is("${reg}")) td`).first();
}

async function runAll(page: Page): Promise<void> {
  const button = page.getByRole('button', { name: '不预测直接执行' });
  for (let i = 0; i < 8; i += 1) {
    if (await button.isDisabled()) return;
    await button.click();
  }
}

test('默认初态（ECX = 13）：共 5 步，第 4 步跳转，第 5 行没被执行', async ({ page }) => {
  await openUnit(page);
  await expect(regHex(page, 'ECX')).toHaveText('0x0000000D');
  await runAll(page);
  await expect(page.locator('.lab__stats')).toContainText('已执行 5 步');
  await expect(page.locator('.lab__done')).toBeVisible();
  await expect(page.locator('.lab__lines li').nth(4)).not.toHaveClass(/is-done/);
  await expect(regHex(page, 'ESI')).toHaveText('0x00000001');
});

test('把 ECX 初值改成 20：机器重建，第 4 步不再跳转，共 6 步', async ({ page }) => {
  await openUnit(page);
  await page.locator('.lab__reg-edit select').selectOption('ECX');
  await page.locator('.lab__reg-edit input').fill('20');
  await page.getByRole('button', { name: '设为初值' }).click();
  await expect(page.locator('.lab__message')).toContainText('已把 ECX 初值改为 0x00000014');

  await runAll(page);
  await expect(page.locator('.lab__stats')).toContainText('已执行 6 步');
  await expect(page.locator('.lab__lines li').nth(4)).toHaveClass(/is-done/);
});

test('初值填错时给出提示，不重建机器', async ({ page }) => {
  await openUnit(page);
  await page.locator('.lab__reg-edit input').fill('abc');
  await page.getByRole('button', { name: '设为初值' }).click();
  await expect(page.locator('.lab__message')).toContainText('不是 32 位整数');
  await expect(page.locator('.lab__stats')).toContainText('已执行 0 步');
});
