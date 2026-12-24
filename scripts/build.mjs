// Builds the site into dist/. `--demo` adds a practice copy of the admin panel that saves in the browser only.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { imageSize } from 'image-size';
import { cvPage } from '../src/cv.mjs';
import { articlePage, CV_FILE, homePage, SITE } from '../src/page.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const at = (...p) => path.join(ROOT, ...p);
const DIST = at('dist');
const demo = process.argv.includes('--demo');
const json = (f) => JSON.parse(fs.readFileSync(at('content', f), 'utf8'));
const write = (f, data) => { fs.mkdirSync(path.dirname(path.join(DIST, f)), { recursive: true }); fs.writeFileSync(path.join(DIST, f), data); };
const filled = (v) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length);
const slugify = (t) => String(t ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// An empty Arabic (or English) field falls back to the other language, so a half-translated entry never breaks the page.
const pick = (entry, lang) => {
  const mine = entry[lang] ?? {}, other = entry[lang === 'ar' ? 'en' : 'ar'] ?? {};
  return { ...other, ...Object.fromEntries(Object.entries(mine).filter(([k, v]) => filled(v) || !filled(other[k]))) };
};

const size = (src) => {
  if (!src || /^https?:/.test(src)) return null;
  const file = at('static', decodeURI(src));
  if (!fs.existsSync(file)) throw new Error(`Image not found: ${src}`);
  if (file.endsWith('.svg')) return null;
  const { width, height } = imageSize(fs.readFileSync(file));
  return { width, height };
};

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(at('static'), DIST, { recursive: true });

// One file per entry, so each one can have its own draft. New entries have no order yet and go last.
const folder = (n) => fs.readdirSync(at('content', n)).filter((f) => f.endsWith('.json')).sort()
  .map((f) => ({ slug: f.replace(/\.json$/, ''), ...json(`${n}/${f}`) }))
  .sort((a, b) => (a.en?.order ?? Infinity) - (b.en?.order ?? Infinity) || 0);
const lists = ['projects', 'experience', 'tools', 'skills', 'credentials'];
const articles = folder('articles');
const raw = { site: json('site.json'), ...Object.fromEntries([...lists, 'sections', 'links'].map((n) => [n, folder(n)])) };
const style = fs.readFileSync(at('src/style.css'), 'utf8');
const js = fs.readFileSync(at('src/site.js'), 'utf8');
const urls = [['', ['en', 'ar']]];

for (const lang of ['en', 'ar']) {
  const base = lang === 'ar' ? 'ar/' : '';
  const css = lang === 'ar' ? `${style}\n${fs.readFileSync(at('src/rtl.css'), 'utf8')}` : style;
  const content = { site: pick(raw.site, lang), otherName: raw.site[lang === 'ar' ? 'en' : 'ar'].name };
  for (const n of lists) content[n] = raw[n].map((e) => pick(e, lang));

  const used = new Set(['contact', 'main', 'top', 'nav']);
  content.sections = raw.sections.map((e) => {
    const x = pick(e, lang);
    let id = x.type === 'text' ? slugify(e.en?.heading) || 'section' : x.type;
    while (used.has(id)) id += '-2';
    used.add(id);
    return { ...x, id };
  });

  const pages = articles.map((a) => ({ ...pick(a, lang), slug: a.slug, langs: ['en', 'ar'].filter((l) => filled(a[l]?.body)) })).filter((a) => a.visible !== false && a.langs.length);
  content.knowledge = [
    ...raw.links.map((e) => pick(e, lang)).filter((x) => x.visible !== false),
    ...pages.map((a) => ({ ...a, url: '', meta: a.meta, page: `${a.langs.includes(lang) ? `/${base}` : lang === 'ar' ? '/' : '/ar/'}articles/${a.slug}/` })),
  ].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || String(b.date ?? '').localeCompare(String(a.date ?? '')));

  write(`${base}index.html`, homePage({ lang, content, css, js, size }));
  for (const article of pages.filter((a) => a.langs.includes(lang))) {
    const dateText = article.date ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(article.date)) : '';
    write(`${base}articles/${article.slug}/index.html`, articlePage({ lang, content, article: { ...article, dateText }, langs: article.langs, css, js, size }));
    if (lang === article.langs[0]) urls.push([`articles/${article.slug}/`, article.langs]);
  }
  // An article written in one language only: its address in the other language leads to it
  for (const { slug, langs } of pages.filter((a) => !a.langs.includes(lang))) {
    const to = `/${langs[0] === 'ar' ? 'ar/' : ''}articles/${slug}/`;
    write(`${base}articles/${slug}/index.html`, `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><link rel="canonical" href="${SITE}${to}"><a href="${to}">${to}</a>\n`);
  }
}

