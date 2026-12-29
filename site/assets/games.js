// The arcade machine on the Games page. It plays the links "Play here" and "Shop card" from GAMES.md in a frame. Needs app.js.
// Nothing loads before somebody presses a button. In the offline file, and without this script, they stay normal links.
function arcade() {
  if (window.OFFLINE || location.protocol === 'file:') return;
  const cards = $$('.game').map(e => ({ e, name: $('h3', e).firstChild.textContent, pic: $('img', e).src, go: $('[data-game=play]', e) })), here = cards.filter(g => g.go);
  const one = not => pickOther(here, not), button = (text, main) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, className: main ? 'main-btn' : '' });
  const box = document.createElement('section'), row = document.createElement('p'), pick = button('Pick one for me', 1), full = button('Full screen'), stop = button('Stop'), own = document.createElement('a');
  box.className = 'arcade'; box.setAttribute('aria-label', 'Arcade machine'); row.className = 'row'; own.className = 'btn'; own.textContent = 'Open it on its own page';
  box.innerHTML = '<p class="neon" aria-hidden="true">Slop Arcade</p><div class="screen"></div><p class="plate" role="status"></p>'; box.append(row); row.append(pick, full, stop, own);
  $('.doc h2').before(box);
  const screen = $('.screen', box), plate = $('.plate', box); let now, from;

  // nobody plays: the machine shows off its games, one after another. With Calm it shows one and stays still
  const idle = () => {
    const img = document.createElement('img'), name = document.createElement('p'), say = document.createElement('span'); img.alt = ''; name.setAttribute('aria-hidden', true); name.append(document.createElement('b'), say); say.textContent = 'Insert nothing. It\'s free.';
    screen.className = 'screen'; screen.replaceChildren(img, name); now = one(); img.src = now.pic; img.alt = 'Screenshot of ' + now.name; $('b', name).textContent = now.name;
    plate.textContent = `${here.length} games play right here. Press Play here at one of them, or let the machine pick.`; full.hidden = stop.hidden = own.hidden = true; pick.textContent = 'Pick one for me';
    const show = setInterval(() => { if (!img.isConnected) return clearInterval(show); if (calm() || document.hidden) return; now = one(now); img.src = now.pic; img.alt = 'Screenshot of ' + now.name; $('b', name).textContent = now.name }, 2600);
  };
  // two short beeps for a coin that nobody had to insert
  const coin = () => { try { const A = new AudioContext(), t = A.currentTime; [[620, 0], [930, .09]].forEach(([f, at]) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.035, t + at); g.gain.exponentialRampToValueAtTime(.0008, t + at + .22); o.connect(g).connect(A.destination); o.start(t + at); o.stop(t + at + .24); o.onended = () => at && A.close() }) } catch {} };
  const start = a => {
    const game = cards.find(g => g.e.contains(a)), shop = a.dataset.game === 'card', f = document.createElement('iframe'); now = game; from = a;
    f.title = shop ? `${game.name}, the card from the shop` : game.name; f.allow = 'fullscreen; gamepad; autoplay'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.sandbox = 'allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads';
    f.src = a.href; f.onload = () => f.focus({ preventScroll: true });
    screen.className = 'screen ' + (shop ? 'shop' : 'on'); screen.replaceChildren(f); if (!calm()) coin();
    plate.textContent = shop ? `${game.name}: this card comes straight from the shop.` : `You're playing ${game.name}. Do the keys do nothing? Click in the screen first. Stuck in it with your keyboard? F6 takes you out.`;
    own.href = $$('.row a', game.e).find(x => !x.dataset.game)?.href || a.href; own.hidden = stop.hidden = false; full.hidden = shop; pick.textContent = 'Another game';
    box.scrollIntoView({ block: 'start' });
  };
  pick.onclick = () => start(one(now).go); full.onclick = () => screen.requestFullscreen?.(); stop.onclick = () => { idle(); from.focus() };
  $$('[data-game]').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); start(a) }));
  idle();
}
