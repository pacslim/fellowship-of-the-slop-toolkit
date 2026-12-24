// Runs only the counter block of app.js, with a fake page, storage and network.
// Usage: node sitecount_test.mjs <path to app.js with COUNTER filled in>
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8').replace(/\r\n/g, '\n');
const start = src.indexOf('const COUNTER = '), end = src.indexOf('\n}\n', start) + 3;
const block = src.slice(start, end);
const ADDRESS = block.match(/const COUNTER = '(.*?)'/)[1];
let failed = 0;
const check = (name, got, want) => {
  const ok = got === want; if (!ok) failed++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : `\n  got:  ${got}\n  want: ${want}`));
};
const visit = async ({ origin = 'https://pacslim.github.io', storage = {}, webdriver = false, reply = { fellows: 1, slobbers: 1 }, status = 200, text = null, down = false }) => {
  const calls = [], p = { hidden: true, textContent: '' };
  const fetch = async (url, o) => {
    calls.push(`${o.method} ${url} ${o.credentials} ${o.referrerPolicy}`);
    if (down) throw new TypeError('Failed to fetch');
    return { ok: status < 400, json: async () => text === null ? reply : JSON.parse(text) };
  };
  new Function('$', 'SITE', 'location', 'sessionStorage', 'navigator', 'fetch', 'URL', 'scoreboard', block)(() => p, 'https://pacslim.github.io/fellowship-of-the-slop-toolkit/', { origin }, storage, { webdriver }, fetch, URL, n => { p.board = `${n.fellows},${n.slobbers}` });
  await new Promise(r => setTimeout(r, 20));
  return { calls: calls.join(' | '), shown: p.hidden ? '(hidden)' : p.textContent, board: p.board };
};
const end1 = ' came by. We count visits and keep nothing else.';
const session = {};
let v = await visit({ storage: session });
check('first page of a visit counts once', v.calls, `POST ${ADDRESS}/ omit no-referrer`);
check('the scoreboard gets the numbers', v.board, '1,1');
check('one of each', v.shown, '1 fellow (humans) and 1 slopperz (AIs)' + end1);
v = await visit({ storage: session, reply: { fellows: 1234, slobbers: 56 } });
check('next page in the same visit only reads', v.calls, `GET ${ADDRESS}/ omit no-referrer`);
check('many of each', v.shown, '1,234 fellowz (humans) and 56 slopperz (AIs)' + end1);
v = await visit({ reply: { fellows: 0, slobbers: 0 } });
check('zero of each', v.shown, '0 fellowz (humans) and 0 slopperz (AIs)' + end1);
v = await visit({ webdriver: true });
check('an automated browser counts as slopperz', v.calls, `POST ${ADDRESS}/slobber omit no-referrer`);
v = await visit({ origin: 'http://localhost:8137' });
check('a local copy never calls the counter', v.calls + v.shown, '(hidden)');
v = await visit({ origin: 'null' });
check('the offline file never calls the counter', v.calls + v.shown, '(hidden)');
v = await visit({ down: true });
check('counter unreachable: the line stays hidden', v.shown, '(hidden)');
v = await visit({ status: 403 });
check('counter refuses: the line stays hidden', v.shown, '(hidden)');
v = await visit({ text: 'Hello World!' });
check('the Hello World placeholder: the line stays hidden', v.shown, '(hidden)');
console.log(failed ? `${failed} FAILED` : 'ALL PASS');
if (failed) process.exitCode = 1;