// Sitemap
// The date of the published commit, so building again does not claim a new release
const released = execFileSync('git', ['log', '-1', '--format=%cs'], { cwd: ROOT, encoding: 'utf8' }).trim();
const loc = (l, p) => `${SITE}/${l === 'ar' ? 'ar/' : ''}${p}`;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.flatMap(([p, langs]) => langs.map((l) => `  <url><loc>${loc(l, p)}</loc>${langs.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${loc(x, p)}"/>`).join('')}<lastmod>${released}</lastmod></url>`)).join('\n')}
</urlset>
`);

// CV: the uploaded PDF if there is one, otherwise a PDF made from the CV and experience forms
const cv = json('cv.json');
if (cv.file) {
  fs.copyFileSync(at('static', decodeURI(cv.file)), path.join(DIST, CV_FILE));
} else {
  const roles = raw.experience.map((e) => e.en).filter((r) => r.in_cv !== false);
  const tmp = at('.cv.html');
  fs.writeFileSync(tmp, cvPage({ cv, roles, fonts: pathToFileURL(at('src/fonts')).href }));
  try {
    execFileSync(process.env.CHROME || 'google-chrome', ['--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${path.join(DIST, CV_FILE)}`, pathToFileURL(tmp).href], { stdio: 'pipe', timeout: 60000 });
  } finally { fs.rmSync(tmp); }
  if (!fs.existsSync(path.join(DIST, CV_FILE))) throw new Error('The CV PDF was not created');
}

// The CV's old address still works for links shared before the rename
fs.copyFileSync(path.join(DIST, CV_FILE), path.join(DIST, 'Abdel-Hady-Habib-CV.pdf'));

// Admin panel
fs.cpSync(at('admin'), path.join(DIST, 'admin'), { recursive: true });
// Served from our own domain (code and translations), pinned to the version in package.json
const cms = at('node_modules/@sveltia/cms');
const cmsVersion = JSON.parse(fs.readFileSync(path.join(cms, 'package.json'), 'utf8')).version;
write('admin/sveltia-cms.js', fs.readFileSync(path.join(cms, 'dist/sveltia-cms.js'), 'utf8').replaceAll(`https://unpkg.com/@sveltia/cms@${cmsVersion}/locales`, '/admin/locales'));
fs.cpSync(path.join(cms, 'dist/chunks'), path.join(DIST, 'admin/chunks'), { recursive: true, filter: (f) => !f.endsWith('.map') });
fs.cpSync(path.join(cms, 'locales'), path.join(DIST, 'admin/locales'), { recursive: true });
if (demo) {
  const seed = fs.readdirSync(ROOT, { recursive: true }).filter((f) => /^(content|static\/images)\/.*\.\w+$/.test(f));
  for (const f of seed) write(`admin/demo/${f}`, fs.readFileSync(at(f)));
  write('admin/demo/manifest.json', JSON.stringify({ files: seed }));
  write('admin/demo/config.yml', fs.readFileSync(at('admin/config.yml'), 'utf8').replace(/^backend:\n(?: .*\n)+/m, 'backend:\n  name: test-repo\n').replace(/^publish_mode:.*\n/m, ''));
  write('admin/demo/index.html', fs.readFileSync(at('admin/index.html'), 'utf8').replace('</head>', '<link rel="cms-seed-url" href="/admin/demo/manifest.json">\n</head>').replace('sveltia-cms.js', '../sveltia-cms.js'));
}
console.log(`Built ${urls.length} page group(s) into dist/`);
