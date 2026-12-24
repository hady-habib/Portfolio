import { marked } from 'marked';
import { strings } from './strings.mjs';

export const SITE = 'https://ehady.co';
export const CV_FILE = 'abdelhady-habib-cv.pdf';
// One identity for both languages: search engines must read the same person on / and /ar/.
const PERSON = {
  '@type': 'Person', '@id': `${SITE}/#person`, name: 'Abdelhady Habib',
  alternateName: ['عبد الهادي حبيب', 'عبدالهادي حبيب'], url: `${SITE}/`,
};

export const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const lines = (t) => esc(t).trim().replace(/\n/g, '<br>');
const when = (test, html) => (test ? html : '');
const shown = (list) => list.filter((x) => x.visible !== false);
const root = (lang) => (lang === 'ar' ? '/ar/' : '/');
const other = (lang) => (lang === 'ar' ? 'en' : 'ar');
const out = 'target="_blank" rel="noopener"';

const youtubeId = (url) => String(url ?? '').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)?.[1];

function head({ lang, site, css, title, description, path, image, imageAlt, ogType, ld, alternates, size }) {
  const fonts = lang === 'ar' ? '&family=Noto+Sans+Arabic:wght@400;500;600;700;800' : '';
  const url = (l) => SITE + root(l) + path;
  const alts = alternates.map((l) => `<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join('')
    + `<link rel="alternate" hreflang="x-default" href="${url(alternates[0])}">`;
  return `<!doctype html>
<html lang="${lang}"${when(lang === 'ar', ' dir="rtl"')}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${PERSON.name}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#102b4d">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="${url(lang)}">${alts}
<link rel="icon" type="image/svg+xml" href="/images/icons/favicon.svg"><link rel="icon" type="image/png" sizes="32x32" href="/images/icons/favicon-32.png"><link rel="apple-touch-icon" sizes="180x180" href="/images/icons/apple-touch-icon.png">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="${PERSON.name}">
<meta property="og:title" content="${esc(title === site.seo_title ? site.share_title : title)}">
<meta property="og:description" content="${esc(title === site.seo_title ? site.share_description : description)}">
<meta property="og:url" content="${url(lang)}"><meta property="og:image" content="${new URL(image, SITE)}">
${when(size, `<meta property="og:image:width" content="${size?.width}"><meta property="og:image:height" content="${size?.height}">`)}<meta property="og:image:alt" content="${esc(imageAlt)}"><meta property="og:locale" content="${lang === 'ar' ? 'ar_SA' : 'en_US'}"><meta property="og:locale:alternate" content="${lang === 'ar' ? 'en_US' : 'ar_SA'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800${fonts}&display=swap">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>
${css}</style>
</head>`;
}

function top({ lang, site, menu, home, otherHref }) {
  const s = strings[lang];
  return `<body id="top">
<script>try{document.body.dataset.theme=localStorage.getItem('s11')||'light'}catch(e){document.body.dataset.theme='light'}</script>
<a class="skip" href="#main">${s.skip}</a>
<header class="bar"><div class="wrap bar__in">
<a class="brand" href="${home}#top"><span>AH<span class="brand__sub"> / ${esc(site.brand)}</span></span></a>
<nav class="nav" id="nav" aria-label="${s.nav}">${menu.map(([id, label]) => `<a href="${home}#${id}">${esc(label)}</a>`).join('')}</nav>
<a class="lang" href="${otherHref}" hreflang="${other(lang)}" lang="${other(lang)}">${lang === 'ar' ? 'English' : 'العربية'}</a>
<button class="theme" type="button">${s.dark}</button>
<button class="menu" type="button" aria-label="${s.menu}" aria-expanded="false" aria-controls="nav"><svg class="o" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16"/></svg><svg class="x" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button></div></header>`;
}

const PROJECTS = [
  ['IDOTRACK', 'https://idotrack.com/'],
  ['PM Simulator', 'https://pm.idotrack.com/'],
  ['IDoMEP', 'https://idomep.com/'],
  ['IDoBIM', 'https://idobim.com/', true],
];

function bottom({ lang, site, js, otherHref }) {
  const { dark, light, opening, missing, hello, topic } = strings[lang];
  return `<footer class="wrap foot"><a class="brand" href="#top"><span>AH / ${esc(site.brand)}</span></a><a href="/${CV_FILE}" download>${esc(site.cv_button)}</a><a href="${otherHref}" hreflang="${other(lang)}" lang="${other(lang)}">${lang === 'ar' ? 'English' : 'العربية'}</a><a href="#top">${strings[lang].top}</a><p class="foot__projects">${strings[lang].projects}: ${PROJECTS.map(([label, url, soon]) => `<span><a href="${url}">${label}</a>${when(soon, ` (${strings[lang].soon})`)}</span>`).join(' · ')}</p></footer>
<script type="application/json" id="t">${JSON.stringify({ dark, light, opening, missing, hello, topic })}</script>
<script>
${js}</script>
</body>
</html>
`;
}

export function homePage({ lang, content, css, js, size }) {
  const { site } = content;
  const s = strings[lang];
  const img = (src, attrs) => {
    const d = size(src);
    return `<img src="${esc(encodeURI(src))}"${when(d, ` width="${d?.width}" height="${d?.height}"`)} ${attrs}>`;
  };
  const lazy = 'loading="lazy" decoding="async"';
  const name = (t) => (lang === 'ar' && /^[\x20-\x7e]+[+)]$/.test(t) ? `<bdi>${esc(t)}</bdi>` : esc(t));
  const link = (x, cls) => (x.button_url && x.button_label
    ? `<div class="pc-links"><a class="${cls}" href="${esc(x.button_url)}"${when(/^http/.test(x.button_url), ` ${out}`)}>${esc(x.button_label)}</a></div>` : '');

  const section = (x, id, body, { cls = '', data = '', aside = '' } = {}) =>
    `<section class="pc-section${cls}" id="${id}"${data}><div class="pc-heading"><span>${esc(x.eyebrow)}</span><h2>${esc(x.heading)}</h2>${aside}</div><div class="pc-body">${body}</div></section>`;

  const project = (p) => {
    const gauge = Number.isFinite(p.progress)
      ? `<div class="gauge" style="--p:${p.progress}"><div class="gauge__bar" aria-hidden="true"></div><div class="gauge__label"><span>${esc(p.stage)}</span><b>${p.progress}%</b></div></div>`
      : when(p.stage, `<div class="gauge"><div class="gauge__label plain"><span>${esc(p.stage)}</span></div></div>`);
    const stats = (p.stats ?? []).map((d, i) => `<div${when(i === 0, ' class="is-value"')}><dt>${esc(d.label)}</dt><dd>${esc(d.value)}</dd></div>`).join('');
    return `<article class="project"><div class="project__main"><small>${esc(p.location)}</small><h3>${esc(p.title)}</h3><p>${lines(p.text)}</p></div>${gauge}${when(stats, `<dl class="project__stats">${stats}</dl>`)}</article>`;
  };

  const role = (r) => `<article class="pc-role"><time>${esc(r.period)}</time><div><h3>${esc(r.title)}</h3><h4>${esc(r.company)}</h4>${when(r.text, `<p>${lines(r.text)}</p>`)}${(r.assignments ?? []).map((a) => `<div class="pc-assignment"><h5>${esc(a.title)}</h5><p>${lines(a.text)}</p></div>`).join('')}</div></article>`;
  const earlier = (r) => `<li><time>${esc(r.period)}</time><div><b>${esc(r.title)}</b> · ${esc(r.company)}<br><span>${lines(r.text)}</span></div></li>`;

  const tool = (t) => {
    const url = when(t.url, `<a class="pc-card__link" href="${esc(t.url)}" ${out}>${esc(String(t.url).replace(/^https?:\/\/|\/$/g, ''))} ↗</a>`);
    const platform = t.kind === 'platform';
    const picture = !t.image ? '' : platform
      ? `<div class="pc-card__logo">${img(t.image, `alt="${esc(t.image_alt)}" ${lazy}`)}</div>`
      : img(t.image, `class="pc-card__img" alt="${esc(t.image_alt)}" ${lazy}`);
    return `<article class="pc-card${when(platform, ' pc-card--platform')}">${picture}<h3>${t.url ? `<a href="${esc(t.url)}">${name(t.title)}</a>` : name(t.title)}</h3><p>${lines(t.text)}</p>${when(t.features, `<small>${lines(t.features)}</small>`)}${platform || url ? `<div class="pc-card__foot"><b>${esc(t.status)}</b>${url}</div>` : `<b>${esc(t.status)}</b>`}</article>`;
  };

  const card = (x, i) => {
    const video = youtubeId(x.url);
    const picture = x.image
      ? img(x.image, `alt="${esc(x.title)}" class="item__img" ${lazy}`)
      : when(video, `<img src="https://i.ytimg.com/vi/${video}/hqdefault.jpg" width="480" height="360" alt="${esc(x.title)}" class="item__img item__img--wide" ${lazy}>`);
    const go = x.page
      ? `<a class="item__link" href="${x.page}">${s.read}</a>`
      : when(x.url, `<a class="item__link" href="${esc(x.url)}" ${out}>${s.open}</a>`);
    return `<article class="item${when(picture, ' has-img')}${when(i === 0, ' is-featured')}" data-type="${x.type}">${picture}<div><small>${s.type[x.type]}</small><h3>${esc(x.title)}</h3><p>${lines(x.text)}</p><div class="item__foot"><span>${esc(x.meta)}</span>${go}</div></div></article>`;
  };

  const cards = (list) => `<div class="pc-grid">${list.map((x) => `<article class="pc-card"><h3>${esc(x.title)}</h3><p>${lines(x.text)}</p></article>`).join('')}</div>`;

  const render = {
    projects: (x) => `<section class="section" id="projects"><div class="head"><div><p class="eyebrow">${esc(x.eyebrow)}</p><h2>${esc(x.heading)}</h2></div><p>${lines(x.intro)}</p></div><div class="projects">${shown(content.projects).map(project).join('')}</div></section>`,
    about: (x, id) => section(x, id, `<div class="pc-about">${marked.parse(x.body ?? '')}${when(x.note, `<strong>${esc(x.note)}</strong>`)}</div>`),
    experience: (x, id) => {
      const roles = shown(content.experience);
      const old = roles.filter((r) => r.compact);
      return section(x, id, `<div class="pc-experience">${roles.filter((r) => !r.compact).map(role).join('\n')}</div>${when(old.length, `<p class="pc-sub">${esc(x.subheading)}</p><ul class="pc-earlier">${old.map(earlier).join('\n')}</ul>`)}`);
    },
    tools: (x, id) => {
      const list = shown(content.tools);
      const internal = list.filter((t) => t.kind !== 'platform');
      return section(x, id, `<p class="pc-lead">${lines(x.intro)}</p><div class="pc-grid pc-grid--platforms">${list.filter((t) => t.kind === 'platform').map(tool).join('')}</div>${when(internal.length, `<p class="pc-sub">${esc(x.subheading)}</p><div class="pc-grid">${internal.map(tool).join('')}</div>`)}${when(x.note, `<p class="pc-note">${lines(x.note)}</p>`)}`, { data: ' data-section="tools"' });
    },
    knowledge: (x, id) => {
      const list = content.knowledge;
      const types = Object.keys(s.types).filter((t) => list.some((k) => k.type === t));
      const button = (t, label, n) => `<button type="button" class="filter${when(t === 'all', ' active')}" data-t="${t}" aria-pressed="${t === 'all'}">${label}<em>${n}</em></button>`;
      const aside = when(list.length, `<div class="filters" id="f" role="group" aria-label="${s.filter}" hidden>${button('all', s.all, list.length)}${types.map((t) => button(t, s.types[t], list.filter((k) => k.type === t).length)).join('')}</div>`);
      return section(x, id, `<div class="items" id="s">${list.map(card).join('') || `<p class="empty">${s.empty}</p>`}</div>`, { cls: ' stream', aside });
    },
    skills: (x, id) => section(x, id, `<div class="pc-skills">${shown(content.skills).map((k) => `<article><h3>${esc(k.title)}</h3><p>${lines(k.text)}</p></article>`).join('')}</div>`),
    credentials: (x, id) => section(x, id, cards(shown(content.credentials)), { data: ' data-section="qualifications"' }),
    text: (x, id) => section(x, id, `${when(x.image, img(x.image || '', `class="free__img" alt="${esc(x.heading)}" ${lazy}`))}<div class="md">${marked.parse(x.body ?? '')}</div>${link(x, 'btn')}`),
  };

  const sections = shown(content.sections);
  const menu = [...sections.filter((x) => x.menu).map((x) => [x.id, x.menu]), ['contact', site.contact_menu]];
  const has = (id) => sections.some((x) => x.id === id);
  const otherHref = root(other(lang));
  const sameAs = [site.linkedin, site.youtube].filter(Boolean);
  const phone = String(site.phone ?? '').replace(/[^\d+]/g, '');

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [{
      '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: PERSON.name,
      inLanguage: ['en', 'ar'], publisher: { '@id': PERSON['@id'] },
    }, {
      '@type': 'ProfilePage', '@id': `${SITE}${root(lang)}#profile`, url: SITE + root(lang), name: site.seo_title,
      inLanguage: lang, isPartOf: { '@id': `${SITE}/#website` }, mainEntity: { '@id': PERSON['@id'] },
    }, {
      ...PERSON, jobTitle: site.job_title, image: String(new URL(site.photo, SITE)),
      address: { '@type': 'PostalAddress', addressLocality: 'Riyadh', addressCountry: 'SA' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Benha University, Faculty of Engineering Shoubra' },
      memberOf: { '@type': 'Organization', name: 'Saudi Council of Engineers' },
      worksFor: { '@type': 'Organization', name: site.employer },
      knowsAbout: ['MEP construction management', 'Mechanical and plumbing packages', 'Testing and commissioning', 'Subcontractor management', 'Navisworks BIM coordination', 'Project controls'],
      knowsLanguage: ['ar', 'en'], sameAs,
    }, {
      '@type': 'Organization', '@id': 'https://idotrack.com/#organization', name: 'IDOTRACK LTD',
      url: 'https://idotrack.com/', founder: { '@id': PERSON['@id'] },
    }],
  };

  const contactCard = (href, label, value, ext) => `<a class="contact__card" href="${esc(href)}"${when(ext, ` ${out}`)}><span>${label}</span><b>${esc(value)}</b></a>`;
  const bare = (u) => String(u).replace(/^https?:\/\/(www\.)?|\/$/g, '');

  return `${head({ lang, site, css, title: site.seo_title, description: site.seo_description, path: '', image: site.share_image, imageAlt: site.share_image_alt, ogType: 'profile', ld, alternates: ['en', 'ar'], size: size(site.share_image) })}
${top({ lang, site, menu, home: '', otherHref })}
<main class="wrap sheet" id="main">
<section class="hero"><div class="copy">
<p class="eyebrow">${esc(site.hero_eyebrow)}</p>
<h1>${esc(site.hero_line1)}<br><span>${esc(site.hero_line2)}</span></h1>
<p class="lede">${lines(site.hero_text)}</p>
<div class="actions">${when(has('projects'), `<a class="btn primary" href="#projects">${esc(site.hero_button1)}</a>`)}${when(has('experience'), `<a class="btn" href="#experience">${esc(site.hero_button2)}</a>`)}</div></div>
<figure class="portrait"><div class="portrait__photo">${img(site.photo, `alt="${esc(site.photo_alt)}" fetchpriority="high" decoding="async" onerror="this.closest('.portrait').classList.add('no-img')"`)}<span class="tag">${esc(site.photo_tag)}</span></div>
<figcaption><b>${esc(site.name)}</b><span lang="${other(lang)}">${esc(content.otherName)}</span><span>${esc(site.role)}</span></figcaption></figure></section>
<section class="proof" aria-label="${s.figures}">${site.figures.map((f) => `<div><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div>`).join('')}</section>
${sections.map((x) => render[x.type](x, x.id)).join('\n')}
<section class="contact" id="contact"><div><p class="eyebrow">${esc(site.contact_eyebrow)}</p><h2>${esc(site.contact_heading)}</h2><p>${esc(site.contact_place)}</p></div><div class="contact__side"><div class="contact__grid">${contactCard(`tel:${phone}`, s.phone, site.phone)}${contactCard(`https://wa.me/${site.whatsapp}`, s.direct, s.whatsapp, true)}${contactCard(`mailto:${site.email}`, s.email, site.email)}${contactCard(site.linkedin, 'LinkedIn', bare(site.linkedin), true)}${when(site.youtube, contactCard(site.youtube, 'YouTube', bare(site.youtube), true))}</div><form class="cform" id="cform" data-wa="${esc(site.whatsapp)}" novalidate><p class="cform__t">${esc(site.form_title)}</p><div class="cform__row"><label>${s.name}<input name="n" autocomplete="name" required></label><label>${s.topic}<select name="t">${site.form_topics.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label></div><label>${s.message}<textarea name="m" rows="4" required></textarea></label><input class="cform__hp" name="w" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="cform__act"><button type="button" data-via="wa">${s.send}</button></div><p class="cform__note" id="cnote" role="status">${esc(site.form_note)}</p></form></div></section>
</main>
${bottom({ lang, site, js, otherHref })}`;
}

export function articlePage({ lang, content, article, langs, css, js, size }) {
  const { site } = content;
  const s = strings[lang];
  const path = `articles/${article.slug}/`;
  const otherHref = root(other(lang)) + (langs.includes(other(lang)) ? path : '');
  const menu = [...shown(content.sections).filter((x) => x.menu).map((x) => [x.id, x.menu]), ['contact', site.contact_menu]];
  const image = article.image || site.share_image;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Article', headline: article.title, inLanguage: lang,
    datePublished: article.date, image: String(new URL(image, SITE)),
    author: PERSON,
  };
  const d = size(article.image);
  return `${head({ lang, site, css, title: `${article.title} | ${site.name}`, description: article.text, path, image, imageAlt: article.title, ogType: 'article', ld, alternates: langs, size: size(image) })}
${top({ lang, site, menu, home: root(lang), otherHref })}
<main class="wrap sheet" id="main">
<article class="post"><p class="eyebrow">${s.type[article.type]}</p><h1>${esc(article.title)}</h1><p class="post__meta"><time datetime="${esc(article.date)}">${esc(article.dateText)}</time></p>${when(article.image, `<img class="free__img" src="${esc(encodeURI(article.image ?? ''))}"${when(d, ` width="${d?.width}" height="${d?.height}"`)} alt="${esc(article.title)}">`)}<div class="md">${marked.parse(article.body ?? '')}</div><a class="post__back" href="${root(lang)}#knowledge">${s.back}</a></article>
</main>
${bottom({ lang, site, js, otherHref })}`;
}
