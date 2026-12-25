// The countdown on the home page. It looks like the end of the world. It is New Year.
// In December it counts down to midnight where the visitor lives. After that a crate falls in, with a button for fireworks. It repeats itself every year
const DOOM = ['Scientists stopped answering the phone.', 'Do not panic. Panic is at 23:59.', 'The ducks already left. They took the good chairs.', 'Nobody knows what happens at zero. We do. We are not telling.', 'This is not a drill. We lost the drill.',
  'Kevin has been told not to touch it. Kevin touched it.', 'The muffins are in the shelter. The shelter is an oven.', 'Experts advise socks.', 'We asked an AI what is coming. It said "Great question!"', 'It cannot be stopped. We tried unplugging it. That was the toaster.'];
const BOOMS = ['Slop.', 'That one was a muffin.', 'Quack. Sorry, boom.', 'Your eyebrows looked fine before, too.', 'The neighbours gave it a 6.', 'Kevin made that one. It had eight legs.', 'Totally safe. Mostly.', 'Somebody on the moon said thanks.', 'We are out of rockets. No, wait. Found more.', 'The taco is glowing. That is normal.'];
// the next New Year while it is December, otherwise nothing: then the crate is there
function doomsday(now) { return now.getMonth() === 11 ? new Date(now.getFullYear() + 1, 0, 1) : null }
function doomParts(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')) }

function doom(box, still) {
  const medal = box.querySelector('img'), any = l => l[Math.floor(Math.random() * l.length)], test = /[?&]boom\b/.test(location.search), at = test ? null : doomsday(new Date());
  if (!at) return crate();
  const name = at.getFullYear(), day = `1 January ${name}`;
  box.innerHTML = `<div class="siren" aria-hidden="true"></div><h2>IT IS COMING</h2>
  <div class="clock" aria-hidden="true">${['days', 'hours', 'minutes', 'seconds'].map(w => `<span><b>00</b>${w}</span>`).join('')}</div>
  <p class="only-heard">A very serious clock counts down to ${day}, at midnight where you are.</p>
  <p class="rumour"></p><details><summary>Should I be worried?</summary><p>No. It is New Year. But come back at zero: something falls out of the sky, and it has a button.</p></details><div class="siren" aria-hidden="true"></div>`;
  const cells = [...box.querySelectorAll('b')], rumour = box.querySelector('.rumour'); let n = 0; rumour.textContent = any(DOOM);
  const tick = () => {
    if (!box.isConnected) return clearInterval(beat);
    const left = at - Date.now(); if (left <= 0) { clearInterval(beat); return crate(true) }
    doomParts(left).forEach((t, i) => { if (cells[i].textContent !== t) cells[i].textContent = t }); box.classList.toggle('soon', left < 36e5);
    if (++n % 9 === 0 && !still()) rumour.textContent = any(DOOM.filter(l => l !== rumour.textContent));
  }, beat = setInterval(tick, 1000); tick();

  function crate(falls) {
    const now = new Date(), year = at ? at.getFullYear() : now.getFullYear() + (now.getMonth() === 11); let shots = 0; box.classList.add('open'); box.classList.remove('soon');
    box.innerHTML = `<h2>${falls ? `It was New Year. Happy ${year}!` : `It came. Happy New Year ${year}!`}</h2>
    <div class="yard"><canvas aria-hidden="true"></canvas>
    <div class="crate${falls && !still() ? ' falls' : ''}"><button class="push" data-boom><span>PUSH</span></button><div class="wood"><i>WSFM FIREWORKS · 1 PC</i><b>HAPPY<br>NEW YEAR<em>${year}</em></b><small>To celebrate ${year}. Probably safe.</small>
    <svg viewBox="0 0 100 90" role="img" aria-label="Warning sign with a nuclear taco"><path d="M50 5 95 85H5Z" fill="#ffd400" stroke="#1a1206" stroke-width="7" stroke-linejoin="round"/><path d="M27 70a23 23 0 0 1 46 0Z" fill="#e8912d" stroke="#1a1206" stroke-width="4" stroke-linejoin="round"/><path d="M31 54q5-9 10-4 4-8 9-3 5-6 9 2 7-3 10 6" fill="none" stroke="#3f8f1f" stroke-width="5" stroke-linecap="round"/><g fill="#1a1206"><circle cx="50" cy="62" r="2.4"/><path d="m50 62 3.5-6h-7ZM50 62l-7 .2 3.5 6ZM50 62l7 .2-3.5 6Z"/></g></svg>
</div></div></div>
    <p class="rumour" role="status">Go on. Everybody else did.</p><p class="small">The fireworks are made of slop. No ducks were hurt.</p>`;
    medal.hidden = false; box.querySelector('.wood').append(medal);   // from the page, so the one-file version has it too
    const say = box.querySelector('.rumour'), show = fireworks(box.querySelector('canvas'), still);
    box.querySelector('[data-boom]').onclick = () => { show(); say.textContent = `${++shots === 1 ? 'You launched one' : shots + ' launched'}. ${any(BOOMS)}` };
    if (falls && !still()) setTimeout(show, 1400);
  }
}

// rockets that burst into slop. One canvas, only awake while something flies. No flashes, only bits
function fireworks(cv, still) {
  const g = cv.getContext('2d'), BITS = ['🧁', '🦆', '🌮', '🧦', '🍩', '🍌', '👁️', '🐴', '🍞'], INK = ['#b8f53d', '#ff5fd2', '#5fe3ff', '#ffd400', '#ff8a3d']; let fly = [], going = false, w = 0, h = 0;
  const size = () => { const r = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); g.textAlign = g.textBaseline = 'center'; g.textBaseline = 'middle' };
  const burst = (x, y) => {
    const bit = BITS[Math.floor(Math.random() * BITS.length)], ink = INK[Math.floor(Math.random() * INK.length)], n = 34;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = (i % 2 ? 2.3 : 3.6) * (.85 + Math.random() * .3); fly.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v, life: 1, ink, bit: i % 4 === 0 && bit, r: 3 + Math.random() * 4 }) }
  };
  const draw = p => {
    g.globalAlpha = Math.min(1, p.life * 1.6);
    if (p.bit) { g.font = '22px sans-serif'; g.fillStyle = '#fff'; g.fillText(p.bit, p.x, p.y) }
    else { g.fillStyle = p.ink; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.fillRect(p.x - p.r * .3, p.y, p.r * .6, p.r * (1 + 3 * (1 - p.life))) }   // slop drips
    g.globalAlpha = 1;
  };
  const step = () => {
    if (!cv.isConnected || still()) { going = false; return } g.clearRect(0, 0, w, h);
    for (const p of [...fly]) {
      if (p.fuse !== undefined) { p.y += p.v; p.x += p.u; p.v += .07; if (p.v > -1.2) { p.life = 0; burst(p.x, p.y) } g.fillStyle = '#ffd400'; g.fillRect(p.x - 2, p.y, 4, 14); continue }
      p.x += p.u; p.y += p.v; p.u *= .985; p.v = p.v * .985 + .045; p.life -= .011; if (p.life > 0) draw(p);
    }
    fly = fly.filter(p => p.life > 0).slice(-600); going = fly.length > 0; going ? requestAnimationFrame(step) : g.clearRect(0, 0, w, h);
  };
  return () => {
    if (cv.clientWidth !== w) size();
    const x = w * (.18 + Math.random() * .64);
    if (still()) { fly = []; burst(x, h * .32); g.clearRect(0, 0, w, h); fly.forEach(p => { p.x += p.u * 24; p.y += p.v * 24; draw(p) }); fly = []; return }   // calm: one picture, nothing moves
    fly.push({ x: w / 2, y: h - 270, u: (x - w / 2) / 65, v: -Math.sqrt(2 * .07 * h * (.24 + Math.random() * .16)) - 1, life: 1, fuse: 1 }); if (!going) { going = true; requestAnimationFrame(step) }
  };
}
