import { existsSync } from 'node:fs';

if (!existsSync('dist/index.html')) throw Error('Run bun run build first');
const files = new Set(Array.from(
  new Bun.Glob('**/*').scanSync({ cwd: 'dist', onlyFiles: true }),
  path => path.replaceAll('\\', '/'),
));
const server = Bun.serve({
  hostname: '127.0.0.1',
  port: Number(process.env.PORT || 4173),
  fetch(request) {
    const url = new URL(request.url);
    const file = url.pathname.slice(1);
    if (files.has(file)) return new Response(Bun.file('dist/' + file));
    if (file.endsWith('/') || !file) {
      if (files.has(file + 'index.html')) return new Response(Bun.file('dist/' + file + 'index.html'));
    } else if (files.has(file + '/index.html')) {
      return Response.redirect(url.pathname + '/' + url.search, 308);
    }
    return new Response('Not found', { status: 404 });
  },
});
console.log(server.url.href);
