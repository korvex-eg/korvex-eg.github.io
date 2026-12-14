import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const { render, routes, jsonld } = await import('./dist-ssr/entry-server.js');
const tpl = readFileSync('dist/index.html', 'utf8');
const ORIGIN = 'https://korvex-eg.github.io';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function page(r) {
  const html = render(r.path);
  let out = tpl.replace('<div id="root"></div>', '<div id="root">' + html + '</div>');
  out = out.replace(/<title>[^<]*<\/title>/, '<title>' + esc(r.title) + '</title>');
  out = out.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(r.desc) + '">');
  const canon = ORIGIN + (r.path === '/' ? '/' : r.path + '/');
  let head = (r.noCanon ? '' : '<link rel="canonical" href="' + canon + '">') + (r.noindex ? '<meta name="robots" content="noindex">' : '');
  const ld = r.noindex ? '' : jsonld(r.path);
  if (ld) head += '<script type="application/ld+json">' + ld.replace(/<\//g, '<\\/') + '</script>';
  out = out.replace('</head>', head + '\n</head>');
  return out;
}

const list = routes();
let bytes = 0;
for (const r of list) {
  const html = page(r);
  bytes += html.length;
  const f = r.path === '/' ? 'dist/index.html' : 'dist' + r.path + '/index.html';
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
}
const urls = list.filter(r => !r.noindex && r.inSitemap !== false)
  .map(r => '  <url><loc>' + ORIGIN + (r.path === '/' ? '/' : r.path + '/') + '</loc></url>').join('\n');
writeFileSync('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n');
console.log('routes prerendered:', list.length, '| in sitemap:', list.filter(r => !r.noindex && r.inSitemap !== false).length);
console.log('prerendered bytes:', bytes);
