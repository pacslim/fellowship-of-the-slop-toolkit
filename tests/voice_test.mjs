// Reading out loud, with a pretend voice: every kind of phone and browser we don't have here. Usage: node voice_test.mjs <path to voice.js>
import fs from 'fs';
const code = fs.readFileSync(process.argv[2], 'utf8'), nap = ms => new Promise(r => setTimeout(r, ms));
// a busy computer is slow, so wait for the thing itself
const over = async (d, n = 1) => { for (let i = 0; i < 400 && (d.ended() < n || d.A.busy()); i++) await nap(10) };
const until = async (ok, s = 25) => { for (let i = 0; i < s * 100 && !ok(); i++) await nap(10) };
let failed = 0; const check = (name, ok, got = '') => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' ' + got)) };
const V = (name, lang = 'en-US', more = {}) => ({ name, lang, voiceURI: name, localService: true, default: false, ...more });
const UA = { windows: 'Mozilla/5.0 (Windows NT 10.0) Chrome/140 Edg/140', android: 'Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile', iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0) Safari/604', mac: 'Mozilla/5.0 (Macintosh) Safari/605' };
// a device: its voices, when they arrive, and how it behaves
function device({ voices = [], late = 0, ua = 'windows', none = false, error = '', deaf = false, mute = false, kept = {}, ms = 5, languages = ['en-US'] } = {}) {
  const said = [], ears = {}, hears = {}, el = () => { const e = { kids: [], closest: () => null, replaceChildren(...k) { this.kids = k }, get text() { return this.kids.map(k => k.textContent ?? k).join('') } }; return e };
  let list = late ? [] : voices, timer, now = null;
  const synth = { speaking: false, pending: false, paused: false, getVoices: () => list, cancel() { clearTimeout(timer); const was = now; now = null; this.speaking = false; if (was) setTimeout(() => was.onerror?.({ error: 'interrupted' }), 1) },
    pause() { throw Error('the real pause may not be used') }, resume() {}, addEventListener: (k, f) => { (hears[k] ||= []).push(f) },
    speak(u) { said.push(u); if (mute) return; now = u; this.speaking = true; if (error) return void setTimeout(() => { this.speaking = false; u.onerror?.({ error }) }, 1); u.onstart?.(); timer = setTimeout(() => { this.speaking = false; now = null; if (!deaf) u.onend?.() }, ms) } };
  if (late) setTimeout(() => { list = voices; hears.voiceschanged?.forEach(f => f()) }, late);
  const window = none ? {} : { speechSynthesis: synth, SpeechSynthesisUtterance: class { constructor(t) { this.text = t } } }; let hushed = 0; window.hushSounds = () => hushed++;
  const A = new Function('window', 'SpeechSynthesisUtterance', 'navigator', 'localStorage', 'document', 'addEventListener', code + ';return ALOUD')(window, window.SpeechSynthesisUtterance, { userAgent: UA[ua], maxTouchPoints: ua === 'iphone' ? 5 : 0, languages }, kept, { createElement: el, body: { dataset: { page: 'index' } } }, (k, f) => { ears[k] = f });
  const note = el(); let ends = 0; const read = (...pieces) => A.read(() => { const p = pieces.shift(); return typeof p === 'string' ? { text: p } : p }, { note, end: () => ends++ });
  return { A, said, note, read, ears, kept, texts: () => said.map(u => u.text).join('|'), ended: () => ends, hushed: () => hushed };
}
const zira = V('Microsoft Zira'), online = V('Google US English', 'en-US', { localService: false });
let d = device({ voices: [zira] }); d.read('One.', 'Two.'); check('speaks at once, from the tap', d.said.length === 1 && d.hushed() === 1); await over(d); check('reads to the end', d.texts() === 'One.|Two.' && d.ended() === 1 && !d.A.busy(), d.texts());
d = device({ voices: [zira], late: 40 }); d.read('Hi.'); await over(d); check('waits for late voices', d.texts() === 'Hi.' && d.said[0].voice === zira);
d = device({ none: true, ua: 'android' }); d.read('Hi.'); check('no speech at all: tells how the device does it', /Select to Speak/.test(d.note.text) && d.ended() === 1 && !d.A.busy(), d.note.text);
d = device(); d.read('Hi.'); await until(() => d.note.text); check('no voices on a computer: help too', !d.said.length && /Ctrl \+ Shift \+ U/.test(d.note.text), d.note.text);
d = device({ ua: 'android', ms: 40, voices: [V('en-us-x-sfg-local', 'en_US')] }); d.read('One. ' + 'long '.repeat(50) + 'end.', 'Two.'); await nap(5); const paused = d.A.pause(); await nap(120); const quiet = d.said.length; d.A.pause(); await over(d);
check('pause waits, and goes on with the same piece', paused && quiet === 1 && d.said[1].text === d.said[0].text && d.said.at(-1).text === 'Two.' && d.ended() === 1, d.texts()); check('en_US becomes en-US', d.said[0].lang === 'en-US');
d = device({ ua: 'android' }); d.read('Hi.'); check('a phone that hides its voices speaks anyway', d.texts() === 'Hi.' && !d.said[0].voice);
d = device({ ua: 'iphone', voices: [V('Albert', 'en-US', { default: true }), V('Bad News'), V('Daniel', 'en-GB'), V('Samantha')], languages: ['nl-NL', 'en-GB'] }); d.read('Hi.'); check('no joke voices, and your own kind of English', d.said[0].voice.name === 'Daniel');
d = device({ voices: [V('Hazel', 'en-GB'), V('David', 'en-US', { default: true })], kept: { voice: 'Hazel', speed: '1.3' } }); d.read('Hi.'); check('the voice and speed you picked', d.said[0].voice.name === 'Hazel' && d.said[0].rate === 1.3);
d = device({ voices: [online] }); d.read('Secret.'); const asked = !d.said.length && /only has online voices/.test(d.note.text); d.note.kids[1].onclick(); await over(d); check('an online voice only after a yes', asked && d.texts() === 'Secret.' && d.kept.online === '1');
d = device({ voices: [online, zira], kept: { online: '1' } }); d.read('Hi.'); check('and never when the device has its own', d.said[0].voice === zira);
const long = 'This is a sentence about slop, and it goes on for a while. '.repeat(20).trim(); d = device({ voices: [zira] }); check('long texts go in short pieces, and nothing gets lost', d.A.cut(long).every(t => t.length <= 181) && d.A.cut(long).join(' ') === long && d.A.cut('x'.repeat(500)).join('').length === 500); check('no emoji out loud', d.A.cut('Taco 🌮 time! 🔥').join() === 'Taco time!' && !d.A.cut('🌮').length);
d = device({ voices: [zira], error: 'synthesis-failed' }); d.read('Hi.'); await over(d); check('an error gives help', /stopped working/.test(d.note.text) && !d.A.busy());
d = device({ voices: [zira], error: 'not-allowed' }); d.read('Hi.'); await over(d); check('not allowed: press once more', /one more press/.test(d.note.text));
d = device({ voices: [zira], ms: 50 }); d.read('Old answer.'); await nap(10); d.read('New answer.'); await over(d, 2); check('something new stops the old', d.texts() === 'Old answer.|New answer.' && d.ended() === 2, d.texts());
d = device({ voices: [zira], ms: 50 }); d.read('One.', 'Two.'); d.ears.keydown({ key: 'Escape' }); await nap(120); check('Escape stops it', d.said.length === 1 && d.ended() === 1); check('so does leaving the page', !!d.ears.pagehide);
d = device({ voices: [zira], deaf: true }); d.read('One.', 'Two.'); await until(() => d.said.length === 2); check('a phone that never says it is ready goes on', d.said.length === 2, d.texts());
d = device({ voices: [zira], mute: true }); d.read('Hi.'); await until(() => /does not start/.test(d.note.text)); check('a voice that never starts gives help', /does not start/.test(d.note.text));
const frank = V('Frank', 'nl-NL'); d = device({ voices: [zira, frank] }); d.read({ text: 'Hallo.', lang: 'nl' }, 'Hi.'); await over(d); check('Dutch gets a Dutch voice', d.said[0].voice === frank && d.said[1].voice === zira);
d = device({ voices: [zira] }); d.read({ text: 'Bonjour.', lang: 'fr' }, { text: 'Encore.', lang: 'fr' }, 'Hi.'); await over(d); check('no French voice? Then it says so once, and goes on', d.texts() === "A part in French.|I'll skip that.|Hi." || d.texts() === "A part in French. I'll skip that.|Hi.", d.texts());
process.exit(failed ? 1 : 0);
