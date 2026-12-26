const { test, expect } = require('@playwright/test');
test('service shortcuts and contextual quote', async ({ page }) => {
  await page.goto('/contacto/');
  if (await page.locator('#menuBtn').isVisible())
    await page.locator('#menuBtn').click();
  else await page.locator('#serviceToggle').click();
  await page.locator('#catalog a[href="/pintar-puertas-malaga/"]').click();
  await expect(page.locator('#catalog [aria-current=page]')).toHaveText(
    'Pintura de puertas',
  );
  const message = () =>
    page
      .locator('main a[href*="wa.me"]')
      .first()
      .evaluate((a) => new URL(a.href).searchParams.get('text'));
  expect(await message()).toContain('puertas');
  await page.locator('[data-language=en]').click();
  expect(await message()).toMatch(/door/i);
});
test('filter, enlarge and move between real photos', async ({ page }) => {
  await page.goto('/proyectos/');
  await page.locator('[data-project="reparacion-techos"]').click();
  await expect(page.locator('.work-project:visible')).toHaveCount(1);
  await page.locator('.work-photo button:visible').first().click();
  const image = page.locator('dialog img'),
    src = await image.getAttribute('src');
  await page.keyboard.press('ArrowRight');
  await expect(image).not.toHaveAttribute('src', src);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).not.toBeVisible();
});
test('English process copy and editable WhatsApp draft', async ({ page }) => {
  await page.goto('/alisado-paredes-malaga/');
  await page.locator('[data-language=en]').click();
  await expect(
    page.getByText('Typical process', { exact: true }),
  ).toBeVisible();
  await page.goto('/#presupuesto');
  await page.check('[name=service][value=white]');
  for (let step = 0; step < 3; step++)
    await page.locator('[data-wizard-next]').click();
  await page.locator('#draft').fill('Kitchen & living room');
  await expect(page.locator('[data-quote-message]')).toHaveAttribute(
    'href',
    /Kitchen%20%26%20living%20room/,
  );
});

test('keyboard closes the catalogue and restores focus', async ({ page }) => {
  await page.goto('/pintura-malaga/');
  const button = (await page.locator('#menuBtn').isVisible())
    ? page.locator('#menuBtn')
    : page.locator('#serviceToggle');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#catalog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#catalog')).toBeHidden();
  await expect(button).toBeFocused();
});

test('hero photo follows the copy and the service chevron has no text glyph', async ({page}) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [768, 1220, 1440, 1920]) {
    await page.setViewportSize({width, height: 900});
    const copy = await page.locator('.hero-copy').boundingBox();
    const photo = await page.locator('.hero-photo img').boundingBox();
    expect(Math.abs(photo.height - copy.height)).toBeLessThan(2);
    expect(Math.abs(photo.y - copy.y)).toBeLessThan(2);
  }
  await expect(page.locator('#serviceToggle')).toHaveText('');
});
