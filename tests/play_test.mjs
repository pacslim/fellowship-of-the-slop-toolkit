// The light side: slogans, jokes, fake adverts, Rule 10, the tour and the quotes. Usage: node play_test.mjs <path to docs/assets>
import fs from 'fs';
const dir = process.argv[2], read = f => fs.readFileSync(`${dir}/${f}`, 'utf8'), window = {};
new Function('window', read('makers.js') + '\n' + read('quotes.js') + '\n' + read('ads.js'))(window);
const { SLOGANS, FUN, FAKES, UNDER, JOKES, LIGHT, ORDER, breakSpots, counted } = new Function('window', 'pickOther', read('play.js') + '\nreturn { SLOGANS, FUN, FAKES, UNDER, JOKES, LIGHT, ORDER, breakSpots, counted }')(window, list => list[0]);
const { QUESTS, nextQuest } = new Function(read('tour.js') + '\nreturn { QUESTS, nextQuest }')();
let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name) };
const page = p => fs.existsSync(`${dir}/../${p}.html`), short = (list, n) => list.every(t => t.length <= n), once = list => new Set(list).size === list.length;

check('no doubles in the lists', [SLOGANS, FUN, FAKES.map(String), JOKES].every(once));
check('everything is short', short(SLOGANS, 90) && short(FUN, 90) && short(JOKES, 130) && FAKES.every(([name, talk]) => name.length < 40 && talk.length < 100) && short(UNDER, 26));
check('every number in a slogan is known', SLOGANS.every(s => !/\{|undefined|many/.test(counted(s))) && Object.values(window.MANY).every(n => n > 20));
check('the light pages exist, with the adverts', LIGHT.every(p => page(p) && fs.readFileSync(`${dir}/../${p}.html`, 'utf8').includes('assets/ads.js')));
const spot = url => { const [p, id] = url.split('#'); return page(p.slice(0, -5)) && (!id || fs.readFileSync(`${dir}/../${p}`, 'utf8').includes(`id="${id}"`)) }, lost = FAKES.filter(([, , url, words]) => url && (!words || !(url.startsWith('https://') || spot(url))));
check('silly adverts lead to a real place ' + lost, !lost.length);
check('at most two are truly fake', FAKES.filter(f => !f[2]).length <= 2);
check('our own apps have a picture and a link', window.ADS.length > 8 && window.ADS.every(a => /^<a href="[^"]+"><img src="images\/[^"]+"[^>]* alt="[^"]+/.test(a)));
check('one of our own is always among the first two', ORDER.every(o => o.length === 3 && o.slice(0, 2).includes('ours')));
check('no jokes in guides, forms or beside the singers', !LIGHT.some(p => ['guides', 'which-tool', 'characters', 'submit', 'sloppad', 'contributing'].includes(p)));
let good = true;
for (let n = 0; n < 40; n++) for (const r of [0, .3, .7, .999]) { const spots = breakSpots(n, () => r); good &&= spots.every((s, i) => s >= 2 && s < n && (!i || s > spots[i - 1] + 1)) && spots.length <= 3 }
check('breaks never touch each other or the first two parts', good);
check('every quest is complete', once(QUESTS.map(q => q[0])) && QUESTS.every(([id, p, look, ends, name, text, after]) => id && (!p || page(p)) && look && Object.keys(ends).length && name && text.length < 230 && after.length < 90));
const ids = QUESTS.map(q => q[0]);
check('the tour goes on after done and skipped quests', nextQuest([], [])[0] === ids[0] && nextQuest([ids[0]], [ids[1]])[0] === ids[2] && nextQuest(ids, []) === undefined);
const Q = window.QUOTES, times = {}; Q.forEach(([who]) => { const name = who.split(',')[0]; times[name] = (times[name] || 0) + 1 });
const [first, second] = Object.entries(times).sort((a, b) => b[1] - a[1]);
check('every quote has a name, words and a source', Q.length > 100 && Q.every(([who, words, url]) => who && words && /^(https:\/\/|[\w-]+\.html)/.test(url)));
check('the founder is quoted most', first[0] === 'The founder' && first[1] > second[1]);
process.exit(failed ? 1 : 0);
