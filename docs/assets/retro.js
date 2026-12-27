// Two tiny switches at the bottom of every page, both off until somebody presses them:
// ♪ old game sounds with the tunes of our STV cartoons, and Kevin, a desktop helper from 1997 who helps nobody.
{
  // three tunes, note for note from the films: [tempo, chords of four bars, tune of two bars]
  const TUNES = [
    [116, [[48, 64, 67, 71], [45, 60, 64, 67], [50, 60, 65, 69], [43, 59, 65, 71]], [79, 0, 0, 76, 0, 0, 79, 0, 81, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 74, 0, 0, 76, 0, 71, 0, 0, 0, 74, 0, 0, 0]], // What the F did I just watch
    [124, [[50, 66, 69, 73], [47, 62, 66, 71], [52, 67, 71, 74], [45, 61, 67, 71]], [78, 0, 81, 0, 0, 78, 0, 74, 76, 0, 0, 74, 71, 0, 0, 0, 79, 0, 83, 0, 0, 79, 0, 76, 73, 0, 74, 0, 76, 0, 0, 0]], // Dear Site
    [104, [[40, 62, 67, 71], [40, 62, 67, 71], [40, 62, 67, 71], [45, 60, 64, 67]], [0, 0, 76, 0, 79, 76, 0, 74, 0, 0, 71, 0, 74, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], // Slopcore Academy
  ];
  const line = $('[data-retro]'), hz = n => 440 * 2 ** ((n - 69) / 12);
  let A, out, timer, step = 0, next = 0, tune = TUNES[Math.floor(Math.random() * TUNES.length)];
  const on = () => stored('retro') === '1';
  const note = (n, at, long, loud, type = 'square', to) => {
    const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(hz(n), at);
    if (to) o.frequency.exponentialRampToValueAtTime(hz(to), at + long);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + .005); g.gain.exponentialRampToValueAtTime(.0001, at + long);
    o.connect(g).connect(out); o.start(at); o.stop(at + long + .02);
  };
  const play = () => { // plans a little ahead, so the beat stays steady
    const [bpm, chords, song] = tune, e = 15 / bpm;
    for (; next < A.currentTime + .3; next += e, step++) {
      const q = step % 16, c = chords[(step >> 4) % 4], n = song[step % 32];
      if (q === 0 || q === 6 || q === 10) note(c[0] - (q === 6 ? 0 : 12) + 12, next, .22, .1, 'triangle');
      if (q === 4 || q === 12) c.slice(1).forEach(x => note(x, next, .1, .008));
      if (n) note(n, next, .2, .022);
      if (step % 256 === 255) tune = TUNES[(TUNES.indexOf(tune) + 1) % TUNES.length];
    }
  };
  const start = async () => {
    if (!window.AudioContext) return;
    if (!A) { A = new AudioContext(); out = A.createGain(); out.gain.value = .5; out.connect(A.destination) }
    await A.resume(); if (!on() || timer || A.state !== 'running') return;
    next = A.currentTime + .05; timer = setInterval(play, 100);
  };
  const stop = () => { clearInterval(timer); timer = 0; A?.suspend() };
  window.hushSounds = stop; // the voice that reads out loud goes first
  const FX = {
    pop: t => note(76, t, .08, .05, 'square', 88), blip: t => note(84, t, .05, .035),
    on: t => [72, 76, 79, 84].forEach((n, i) => note(n, t + i * .06, .14, .05)), off: t => [79, 72, 64].forEach((n, i) => note(n, t + i * .07, .14, .05)),
    boing: t => note(50, t, .3, .07, 'square', 68), fall: t => note(86, t, .5, .04, 'square', 50),
  };
  const fx = k => { if (on() && A?.state === 'running') FX[k](A.currentTime) };

  // Kevin. Real tips, given by the wrong person
  const TIPS = [
    ["Hi! I'm Kevin. It looks like you're reading.", 'Do you want to stop?', 'index.html', 'No, show me the free kit'],
    ["It looks like you're making a character.", "I once made one. It left.", 'tavern_card_maker.html', 'Open the card maker'],
    ["You have 1 new idea.", "I closed it for you. You're welcome.", 'slop_machine.html', 'Get a new one'],
    ["I organised your desktop.", "Everything is in the folder New Folder (47).", 'surf.html#nostalgia', 'Show me old stuff'],
    ["It looks like you're lost.", 'Me too. Shall we be lost together?', 'which-tool.html', 'Which tool do I need?'],
    ["Your computer is running slow.", 'I told it to enjoy the view.', 'games.html', 'Play a game, then'],
    ["Did you know? There are ten rules here.", 'I read one of them. It was number ten.', 'rules.html', 'Read the others'],
    ["It looks like you're doing well.", "I don't have a tip for that.", 'fellowz.html', 'Meet the fellowz'],
    ["Do you want to save your work?", "Too late, I'm just curious.", 'guides.html', 'Learn something'],
    ["You haven't clicked on me for a while.", "I noticed.", 'https://www.youtube.com/playlist?list=PLMB0vH-w61LQ', 'Watch me on STV'],
  ];
  let pal, seen = [];
  const helper = show => {
    if (!show) { pal?.remove(); pal = null; return }
    if (!seen.length) seen = TIPS.map((_, i) => i).sort(() => Math.random() - .5);
    const [a, b, to, go] = TIPS[seen.pop()];
    if (!pal) {
      pal = document.createElement('aside'); pal.id = 'pal'; pal.setAttribute('aria-label', 'Kevin, a joke helper');
      pal.innerHTML = '<div role="status"><p><b></b></p><p></p></div><p class="row"><a class="btn"></a><button data-more>Another tip</button><button data-bye>Go away</button></p><img src="images/face-kevin.png" width="64" height="64" alt="">';
      $('[data-more]', pal).onclick = () => { helper(true); fx('boing') };
      $('[data-bye]', pal).onclick = () => { fx('fall'); flip('helper'); $('[data-helper]').focus() };
      pal.onkeydown = e => { if (e.key === 'Escape') $('[data-bye]', pal).click() };
      document.body.append(pal);
    }
    $('b', pal).textContent = a; $$('p', pal)[1].textContent = b; const l = $('a', pal); l.href = to; l.textContent = go;
  };

  const show = () => { for (const [k, b] of [['retro', '[data-sound]'], ['helper', '[data-helper]']]) $(b, line).setAttribute('aria-pressed', stored(k) === '1') };
  const flip = k => { store(k, stored(k) === '1' ? '' : '1'); show(); if (k === 'helper') helper(stored(k) === '1') };
  if (line) {
    if (!window.AudioContext) $('[data-sound]', line).hidden = true;
    $('[data-sound]', line).onclick = async () => { if (on()) { fx('off'); store('retro', ''); show(); setTimeout(() => on() || stop(), 350) } else { flip('retro'); await start(); fx('on') } };
    $('[data-helper]', line).onclick = () => { flip('helper'); fx(stored('helper') === '1' ? 'boing' : 'fall') };
    show(); if (stored('helper') === '1') helper(true);
    // a browser only lets a page make sound after a press, so on the next page it waits for one
    document.addEventListener('click', e => {
      if (!on() || e.target.closest('[data-sound],#pal,[data-helper],[data-aloud]')) return;
      if (!timer && !window.speechSynthesis?.speaking) start();
      const b = e.target.closest('button,summary,select,input[type=checkbox]'); b ? fx('pop') : e.target.closest('a') && fx('blip');
    }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (on() && A) start() });
  }
}
