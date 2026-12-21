/**
 * Post-build SEO prerender.
 *
 * Vite produces a single SPA index.html. Cloudflare Pages serves HTML files at
 * extensionless URLs, so for every URL in the sitemap we write a copy with the
 * correct title, description, canonical, Open Graph/Twitter tags and JSON-LD
 * already in the raw HTML. The React app still mounts normally and takes over
 * client-side routing; no page content is duplicated.
 *
 * We also emit 404.html so unknown URLs return a real 404 while valid routes
 * continue to be served from their prerendered files.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const publicDir = path.join(root, 'public');
const siteUrl = (process.env.VITE_SITE_URL || 'https://ilovepdff.pages.dev').replace(/\/+$/, '');
const baseFile = path.join(distDir, 'index.html');
const sitemapFile = path.join(publicDir, 'sitemap.xml');

if (!fs.existsSync(baseFile)) throw new Error('dist/index.html is missing. Run vite build first.');
const base = fs.readFileSync(baseFile, 'utf8');
const sitemap = fs.readFileSync(sitemapFile, 'utf8');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => {
    const url = new URL(match[1]);
    return url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '');
  })
  .filter((route, index, list) => list.indexOf(route) === index);

const tempModule = path.join(os.tmpdir(), `ilovepdff-seo-${process.pid}.mjs`);
await build({
  entryPoints: [path.join(root, 'src/data/seo.ts')],
  outfile: tempModule,
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node20',
  logLevel: 'silent',
  define: {
    'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl),
  },
});
const { getSeoForPath } = await import(`${pathToFileURL(tempModule).href}?t=${Date.now()}`);

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceTag(html, regex, replacement) {
  if (!regex.test(html)) throw new Error(`Expected tag not found: ${regex}`);
  return html.replace(regex, replacement);
}

function removeTag(html, regex) {
  return html.replace(regex, '');
}

function renderHtml(seo) {
  let html = base;

  html = replaceTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(seo.title)}</title>`);
  html = replaceTag(
    html,
    /<meta\s+name="description"[\s\S]*?\/?>/,
    `<meta name="description" content="${esc(seo.description)}" />`,
  );
  html = replaceTag(
    html,
    /<meta\s+name="robots"[\s\S]*?\/?>/,
    `<meta name="robots" content="${esc(seo.robots)}" />`,
  );
  if (seo.canonical) {
    html = replaceTag(
      html,
      /<link\s+rel="canonical"[\s\S]*?\/?>/,
      `<link rel="canonical" href="${esc(seo.canonical)}" />`,
    );
  } else {
    html = removeTag(html, /<link\s+rel="canonical"[\s\S]*?\/?>\s*/);
  }

  const propertyTags = {
    'og:title': seo.title,
    'og:description': seo.description,
    'og:type': seo.ogType,
    'og:url': seo.canonical,
    'og:image': seo.image,
    'og:image:alt': seo.imageAlt,
  };
  for (const [property, value] of Object.entries(propertyTags)) {
    const regex = new RegExp(`<meta\\s+property="${property}"[\\s\\S]*?\\/?>`);
    if (value) {
      html = replaceTag(html, regex, `<meta property="${property}" content="${esc(value)}" />`);
    } else {
      html = removeTag(html, new RegExp(`${regex.source}\\s*`));
    }
  }

  const twitterTags = {
    'twitter:title': seo.title,
    'twitter:description': seo.description,
    'twitter:image': seo.image,
    'twitter:image:alt': seo.imageAlt,
  };
  for (const [name, value] of Object.entries(twitterTags)) {
    html = replaceTag(
      html,
      new RegExp(`<meta\\s+name="${name}"[\\s\\S]*?\\/?>`),
      `<meta name="${name}" content="${esc(value)}" />`,
    );
  }

  const json = seo.jsonLd ? JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c') : '';
  html = replaceTag(
    html,
    /(<script id="site-jsonld" type="application\/ld\+json">)[\s\S]*?(<\/script>)/,
    `$1\n${json}\n$2`,
  );

  if (seo.article) {
    const articleMeta = [
      `<meta property="article:published_time" content="${esc(seo.article.publishedTime)}" />`,
      `<meta property="article:modified_time" content="${esc(seo.article.modifiedTime)}" />`,
      `<meta property="article:section" content="${esc(seo.article.section)}" />`,
    ].join('\n    ');
    html = html.replace('</head>', `  ${articleMeta}\n  </head>`);
  }

  return html;
}

let written = 0;
for (const route of routes) {
  const seo = getSeoForPath(route);
  if (!seo.path) throw new Error(`No SEO metadata generated for ${route}`);
  const html = renderHtml(seo);
  const output =
    route === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, `${route.replace(/^\//, '')}.html`);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, html);
  written += 1;
}

// A real 404 page. Cloudflare Pages serves this for unknown routes while valid
// sitemap routes continue to be served from their prerendered HTML files.
const notFound = getSeoForPath('/__not_found__');
const notFoundHtml = renderHtml(notFound);
fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml);
written += 1;

fs.rmSync(tempModule, { force: true });
console.log(`SEO prerender: ${written} HTML files written (${routes.length} sitemap routes + 404).`);