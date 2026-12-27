// What screen readers, voice control and AI browser agents get: reads the browser's own accessibility tree of every page. Needs Chrome or Edge.
// node tests/access_test.mjs looks at everything, with [page …] at these pages only, and with quick (in run.py) at one page of every kind
import fs from 'fs'; import { DOCS, launch, possible } from './browser.mjs';
if (!possible) { console.log('SKIP no Chrome or Edge here'); process.exit(0) }
const QUICK = ['index', 'access', 'history', 'characters', 'fellowz', 'games', 'charts', 'sloppad', 'submit', 'membership-card', 'slop_punkz', 'talking_site'];
const args = process.argv.slice(2), want = args[0] === 'quick' ? QUICK : args, files = fs.readdirSync(DOCS).filter(f => f.endsWith('.html') && f !== 'fellowship-offline.html' && (!want.length || want.includes(f.slice(0, -5))));
const NEEDS = new Set(['button', 'link', 'textbox', 'searchbox', 'checkbox', 'radio', 'combobox', 'listbox', 'slider', 'spinbutton', 'switch', 'image', 'img', 'dialog', 'navigation', 'table', 'Iframe', 'video', 'Canvas']);

// runs inside the page: what the tree alone can't tell
const inside = () => {
  const bad = [], seen = e => e.checkVisibility({ checkVisibilityCSS: true }) && !e.closest('[aria-hidden=true]'), clean = s => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), short = e => e.outerHTML.replace(/\s+/g, ' ').slice(0, 110);
  const words = e => { const c = e.cloneNode(true); c.querySelectorAll('[aria-hidden=true], .unseen, style').forEach(x => x.remove()); return clean(c.textContent) };
  const name = e => clean(e.getAttribute('aria-label') || [...e.querySelectorAll('img[alt]')].map(i => i.alt).join(' ') + ' ' + e.textContent);
  for (const i of document.images) {
    const alt = i.getAttribute('alt'); if (alt === null) bad.push(['no alt', short(i)]); else if (alt.length > 300) bad.push(['alt too long', alt.length + ' ' + alt.slice(0, 60)]); else if (/\.(jpe?g|png|webp|gif)\b|^(image|picture|photo|logo) of\b/i.test(alt)) bad.push(['alt is no description', alt]);
  }
  const ids = {}; document.querySelectorAll('[id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1 }); Object.entries(ids).filter(([, n]) => n > 1).forEach(([i]) => bad.push(['id twice', i]));
  document.querySelectorAll('[aria-label]').forEach(e => { if (e.matches('a, button, summary') && seen(e) && words(e) && !clean(e.getAttribute('aria-label')).includes(words(e))) bad.push(['label without its visible words', `${words(e)} / ${e.getAttribute('aria-label')}`]) });
  // in a sentence the words around a link explain it. In a table or below the text they don't
  // two places may share a name (a song and its film, a maker and the channel). From three on it's a riddle
  const to = {}; document.querySelectorAll('a[href]').forEach(a => { if (!seen(a) || !a.closest('td')) return; const n = name(a); (to[n] ??= new Set()).add(a.href.replace(/\/$/, '')) });
  Object.entries(to).filter(([n, s]) => s.size > 2).forEach(([n, s]) => bad.push(['same link name, other place', `${n} (${s.size})`]));
  document.querySelectorAll('table').forEach(t => { if (seen(t) && !t.querySelector('th')) bad.push(['table without header cells', short(t)]) });
  const small = new Set(); document.querySelectorAll('a[href], button, input, select, summary, [role=button]').forEach(e => {
    if (!seen(e) || e.closest('.unseen') || e.matches('.skip')) return; const r = e.getBoundingClientRect(); if (!r.width || r.height >= 24 && r.width >= 24) return;
    if (e.matches('a, a *') && getComputedStyle(e).display === 'inline') return;   // a link inside a line of text may be as small as the text
    if (e.closest('label')?.getBoundingClientRect().height >= 24) return; small.add(e.className || e.id || e.textContent.slice(0, 20));
  }); small.forEach(s => bad.push(['smaller than 24 pixels', s]));
  return bad;
};

async function look(p, f) {
  const bad = [], add = (what, where) => bad.push([f, what, where]); await p.go(f);
  const { nodes } = await p.s('Accessibility.getFullAXTree'), live = nodes.filter(n => !n.ignored), role = n => n.role?.value, name = n => (n.name?.value || '').trim();
  live.filter(n => NEEDS.has(role(n)) && !name(n)).forEach(n => add('no name for a ' + role(n), n.backendDOMNodeId));
  for (const b of bad) if (typeof b[2] === 'number') try { b[2] = (await p.s('DOM.getOuterHTML', { backendNodeId: b[2] })).outerHTML.replace(/\s+/g, ' ').slice(0, 130) } catch {}
  const heads = live.filter(n => role(n) === 'heading').map(n => [n.properties.find(q => q.name === 'level')?.value.value, name(n)]), ones = heads.filter(([l]) => l === 1).length;
  if (ones !== 1) add('main headings', ones); heads.forEach(([l, t], i) => { if (i && l > heads[i - 1][0] + 1) add('heading skips a level', `h${heads[i - 1][0]} > h${l} ${t}`) }); if (heads.some(([, t]) => !t)) add('empty heading', '');
  if (live.filter(n => role(n) === 'main').length !== 1) add('main part', live.filter(n => role(n) === 'main').length);
  (await p.js(`(${inside})()`)).forEach(([a, b]) => add(a, b));
  if (!await p.js('!!document.documentElement.lang && !!document.title')) add('no language or title', '');
  await p.s('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: false }); const w = await p.js('document.documentElement.scrollWidth'); if (w > 320) add('wider than 320 pixels (400 % zoom)', w);
  await p.js("document.head.insertAdjacentHTML('beforeend', '<style>*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}</style>')"); const v = await p.js('document.documentElement.scrollWidth'); if (v > 320 && w <= 320) add('wider than 320 pixels with more letter space', v);
  await p.s('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  return bad;
}
const B = await launch(), all = [], tabs = await Promise.all([0, 1, 2].map(async n => { const p = await B.page(); await p.s('Accessibility.enable'); await p.s('DOM.enable'); for (const f of files.filter((_, i) => i % 3 === n)) all.push(...await look(p, f)) }));
await B.close();
const kinds = Object.groupBy(all, r => r[1]);
for (const [k, list] of Object.entries(kinds)) { console.log(`FAIL ${k}: ${list.length}`); [...new Set(list.map(([f, , w]) => `${f}  ${w}`))].slice(0, +process.env.SHOW || 8).forEach(l => console.log('     ' + l)) }
if (!all.length) console.log(`PASS ${files.length} pages: names, pictures, headings, tables, links, sizes and 400 % zoom`);
process.exit(all.length ? 1 : 0);
