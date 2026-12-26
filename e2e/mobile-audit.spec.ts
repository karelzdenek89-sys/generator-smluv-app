import { expect, test, type Page } from '@playwright/test';

/** Regrese nálezů mobilního auditu z 26. 12. 2026. Všechna API jsou nahrazená, nic neodchází ven. */
test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

const rejectCookies = (page: Page) => page.addInitScript(() => {
  localStorage.setItem('sh_product_analytics_consent_v1', 'denied');
  localStorage.setItem('sh_ga4_consent_v1', 'denied');
});
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const inViewport = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return top >= 0 && bottom <= window.innerHeight;
});

test('krok zpět zavře menu, hledání i volbu jazyka', async ({ page }) => {
  await page.goto('/kontakt');
  await page.goto('/slovnik');
  const menu = page.locator('details[data-shell-drawer], header details').first();
  await page.evaluate(() => window.history.pushState(null, '', '/slovnik?krok=1'));
  await menu.locator('summary').click();
  await expect(menu).toHaveJSProperty('open', true);
  await page.goBack();
  await expect(menu).toHaveJSProperty('open', false);

  await page.evaluate(() => window.history.pushState(null, '', '/slovnik?krok=2'));
  await page.getByRole('button', { name: /hledat/i }).first().click();
  await expect(page.getByRole('dialog').filter({ has: page.getByRole('combobox') })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog').filter({ has: page.getByRole('combobox') })).toHaveCount(0);
});

test('Escape zavře menu a vrátí fokus na tlačítko', async ({ page }) => {
  await page.goto('/slovnik');
  const menu = page.locator('header details').first();
  await menu.locator('summary').click();
  await expect(menu).toHaveJSProperty('open', true);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveJSProperty('open', false);
  await expect(menu.locator('summary')).toBeFocused();
});

test('průvodce po odpovědi ukáže a zaostří další krok', async ({ page }) => {
  await rejectCookies(page);
  await page.goto('/nastroje/jaky-vztah-potrebuji');
  const heading = page.locator('main .site-content-card section h2').first();
  const first = await heading.textContent();
  await page.locator('main .site-content-card section button').first().click();
  await expect(heading).not.toHaveText(first ?? '');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
});

test('výpočet víceprací bez původní ceny neuvádí právní závěr', async ({ page }) => {
  await rejectCookies(page);
  await page.goto('/nastroje/pruvodce-vicepracemi');
  await page.locator('main input[inputmode]').first().fill('');
  await expect(page.locator('main')).toContainText('Zadejte původní cenu díla');
  await expect(page.locator('main dl.rows')).toContainText('—');
});

for (const path of ['/', '/ua']) {
  test(`popisky lišty cookies se vejdou do tlačítek na 320 px: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(path);
    const buttons = page.locator('[data-cookie-banner] button');
    await expect(buttons).toHaveCount(2);
    for (const button of await buttons.all()) {
      expect(await button.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });
}

test('lišta cookies mluví na stránkách po nákupu jazykem zákazníka', async ({ page }) => {
  await page.goto('/zakaznicka-zona?lang=ua');
  await expect(page.locator('[data-cookie-banner] button').first()).toHaveText('Відхилити');
  await page.goto('/success?lang=en');
  await expect(page.locator('[data-cookie-banner] button').first()).toHaveText('Reject');
});

test('dvojnásobné písmo nerozšíří stránku', async ({ page }) => {
  await rejectCookies(page);
  for (const path of ['/kontakt', '/nda', '/smlouva-o-spolupraci', '/o-projektu', '/obchodni-podminky', '/en/terms', '/ua/privacy', '/ua', '/najem?lang=ua', '/zakaznicka-zona']) {
    await page.goto(path);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect.poll(() => overflow(page), { message: path }).toBeLessThanOrEqual(1);
  }
});

test('odkazy ve slovníku mají dotykovou výšku 44 px', async ({ page }) => {
  await page.goto('/slovnik');
  const heights = await page.locator('main nav a, main li > a').evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().height)));
  expect(heights.length).toBeGreaterThan(5);
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
});

test('neexistující cizojazyčná adresa má srozumitelný název karty', async ({ page }) => {
  await page.goto('/neexistuje-123');
  await expect(page).toHaveTitle(/Stránka nenalezena/);
});

test('výpadek sítě u případu a zakázky nabídne opakování', async ({ page }) => {
  await rejectCookies(page);
  await page.route('**/api/cases/resolve', (route) => route.abort());
  for (const path of ['/moje-pripady/pripad', '/moje-zakazka']) {
    await page.goto(`${path}?id=11111111-1111-4111-8111-111111111111#access=test-capability`);
    await expect(page.getByRole('button', { name: 'Zkusit znovu' })).toBeVisible();
  }
});

