// Checks the ready texts of share.js: they fit on X, name what was made, change every time and keep the links whole
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8'), app = fs.readFileSync(process.argv[2].replace('share.js', 'app.js'), 'utf8');
const { LINES, PEOPLE, PAGES_ONLY, SITE, shareText, OWN, fillIn } = new Function(src + ';return { LINES, PEOPLE, PAGES_ONLY, SITE, shareText, OWN, fillIn }')();
const R = new Function('return ' + app.match(/const R = (\{[\s\S]*?\n    \}), by = /)[1])();
for (const k in R) R[k] = R[k].map(v => [v].flat()[0]);
const t = (name, ok, got = '') => { console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : got); if (!ok) process.exitCode = 1 };
const size = s => s.replace(/https:\/\/\S+/g, 'x'.repeat(23)).length;
let long = '', cut = '', missing = '', same = '', odd = '';
const look = (thing, last, want) => {
  const before = last.line, s = shareText(thing, last);
  if (size(s) > 280) long = s;
  if (last.line === before) same = s;
  if (want && !s.includes(want)) cut = s;
  if (!s.endsWith(`\n${thing.url} #FellowshipOfTheSlop`)) missing = s;
  if (/\{it\}|undefined|\.\.|  |[?!]\./.test(s)) odd = s;
};
// the five longest of every reel together, and every other idea at least once
const top = Object.fromEntries(Object.entries(R).map(([k, l]) => [k, [...l].sort((a, b) => b.length - a.length).slice(0, 5)])), mixes = [];
for (const w of top.Who) for (const d of top.Does) for (const p of top.Where) for (const s of top.Style) mixes.push([w, d, p, s]);
Object.keys(R).forEach((k, i) => R[k].forEach(v => { const m = Object.values(top).map(l => l[0]); m[i] = v; mixes.push(m) }));
for (const kind of ['picture', 'idea']) for (const [w, d, p, s] of mixes) {
  const it = `${w[0].toUpperCase() + w.slice(1)} ${d} ${p}, ${s}`, last = {}; look({ kind, it, url: SITE }, last, it); look({ kind, it, url: SITE }, last, it);
}
t('every slop machine idea fits on X, in full', !long && !cut, long || cut); long = cut = '';
for (const kind of Object.keys(LINES)) for (const it of ['Tools', 'a taco', '🌮'.repeat(150), 'very long '.repeat(40), '$& $1 {x}', 'What? A dog!', '']) { const last = {}; for (let i = 0; i < 12; i++) look({ kind, it, url: SITE + 'membership-card.html' }, last) }
t('long, short and strange words fit too', !long, long);
t('the link and the hashtag are always there', !missing, missing);
t('another text is really another text', !same, same);
t('no leftovers in the text', !odd, odd);
{ const last = {}, ready = ['You: hi\n\nThe Site: Bow.', 'You: {it}\n\nThe Site: No.'], first = shareText({ kind: 'chat', url: SITE, ready }, last);
  t('the newest piece of a chat comes first, line breaks and all', first.startsWith('You: hi\n\nThe Site: Bow.\n' + SITE), first);
  t('after that something else', !shareText({ kind: 'chat', url: SITE, ready }, last).startsWith('You: hi')) }
t('an unknown page gets a text with its title', shareText({ kind: 'nope', it: 'House rules', url: SITE }).includes('House rules'));
const text = shareText({ kind: 'picture', it: 'Tacos & muffins #1', url: SITE });
for (const [name, link] of Object.entries({ ...PEOPLE, ...PAGES_ONLY })) {
  const u = new URL(link(text, SITE)), all = decodeURIComponent(u.search + u.hash);
  t(name + ' gets the link' + (/Facebook|LinkedIn/.test(name) ? '' : ' and the text'), all.split(SITE.slice(0, -1)).length >= 2 && (/Facebook|LinkedIn/.test(name) || all.includes('Tacos & muffins #1')), all);
}
console.log(process.exitCode ? 'SOME FAIL' : 'ALL PASS');
const prompts = [...fs.readFileSync(new URL('../PROMPTS.md', import.meta.url), 'utf8').matchAll(/```\r?\n([\s\S]*?)```/g)].map(m => m[1]), mine = prompts.filter(p => OWN.test(p));
t('your own words land in every prompt', mine.length >= 12 && mine.every(p => { const s = fillIn(p, "Bob's taco $& $1"); return s.includes("Bob's taco $& $1") && !OWN.test(s) }), mine.length);
t('an empty box asks for the text', fillIn('Text:\n[your text]', ' ').includes('Ask me for it'));
t('no code marks such as {p} are left in the prompts', !prompts.some(p => /\{p\}/.test(p)));
