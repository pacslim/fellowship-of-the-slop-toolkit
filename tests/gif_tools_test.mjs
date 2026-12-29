// The browser GIF tools must save a looping animation, and the reaction pack must stay small and move.
import fs from 'fs'; import path from 'path'; import { DOCS, launch, possible } from './browser.mjs';
if (!possible) { console.log('SKIP no Chrome or Edge here'); process.exit(0) }
let failed = 0;
const check = (name, ok, got = '') => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' ' + got)) };
const frames = buf => { let n = 0; for (let i = 0; i < buf.length - 1; i++) if (buf[i] === 0x21 && buf[i + 1] === 0xF9) n++; return n };
const pack = path.join(DOCS, 'slop-lab', 'reaction-pack');
const gifs = fs.readdirSync(pack).filter(f => f.endsWith('.gif'));
check('the pack has 8 to 12 GIFs', gifs.length >= 8 && gifs.length <= 12, gifs.length);
for (const name of gifs) {
  const buf = fs.readFileSync(path.join(pack, name));
  check(name + ' is a looping GIF under 2 MB', buf.subarray(0, 6).toString() === 'GIF89a' && buf.length < 2_000_000 && frames(buf) > 1 && buf.includes(Buffer.from('NETSCAPE2.0')), buf.length + ' bytes, ' + frames(buf) + ' frames');
}
const B = await launch();
try {
  for (const [page, label] of [['crt_bumper.html', 'CRT bumper'], ['schedule_card.html', 'schedule card']]) {
    const p = await B.page();
    await p.go(page);
    await p.js("document.querySelector('#make').click()");
    const ready = await p.until("!document.querySelector('#save').hidden && document.querySelector('#save').href.startsWith('blob:')");
    const info = ready ? await p.js("({ bytes: +document.querySelector('#save').dataset.bytes, frames: +document.querySelector('#save').dataset.frames, gif: document.querySelector('#save').dataset.gif === '1' })") : null;
    check(label + ' saves a looping GIF', info && info.gif && info.frames > 1 && info.bytes > 0 && info.bytes < 2_000_000, JSON.stringify(info));
    if (page === 'schedule_card.html') {
      await p.js("document.querySelector('#png').click()");
      const pngReady = await p.until("!document.querySelector('#still').hidden && document.querySelector('#still').href.startsWith('blob:') && document.querySelector('#still').dataset.png === '1'");
      const png = pngReady ? await p.js("({ bytes: +document.querySelector('#still').dataset.bytes, png: document.querySelector('#still').dataset.png === '1' })") : null;
      check('schedule card saves a PNG', png && png.png && png.bytes > 0, JSON.stringify(png));
    }
    check(label + ' sends nothing away', !p.asked.some(u => /^https?:/.test(u) && !u.startsWith(p.base)), p.asked.filter(u => /^https?:/.test(u) && !u.startsWith(p.base)).slice(0, 3));
    check(label + ' has no script error', !p.log.length, p.log.slice(0, 2).join(' | '));
  }
} finally { await B.close() }
process.exit(failed ? 1 : 0);
