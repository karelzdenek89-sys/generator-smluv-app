import { expect, test } from '@playwright/test';

for (const width of [320, 390, 768, 1440]) {
  test(`homepage radar labels and navigation fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const origin = new URL(test.info().project.use.baseURL as string).origin;
    await page.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() !== 'GET' || url.origin !== origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/')) return route.abort();
      return route.continue();
    });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    await page.locator('summary').filter({ hasText: 'Změny v zákonech 2027' }).click();
    const radar = page.locator('ul').filter({ has: page.locator('a[href^="/zmeny-2027#"]') });
    await expect(radar).toHaveCount(1);
    await expect(radar.locator('li').first()).toBeVisible();
    const clipping = await radar.locator('li').evaluateAll(rows => rows.flatMap(row => {
      const available = row.getBoundingClientRect();
      return Array.from(row.querySelectorAll('a, span')).flatMap(element => {
        const box = element.getBoundingClientRect();
        return box.left >= available.left - 1 && box.right <= available.right + 1
          ? []
          : [element.textContent?.trim()];
      });
    }));
    expect(clipping).toEqual([]);

    const menu = page.getByLabel('Otevřít menu', { exact: true });
    if (width < 1024) {
      await expect(menu).toBeVisible();
      const menuBox = (await menu.boundingBox())!;
      expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(width - 8);
      await menu.focus();
      await menu.press('Enter');
      await expect(menu.locator('..').getByRole('link', { name: 'FAQ', exact: true })).toBeVisible();
    } else {
      await expect(menu).toBeHidden();
    }
  });
}
