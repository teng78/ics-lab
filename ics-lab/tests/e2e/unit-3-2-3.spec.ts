import { expect, test, type Page } from '@playwright/test';

/**
 * 任务书第二节样板（3.2.3 寻址方式）的浏览器端验收。
 * 所有断言都读界面上的真实状态，不依赖预设答案。
 */

const UNIT = '/#/unit/u-3-2-3';

async function openUnit(page: Page): Promise<void> {
  await page.goto(UNIT);
  await expect(page.locator('article.unit h1')).toContainText('3.2.3');
}

function regHex(page: Page, reg: string) {
  return page.locator(`.lab__regs tr:has(th:text-is("${reg}")) td`).first();
}

async function step(page: Page, times = 1): Promise<void> {
  const button = page.getByRole('button', { name: '不预测直接执行' });
  for (let i = 0; i < times; i += 1) await button.click();
}

test('首屏是具体问题，首块是考点速览 callout', async ({ page }) => {
  await openUnit(page);
  await expect(page.locator('body')).toContainText('EAX 保存的 0x1008 是数组元素的地址');
  await expect(page.locator('body')).toContainText('按小端序读出的是 0x14，也就是十进制的 20');
  await expect(page.locator('.unit__opening')).toContainText('EAX 里到底是地址，还是整数 20？');

  const firstBlockClass = await page.evaluate(() => {
    const article = document.querySelector('article.unit');
    if (!article) return '';
    const first = Array.from(article.children).find((el) => !el.classList.contains('unit__head'));
    return first?.className ?? '';
  });
  expect(firstBlockClass).toContain('callout--tip');
  await expect(page.locator('article.unit .callout--tip').first().locator('.callout__title')).toContainText('考点速览');
});

test('第 3 步与第 4 步 EDX 都是 20，但只有第 3 步读了内存', async ({ page }) => {
  await openUnit(page);
  await step(page, 2);
  await expect(regHex(page, 'EAX')).toHaveText('0x00001008');

  await step(page);
  await expect(page.locator('.lab__stats')).toContainText('已执行 3 步');
  await expect(regHex(page, 'EDX')).toHaveText('0x00000014');
  await expect(page.locator('.lab__stats')).toContainText('数据读 1 次');

  await step(page);
  await expect(page.locator('.lab__stats')).toContainText('已执行 4 步');
  await expect(regHex(page, 'EDX')).toHaveText('0x00000014');
  await expect(page.locator('.lab__stats')).toContainText('数据读 1 次');
});

test('把 0x1008 首字节改成 2A：第 3 步得 42，第 4 步仍是 20', async ({ page }) => {
  await openUnit(page);
  await page.locator('button[title="修改 0x1008"]').click();
  await page.locator('.lab__byte-edit input').fill('2A');
  await page.getByRole('button', { name: '应用' }).click();
  await expect(page.locator('.lab__message')).toContainText('已把 0x1008 改为');

  await step(page, 3);
  await expect(regHex(page, 'EDX')).toHaveText('0x0000002A');

  await step(page);
  await expect(regHex(page, 'EDX')).toHaveText('0x00000014');
});

test('执行完第 6 步后回退到第 5 步，被覆盖的 4 字节恢复', async ({ page }) => {
  await openUnit(page);
  await step(page, 6);
  await expect(page.locator('.lab__stats')).toContainText('已执行 6 步');
  await expect(page.locator('.lab__stats')).toContainText('数据写 1 次');
  await expect(page.locator('button[title="修改 0x1008"]')).toHaveText('00');

  await page.getByRole('button', { name: '上一步' }).click();
  await expect(page.locator('.lab__stats')).toContainText('已执行 5 步');
  await expect(page.locator('button[title="修改 0x1008"]')).toHaveText('14');
});
