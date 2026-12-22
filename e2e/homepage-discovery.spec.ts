import { expect, test } from '@playwright/test';

test('homepage search handles Czech accents and leads to a useful answer', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(`${request.url()} ${request.postData() ?? ''}`));
  await page.route('**/api/analytics', route => route.fulfill({ json: { ok: true } }));
  await page.goto('/');
  const search = page.getByRole('searchbox', { name: 'Hledat dokument, návod nebo nástroj' });
  await search.fill('viceprace');
  await expect(page.getByRole('status')).toHaveText(/^Nalezen[oy]? [1-9]\d* (výsledek|výsledky|výsledků)\.$/);
  const results = page.locator('[id$="-results"]');
  await expect(results.getByRole('link').first()).toBeVisible();
  const plainResults = await results.innerText();
  await search.fill('vícepráce');
  await expect(results).toHaveText(plainResults, { useInnerText: true });
  await search.fill('unikatni-soukromy-dotaz-xyz');
  await expect(results).toContainText('Nenašli jsme přesnou shodu');
  await page.getByRole('button', { name: 'Vymazat hledání' }).click();
  await expect(search).toHaveValue('');
  expect(requests.some(request => request.includes('unikatni-soukromy-dotaz-xyz'))).toBe(false);
  await search.fill('viceprace');
  await results.getByRole('link').filter({ hasText: 'Vícepráce bez souhlasu' }).click();
  await expect(page).toHaveURL(/\/zakazka\/viceprace-bez-souhlasu$/);
  await expect(page.locator('main')).toContainText('Stručná odpověď');
});

test('mobile homepage exposes the main action and a working menu without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const cta = page.getByRole('link', { name: 'Vybrat podle situace', exact: true }).first();
  await expect(cta).toBeVisible();
  const cookieDialog = page.getByRole('dialog', { name: 'Informace o cookies' });
  await expect(cookieDialog.getByRole('button', { name: 'Odmítnout' })).toBeVisible();
  await expect(cookieDialog.getByRole('button', { name: 'Přijmout analytiku' })).toBeVisible();
  const cookieBox = await cookieDialog.boundingBox();
  expect(cookieBox).not.toBeNull();
  expect(cookieBox!.height).toBeLessThan(220);
  const box = await cta.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y + box!.height).toBeLessThan(812);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  // Homepage používá od redesignu globální panel; na mobilu je to horní lišta se zásuvkou.
  await page.locator('summary[aria-label="Otevřít menu"]').click();
  await expect(page.locator('details[data-shell-drawer][open]').getByRole('link', { name: 'Nástroje', exact: true })).toBeVisible();
});

test('service preview explains each stage and supports reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // CI prohlížeč má anglické locale; návrh jazyka (zavíratelný toast) by ležel přes ukázku.
  await page.addInitScript(() => localStorage.setItem('sh-language-suggestion', 'dismissed'));
  await page.goto('/');
  // Ukázka je od redesignu 2026-12-22 v rozbalovacím řádku.
  await page.locator('summary').filter({ hasText: 'Termíny a připomínky po nákupu' }).click();
  const preview = page.locator('[aria-label="Interaktivní ukázka služby Moje zakázka"]');
  await expect(preview).toContainText('Příklad: zakázka');
  await preview.getByRole('button', { name: 'Předání', exact: true }).click();
  await expect(preview.getByRole('button', { name: 'Předání', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(preview).toContainText('Předávací protokol');
  await expect(preview).toContainText('99 Kč');
  const animated = preview.locator('[aria-live] > div');
  expect(await animated.evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  await preview.getByRole('link', { name: 'Prohlédnout Moje zakázka' }).click();
  await expect(page).toHaveURL(/\/zakazka$/);
});

test('homepage exposes real product capabilities and transparent prices', async ({ page }) => {
  await page.goto('/');
  const steps = page.locator('#jak-to-funguje');
  await expect(steps).toContainText('DOCX');
  await expect(steps).toContainText('90 dní');
  await expect(page.locator('#smlouvy-pro-cizince')).toContainText('EN / UA');
  await expect(page.locator('[data-homepage-catalog="primary"] [data-contract-type="lease"]')).toContainText('od 99 Kč');
  await expect(page.locator('#balicky')).toContainText('299 Kč');
});

test('lease keeps long guide optional and the primary CTA reaches the form', async ({ page }) => {
  await page.goto('/najem');
  const guide = page.locator('details[aria-label="Průvodce nájemní smlouvou"]');
  await expect(guide).toHaveCount(1);
  await expect(guide).not.toHaveAttribute('open', '');
  await page.getByRole('button', { name: 'Vytvořit nájemní smlouvu' }).first().click();
  await expect(page.locator('#formular')).toBeInViewport();
});
