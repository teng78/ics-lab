import { expect, test } from '@playwright/test';

test('6.1.2 的正文和反例首行空两字，续行、公式和来源不缩进', async ({ page }) => {
  await page.goto('/#/unit/u-6-1-2');
  const definition = page.locator('.block--definition').first();
  await expect(definition.locator('h4')).toContainText('记忆单元');
  for (const paragraph of [
    definition.locator('p').first(),
    definition.locator('.block__counter'),
    page.locator('.unit > p[id]').filter({ hasText: '地址线位数' }),
  ]) {
    const indent = await paragraph.evaluate(el => {
      const css = getComputedStyle(el);
      return parseFloat(css.textIndent) / parseFloat(css.fontSize);
    });
    expect(indent).toBeCloseTo(2);
  }
  const left = await definition.locator('p').first().evaluate(async el => {
    await document.fonts.ready;
    const range = document.createRange();
    range.selectNodeContents(el.querySelector('span')!);
    return Array.from(range.getClientRects(), line =>
      (line.left - el.getBoundingClientRect().left) / parseFloat(getComputedStyle(el).fontSize)
    );
  });
  expect(left[0]).toBeCloseTo(2);
  expect(left[1]).toBeCloseTo(0);
  for (const selector of ['h4', '.src', '.katex', 'table th', '.callout__title', '.unit__crumb']) {
    await expect(page.locator('.unit').locator(selector).first()).toHaveCSS('text-indent', '0px');
  }
});
