// A browser of its own for the tests: no window, an empty profile, and no way to the internet. It serves docs on a free port.
import { spawn } from 'child_process'; import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os';
const EXE = [process.env.CHROME, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'].find(p => p && fs.existsSync(p));
export const possible = !!EXE && typeof WebSocket !== 'undefined';  // needs Chrome or Edge, and Node.js 22 or newer
export const DOCS = path.resolve(import.meta.dirname, '../docs');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', mp4: 'video/mp4', woff2: 'font/woff2' };
export const nap = ms => new Promise(r => setTimeout(r, ms));

export async function launch() {
  const FILES = new Map(fs.readdirSync(DOCS, { recursive: true }).map(f => ['/' + f.replaceAll('\\', '/'), path.join(DOCS, f)]).filter(([, f]) => fs.statSync(f).isFile()));   // only what is in docs, nothing beside it
  const server = http.createServer((q, a) => {
    const name = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'), there = FILES.has(name), f = FILES.get(there ? name : '/404.html');
    a.writeHead(there ? 200 : 404, { 'Content-Type': TYPES[f.split('.').pop()] || 'text/plain; charset=utf-8' }); fs.createReadStream(f).pipe(a);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fots-test-'));
  const root = typeof process.getuid === 'function' && process.getuid() === 0;
  const app = spawn(EXE, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', ...(process.env.CI || root ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((ok, no) => { let s = ''; app.stderr.on('data', d => { const m = (s += d).match(/ws:\/\/\S+/); if (m) ok(m[0]) }); setTimeout(() => no(Error('the browser did not start: ' + s.slice(-300))), 30000).unref() });
  const socket = new WebSocket(address); await new Promise(r => socket.onopen = r);
  let n = 0; const waiting = new Map(), ears = [];
  socket.onmessage = m => { const d = JSON.parse(m.data); if (!d.id) return ears.forEach(e => e(d)); const [ok, no] = waiting.get(d.id); waiting.delete(d.id); d.error ? no(Error(d.error.message)) : ok(d.result) };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); socket.send(JSON.stringify({ id: n, method, params, sessionId })) });

  // one tab with a memory of its own. log = errors of the scripts, asked = every address it wanted to open
  const page = async (width = 1280, height = 900) => {
    const { browserContextId } = await send('Target.createBrowserContext'), { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }), s = (m, p) => send(m, p, sessionId), log = [], asked = [];
    ears.push(d => {
      if (d.sessionId !== sessionId) return;
      if (d.method === 'Runtime.exceptionThrown') log.push(d.params.exceptionDetails.exception?.description?.split('\n')[0] || d.params.exceptionDetails.text);
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') log.push(d.params.args.map(a => a.value ?? a.description).join(' '));
      if (d.method === 'Network.requestWillBeSent') asked.push(d.params.request.url);
    });
    for (const part of ['Page', 'Runtime', 'Network']) await s(part + '.enable');
    await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    const js = async expression => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true, replMode: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value };
    const until = async (expression, ms = 15000) => { for (const end = Date.now() + ms; Date.now() < end; await nap(40)) { try { if (await js(expression)) return true } catch {} } return false };
    const go = async url => { await js('window.before = 1'); const { loaderId } = await s('Page.navigate', { url: /^\w+:/.test(url) ? url : base + url }); return until(`${loaderId ? '!window.before && ' : ''}location.href !== 'about:blank' && document.readyState === 'complete'`) };   // the old page is complete too, so wait for the new one
    return { s, js, until, go, log, asked, base };
  };
  const close = async () => { try { await send('Browser.close') } catch {} server.close(); server.closeAllConnections(); await nap(300); app.kill(); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }) } catch {} };
  return { page, close };
}
