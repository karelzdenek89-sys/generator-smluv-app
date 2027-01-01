import { expect, test } from '@playwright/test';

for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
  test.describe(`Kontrola formulářů a doručení na šířce ${viewport.width}`, () => {
    test.use({ viewport, contextOptions: { reducedMotion: 'reduce', serviceWorkers: 'block' } });

    test.beforeEach(async ({ page, baseURL }) => {
      if (!baseURL || !['127.0.0.1', 'localhost'].includes(new URL(baseURL).hostname)) {
        throw new Error('Tato sada vyžaduje místní server.');
      }
      await page.addInitScript(() => {
        localStorage.setItem('sh_product_analytics_consent_v1', 'denied');
        localStorage.setItem('sh_ga4_consent_v1', 'denied');
      });
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== new URL(baseURL).origin) return route.abort();
        if (url.pathname.startsWith('/api/')) return route.fulfill({ json: {} });
        return route.continue();
      });
    });

    test('článek uvádí cenu a vede přímo do formuláře', async ({ page }) => {
      await page.goto('/zamestnavam/pracovni-smlouva-2027');
      await expect(page.getByText(/Základní PDF stojí/)).toContainText('99 Kč');
      const action = page.getByRole('link', { name: 'Vytvořit pracovní smlouvu', exact: true }).first();
      await expect(action).toHaveAttribute('href', '/pracovni');
      await action.click();
      await expect(page).toHaveURL(/\/pracovni$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pracovní smlouva online');
      await expect(page).not.toHaveTitle(/2026/);
      await expect(page.getByText(/Redakční kontrola obsahu/)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    });

    test('neplatný odkaz nabídne obnovu a neopakuje neúspěšný pokus', async ({ page }) => {
      let calls = 0;
      await page.route('**/api/contracts/**', route => {
        calls++;
        return route.fulfill({ status: 404, json: { status: 'error' } });
      });
      await page.goto('/success?session_id=cs_test_missing#token=local-only');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stránka není dostupná');
      await expect(page.locator('main a[href="/zakaznicka-zona"]')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Zkusit znovu' })).toHaveCount(0);
      expect(await page.evaluate(() => localStorage.getItem('sh_orders'))).toBeNull();
      await page.goto('/stahnout?session_id=cs_test_missing#token=local-only');
      await expect(page.getByRole('main').getByRole('alert')).toContainText('zákaznickou zónu');
      await expect(page.locator('main a[href="/zakaznicka-zona"]')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Stáhnout znovu' })).toHaveCount(0);
      expect(calls).toBe(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    });

    test('potvrzená platba uvede odesílatele a odkaz na PDF', async ({ page }) => {
      await page.route('**/api/contracts/status', route => route.fulfill({
        json: { status: 'paid', tier: 'basic', contractType: 'lease', lang: 'cs' },
      }));
      await page.goto('/success?session_id=cs_test_ready#token=local-only');
      await expect(page.getByText('dokumenty@planstavby.cz', { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Stáhnout PDF' })).toHaveAttribute('href', /^\/stahnout\?/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    });
  });
}
