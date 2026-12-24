// Runs the whole SlopPad block with a fake page and clock. GitHub's list stays old for 60 seconds after signing.
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8').replace(/\r\n/g, '\n');
const block = src.match(/const REPO = .*;/)[0] + '\n' + src.slice(src.indexOf("const pad = $('#sloppad')"), src.indexOf('// submit your slop'));
const issue = n => ({ number: n, title: 'SlopPad: x', body: `### Your message\n\nTaco ${n}`, user: { login: 'u' + n }, created_at: '2026-12-23T10:00:00Z' });
const run = async ({ arrives, text = 'Taco 2', hash = '' }) => {
  let now = 1e6, timers = [], calls = 0, opened = 0; const on = {}, nodes = {};
  const node = () => ({ focus() { this.focused = true }, value: '', textContent: '', append() {}, replaceChildren(...x) { this.kids = x; if (this === nodes['.signed']) this.textContent = x.map(k => k.textContent ?? k).join('') } });
  const $ = q => nodes[q] ??= node();
  const document = { hidden: false, createElement: node, addEventListener: (k, f) => on[k] = f };
  class FormData { get(k) { return k === 'message' ? text : 'Fellow (human)' } }
  const fetch = async () => { calls++; return { ok: true, json: async () => now - 1e6 >= arrives ? [issue(1), issue(2)] : [issue(1)] } };
  new Function('$', 'location', 'document', 'addEventListener', 'fetch', 'open', 'setTimeout', 'Date', 'FormData', 'norm', block)
    ($, { hash }, document, (k, f) => on[k] = f, fetch, () => opened++, (f, t) => timers.push([now + t, f]), { now: () => now }, FormData, s => s.toLowerCase());
  const tick = () => new Promise(r => setTimeout(r, 5));
  await tick(); $('.sign').onsubmit({ preventDefault() {}, target: {} });
  now += 8000; on.focus(); await tick();
  while (timers.length) { const [t, f] = timers.shift(); now = t; f(); await tick() }
  return { calls, opened, note: $('.signed').textContent, shown: $('.entries').kids.length, box: $('[name=message]') };
};
const t = (name, ok, got) => { console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : JSON.stringify(got)); if (!ok) process.exitCode = 1 };
let r = await run({ arrives: 60000 });
t('a message that is a minute late still appears', r.shown === 2 && /#0002 just came in/.test(r.note), r);
r = await run({ arrives: Infinity });
t('stops after 9 looks and says so', r.calls === 10 && /Nothing new/.test(r.note), r);
r = await run({ arrives: 0, text: 'see www.evil' });
t('a link is refused before GitHub opens', r.opened === 0 && /link/.test(r.note), r);
t('normal visit: the form is empty', r.box.value === '' && !r.box.focused, r.box);
r = await run({ arrives: 0, hash: '#contact' });
t('Contact starts the message and puts the cursor there', r.box.value.startsWith('Hey') && r.box.focused, r.box);
console.log(process.exitCode ? 'SOME FAIL' : 'ALL PASS');
