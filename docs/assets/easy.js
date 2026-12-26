// Slop themes and easy access. Needs app.js and fun.js.
// Every choice is a data attribute on <html>, kept on this device. The script in frame.html puts them back before the page shows, style.css does the rest.
const easy = $('#easy'), heard = $('#heard');
const choose = (k, v) => { if (v) root.dataset[k] = v; else delete root.dataset[k]; store(k, v || '') };

// dark or light, and the button that shuffles: each of the six looks once, then it starts over
const LOOKS = { green: 'Original green', gold: 'Black and gold', neon: 'Neon purple and pink' };
const theme = $('#theme'), isLight = () => root.dataset.theme === 'light', worn = [];
const label = () => { const next = isLight() ? 'Dark' : 'Light'; $('span', theme).textContent = next; theme.setAttribute('aria-label', `${next} colours`) };
theme.onclick = () => { choose('theme', isLight() ? 'dark' : 'light'); label() };
$('#shuffle').onclick = () => {
  const here = `${root.dataset.color || 'green'} ${isLight() ? 'light' : 'dark'}`;
  const { page: look, again } = nextPage(Object.keys(LOOKS).flatMap(c => [`${c} dark`, `${c} light`]), worn, here), [color, light] = look.split(' ');
  if (again) worn.length = 0;
  worn.push(here, look); choose('color', color === 'green' ? '' : color); choose('theme', light); label();
  heard.textContent = `${LOOKS[color]}, ${light}`;
};
label();

// the easy access box
const picks = $$('[data-easy]', easy), sync = () => picks.forEach(p => { const v = root.dataset[p.dataset.easy] || ''; if (p.type === 'checkbox') p.checked = !!v; else p.value = v });
const calmed = () => { if (root.dataset.calm) dispatchEvent(new Event('calm')) };
$('#easy-open').onclick = () => { sync(); voices(); easy.showModal() };
easy.onclick = e => { if (e.target === easy || e.target.closest('a')) easy.close() };
easy.oninput = e => { const p = e.target; choose(p.dataset.easy, p.type === 'checkbox' ? p.checked && '1' : p.value); calmed() };
$('[data-easy-off]').onclick = () => { picks.forEach(p => choose(p.dataset.easy, '')); sync(); heard.textContent = 'Everything is back to normal' };

// the reading window follows the mouse and the Tab key. On a touch screen it stays in the middle and the page moves
const lookAt = y => root.style.setProperty('--at', y + 'px'), middle = e => { const r = e.getBoundingClientRect(); lookAt(r.top + r.height / 2) };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lookAt(e.clientY) }, { passive: true });
addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) middle(e.target) });

// Reads the page out loud from where you are. Only with a voice of the device itself, so no text is sent anywhere
const aloud = $('#aloud'), voices = () => (window.speechSynthesis?.getVoices() || []).filter(v => v.lang.startsWith('en') && v.localService);
let queue = [], said = [], turn = 0;
const toRead = e => {
  const c = e.cloneNode(true); $$('button, .here, [aria-hidden]', c).forEach(x => x.remove()); $$('td, th', c).forEach(x => x.append('. '));
  return c.textContent.replace(/\s+/g, ' ').trim();
};
const hush = () => { turn++; queue = []; $('.reading')?.classList.remove('reading'); aloud.hidden = true; window.speechSynthesis?.cancel() };
const readOn = () => {
  $('.reading')?.classList.remove('reading');
  const e = queue.shift(), mine = turn; if (!e?.isConnected) return hush();
  const text = toRead(e); if (!text) return readOn();
  e.classList.add('reading'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); middle(e);
  // short pieces: some browsers stop in the middle of a long one
  said = text.match(/.{1,200}(?=\s|$)/g).map(t => Object.assign(new SpeechSynthesisUtterance(t), { voice: voices()[0], lang: 'en' }));
  said.at(-1).onend = () => { if (mine === turn) readOn() };
  said.forEach(u => speechSynthesis.speak(u));
};
$('[data-aloud]').onclick = async () => {
  // some browsers load their voices late
  if (!voices().length) await new Promise(r => { window.speechSynthesis?.addEventListener('voiceschanged', r, { once: true }); setTimeout(r, 1000) });
  if (!voices().length) return heard.textContent = $('.said', easy).textContent = 'This browser has no English voice of its own. Edge, Chrome and Safari usually have one.';
  easy.close(); hush();
  const parts = $$('h1, h2, h3, p, li, tr, pre, blockquote', $('#main')).filter(e => !e.parentElement.closest('li, tr, pre, blockquote, .light') && e.checkVisibility?.() !== false);
  const first = parts.findIndex(e => e.getBoundingClientRect().bottom > 90);
  queue = parts.slice(Math.max(0, first)); aloud.hidden = false; $('[data-pause]').textContent = 'Pause'; $('[data-pause]').focus(); readOn();
};
$('[data-pause]').onclick = e => { const go = speechSynthesis.paused; go ? speechSynthesis.resume() : speechSynthesis.pause(); e.target.textContent = go ? 'Pause' : 'Go on' };
$('[data-hush]').onclick = () => { hush(); $('#easy-open').focus() };
addEventListener('pagehide', hush);
