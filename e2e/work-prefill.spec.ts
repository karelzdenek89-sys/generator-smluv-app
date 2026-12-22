import { expect, test, type Page } from '@playwright/test';
import { PRODUCT_ANALYTICS_CONSENT_STORAGE_KEY } from '../lib/analytics-attribution';

const source = 'https://www.majitel365.cz/work-prefill-fixture';
const builder = '/smlouva-o-dilo';
const title = '[name="workTitle"]';
const price = '[name="priceAmount"]';

async function transfer(page: Page, baseURL: string, withPrice = true) {
  const target = new URL(builder + '/predvyplnit', baseURL);
  await page.route(source, route => route.fulfill({
    contentType: 'text/html',
    // HTTPS fixture → HTTP loopback. Keep the sender origin during this local-only downgrade.
    headers: { 'Referrer-Policy': 'origin' },
    body: `<form action="${target}" method="post">
      <input type="hidden" name="kind" value="${withPrice ? 'okna' : 'plot'}">
      ${withPrice ? '<input type="hidden" name="count" value="3"><input type="hidden" name="agreedCzk" value="45000"><input type="hidden" name="vat" value="included">' : ''}
      <button>Send</button></form>`,
  }));
  await page.goto(source);
  await page.getByText('Send').click();
}

for (const width of [390, 1360]) {
  test(`review and confirm work prefill at ${width}px`, async ({ page, baseURL }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    const purchases: string[] = [];
    page.on('request', request => {
      if (/\/api\/(checkout|generate|account)/.test(request.url()) && request.method() !== 'GET') purchases.push(request.url());
    });
    await transfer(page, baseURL!);
    const dialog = page.getByRole('dialog', { name: 'Předvyplnit smlouvu o dílo?' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Výměna výplní otvorů v rozsahu 3 ks.');
    await expect(dialog).toContainText('45 000 Kč včetně DPH');
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(page).toHaveURL(builder);
    await expect(page.locator(title)).toHaveValue('');
    await expect(page.locator(price)).toHaveValue('');
    expect(await page.evaluate(() => sessionStorage.getItem('sh_work_prefill'))).toBeNull();
    await page.screenshot({ path: testInfo.outputPath('preview.png') });
    await dialog.getByRole('button', { name: 'Předvyplnit smlouvu' }).click();
    await expect(page.locator(title)).toHaveValue('Výměna výplní otvorů');
    await expect(page.locator('[name="workDescription"]')).toHaveValue('Výměna výplní otvorů v rozsahu 3 ks.');
    await expect(page.locator(price)).toHaveValue('45000');
    await expect(page.getByRole('button', { name: 'Cena včetně DPH' })).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.locator(price)).toHaveValue('45000');
    await expect(dialog).toHaveCount(0);
    expect(purchases).toEqual([]);
  });
}

test('existing draft survives cancellation and a title-only transfer never supplies a price', async ({ page, baseURL }) => {
  await page.goto(builder);
  await page.locator(title).fill('Jiná práce');
  await expect.poll(() => page.evaluate(() => JSON.stringify(sessionStorage))).toContain('Jiná práce');
  await transfer(page, baseURL!, false);
  const dialog = page.getByRole('dialog', { name: 'Předvyplnit smlouvu o dílo?' });
  await expect(dialog).toContainText('Realizace oplocení');
  const apply = dialog.getByRole('button', { name: 'Předvyplnit smlouvu' });
  await expect(apply).toBeDisabled();
  await dialog.getByRole('button', { name: 'Pokračovat bez přenosu' }).click();
  await expect(page.locator(title)).toHaveValue('Jiná práce');
  await transfer(page, baseURL!, false);
  await dialog.getByRole('checkbox').check();
  await apply.click();
  await expect(page.locator(title)).toHaveValue('Realizace oplocení');
  await expect(page.locator(price)).toHaveValue('');
});

test('expiry discards a pending suggestion and leaves the form untouched', async ({ page, baseURL }) => {
  await page.clock.install();
  await transfer(page, baseURL!);
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();
  await page.clock.fastForward(301_000);
  await expect(dialog).toContainText('Platnost náhledu vypršela');
  await expect(dialog.getByRole('button', { name: 'Předvyplnit smlouvu' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator(title)).toHaveValue('');
  await expect(page.locator(price)).toHaveValue('');
});

test('blocked storage provides manual fallback', async ({ page, baseURL }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('Blocked'); } });
  });
  await transfer(page, baseURL!);
  await page.getByRole('link', { name: 'vyplňte smlouvu ručně' }).click();
  await expect(page).toHaveURL(builder);
  await expect(page.locator(title)).toHaveValue('');
  await expect(page.locator(price)).toHaveValue('');
});

for (const scenario of ['accept', 'decline', 'escape', 'expire', 'revoke', 'denied', 'undecided']) {
  test(`anonymous prefill counts – ${scenario}`, async ({ page, baseURL }) => {
    const events: unknown[] = [];
    await page.route('**/api/analytics', async (route) => {
      const body = route.request().postDataJSON();
      if (body.event.startsWith('work_prefill_')) events.push(body);
      await route.fulfill({ status: 204 });
    });
    await page.addInitScript(({ key, scenario }) => {
      if (scenario !== 'undecided') localStorage.setItem(key, scenario === 'denied' ? 'denied' : 'granted');
    }, { key: PRODUCT_ANALYTICS_CONSENT_STORAGE_KEY, scenario });
    if (scenario === 'expire') await page.clock.install();
    await transfer(page, baseURL!);
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    const expected = ['denied', 'undecided'].includes(scenario) ? [] : [{ event: 'work_prefill_viewed' }];
    if (expected.length) await expect.poll(() => events).toEqual(expected);
    if (scenario === 'revoke') {
      await page.evaluate((key) => localStorage.setItem(key, 'denied'), PRODUCT_ANALYTICS_CONSENT_STORAGE_KEY);
    }
    if (scenario === 'expire') {
      await page.clock.fastForward(301_000);
      await expect(dialog).toContainText('Platnost náhledu vypršela');
    }
    if (scenario === 'escape' || scenario === 'expire') {
      await page.keyboard.press('Escape');
    } else if (scenario === 'decline') {
      await dialog.getByRole('button', { name: 'Pokračovat bez přenosu' }).click();
    } else {
      await dialog.getByRole('button', { name: 'Předvyplnit smlouvu' }).click();
      await expect(page.locator(price)).toHaveValue('45000');
    }
    await expect(page.locator('dialog')).toHaveCount(0);
    if (scenario === 'accept') expected.push({ event: 'work_prefill_applied' });
    if (scenario === 'decline' || scenario === 'escape') expected.push({ event: 'work_prefill_declined' });
    await expect.poll(() => events).toEqual(expected);
    await page.reload();
    await expect(page.locator('dialog')).toHaveCount(0);
    expect(events).toEqual(expected);
  });
}
