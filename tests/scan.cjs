const { chromium } = require('playwright'),
  fs = require('fs');
const out = 'qa/' + process.argv[2];
fs.mkdirSync(out, { recursive: true });
const routes = require('node:child_process')
  .execFileSync('git', ['ls-files', '*.html'], { encoding: 'utf8' })
  .trim()
  .split(/\r?\n/)
  .filter((f) => !f.startsWith('qr/'))
  .map((f) => '/' + f.replace(/index\.html$/, ''));
(async () => {
  const browser = await chromium.launch();
  const errors = [],
    links = [],
    ids = {};
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => {
    if (r.status() >= 400 || /analytics|gtag|doubleclick|pixel/i.test(r.url()))
      errors.push(r.url());
  });
  for (const route of routes) {
    await page.goto('http://127.0.0.1:4173' + route);
    ids[route] = await page
      .locator('[id]')
      .evaluateAll((a) => a.map((x) => x.id));
    links.push(
      ...(await page
        .locator('a[href]')
        .evaluateAll((a) =>
          a.map((x) => [
            location.pathname,
            x.getAttribute('href'),
            x.textContent.trim() || x.getAttribute('aria-label'),
          ]),
        )),
    );
    await page.evaluate(() =>
      Promise.all(
        [...document.images].map((i) => {
          i.loading = 'eager';
          return i.decode().catch(() => null);
        }),
      ),
    );
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      await page.screenshot({
        path:
          out +
          '/' +
          (route.replaceAll('/', '') || 'home') +
          '-' +
          width +
          '.jpg',
        fullPage: true,
        quality: 76,
      });
    }
  }
  await page.goto('http://127.0.0.1:4173/qr/tarjeta/', { waitUntil: 'commit' });
  await page.waitForURL('http://127.0.0.1:4173/');
  links.push(['/qr/tarjeta/', '/', 'Redirección QR']);
  const reached = new Set(['/']);
  for (let size = -1; size !== reached.size; ) {
    size = reached.size;
    for (const [from, to] of links) {
      if (!reached.has(from)) continue;
      const dest = new URL(to, 'http://localhost' + from);
      if (dest.host === 'localhost') reached.add(dest.pathname);
    }
  }
  for (const route of routes)
    if (!reached.has(route) && route !== '/proyectos/plantilla/')
      errors.push('Orphan: ' + route);
  await browser.close();
  const rows = links.map(([from, to, label]) => {
    const url = new URL(to, 'http://localhost' + from);
    const ok =
      url.host === 'localhost'
        ? ids[url.pathname] &&
          (!url.hash ||
            ids[url.pathname].includes(decodeURIComponent(url.hash.slice(1))))
        : !url.host.includes('aravenareformas.es');
    if (!ok) errors.push([from, to]);
    return [
      from,
      to,
      label.replace(/\s+/g, ' '),
      ok ? (url.host === 'localhost' ? 'OK' : 'Externo') : 'ERROR',
      ok ? 'Conservar' : 'Corregir',
    ].join('\t');
  });
  fs.writeFileSync(
    out + '/routes.tsv',
    ['Origen\tDestino\tFunción\tEstado\tAcción', ...rows].join('\n'),
  );
  console.log(rows.length, errors);
  process.exitCode = errors.length ? 1 : 0;
})();
