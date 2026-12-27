import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const production = 'https://www.aravenareformas.es';
const base = process.env.BASE_URL || production;
const cases = [
  ['/pintura-malaga/', 'pintura_confianza', /pintar/],
  ['/cuanto-cuesta-pintar-piso-malaga/', 'pintura_precio', /9 €\/m² \+ IVA/],
  ['/alisado-paredes-malaga/', 'alisado_gotele', /gotelé/],
  ['/', 'general', /presupuesto/],
];
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route('https://wa.me/**', route => route.abort());
  async function checkLanding([path, content, topic]) {
    const query = '?utm_source=chatgpt&utm_medium=paid&utm_campaign=enero_2027&utm_content=' + content;
    const target = new URL(path + query, base);
    if (base === production) {
      for (const origin of ['https://aravenareformas.es', 'http://aravenareformas.es', 'http://www.aravenareformas.es']) {
        const response = await fetch(origin + path + query, {signal: AbortSignal.timeout(20000)});
        console.log(origin + path, response.status, response.url);
        assert.equal(response.url, target.href);
        assert.equal(response.status, 200);
      }
    }
    const response = await page.goto(target.href);
    console.log(response.status(), page.url());
    assert.equal(response.status(), 200);
    assert.equal(page.url(), target.href);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), production + path);
    const button = page.locator('.mobile-quote-bar a[href^="https://wa.me/"]');
    assert.equal(await button.count(), 1, 'Missing WhatsApp bar');
    const link = new URL(await button.getAttribute('href'));
    assert.equal(link.origin + link.pathname, 'https://wa.me/34613112148');
    assert.deepEqual([...link.searchParams.keys()], ['text']);
    assert.match(link.searchParams.get('text'), /ChatGPT/);
    assert.match(link.searchParams.get('text'), topic);
    assert.equal(await page.locator('header .brand').getAttribute('href'), '/' + query);
  }
  for (const entry of cases) {
    try {
      await checkLanding(entry);
    } catch (error) {
      console.error(entry[0], error.message);
      process.exitCode = 1;
    }
  }
} finally {
  await browser.close();
}
