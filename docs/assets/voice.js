// Reads out loud, for the whole site: a page (easy.js), and every answer of the talking Site (talk.js). No other script needed.
// Only with a voice of the device itself, so no text is sent anywhere. Are there only online voices? Then the visitor decides first.
// ALOUD.read(next, { note, end, state })   next: gives the next piece { text, lang }, or nothing. note: an element for what goes wrong. Call it right from a tap, or an iPhone stays silent
const ALOUD = (() => {
  const engine = () => window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
  const kept = k => { try { return localStorage[k] || '' } catch { return '' } }, keep = (k, v) => { try { localStorage[k] = v } catch {} };
  // Macs and iPhones bring joke voices, and robots of long ago. They stand first in the list
  const JOKE = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|junior|kathy|organ|pipe organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
  const tag = l => String(l || '').replace('_', '-').toLowerCase(), short = l => tag(l).split('-')[0];
  const all = lang => (engine()?.getVoices() || []).filter(v => short(v.lang) === short(lang) && !JOKE.test(v.name)), local = lang => all(lang).filter(v => v.localService !== false);
  const usable = lang => { const own = local(lang); return own.length || !kept('online') ? own : all(lang) };
  const pick = lang => {
    const list = usable(lang), mine = (navigator.languages || []).map(tag).filter(l => short(l) === short(lang));
    return list.find(v => v.voiceURI === kept('voice')) || list.find(v => v.default) || mine.map(l => list.find(v => tag(v.lang) === l)).find(Boolean) || list.find(v => /-(us|nl|de|fr|es)$/.test(tag(v.lang))) || list[0];
  };
  const phone = () => /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  // sentences where possible: some browsers stop in the middle of a long piece. And nobody wants to hear "fire emoji"
  const cut = text => text.replace(/[\p{Extended_Pictographic}\u{1f1e6}-\u{1f1ff}\u{1f3fb}-\u{1f3ff}\ufe0f\u200d]/gu, ' ').replace(/\s+/g, ' ').trim().match(/.{1,180}[.!?…](?=\s|$)|.{1,180}(?=\s|$)|.{1,180}/g)?.map(s => s.trim()).filter(s => /[\p{L}\p{N}]/u.test(s)) || [];
  const NAMES = { nl: 'Dutch', de: 'German', fr: 'French', es: 'Spanish' };
  const HELP = [
    [/iPhone|iPad|iPod/, 'On an iPhone or iPad: Settings, Accessibility, Read & Speak (or Spoken Content), Speak Screen. Then swipe down with two fingers from the top.'],
    [/Android/, 'On Android: Settings, Accessibility, Select to Speak. Or open this page in Chrome.'],
    [/CrOS/, 'On a Chromebook: Settings, Accessibility, Text-to-Speech, Select-to-speak. Then mark some text and press Search + S.'],
    [/Edg\//, 'In Edge: press Ctrl + Shift + U (on a Mac: Command + Shift + U).'],
    [/Windows/, 'On Windows: open this page in Edge and press Ctrl + Shift + U.'],
    [/Mac/, 'On a Mac: System Settings, Accessibility, Read & Speak, Speak selection. Then press Option + Esc.'],
    [/./, 'In Firefox: open Reader View with the icon in the address bar, and choose Read aloud.']
  ];
  const help = () => (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 ? HELP[0] : HELP.find(([on]) => on.test(navigator.userAgent)) || HELP.at(-1))[1];
  const link = () => { const a = document.createElement('a'); a.href = (document.body.dataset.page ? '' : 'https://pacslim.github.io/fellowship-of-the-slop-toolkit/') + 'access.html#read-aloud'; a.textContent = 'Every device'; return a };

  let run = 0, job = null, line = null, watch;   // line stays here, or an iPhone forgets it halfway
  const quiet = () => { clearInterval(watch); run++; const e = engine(); if (e && (e.speaking || e.pending || e.paused)) e.cancel(); if (e?.paused) e.resume() };
  const stop = () => { if (!job) return; const was = job; job = null; quiet(); was.end?.() };
  const fail = (why = 'This browser has no voice for us.') => { const note = job?.note; stop(); if (!note) return; note.closest?.('dialog:not([open])')?.showModal(); note.replaceChildren(why + ' Your device can read by itself. ' + help() + ' ', link()) };
  const next = () => {
    if (!job || job.paused) return;
    if (!job.parts.length) {
      const piece = job.next(); if (!piece) return stop();
      const lang = piece.lang || 'en', strange = short(lang) !== 'en' && !usable(lang).length;   // another language, and nobody here speaks it
      job.lang = strange ? 'en' : lang; job.parts = strange ? job.skipped === lang ? [] : [`A part in ${NAMES[short(lang)] || 'another language'}. I'll skip that.`] : cut(piece.text); job.skipped = strange ? lang : '';
      if (!job.parts.length) return next();
    }
    const mine = ++run, voice = pick(job.lang); line = new SpeechSynthesisUtterance(job.parts[0]);
    if (voice) line.voice = voice; line.lang = voice ? voice.lang.replace('_', '-') : job.lang === 'en' ? 'en-US' : job.lang; line.rate = +kept('speed') || 1;
    let begun = false, still = 0; const done = () => { if (mine !== run || !job) return; clearInterval(watch); job.parts.shift(); next() };
    line.onstart = () => { begun = true }; line.onend = done;
    line.onerror = e => { if (mine !== run || !job) return; if (e.error === 'interrupted' || e.error === 'canceled') return stop(); fail(e.error === 'not-allowed' ? 'Your browser wants one more press on the button first.' : 'The voice stopped working.') };
    // some phones never say that a piece is over, and some browsers never start
    clearInterval(watch); watch = setInterval(() => { const e = engine(); if (e.speaking || e.pending) { still = 0; if (e.speaking) begun = true; return } if (++still > (begun ? 2 : 11)) begun ? done() : fail('The voice does not start.') }, 700);
    engine().speak(line);
  };
  const begin = () => { window.hushSounds?.(); job.state?.('reading'); next() };
  const read = (more, { note, end, state } = {}) => {
    stop(); note?.replaceChildren(); job = { next: more, note, end, state, parts: [], lang: 'en' }; const mine = job;
    if (!engine()) return fail();
    const go = late => {
      if (job !== mine) return;
      if (usable('en').length || phone() && !all('en').length) return begin();   // a phone may hide its voices until it speaks
      if (!all('en').length) return late ? fail() : wait();
      // only online voices: ask, once
      job = null; end?.(); if (!note) return;
      const yes = document.createElement('button'); yes.type = 'button'; yes.textContent = 'Use an online voice';
      yes.onclick = () => { keep('online', '1'); note.replaceChildren(); job = mine; state?.('reading'); begin() };
      note.replaceChildren('This browser only has online voices. They send the text to their maker, such as Microsoft or Google. ', yes, ' Rather not? ' + help() + ' ', link());
    };
    // some browsers load their voices late
    const wait = () => { let once = () => { once = () => {}; go(true) }; engine().addEventListener?.('voiceschanged', () => setTimeout(() => once(), 60), { once: true }); setTimeout(() => once(), 1500) };
    go(false);
  };
  // our own pause: on Android the real one never goes on again
  const pause = () => { if (!job) return false; job.paused = !job.paused; if (job.paused) quiet(); else { window.hushSounds?.(); next() } return job.paused };
  // an iPhone only speaks later on if it was allowed to once, from a tap
  const unlock = () => { const e = engine(); if (!e || job || e.speaking) return; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; e.speak(u) };
  if (typeof document !== 'undefined') { addEventListener('keydown', e => { if (e.key === 'Escape') stop() }); addEventListener('pagehide', stop) }
  return { read, pause, stop, unlock, pick, usable, cut, help, kept, keep, busy: () => !!job };
})();
