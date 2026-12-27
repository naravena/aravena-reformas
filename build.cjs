// Regenerate shared HTML in place; page-specific content remains in each main.
const fs = require('node:fs');
const email = 'info@aravenareformas.es';
const phone = '34613112148';
const rates = { white: 9, colour: 11, ceiling: 10, smoothing: 21, gotelé: 24 };
const groups = [
  [
    'Pintura',
    'Painting',
    [
      [
        'pintura',
        'Pintura de viviendas',
        'Home painting',
        'pintura-habitacion-acabado',
      ],
      [
        'pintura-airless',
        'Pintura Airless',
        'Airless painting',
        'escalera-acabado-final-vista-general',
      ],
      [
        'pintar-techos',
        'Pintura de techos',
        'Ceiling painting',
        'pintura-techo-en-proceso',
      ],
      [
        'pintar-puertas',
        'Pintura de puertas',
        'Door painting',
        'pintura-habitacion-acabado',
      ],
      [
        'pintar-muebles-cocina',
        'Muebles de cocina',
        'Kitchen cabinet painting',
        'reparacion-techo-cocina-proceso',
      ],
    ],
  ],
  [
    'Preparación',
    'Preparation',
    [
      [
        'alisado-paredes',
        'Alisado y eliminación de gotelé',
        'Wall smoothing and gotelé removal',
        'alisado-pared-aplicacion',
      ],
      [
        'reparacion-paredes',
        'Reparación de paredes y techos',
        'Wall and ceiling repairs',
        'reparacion-techo-cocina-proceso',
      ],
    ],
  ],
  [
    'Reformas',
    'Renovations',
    [
      [
        'reformas',
        'Reformas interiores',
        'Interior renovations',
        'escalera-acabado-final-detalle',
      ],
      ['pladur', 'Pladur', 'Plasterboard', 'preparacion-mezcla-yeso'],
      [
        'tabiques-pladur',
        'Tabiques',
        'Partitions',
        'pintura-habitacion-acabado',
      ],
      [
        'falsos-techos-pladur',
        'Falsos techos',
        'Suspended ceilings',
        'pintura-techo-en-proceso',
      ],
    ],
  ],
];
const services = groups.flatMap((group) => group[2]);
const price = '/cuanto-cuesta-pintar-piso-malaga/',
  guides = '/guias-pintura-reformas-malaga/';
