import { expect, test } from '@playwright/test';

const article = '/blog/prodej-auta-prepis-cizinec-2026';

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`vehicle article opens the dedicated form at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(article);
    const primaryLinks = page.getByRole('link', { name: 'Otevřít formulář smlouvy na auto', exact: true });
    await expect(primaryLinks).toHaveCount(2);
    for (const link of [...await primaryLinks.all(), page.getByRole('link', { name: 'Vytvořit kupní smlouvu', exact: true }), page.getByRole('link', { name: 'Přejít na formulář', exact: true })]) {
      await expect(link).toHaveAttribute('href', '/auto#formular');
    }
    await expect(page.getByRole('link', { name: 'Průvodce kupní smlouvou' })).toHaveAttribute('href', '/kupni-smlouva');
    await primaryLinks.first().click();
    await expect(page).toHaveURL(/\/auto#formular$/);
    await expect(page.locator('#formular')).toBeInViewport();
    await expect(page.getByRole('textbox', { name: /VIN/ })).toHaveCount(1);
  });
}
