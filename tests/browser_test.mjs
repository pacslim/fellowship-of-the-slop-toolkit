// Opens the finished site in a real browser: every page on a phone, the tour, Calm, the card maker as one file, and the offline file without internet. Needs Chrome or Edge.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url'; import { DOCS, launch, possible } from './browser.mjs';
if (!possible) { console.log('SKIP no Chrome or Edge here'); process.exit(0) }
let failed = 0;
const check = (name, ok, got = '') => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' ' + got)) };
const B = await launch(), click = s => `(e => { e.click(); return true })(document.querySelector(${JSON.stringify(s)}))`;
const type = (s, v) => `(e => { e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true })); return true })(document.querySelector(${JSON.stringify(s)}))`;
const files = fs.readdirSync(DOCS).filter(f => f.endsWith('.html') && f !== 'fellowship-offline.html'), pages = files.filter(f => fs.readFileSync(`${DOCS}/${f}`, 'utf8').includes('<main id="main">')).map(f => f.slice(0, -5));

async function sized(list, width, height) {
  const p = await B.page(width, height), wide = [], empty = [];
  for (const f of list) { await p.go(f); if (await p.js('document.documentElement.scrollWidth') > width) wide.push(f); if (!await p.js("!!document.querySelector('h1')?.textContent.trim()")) empty.push(f) }
  return { wide, empty, log: p.log };
}
async function onPhone() {
  const got = await Promise.all([0, 1, 2].map(n => sized(files.filter((_, i) => i % 3 === n), 390, 844))), all = k => got.flatMap(g => g[k]);
  check(`${files.length} pages have a title on a phone`, !all('empty').length, all('empty'));
  check('no page is wider than a phone', !all('wide').length, all('wide'));
  check('no script trips', !all('log').length, all('log').slice(0, 5).join(' | '));
}
async function onDesktop() {
  const p = await B.page(1280, 900), wide = [], empty = [];
  for (const f of files) { await p.go(f); if (await p.js('document.documentElement.scrollWidth') > 1280) wide.push(f); if (!await p.js("!!document.querySelector('h1')?.textContent.trim()")) empty.push(f) }
  check(`${files.length} pages have a title on a desktop`, !empty.length, empty);
  check('no page is wider than a desktop window', !wide.length, wide);
  check('no script trips on a desktop', !p.log.length, p.log.slice(0, 5).join(' | '));
  const lost = "document.body.dataset.page === '404' && [...document.styleSheets].some(s => (s.href || '').includes('style.css')) && document.querySelector('.deck img')?.naturalWidth > 0 && !!document.querySelector('.burger')";
  await p.go('404.html');
  check('the lost page still finds its stylesheet, picture and scripts', await p.until(lost) && await p.js("document.querySelector('.burger').click() || document.querySelector('#menu').classList.contains('open')"));
  await p.go('no-such-folder/no-such-page');
  check('a missing address with a slash still finds the stylesheet, picture and scripts', await p.until(lost) && await p.js("document.querySelector('.burger').click() || document.querySelector('#menu').classList.contains('open')"));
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
// the card maker, alone in an empty folder: letters, medal and faces have to be inside
async function card() {
  const p = await B.page(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fots-card-')), file = path.join(dir, 'my card.html');
  fs.copyFileSync(`${DOCS}/card_maker.html`, file); await p.go(pathToFileURL(file).href);
  const paint = (x, y, w, h) => p.js(`(d => { let n = 7; for (const v of d) n = n * 31 + v >>> 0; return n })(document.querySelector('#card').getContext('2d').getImageData(${[x, y, w, h]}).data)`), medal = () => paint(960, 500, 130, 150), face = () => paint(120, 300, 250, 250);
  await p.until("document.fonts.check('60px Wet')"); const worn = await p.until("document.querySelector('#card').getContext('2d').getImageData(1026, 610, 1, 1).data[0] > 90"), before = [await medal(), await face()];
  await p.js(click('[name=medal]')); await p.js(type('[name=name]', 'Sir Drips'));
  const after = [await medal(), await face()], label = await p.js("document.querySelector('#card').getAttribute('aria-label')");
  check('the card maker works as one file', worn && await p.js("[...document.fonts].some(f => f.family === 'Wet' && f.status === 'loaded')"), 'medal ' + worn);
  check('a card can do without a medal, and every name has a face', before[0] !== after[0] && before[1] !== after[1] && /Sir Drips.*without a slop medal/.test(label), label);
  check('and it asks nothing from the internet', !p.asked.some(u => /^https?:/.test(u)) && !p.log.length, [...p.asked.filter(u => /^https?:/.test(u)), ...p.log].slice(0, 5).join(' | '));
  fs.rmSync(dir, { recursive: true, force: true });
}
// the box for other sites: on its own page it explains itself, and in a frame only the fellowz are left
async function branch() {
  const p = await B.page(), names = (at = '') => p.js(`[...${at || 'document'}.querySelectorAll('#hand b')].map(b => b.textContent).join()`);
  await p.go('embed.html'); const first = await names(); await p.js(click('#more')); const next = await names();
  check('the box shows six fellowz, and then six others', first.split(',').length > 5 && !first.split(',').some(n => next.split(',').includes(n)), first + ' / ' + next);
  await p.js(click('[value=Music]')); check('a button picks what they make', await p.js("[...document.querySelectorAll('#hand small')].every(s => /Music/.test(s.textContent))"));
  await p.js(type('#pick [type=search]', 'zzzz')); check('and it says so when nobody fits', await p.js("!document.querySelector('#hand li') && /Nobody/.test(document.querySelector('#said').textContent)"));
  await p.js("document.querySelector('#make').part.value = 'makers'; document.querySelector('#make').show.value = '12'; document.querySelector('#make').dispatchEvent(new Event('change'))");
  check('the code follows your choice', /embed\.html\?part=makers&show=12"/.test(await p.js("document.querySelector('#code').textContent")));
  await p.go('index.html'); await p.js("document.body.append(Object.assign(document.createElement('iframe'), { id: 'box', src: 'embed.html?part=makers&show=3&color=gold' }))");
  const inside = "document.querySelector('#box').contentDocument", ok = await p.until(`${inside}?.querySelectorAll('#hand li').length === 3`);
  check('in a frame it is only the fellowz, in the colour you asked for', ok && await p.js(`(d => ['header', 'footer', '#how'].every(s => getComputedStyle(d.querySelector(s)).display === 'none') && d.documentElement.dataset.color === 'gold' && d.querySelector('base').target === '_blank')(${inside})`));
  check('no script trips over it', !p.log.length, p.log.slice(0, 3).join(' | '));
}
async function offline() {
  const p = await B.page(), bad = [], low = [];
  await p.go(pathToFileURL(`${DOCS}/fellowship-offline.html`).href);
  for (const page of pages.filter(f => f !== '404')) {
    await p.js(`scrollTo(0, 9999); location.hash = '#${page}'`);
    if (!await p.until(`document.body.dataset.page === '${page}' && document.querySelector('#main h1')`, 3000)) bad.push(page);
    if (await p.js('new Promise(r => setTimeout(() => r(scrollY), 60))') > 0) low.push(page);
  }
  await p.js("location.hash = '#membership-card'"); check('it makes cards too', await p.until("document.querySelector('#main #card')?.getAttribute('aria-label')"));
  const apps = files.filter(f => !fs.readFileSync(`${DOCS}/${f}`, 'utf8').includes('<main id="main">')).map(f => f.slice(0, -5)), dead = [];
  for (const app of apps) {
    await p.js(`location.hash = '#${app}'`);
    if (!await p.until(`document.body.dataset.page === '${app}' && document.querySelector('#main iframe.app')?.contentDocument?.querySelector('h1, h2, button, canvas, textarea, input')`, 4000)) dead.push(app);
  }
  check('every tool in the offline file opens', !dead.length, dead);
  await p.js("location.hash = '#arcade_gif'");
  check('the offline arcade page opens', await p.until("document.querySelector('#main iframe.app')?.contentDocument?.querySelector('a[href=\"tools.html#our-own-free-tools\"]')"));
  await p.js("document.querySelector('#main iframe.app').contentDocument.querySelector('a[href=\"tools.html#our-own-free-tools\"]').click()");
  check('its Tools link opens the offline Tools page', await p.until("document.body.dataset.page === 'tools' && document.getElementById('our-own-free-tools')"));
  const broken = await p.js("[...document.querySelectorAll('#main img, header img')].filter(i => !i.src.startsWith('data:')).length");
  check('the offline file shows every page', !bad.length, bad);
  check('every page there starts at the top', !low.length, low);
  check('and no script trips', !p.log.length, p.log.slice(0, 3).join(' | '));
  const out = [...new Set(p.asked.filter(u => /^https?:/.test(u) && !/\/data\/charts\.json$|\/issues\?state=all/.test(u)))];   // the numbers of the charts and the messages of the SlopPad are live
  check('it asks nothing else from the internet', !out.length && !broken, out.slice(0, 5));
}
try { await Promise.all([onPhone(), onDesktop(), tour(), card(), branch(), offline()]) } catch (e) { check('the browser test itself', false, e.stack) } finally { await B.close() }
process.exit(failed ? 1 : 0);
