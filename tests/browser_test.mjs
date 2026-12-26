// Opens the finished site in a real browser: every page on a phone, the tour, Calm, and the offline file without internet. Needs Chrome or Edge.
import fs from 'fs'; import { pathToFileURL } from 'url'; import { DOCS, launch, possible } from './browser.mjs';
if (!possible) { console.log('SKIP no Chrome or Edge here'); process.exit(0) }
let failed = 0;
const check = (name, ok, got = '') => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' ' + got)) };
const B = await launch(), click = s => `(e => { e.click(); return true })(document.querySelector(${JSON.stringify(s)}))`;
const type = (s, v) => `(e => { e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true })); return true })(document.querySelector(${JSON.stringify(s)}))`;
const files = fs.readdirSync(DOCS).filter(f => f.endsWith('.html') && f !== 'fellowship-offline.html'), pages = files.filter(f => fs.readFileSync(`${DOCS}/${f}`, 'utf8').includes('<main id="main">')).map(f => f.slice(0, -5));

async function phone(list) {
  const p = await B.page(390, 844), wide = [], empty = [];
  for (const f of list) { await p.go(f); if (await p.js('document.documentElement.scrollWidth') > 390) wide.push(f); if (!await p.js("!!document.querySelector('h1')?.textContent.trim()")) empty.push(f) }
  return { wide, empty, log: p.log };
}
async function onPhone() {
  const got = await Promise.all([0, 1, 2].map(n => phone(files.filter((_, i) => i % 3 === n)))), all = k => got.flatMap(g => g[k]);
  check(`${files.length} pages have a title on a phone`, !all('empty').length, all('empty'));
  check('no page is wider than a phone', !all('wide').length, all('wide'));
  check('no script trips', !all('log').length, all('log').slice(0, 5).join(' | '));
}
async function tour() {
  const p = await B.page(), count = n => p.until(`document.querySelector('[data-tour-count]').textContent.startsWith('${n} of')`), to = async page => { await p.js(click('[data-tour-go]')); return p.until(`document.body.dataset.page === '${page}' && document.readyState === 'complete' && document.querySelector('.look')`) };
  await p.go('index.html'); await p.js(click('[data-tour]'));
  await p.js("sessionStorage.had = [...document.querySelectorAll('#menu a, footer a')].map(a => a.getAttribute('href').split('#')[0]).filter(h => h !== 'join.html').join(' ')");   // the dice has one page left, the Join page, and that may not count as the last quest
  const steps = [['dice', '', click('[data-random]')], ['find', '', click('#find')], ['find', '', type('#q', 'song')], ['filter', 'tools', type('.filter input', 'music')], ['prompt', 'prompts', click('.doc pre button')],
    ['spin', 'index', click('[data-spin]')], ['talk', 'shameless', click('.tries button')], ['share', '', click('#share-open')], ['color', '', click('#shuffle')], ['calm', '', click('[data-easy=calm]')], ['join', '', click('.hey > div a')]];
  let done = 0, stuck = '';
  for (const [name, page, act] of steps) {
    if (page && !await to(page)) { stuck = 'on the way to ' + name; break }
    if (name === 'dice') await p.until("document.readyState === 'complete'");
    await p.js(act); if (act.includes("'#find'") || act.includes('"#find"')) { await p.until("window.INDEX"); continue }
    if (!await count(++done)) { stuck = name; break }
  }
  check('the tour goes from the dice to the medal', !stuck && await p.js("document.querySelector('#tour img').hidden === false"), stuck);
  await p.go('lore.html');
  check('Calm hides the jokes', await p.js("document.querySelectorAll('.light').length > 0 && [...document.querySelectorAll('.light')].every(e => getComputedStyle(e).display === 'none')"));
  await p.js(click('#easy-open')); await p.js(click('[data-easy=calm]'));
  check('without Calm they are back', await p.js("[...document.querySelectorAll('.light')].every(e => getComputedStyle(e).display !== 'none')"));
}
async function offline() {
  const p = await B.page(), bad = [], low = [];
  await p.go(pathToFileURL(`${DOCS}/fellowship-offline.html`).href);
  for (const page of pages.filter(f => f !== '404')) {
    await p.js(`scrollTo(0, 9999); location.hash = '#${page}'`);
    if (!await p.until(`document.body.dataset.page === '${page}' && document.querySelector('#main h1')`, 3000)) bad.push(page);
    if (await p.js('new Promise(r => setTimeout(() => r(scrollY), 60))') > 0) low.push(page);
  }
  const broken = await p.js("[...document.querySelectorAll('#main img, header img')].filter(i => !i.src.startsWith('data:')).length");
  check('the offline file shows every page', !bad.length, bad);
  check('every page there starts at the top', !low.length, low);
  check('and no script trips', !p.log.length, p.log.slice(0, 3).join(' | '));
  const out = [...new Set(p.asked.filter(u => /^https?:/.test(u) && !/\/data\/charts\.json$|\/issues\?state=all/.test(u)))];   // the numbers of the charts and the messages of the SlopPad are live
  check('it asks nothing else from the internet', !out.length && !broken, out.slice(0, 5));
}
try { await Promise.all([onPhone(), tour(), offline()]) } catch (e) { check('the browser test itself', false, e.stack) } finally { await B.close() }
process.exit(failed ? 1 : 0);
