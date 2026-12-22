import { esc } from './page.mjs';

const rows = (t) => String(t ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
const paras = (t) => rows(t).map((x) => `<p>${esc(x)}</p>`).join('');
const bullets = (t) => (rows(t).length ? `<ul>${rows(t).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

export function cvPage({ cv, roles, fonts }) {
  const block = (x) => `<h2>${esc(x.heading)}</h2>${paras(x.text)}${bullets(x.bullets)}`;
  const role = (r) => `<h3>${esc(r.cv_title || r.title)}</h3><div class="at"><p><b>${esc(r.cv_company || r.company)}</b></p>${paras([r.cv_place, r.cv_period || r.period, r.cv_intro].filter(Boolean).join('\n'))}</div>${bullets(r.cv_bullets)}${(r.cv_projects ?? []).map((p) => `<h4>Project: ${esc(p.title)}</h4>${paras(p.intro)}${bullets(p.bullets)}`).join('')}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(cv.name)} - CV</title><style>
@font-face{font-family:Carlito;src:url("${fonts}/Carlito-Regular.ttf")}
@font-face{font-family:Carlito;font-weight:700;src:url("${fonts}/Carlito-Bold.ttf")}
@page{size:A4;margin:19mm 19mm 17mm}
*{margin:0;padding:0}
body{font:10.5pt/1.28 Carlito,Calibri,sans-serif;color:#000}
h1{font-size:17pt;color:#1f3864;margin-bottom:3pt}
h2{font-size:12pt;color:#1f3864;text-transform:uppercase;border-bottom:1pt solid #1f3864;margin:11pt 0 5pt;break-after:avoid}
h3{font-size:11pt;color:#1f3864;margin:9pt 0 4pt;break-after:avoid}
h4{font-size:10.5pt;margin:6pt 0 3pt;break-after:avoid}
p{margin-bottom:3pt;orphans:2;widows:2}.at p{margin:0}.at{break-inside:avoid;break-after:avoid;margin-bottom:3pt}
ul{padding-left:26pt;margin-bottom:4pt}li{margin-bottom:1pt;break-inside:avoid}
</style></head><body><h1>${esc(cv.name)}</h1><p>${esc(cv.title)}</p>${paras(cv.contact)}${(cv.sections_before ?? []).map(block).join('')}<h2>${esc(cv.experience_heading)}</h2>${roles.map(role).join('')}${(cv.sections_after ?? []).map(block).join('')}</body></html>`;
}
