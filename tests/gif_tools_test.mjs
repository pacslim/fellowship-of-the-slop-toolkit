// The browser GIF tools must save a looping animation, and the reaction pack must stay small and move.
import fs from 'fs'; import path from 'path'; import { DOCS, launch, nap, possible } from './browser.mjs';
let failed = 0;
const check = (name, ok, got = '') => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' ' + got)) };
const skip = (buf, i) => { while (i < buf.length) { const n = buf[i++]; if (!n) return i; i += n } throw Error('truncated GIF') };
const readGif = buf => {
  if (buf.length < 13) throw Error('short GIF');
  const sig = buf.subarray(0, 6).toString(), width = buf[6] | buf[7] << 8, height = buf[8] | buf[9] << 8, packed = buf[10];
  let i = 13; if (packed & 0x80) i += 3 * (1 << ((packed & 7) + 1));
  let frames = 0, loop = false;
  while (i < buf.length) {
    const b = buf[i++];
    if (b === 0x3B) break;
    if (b === 0x21) {
      const label = buf[i++];
      if (label === 0xF9) { const size = buf[i++]; i += size; if (buf[i++] !== 0) throw Error('bad graphic control') }
      else if (label === 0xFF) { const size = buf[i++]; const app = buf.subarray(i, i + size).toString(); i += size; if (app.startsWith('NETSCAPE2.0')) loop = true; i = skip(buf, i) }
      else i = skip(buf, i);
    } else if (b === 0x2C) {
      frames++; const ip = buf[i + 8]; i += 9; if (ip & 0x80) i += 3 * (1 << ((ip & 7) + 1)); i++; i = skip(buf, i);
    } else throw Error('unknown GIF block');
  }
  return { sig, width, height, frames, loop };
};
const pack = path.join(DOCS, 'slop-lab', 'reaction-pack');
const gifs = fs.readdirSync(pack).filter(f => f.endsWith('.gif'));
check('the pack has 8 to 12 GIFs', gifs.length >= 8 && gifs.length <= 12, gifs.length);
const page = fs.readFileSync(path.join(DOCS, 'slop-lab.html'), 'utf8');
check('the Slop Lab page does not point at the unpublished tools folder', !page.includes('tools/slop-lab/reaction-pack/'));
for (const name of gifs) {
  const buf = fs.readFileSync(path.join(pack, name));
  let info = null, err = '';
  try { info = readGif(buf) } catch (e) { err = e.message }
  check(name + ' is a 640×360 looping GIF with 24 frames, under 2 MB', info && info.sig === 'GIF89a' && info.width === 640 && info.height === 360 && info.frames === 24 && info.loop && buf.length < 2_000_000, err || JSON.stringify(info) + ', ' + buf.length + ' bytes');
  check('the Slop Lab page links ' + name, page.includes('https://pacslim.github.io/fellowship-of-the-slop-toolkit/slop-lab/reaction-pack/' + name));
}
if (!possible) { console.log('SKIP no Chrome or Edge here'); process.exit(failed ? 1 : 0) }
const blobBytes = async (p, href) => {
  await p.js(`(() => { const img = new Image(); img.src = ${JSON.stringify(href)}; document.body.append(img); return true })()`);
  let last = '';
  for (const end = Date.now() + 5000; Date.now() < end; await nap(40)) {
    try {
      const tree = await p.s('Page.getResourceTree');
      const content = await p.s('Page.getResourceContent', { frameId: tree.frameTree.frame.id, url: href });
      return content.base64Encoded ? Buffer.from(content.content, 'base64') : Buffer.from(content.content);
    } catch (e) { last = e.message }
  }
  throw Error(last || 'no blob bytes');
};
const B = await launch();
try {
  for (const [pageName, label] of [['crt_bumper.html', 'CRT bumper'], ['schedule_card.html', 'schedule card']]) {
    const p = await B.page();
    await p.go(pageName);
    await p.js("document.querySelector('#make').click()");
    const ready = await p.until("!document.querySelector('#save').hidden && document.querySelector('#save').href.startsWith('blob:')");
    const href = ready ? await p.js("document.querySelector('#save').href") : '';
    let gif = null, gifErr = '', gifBytes = null;
    try { gifBytes = href ? await blobBytes(p, href) : null; gif = gifBytes ? readGif(gifBytes) : null } catch (e) { gifErr = e.message }
    const want = pageName === 'crt_bumper.html' ? { width: 320, height: 180, frames: 16 } : { width: 480, height: 640, frames: 12 };
    check(label + ' saves a looping GIF', gif && gif.sig === 'GIF89a' && gif.width === want.width && gif.height === want.height && gif.frames === want.frames && gif.loop && gifBytes.length > 0 && gifBytes.length < 2_000_000, gifErr || JSON.stringify(gif) + ', ' + (gifBytes && gifBytes.length) + ' bytes');
    if (pageName === 'schedule_card.html') {
      await p.js("document.querySelector('#png').click()");
      const pngReady = await p.until("!document.querySelector('#still').hidden && document.querySelector('#still').href.startsWith('blob:')");
      let pngBytes = null, pngErr = '';
      try { pngBytes = pngReady ? await blobBytes(p, await p.js("document.querySelector('#still').href")) : null } catch (e) { pngErr = e.message }
      const png = pngBytes && pngBytes[0] === 0x89 && pngBytes[1] === 0x50 && pngBytes[2] === 0x4E && pngBytes[3] === 0x47;
      check('schedule card saves a PNG', png && pngBytes.length > 0, pngErr || (pngBytes ? pngBytes.length + ' bytes' : 'no PNG'));
    }
    check(label + ' sends nothing away', !p.asked.some(u => /^https?:/.test(u) && !u.startsWith(p.base)), p.asked.filter(u => /^https?:/.test(u) && !u.startsWith(p.base)).slice(0, 3));
    check(label + ' has no script error', !p.log.length, p.log.slice(0, 2).join(' | '));
  }
} finally { await B.close() }
process.exit(failed ? 1 : 0);
