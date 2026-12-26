const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const files = execFileSync('git', ['ls-files', '*.html'], { encoding: 'utf8' })
  .trim()
  .split(/\r?\n/);
const sizes = [
  [320, 568],
  [360, 800],
  [390, 844],
  [412, 915],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];
(async () => {
  const browser = await chromium.launch();
  let checks = 0,
    failures = 0;
  function fail(...args) {
    failures++;
    console.log(...args);
  }
  async function worker() {
    const page = await browser.newPage();
    page.on('pageerror', (e) => fail(page.url(), e.message));
    page.on('response', (r) => {
      if (r.status() >= 400 || !r.url().startsWith('http://127.0.0.1:4173/'))
        fail(r.url());
    });
    while (files.length) {
      const file = files.pop();
      if (file.startsWith('qr/')) continue;
      await page.goto(
        'http://127.0.0.1:4173/' + file.replace('index.html', ''),
      );
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      for (const lang of ['es', 'en'])
        for (const theme of ['light', 'dark']) {
          await page.evaluate(
            ({ lang, theme }) => {
              document.querySelector('[data-language=' + lang + ']').click();
              if (document.documentElement.dataset.theme !== theme)
                document.querySelector('.theme-toggle').click();
            },
            { lang, theme },
          );
          for (const [width, height] of sizes) {
            await page.setViewportSize({ width, height });
            const issues = await page.evaluate(
              ({ lang, theme }) => {
                const root = document.documentElement;
                return [
                  root.scrollWidth > innerWidth
                    ? 'overflow ' + root.scrollWidth
                    : '',
                  root.lang !== lang || root.dataset.theme !== theme
                    ? 'preferences'
                    : '',
                  document.querySelectorAll('header.mast,footer.end').length !==
                  2
                    ? 'shell'
                    : '',
                ].filter(Boolean);
              },
              { lang, theme },
            );
            if (issues.length) fail(file, width, lang, theme, issues);
            checks++;
            if ([390, 1440].includes(width)) {
              const axeIssues = await page.evaluate(async () =>
                (await axe.run()).violations
                  .filter((v) => ['serious', 'critical'].includes(v.impact))
                  .map((v) => [
                    v.id,
                    v.nodes.map((n) => n.target.join()).slice(0, 4),
                  ]),
              );
              if (axeIssues.length)
                fail(file, width, lang, theme, JSON.stringify(axeIssues));
            }
          }
        }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  await browser.close();
  console.log({ checks, failures });
  process.exitCode = Number(failures > 0);
})();
