const { test, expect, devices } = require('@playwright/test');
const campaign = '?utm_source=chatgpt&utm_medium=paid&utm_campaign=enero_2027&utm_content=';
const paid = campaign + 'general';
const direct = '.mobile-quote-bar a[href^="https://wa.me/"]';
const message = (page, selector = direct) => page.locator(selector).evaluate(a => {
  const url = new URL(a.href);
  if (url.pathname !== '/34613112148' || [...url.searchParams.keys()].join() !== 'text') throw Error(a.href);
  return url.searchParams.get('text');
});

test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', route => route.abort());
  await context.addInitScript(() => document.addEventListener('click', event => {
    if (event.target.closest('a[href^="tel:"],a[href^="https://wa.me/"]')) event.preventDefault();
  }, true));
});

for (const [id, query] of [
  ['01', ''], ['07', campaign + 'unknown'], ['08', campaign + '%3Cscript%3E'],
  ['19 duplicate', paid + '&utm_source=chatgpt'], ['19 incomplete', campaign.slice(0,-13)],
  ['20', paid.replace('chatgpt','newsletter')]
]) test('ADS-' + id + ' organic fallback', async ({page}) => {
  await page.goto('/' + query);
  expect(await message(page)).not.toContain('ChatGPT');
  await expect(page.locator('header .brand')).toHaveAttribute('href','/');
});

for (const [id, path, content, topic] of [
  ['02','/', 'general', /presupuesto/],
  ['03','/pintura-malaga/', 'pintura_confianza', /pintar/],
  ['04','/cuanto-cuesta-pintar-piso-malaga/', 'pintura_precio', /9 €\/m² \+ IVA/],
  ['05','/alisado-paredes-malaga/', 'alisado_gotele', /gotelé/]
]) test('ADS-' + id + ' landing', async ({page}) => {
  await page.goto(path + campaign + content);
  expect(await message(page)).toContain('ChatGPT');
  expect(await message(page)).toMatch(topic);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://www.aravenareformas.es'+path);
  for (const a of await page.locator('a[href^="https://wa.me/"]:not([data-quote-message])').all())
    expect(new URL(await a.getAttribute('href')).searchParams.get('text')).toBe(await message(page));
});

test('ADS-06 navigation and back', async ({page}) => {
  await page.goto('/pintura-malaga/' + paid.replace('chatgpt','CHATGPT') + '&oppref=ignored');
  await page.locator('header .brand').click();
  expect(new URL(page.url()).search).toBe(paid);
  await page.locator('#servicios a[href^="/alisado-paredes-malaga/"]').first().click();
  expect(await message(page)).toMatch(/ChatGPT.*gotelé/);
  await page.goBack();
  expect(await message(page)).toContain('ChatGPT');
});

test('ADS-09 ADS-12 editable quote, back and reset', async ({page}) => {
  await page.goto('/'+paid);
  const next = page.locator('[data-wizard-next]');
  await page.check('[name=service][value=white]');
  await next.click();
  await next.click();
  await page.fill('#quoteCity','Málaga & Co + ²');
  await page.check('[name=furniture][value=furnished]');
  await page.check('[name=condition][value=repair]');
  await page.fill('[name=dates]', 'Enero');
  await next.click();
  const link = '[data-quote-message]';
  expect(await message(page,link)).toMatch(/ChatGPT[^]*reparación\nAmueblada\nMálaga & Co \+ ²\nEnero/);
  await page.click('[data-wizard-back]');
  await page.check('[name=furniture][value=empty]');
  await next.click();
  expect(await message(page,link)).toContain('Vacía');
  const custom = 'Mi texto\n€ + IVA & % #';
  await page.fill('#draft',custom);
  await page.click('[data-language=en]');
  await page.click('[data-wizard-back]');
  await next.click();
  expect(await message(page,link)).toBe(custom);
  await page.click('[data-wizard-reset]');
  await expect(page.locator('#draft')).toHaveValue('');
  await expect(page.locator('[name=furniture]:checked')).toHaveCount(0);
  expect(await page.locator(link).getAttribute('href')).not.toContain('texto');
});

for (const profile of ['Pixel 5','iPhone 13']) test.describe(profile, () => {
  const {defaultBrowserType, ...options} = devices[profile];
  test.use(options);
  test('ADS-10 ADS-11 ADS-13 ADS-14 direct actions', async ({page}) => {
    await page.goto('/pintura-malaga/'+paid);
    await page.click('[data-language=en]');
    await page.click('.theme-toggle');
    expect(await message(page)).toMatch(/ChatGPT.*paint/);
    await page.click(direct);
    await page.click('.mobile-quote-bar a[href="tel:+34613112148"]');
    expect(page.url()).toContain(paid);
  });
});

test('ADS-15 QR', async ({page}) => {
  await page.goto('/qr/tarjeta/');
  await expect(page).toHaveURL('/');
  expect(await message(page)).not.toContain('ChatGPT');
});

test('ADS-16 ADS-17 no tracking', async ({page,context}) => {
  const traffic = [];
  context.on('request', request => traffic.push(new URL(request.url()).origin));
  await page.goto('/'+paid);
  expect([...new Set(traffic)]).toEqual([new URL(page.url()).origin]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [...Object.keys(sessionStorage), ...Object.keys(localStorage)
    .filter(k => !['aravena-language','aravena-theme'].includes(k))])).toEqual([]);
  expect(await page.locator('a:not([href^="/"])').evaluateAll(links => links.some(a =>
    a.origin !== location.origin && a.href.includes('utm_')))).toBeFalsy();
});

test.describe('ADS-18', () => {
  test.use({javaScriptEnabled:false});
  test('basic contact', async ({page}) => {
    await page.goto('/'+paid);
    await expect(page.locator('.hero-actions a[href^="https://wa.me/34613112148"]').first()).toBeVisible();
    await expect(page.locator('a[href="tel:+34613112148"]').first()).toBeAttached();
  });
});