const nav = [
  ['/', 'Inicio', 'Home'],
  ['/#servicios', 'Servicios', 'Services', 'services'],
  ['/proyectos/', 'Trabajos realizados', 'Projects', 'projects'],
  [price, 'Precios', 'Prices'],
  [guides, 'Guías', 'Guides'],
  ['/contacto/', 'Contacto', 'Contact', 'contact'],
];
const pathFor = (key) => '/' + key + '-malaga/';
const pages = [
  '/proyectos/plantilla/',
  '/',
  ...services.map(([key]) => pathFor(key)),
  price,
  guides,
  '/tipos-pintura-paredes-techos/',
  '/preparar-paredes-antes-de-pintar/',
  '/tipos-placas-pladur-malaga/',
  '/contacto/',
  '/proyectos/',
  '/privacidad.html',
];
for (const path of pages) {
  const file = '.' + path + (path.endsWith('/') ? 'index.html' : '');
  const original = fs.readFileSync(file, 'utf8');
  let html = original;
  const service = services.find(([key]) => pathFor(key) === path);
  const link = ([href, es, en, id]) =>
    `<a href="${href}" data-copy-en="${en}"${id ? ' data-nav="' + id + '"' : ''}${path === href ? ' aria-current="page"' : ''}>${es}</a>`;
  const catalog = groups
    .map(
      ([es, en, items]) =>
        `<div><strong data-copy-en="${en}">${es}</strong>${items.map(([key, s, e]) => link([pathFor(key), s, e])).join('\n')}</div>`,
    )
    .join('\n');
  const quote =
    '<a class="estimate" href="/#presupuesto" data-copy-en="Get a quote">Presupuesto</a>';
  const header = `<header class="mast"><div class="wrap">
 <button id="menuBtn" aria-controls="navigation" aria-expanded="false" data-copy-en="Menu">Menú</button>
 <nav id="navigation" aria-label="Principal" data-aria-label-en="Main">
 <div id="mainNav">${nav.map((item, i) => (i === 1 ? '<div class="disclosure">' + link(item) + '<button id="serviceToggle" aria-expanded="false" aria-controls="catalog" aria-label="Ver servicios" data-aria-label-en="Show services"></button></div>' : link(item))).join('\n')}</div>
 <div id="catalog">${catalog}</div>${quote}</nav>
 <button class="theme-toggle" aria-label="Tema">☾</button>
 <a class="brand" href="/"><span class="brand-name">Aravena<span>Reformas y pintura</span></span><img class="brand-mark" src="/assets/icon/logo-icon-light.svg" width="44" height="44" alt="Aravena Reformas"></a>
 </div></header>`;
  const footer = `<footer class="end"><div class="wrap">
 ${catalog}<div><strong>Aravena Reformas</strong>${nav.slice(2).map(link).join('')}${link(['/privacidad.html', 'Privacidad', 'Privacy'])}</div>
 </div><small>© 2026 Aravena Reformas · Málaga</small></footer>
 <div class="mobile-quote-bar"><a href="tel:+${phone}" data-copy-en="Call">Llamar</a><a href="https://wa.me/${phone}" target="_blank" rel="noopener">WhatsApp</a></div>
 <script src="/assets/site.js" defer></script>`;
  html = html
    .replace(/<header\b[^]*?<\/header>/, header)
    .replace(/<footer\b[^]*?<\/body>/, footer + '\n</body>');
  if (service) {
    const [, es, en, photo] = service;
    html = html.replace(
      /<body class="page-service"[^>]*>/,
      `<body class="page-service" data-topic-es="${es}" data-topic-en="${en}">`,
    );
    if (!html.includes('class="opening"')) {
      html = html.replace(
        /(<div class="eyebrow">[^]*?<p class="lead">[^]*?<\/p>)(\s*<div class="cta">[^]*?<\/div>)?/,
        `<div class="opening"><div>$1$2</div><a class="portfolio" href="/proyectos/"><img src="/assets/proyectos/${photo}.webp" alt="" width="1086" height="1448"><span data-copy-en="Explore our work ↗">Ver trabajos realizados ↗</span></a></div>`,
      );
    }
  } else if (html.includes('class="page-service"')) {
    html = html.replace('<main id=', '<main class="reading" id=');
    if (path !== guides && !html.includes('class="contents"')) {
      let n = 0;
      html = html.replace(
        /<h2(?![^>]* id=)/g,
        () => '<h2 id="apartado-' + ++n + '"',
      );
      html = html.replace(
        /<p class="lead">[^]*?<\/p>/,
        '$&<details class="contents"><summary data-copy-en="Contents">Índice</summary><ol></ol></details>',
      );
    }
  }
  if (!html.includes('class="breadcrumbs"') && path !== '/')
    html = html.replace(
      /<main[^>]*>/,
      '$&<nav class="breadcrumbs">' +
        link(nav[0]) +
        ' / <span data-copy-en="Privacy">Privacidad</span></nav>',
    );
  html = html.replace(
    /(value="([^"]+)" data-label-es="[^"]+" data-label-en="[^"]+" data-rate=")\d+/g,
    (_, prefix, key) => prefix + rates[key],
  );
  // Keep related navigation indexable without client-side rendering.
  if (service || html.includes('class="reading"')) {
    const related =
      service && groups[2][2].includes(service)
        ? groups[2][2]
        : [services[0], ...groups[1][2]];
    const links = related
      .filter((item) => item !== service)
      .slice(0, 2)
      .map(([key, es, en]) => link([pathFor(key), es, en]));
    const next = `<aside class="related"><strong data-copy-en="Related services">Servicios relacionados</strong>
     ${links.join('\n')}${quote}</aside>`;
    html = html
      .replace(/\s*<aside class="related">[^]*?<\/aside>/, '')
      .replace('</main>', '\n' + next + '</main>');
  }
  if (html.includes('class="contents"')) {
    const headings = Array.from(
      html.matchAll(/<h2[^>]* id="([^"]+)"[^>]*>(.*?)<\/h2>/g),
    );
    const entries = headings.map(
      ([, id, title]) => `<li><a href="#${id}">${title}</a></li>`,
    );
    html = html.replace(
      /(<details class="contents">.*?<ol>).*?<\/ol>/,
      '$1' + entries.join('') + '</ol>',
    );
  }
  html = html.replace(
    /aria-label="Migas de pan"(?: data-aria-label-en="Breadcrumbs")?/g,
    'aria-label="Migas de pan" data-aria-label-en="Breadcrumbs"',
  );
  if (service)
    html = html.replace(
      /(class="portfolio"[^>]*><img src=")[^"]+"/,
      `$1/assets/proyectos/${service[3]}.webp"`,
    );
  // Rate rows follow the same published order as the five priced wizard choices.
  const amounts = Object.values(rates);
  // Keep the opening offer and the price-guide WhatsApp draft in sync.
  if ([price, pathFor('pintura'), pathFor('alisado-paredes')].includes(path)) {
    const rate = path === pathFor('alisado-paredes') ? rates.gotelé : rates.white;
    html = html.replace(/<p class="(?:price-intro|lead)" data-copy-en="[^"]+">[^<]+<\/p>/,
      intro => intro.replace(/€\d+\/m²/, '€' + rate + '/m²')
        .replace(/\d+ €\/m²/, rate + ' €/m²'));
    if (path === price) html = html.replace(/<body class="page-service"(?: data-white-rate="\d+")?/,
      '<body class="page-service" data-white-rate="' + rate + '"');
  }
  let row = 0;
  html = html.replace(
    /(<div class="price-row">.*?<strong>)\d+/g,
    (_, prefix) => prefix + amounts[row++],
  );
  row = 0;
  html = html.replace(
    /<td><strong data-copy-en="From €\d+\/m² \+ VAT">Desde \d+ €\/m² \+ IVA/g,
    () => {
      const value = amounts[row++];
      return `<td><strong data-copy-en="From €${value}/m² + VAT">Desde ${value} €/m² + IVA`;
    },
  );
  html = html.replace(
    /(name="service" value="([^"]+)"[^>]*data-rate="\d+"[^]*?<small data-copy-en="From €)\d+(\/m² \+ VAT">Desde )\d+/g,
    (_, prefix, key, middle) => prefix + rates[key] + middle + rates[key],
  );

  html = html
    .replace(/wa\.me\/\d+/g, 'wa.me/' + phone)
    .replace(/tel:\+\d+/g, 'tel:+' + phone)
    .replace(/mailto:[^"]+/g, 'mailto:' + email);
  if (html !== original) fs.writeFileSync(file, html);
}

module.exports = pages;
