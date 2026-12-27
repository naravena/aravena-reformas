import { copyFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { dirname } from 'node:path';
import pages from '../build.cjs';

// Publish only the public routes and browser assets, never the workspace.
const files = [
  ...pages.map(path => path.slice(1) + (path.endsWith('/') ? 'index.html' : '')),
  'qr/tarjeta/index.html', 'robots.txt', 'sitemap.xml',
  'style.css', 'theme.js', 'i18n.js', 'proyectos/gallery.css', 'proyectos/gallery-i18n.js',
  ...new Bun.Glob('assets/**/*.{woff2,webp,svg,js}').scanSync({ onlyFiles: true }),
];
const outputs = new Set(files.map(file => file.replaceAll('\\', '/')));
for (const file of files) {
  const output = 'dist/' + file;
  mkdirSync(dirname(output), { recursive: true });
  copyFileSync(file, output);
}
// Prune stale files only after copying, so a running preview keeps its routes.
for (const path of new Bun.Glob('**/*').scanSync({ cwd: 'dist', dot: true, onlyFiles: true })) {
  if (!outputs.has(path.replaceAll('\\', '/'))) unlinkSync('dist/' + path);
}
console.log('Public files:', files.length);