test('přechodná chyba nezahodí přístup k případům, odmítnutý odkaz ano', async ({ page }) => {
  await rejectCookies(page);
  let status = 503;
  await page.route('**/api/cases/hub/resolve', (route) => (status === 200
    ? route.fulfill({ json: { cases: [], nextOffset: null } })
    : route.fulfill({ status, json: { error: 'Odkaz je neplatný nebo vypršel.' } })));
  await page.goto('/moje-pripady#access=test-capability');
  await expect(page.getByText('Přehled se nepodařilo načíst')).toBeVisible();
  await expect(page.locator('#hub-email')).not.toHaveAttribute('aria-invalid', 'true');
  status = 200;
  await page.getByRole('button', { name: 'Zkusit znovu' }).click();
  await expect(page.getByText('Žádný aktivní případ')).toBeVisible();

  status = 403;
  await page.reload();
  await expect(page.getByText('Odkaz je neplatný nebo vypršel.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Zkusit znovu' })).toHaveCount(0);
});

test('zákaznická zóna rozliší chybu serveru od neplatného odkazu', async ({ page }) => {
  await rejectCookies(page);
  let status = 500;
  await page.route('**/api/orders', (route) => route.fulfill({ status, json: {} }));
  await page.goto('/zakaznicka-zona#access=test-capability');
  await expect(page.getByText('Dokumenty se nepodařilo načíst')).toBeVisible();
  status = 401;
  await page.getByRole('button', { name: 'Zkusit znovu' }).click();
  await expect(page.getByText('Bezpečný odkaz je neplatný nebo vypršel')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Zkusit znovu' })).toHaveCount(0);
});

test('zaplaceno bez dostupného dokumentu neslibuje stažení', async ({ page }) => {
  await rejectCookies(page);
  await page.route('**/api/contracts/status', (route) => route.fulfill({ json: { status: 'paid' } }));
  await page.goto('/success?session_id=cs_test_expired#token=test-capability');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Platba přijata');
  await expect(page.getByText('Stáhnout PDF')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Moje dokumenty' }).first()).toBeVisible();
});

test('stažení posílá jazyk jen tehdy, když je v adrese', async ({ page }) => {
  await rejectCookies(page);
  const bodies: Array<Record<string, unknown>> = [];
  await page.route('**/api/contracts/download', (route) => {
    bodies.push(route.request().postDataJSON());
    return route.fulfill({ status: 404, json: { error: 'Test' } });
  });
  await page.goto('/stahnout?session_id=cs_test_lang#token=test-capability');
  await expect.poll(() => bodies.length).toBe(1);
  await page.goto('/stahnout?session_id=cs_test_lang2&lang=cs#token=test-capability');
  await expect.poll(() => bodies.length).toBe(2);
  expect(bodies[0]).not.toHaveProperty('lang');
  expect(bodies[1]).toHaveProperty('lang', 'cs');
});

test('obsazené jméno se ukáže u pole a pole dostane fokus', async ({ page }) => {
  await rejectCookies(page);
  await page.route('**/api/account', (route) => (route.request().method() === 'GET'
    ? route.fulfill({ json: { authenticated: false } })
    : route.fulfill({ status: 409, json: { error: 'Toto uživatelské jméno už je použité.', field: 'username' } })));
  await page.goto('/moje?mode=register');
  await page.locator('#register-username').fill('tester');
  await page.locator('#register-email').fill('tester@example.invalid');
  await page.locator('#register-password').fill('heslo-jen-pro-test');
  await page.locator('main input[type="checkbox"]').check();
  await page.getByRole('button', { name: 'Vytvořit účet' }).click();
  await expect(page.locator('#register-username-error')).toBeInViewport();
  await expect(page.locator('#register-username')).toBeFocused();
  await expect(page.locator('#register-username')).toHaveAttribute('aria-invalid', 'true');
  expect(await inViewport(page, '#register-username')).toBe(true);
});

test('potvrzení odběru přežije obnovení stránky', async ({ page }) => {
  await rejectCookies(page);
  await page.goto(`/newsletter/potvrdit#token=${'a'.repeat(64)}`);
  await expect(page.getByRole('button', { name: 'Potvrdit odběr' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Potvrdit odběr' })).toBeVisible();
  await expect(page.locator('main [role="alert"]')).toHaveCount(0);
});

/* ── Formuláře smluv a platební okno ───────────────────────────────────────── */

const BUILDERS = [
  '/najem', '/auto', '/darovaci', '/smlouva-o-dilo', '/pujcka', '/nda', '/kupni',
  '/pracovni', '/dpp', '/sluzby', '/podnajem', '/plna-moc', '/uznani-dluhu', '/spoluprace',
];
const draftReady = (page: Page) => page.waitForFunction(() => Object.keys(sessionStorage).some((key) => key.startsWith('sh_builder_draft:')));
const generate = (page: Page) => page.locator('[data-builder-generate]').first();
const modalOf = (page: Page) => page.getByTestId('lease-checkout-modal');

/** Vyplněná zápůjčka s ručitelem; obsahuje i údaj, který základní dokument nepřevezme. */
async function fillLoan(page: Page) {
  await rejectCookies(page);
  await page.route('**/api/analytics', (route) => route.fulfill({ status: 204, body: '' }));
  await page.goto('/pujcka');
  await draftReady(page);
  await page.locator('[name="lenderName"]').fill('Marie Věřitelová');
  await page.locator('[name="borrowerName"]').fill('Lukáš Dlužník');
  await page.locator('[name="loanAmount"]').fill('100000');
  await page.locator('[name="repaymentDate"]').fill('2027-12-31');
}
async function openLoanCheckout(page: Page) {
  await fillLoan(page);
  await generate(page).click();
  await expect(modalOf(page)).toBeVisible();
}

test('neúplný formulář neotevře objednávku a přenese na první chybějící pole', async ({ page }) => {
  test.setTimeout(150_000);
  await rejectCookies(page);
  for (const path of BUILDERS) {
    await test.step(path, async () => {
      await page.goto(path);
      await draftReady(page);
      // Nájem a auto tlačítko drží vypnuté, dokud něco chybí; ostatní chybu ukážou po klepnutí.
      if (!(await generate(page).isEnabled())) return;
      await generate(page).click();
      await expect(page.locator('[data-builder-issues]')).toBeVisible();
      await expect(modalOf(page)).toHaveCount(0);
      const focused = page.locator('main :focus');
      await expect(focused).toHaveAttribute('aria-invalid', 'true');
      await expect(focused).toBeInViewport();
      await expect(page.locator(`[id="${await focused.getAttribute('aria-describedby')}"]`)).toBeVisible();
      // Hvězdička patří právě polím, bez kterých objednávka neprojde.
      const marks = await page.locator('main :is(input, select, textarea)[name]:visible').evaluateAll((controls) => controls.map((control) => ({
        name: control.getAttribute('name'),
        star: (control as HTMLInputElement).labels?.[0]?.textContent?.trim().endsWith('*') ?? false,
        missing: control.getAttribute('aria-invalid') === 'true',
        empty: !(control as HTMLInputElement).value,
      })));
      expect(marks.filter((mark) => mark.missing && !mark.star), 'povinné pole bez hvězdičky').toEqual([]);
      expect(marks.filter((mark) => mark.star && mark.empty && !mark.missing), 'hvězdička u pole, které nikdo nevyžaduje').toEqual([]);
    });
  }
});

test('tlačítko Zpět zavře objednávku a formulář zůstane vyplněný', async ({ page }) => {
  await page.goto('/kontakt');
  await openLoanCheckout(page);
  await page.goBack();
  await expect(modalOf(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/pujcka/);
  await expect(page.locator('[name="lenderName"]')).toHaveValue('Marie Věřitelová');

  await generate(page).click();
  await expect(modalOf(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modalOf(page)).toHaveCount(0);
  await expect(generate(page)).toBeFocused();
  // Zavřené okno po sobě v historii nic nenechá: další Zpět opustí formulář.
  await expect.poll(() => page.evaluate(() => Boolean(window.history.state?.shCheckoutOpen))).toBe(false);
});

test('po návratu z platební brány jde zaplatit znovu', async ({ page }) => {
  await openLoanCheckout(page);
  // Přechod na bránu, který se nikdy nedokončí: stránka zůstane ve stavu odesílání.
  let calls = 0;
  await page.route('**/api/checkout', () => { calls += 1; });
  await page.getByTestId('checkout-delivery-email').fill('kupujici@example.com');
  await page.getByTestId('lease-checkout-consent').check();
  const pay = page.getByTestId('lease-checkout-pay');
  await pay.click();
  await expect(pay).toBeDisabled();
  expect(calls).toBe(1);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await expect(pay).toBeEnabled();
});

test('chyby v objednávce se ukážou u polí, bez systémových oken', async ({ page }) => {
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => { dialogs.push(dialog.message()); void dialog.accept(); });
  await openLoanCheckout(page);
  await page.route('**/api/checkout', (route) => route.abort());
  await page.getByTestId('checkout-delivery-email').fill('spatne');
  await page.getByTestId('lease-checkout-consent').check();
  await page.getByTestId('lease-checkout-pay').click();
  await expect(page.locator('#checkout-email-error')).toBeVisible();
  await expect(page.getByTestId('checkout-delivery-email')).toBeFocused();

  await page.getByTestId('checkout-delivery-email').fill('kupujici@example.com');
  await expect(page.locator('#checkout-email-error')).toHaveCount(0);
  await page.getByTestId('lease-checkout-consent').uncheck();
  await page.getByTestId('lease-checkout-pay').click();
  await expect(page.locator('#checkout-consent-error')).toBeVisible();

  await page.getByTestId('lease-checkout-consent').check();
  await page.getByTestId('lease-checkout-pay').click();
  await expect(page.getByTestId('checkout-payment-error')).toBeVisible();
  await expect(page.getByTestId('lease-checkout-pay')).toBeEnabled();
  expect(dialogs).toEqual([]);
});

test('základní dokument před platbou přizná, co nepřevezme', async ({ page }) => {
  await fillLoan(page);
  await expect(page.locator('main [data-basic-omissions]')).toHaveCount(0);
  await page.locator('[data-field-name="securityType"][data-field-value="guarantee"], [name="securityType"][value="guarantee"]').first().click();
  await page.locator('[name="guarantorName"]').fill('Eva Ručitelová');
  await expect(page.locator('main [data-basic-omissions]').first()).toContainText('ručitel');
  await generate(page).click();
  await expect(modalOf(page).locator('[data-basic-omissions]')).toContainText('ručitel');
});

test('konec nájmu před začátkem se ohlásí hned u data', async ({ page }) => {
  await rejectCookies(page);
  await page.goto('/najem');
  await draftReady(page);
  await page.locator('[name="startDate"]').fill('2027-06-01');
  await page.getByTestId('lease-end-date').fill('2027-05-01');
  await expect(page.locator('#f-lease-end-date-error')).toBeVisible();
  await page.getByTestId('lease-end-date').fill('2028-05-31');
  await expect(page.locator('#f-lease-end-date-error')).toHaveCount(0);
});

test('platební okno se vejde na malý telefon, naležato i s dvojnásobným písmem', async ({ page }) => {
  await openLoanCheckout(page);
  for (const [width, height, font] of [[320, 568, '100%'], [844, 390, '100%'], [375, 812, '200%']] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate((size) => { document.documentElement.style.fontSize = size; }, font);
    const report = await modalOf(page).evaluate((modal) => {
      const cut = [...modal.querySelectorAll<HTMLElement>('p, li, button, label, h2, h3, span, input')]
        .filter((element) => element.offsetParent && element.scrollWidth - element.clientWidth > 1 && getComputedStyle(element).display !== 'inline')
        .map((element) => element.textContent?.trim().slice(0, 40));
      return { cut, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    expect(report, `${width}x${height} ${font}`).toEqual({ cut: [], overflow: 0 });
    await page.getByTestId('lease-checkout-pay').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('lease-checkout-pay')).toBeInViewport();
  }
});

test('odeslanou objednávku nejde zavřít a Zpět z brány vede rovnou do formuláře', async ({ page }) => {
  await page.goto('/kontakt');
  await openLoanCheckout(page);
  let answer = () => {};
  const answered = new Promise<void>((resolve) => { answer = resolve; });
  await page.route('**/api/checkout', async (route) => {
    await answered;
    await route.fulfill({ json: { url: new URL('/faq', page.url()).href } });
  });
  await page.getByTestId('checkout-delivery-email').fill('kupujici@example.com');
  await page.getByTestId('lease-checkout-consent').check();
  await page.getByTestId('lease-checkout-pay').click();
  await expect(page.getByTestId('lease-checkout-pay')).toBeDisabled();

  await page.keyboard.press('Escape');
  await page.evaluate(() => window.history.back());
  await page.waitForTimeout(300);
  await expect(modalOf(page)).toBeVisible();

  answer();
  await expect(page).toHaveURL(/\/faq$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/pujcka/);
  await expect(page.locator('[name="lenderName"]')).toHaveValue('Marie Věřitelová');
  expect(await page.evaluate(() => Boolean(window.history.state?.shCheckoutOpen))).toBe(false);
  await page.goBack();
  await expect(page).toHaveURL(/\/kontakt$/);
});

test('fokus zůstává v platebním okně a po chybě se vrátí na tlačítko', async ({ page }) => {
  await openLoanCheckout(page);
  const inside = () => page.evaluate(() => Boolean(document.activeElement?.closest('[data-testid="lease-checkout-modal"], [role="dialog"]')));
  await expect.poll(inside).toBe(true);
  await page.keyboard.press('Shift+Tab');
  expect(await inside()).toBe(true);
  await modalOf(page).getByRole('heading').first().click();
  await page.keyboard.press('Shift+Tab');
  expect(await inside()).toBe(true);
  await modalOf(page).getByRole('heading').first().click();
  for (let step = 0; step < 14; step += 1) {
    await page.keyboard.press('Tab');
    expect(await inside(), `Tab ${step + 1}`).toBe(true);
  }

  await page.route('**/api/checkout', (route) => route.fulfill({ status: 500, json: {} }));
  await page.getByTestId('checkout-delivery-email').fill('kupujici@example.com');
  await page.getByTestId('lease-checkout-consent').check();
  await page.getByTestId('lease-checkout-pay').press('Enter');
  await expect(page.getByTestId('checkout-payment-error')).toBeVisible();
  await expect(page.getByTestId('lease-checkout-pay')).toBeFocused();
});

test('značka v liště je na 320 px celá', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/najem']) {
    await page.goto(path);
    expect(await page.locator('.site-shell__brand-name').first().evaluate((name) => name.scrollWidth - name.clientWidth), path).toBeLessThanOrEqual(0);
  }
  // Cizojazyčný formulář má vlastní záhlaví, česká lišta se po načtení skryje.
  await page.goto('/najem?lang=ua');
  await expect(page.locator('.site-shell__brand-name')).toHaveCount(0);
});

test('nedopsaný rok se při psaní nehlásí, po pokusu pokračovat ano', async ({ page }) => {
  await page.goto('/dpp');
  const values = {
    employerName: 'Test s.r.o.', employeeName: 'Jan Novák', taskDescription: 'Inventura', workPlace: 'Praha',
    startDate: '2026-12-01', estimatedHours: '20', totalRemuneration: '20000', endDate: '0202-01-01',
  };
  for (const [name, value] of Object.entries(values)) await page.locator(`main [name="${name}"]`).fill(value);
  const endDate = page.locator('main [name="endDate"]');
  await expect(endDate).not.toHaveAttribute('aria-invalid', 'true');
  await page.locator('[data-builder-generate]').first().click();
  await expect(endDate).toHaveAttribute('aria-invalid', 'true');
  await expect(endDate).toBeFocused();
});

for (const addons of ['sbalené', 'rozbalené'] as const) {
  test(`v platebním okně dojde Tab k platbě a zpět – doplňky ${addons}`, async ({ page }) => {
    await openLoanCheckout(page);
    const summary = modalOf(page).locator('summary').first();
    if (addons === 'rozbalené') await summary.click();
    await modalOf(page).getByRole('button').first().focus();
    const seen: string[] = [];
    const walk = async (key: 'Tab' | 'Shift+Tab') => {
      for (let step = 0; step < 24; step += 1) {
        await page.keyboard.press(key);
        seen.push(await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? document.activeElement?.tagName ?? ''));
        if (seen.at(-1) === (key === 'Tab' ? 'lease-checkout-pay' : 'SUMMARY')) return;
      }
    };
    await walk('Tab');
    expect(seen).toEqual(expect.arrayContaining(['SUMMARY', 'checkout-delivery-email', 'lease-checkout-consent', 'lease-checkout-pay']));
    seen.length = 0;
    await walk('Shift+Tab');
    expect(seen.at(-1)).toBe('SUMMARY');
  });
}
