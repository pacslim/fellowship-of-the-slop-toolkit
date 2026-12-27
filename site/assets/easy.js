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
$('#easy-open').onclick = () => { sync(); saidEasy.textContent = ''; voiceList(); easy.showModal() };
easy.onclick = e => { if (e.target === easy || e.target.closest('a')) easy.close() };
easy.oninput = e => { const p = e.target; if (!p.dataset.easy) return; choose(p.dataset.easy, p.type === 'checkbox' ? p.checked && '1' : p.value); calmed() };
$('[data-easy-off]').onclick = () => { picks.forEach(p => choose(p.dataset.easy, '')); sync(); ['voice', 'speed', 'online'].forEach(k => ALOUD.keep(k, '')); voiceList(); heard.textContent = 'Everything is back to normal' };

// the reading window follows the mouse and the Tab key. On a touch screen it stays in the middle and the page moves
const lookAt = y => root.style.setProperty('--at', y + 'px'), middle = e => { const r = e.getBoundingClientRect(); lookAt(r.top + r.height / 2) };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lookAt(e.clientY) }, { passive: true });
addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) middle(e.target) });

// Reads the page out loud from where you are. voice.js does the talking
const aloud = $('#aloud'), pauseIt = $('[data-pause]'), saidEasy = $('.said', easy), voicePick = $('[data-voice]'), speedPick = $('[data-speed]');
const toRead = e => {
  const c = e.cloneNode(true); $$('button, .here, .note, script, style, [hidden], [aria-hidden=true], [role=doc-backlink]', c).forEach(x => x.remove()); $$('td, th, p, br', c).forEach(x => x.append('. ')); $$('br', c).forEach(x => x.replaceWith('. '));
  return c.textContent.replace(/\s+/g, ' ').replace(/([.!?:;,…]["”’)]*)(?: ?\.)+(?=\s|$)/g, '$1').trim();
};
const unmark = () => $('.reading')?.classList.remove('reading');
$('[data-aloud]').onclick = () => {
  const parts = $$('h1, h2, h3, h4, p, li, tr, pre, summary, blockquote', $('#main')).filter(e => !e.parentElement.closest('li, tr, pre, blockquote, .light, .taped, [aria-hidden=true]') && !e.matches('.posts, .edit') && e.checkVisibility?.({ visibilityProperty: true }) !== false);
  const first = parts.findIndex(e => e.getBoundingClientRect().bottom > 90), queue = parts.slice(Math.max(0, first));
  ALOUD.read(() => {
    unmark(); const e = queue.shift(); if (!e?.isConnected) return;
    const text = toRead(e); if (!text) return { text };
    e.classList.add('reading'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); middle(e);
    return { text, lang: e.closest('[lang]').lang };
  }, {
    note: saidEasy, state: () => { easy.close(); aloud.hidden = false; pauseIt.textContent = 'Pause'; pauseIt.focus({ preventScroll: true }) },
    end: () => { const here = aloud.contains(document.activeElement); unmark(); aloud.hidden = true; if (here) $('#easy-open').focus({ preventScroll: true }) }
  });
};
pauseIt.onclick = () => { pauseIt.textContent = ALOUD.pause() ? 'Go on' : 'Pause' };
$('[data-hush]').onclick = ALOUD.stop;
addEventListener('newpage', ALOUD.stop);
// which voice, and how fast. Only voices of this device, or online ones for whoever said yes
function voiceList() {
  const had = ALOUD.kept('voice'); voicePick.replaceChildren(new Option("The device's own choice", ''), ...ALOUD.usable('en').map(v => new Option(v.name.replace(/^Microsoft | - English.*$/g, '') + (v.localService === false ? ' (online)' : ''), v.voiceURI)));
  voicePick.value = had; if (voicePick.selectedIndex < 0) voicePick.value = ''; speedPick.value = ALOUD.kept('speed');
}
window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (easy.open) voiceList() });
voicePick.onchange = () => ALOUD.keep('voice', voicePick.value); speedPick.onchange = () => ALOUD.keep('speed', speedPick.value);
