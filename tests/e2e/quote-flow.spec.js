const {test, expect} = require('@playwright/test');

test.beforeEach(async ({page}) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.hostname === '127.0.0.1' || url.hostname === 'localhost'
      ? route.continue() : route.abort();
  });
  await page.goto('/');
});

test('direct contact works without tracking', async ({page}) => {
  await expect(page.locator('[data-analytics-consent-banner]')).toHaveCount(0);
  expect(new URL(await page.locator('.hero-actions a').first().getAttribute('href')).pathname).toBe('/34613112148');
  for (const width of [360,390,430,768,1440]) {
    await page.setViewportSize({width,height:800});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (width <= 430) await expect(page.locator(".mobile-quote-bar a").last()).toBeVisible();
  }
  expect(await page.evaluate(() => Boolean(window.oaiq))).toBe(false);
});

for (const mode of ['surface','floor','unknown','other']) {
  test('quote path ' + mode, async ({page}) => {
    const next = page.locator('[data-wizard-next]');
    await page.check('[name=service][value=' + (mode === 'other' ? 'other' : 'white') + ']');
    await next.click();
    if (mode !== 'unknown') {
      await page.check('[name=basis][value=' + (mode === 'floor' ? 'floor' : 'surface') + ']');
      await next.click();
      await expect(page.locator('#areaError')).toBeVisible();
      await page.fill('#surfaceArea','80');
    }
    await next.click();
    await page.fill('#quoteCity','Mijas & costa');
    await next.click();
    const link = page.locator('[data-quote-message]');
    const message = new URL(await link.getAttribute('href')).searchParams.get('text');
    expect(message).toContain('Mijas & costa');
    if (mode === 'surface') expect(message).toContain('720');
    else expect(message).not.toContain('€');
    await link.evaluate(a => {
      a.addEventListener('click', e => e.preventDefault(), {once:true});
      a.click();
    });
    expect(await page.evaluate(() => Boolean(window.gtag || window.oaiq || window.va))).toBe(false);
    await page.click('[data-wizard-back]');
    await expect(page.locator('#quoteCity')).toHaveValue('Mijas & costa');
  });
}
