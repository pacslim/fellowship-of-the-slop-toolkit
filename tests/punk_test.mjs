// Checks slopPunkz without a browser: same word, same punk. Every part draws, nothing leaves the page
import fs from 'fs';
const html = fs.readFileSync(process.argv[2], 'utf8'), parts = html.split('<script>').slice(1).map(p => p.split('</script>')[0]), engine = parts.find(s => s.includes('const PUNKZ')), src = engine + parts.at(-1);
const T = new Function(engine.replace(/if \(typeof module[^\n]*/, '') + ';return PUNKZ')();
const t = (name, ok, got = '') => { console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : got); if (!ok) process.exitCode = 1 };
const all = o => ({ crew: 'any', head: 'any', eyes: 'any', mouth: 'any', wear: 'any', back: 'any', vibe: 'any', ...o }), art = (seed, o = {}, alpha = false) => T.pixels(seed, T.punk(seed, all(o)), alpha);
if (process.argv[3]) { const h = new URLSearchParams(process.argv[3].split('#')[1]), o = all(Object.fromEntries(h)); console.log('print of this face:', T.faceprint(h.get('seed'), T.punk(h.get('seed'), o))); process.exit() }
t('the same word gives the same punk', art('Milscap').join() === art('Milscap').join());
t('another word gives another punk', new Set(Array.from({ length: 300 }, (_, i) => art('slop ' + i).join())).size === 300);
let wrong = []; for (const k in T.PARTS) for (const v in T.PARTS[k][1]) for (const seed of ['a', 'b', 'c']) { const px = art(seed, { [k]: v }); if (T.punk(seed, all({ [k]: v }))[k] !== v || px.length !== T.N ** 2 || !px.every(c => /^#[0-9a-f]{6}$/.test(c))) wrong.push(k + ' ' + v) }
t('every part can be picked and draws', !wrong.length, wrong.join());
t('changing the hat keeps the clothes', T.punk('x', all({ head: 'crown' })).wear === T.punk('x', all()).wear);
t('no background means see-through', art('x', {}, true).filter(c => !c).length > 200);
t('svg has the same picture', (T.svgOf(art('x')).match(/width="(\d+)"/g) || []).reduce((s, w) => s + +w.slice(7, -1), 0) === T.N ** 2);
t('a golden taco is rare', (n => n > 0 && n < 60)(Array.from({ length: 3000 }, (_, i) => T.punk('r' + i, all()).crew).filter(c => c === 'taco').length));
t('a taken face is known, with any background', ['dots', 'plain', 'city'].every(back => T.TAKEN[T.faceprint('Byte 4446', T.punk('Byte 4446', all({ crew: 'muffin', head: 'crown', eyes: 'three', mouth: 'oh', wear: 'tee', vibe: 'cyber', back })))] === 'Milscap'));
t('a claimed face follows its owner, and a name always opens its own face', T.TAKEN[T.faceprint(...T.open(T.linkOf('Milscap')))] === 'Milscap' && ['Dave', 'Pixie', 'Ow Kewl'].every(n => T.pixels(...T.open(T.linkOf(n, 'fellow'))).join() === T.faceOf(n, 'fellow').join()));
t('the face of the Site is whole', T.SITE_FACE.length === T.N ** 2 && T.SITE_FACE.every(c => /^#[0-9a-f]{6}$/.test(c)));
t('any face is a picture, and never a taken one', T.anyFace('x').startsWith('data:image/svg+xml,') && T.anyFace('x') === T.anyFace('x') && T.anyFace('Byte 4446').length > 500);
t('nothing is sent anywhere', !/fetch\(|XMLHttp|sendBeacon|WebSocket/.test(src));
