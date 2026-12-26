// The membership card, after an idea by Ow Kewl. For its page (app.js) and for its own app (tools/card_maker.html).
// cardMaker(box) builds the form and the card in box. Needs share.js, horde.js, punkz.js and slop.js
function cardMaker(box) {
  const W = 1200, H = 750, MEDAL = '{{pic:slop-medal.webp}}', NOBODY = 'Your name', app = !document.body.dataset.page;
  // on the site a link goes to the page next door, in the app to the website
  const link = (to, words) => `<a href=${JSON.stringify((app ? SITE : '') + to)}>${words}</a>`;
  const pick = list => list[Math.floor(Math.random() * list.length)], number = () => String(2 + Math.floor(Math.random() * 9998)).padStart(4, '0');  // 0000 is Grok's, 0001 is Milscap's
  const MOTTOS = ['Slop till you drop', 'Rule 10: have fun', 'Stay sloppy', 'Real recognizes real', 'Everyone is Player One'], COLOURS = ['#b8f53d', '#ff5fd2', '#3ce2ff', '#ffd628', '#ff8a3d', '#b79bff'];
  // for Surprise me. To add one, add it to the list
  const NAMES = ['Sir Drips', 'Duchess Goo', 'Captain Crumb', 'Not Kevin', 'Barry Bubbles', 'Neon Nettie', 'Pixel Pete', 'Gloop', 'Moss', 'Professor Wobble', 'Auntie Static', 'Fizz'];
  const TITLES = ['Keeper of the Last Muffin', 'Minister of Drips', 'Head of Unfinished Songs', 'Chief of Extra Fingers', 'Inspector of Wet Paint', 'Duck Whisperer, retired', 'Ambassador to the House Horse', 'Captain of the Group Nap', 'Director of Happy Accidents', 'Taco Diplomat',
    'Regenerate Button Operator', 'Seven-Finger Pianist', 'Lead Singer, shower division', 'Doctor of Applied Nonsense', 'Collector of Odd Socks', 'Unpaid Cloud Inspector', 'Night Shift Biscuit Officer', 'Vice Slopper, senior', 'Friend of All Strangers', 'Owner of Zero Skip Buttons'];

  box.innerHTML = `<div class="cardmaker">
    <form id="member">
      <label>Name<input name="name" maxlength="28" placeholder="${NOBODY}" autocomplete="off"></label>
      <label>Title<input name="title" maxlength="44" placeholder="${TITLES[0]}" autocomplete="off"></label>
      <div><label>Number<input name="number" maxlength="10" autocomplete="off"></label><label>Colour<input type="color" name="color" value="${COLOURS[0]}"></label></div>
      <label>Motto<select name="motto" id="motto">${MOTTOS.map(m => `<option>${m}</option>`).join('')}<option value="own">My own words</option></select></label>
      <label hidden>Your own words<input name="own" maxlength="60" autocomplete="off"></label>
      <label>Picture<input type="file" id="photo" accept="image/*"></label>
      <p class="small">No picture? Then you get the ${link('slop_punkz.html', 'slopPunk')} of your name. <button type="button" data-punk hidden>Back to my slopPunk</button></p>
      <label class="tick"><input type="checkbox" name="medal" checked> <span>Wear the ${link('lore.html#the-slop-medal-by-milscap-grok-and-ow-kewl', 'slop medal')}</span> <img id="medal" width="338" height="400" alt="Gold slop medal with a taco and a duck"></label>
      <button class="main-btn primary">Save the card</button>
      <button type="button" data-share-card>Share the card</button>
      <button type="button" data-lucky>Surprise me</button>
      <p class="said" role="status"></p>
    </form>
    <canvas id="card" width="${W}" height="${H}" role="img"></canvas>
  </div>
  <div data-share-place></div>
  <h2>No picture? Let the volunteers make one</h2>
  <div data-horde></div>`;
  const at = s => box.querySelector(s), form = at('form'), has = form.elements, cv = at('canvas'), g = cv.getContext('2d'), medal = at('#medal'), place = at('[data-share-place]'), said = at('.said');
  medal.src = MEDAL; let pic = null, pour, made = '', keeper; try { keeper = localStorage.keeper } catch {}
  const read = () => { const v = Object.fromEntries(new FormData(form)); if (v.motto === 'own') v.motto = v.own; return v };
  const fit = (t, x, y, max, size, font, on = g) => { do on.font = `${size}px ${font}`; while (on.measureText(t).width > max && --size > 14); on.fillText(t, x, y) };

  const draw = () => {
    const v = read(), c = v.color;
    g.fillStyle = '#17101f'; g.fillRect(0, 0, W, H);
    // a worn card: fine scratches
    g.strokeStyle = '#ffffff12'; g.beginPath(); for (let i = 1; i < 90; i++) { const a = i * 377 % W, b = i * 211 % H; g.moveTo(a, b); g.lineTo(a + i * 53 % 90 - 45, b + i * 97 % 70 - 35) } g.stroke();
    const px = 70, py = 190, ps = 400; g.save(); g.beginPath(); g.roundRect(px, py, ps, ps, 28); g.clip(); g.fillStyle = '#2c1e3d'; g.fillRect(px, py, ps, ps);
    if (pic) { const s = Math.max(ps / pic.width, ps / pic.height), w = pic.width * s, h = pic.height * s; g.drawImage(pic, px + (ps - w) / 2, py + (ps - h) / 2, w, h) }
    else { const N = PUNKZ.N, edge = i => Math.round(i * ps / N); PUNKZ.freeFace(v.name.trim() || NOBODY).forEach((colour, i) => { if (!colour) return; const x = i % N, y = Math.floor(i / N); g.fillStyle = colour; g.fillRect(px + edge(x), py + edge(y), edge(x + 1) - edge(x), edge(y + 1) - edge(y)) }) }
    g.restore(); g.textAlign = 'left';
    const x = 530, max = W - x - 70;
    g.fillStyle = '#c3b4d3'; g.font = '28px Atkinson'; g.fillText('Official unofficial member', x, 282);
    g.fillStyle = '#f4eefb'; fit(v.name || NOBODY, x, 385, max, 66, 'Atkinson');
    g.fillStyle = c; fit(v.title || 'Your title', x, 440, max, 38, 'Atkinson');
    g.fillStyle = '#c3b4d3'; g.font = '26px Atkinson'; g.fillText('Member no.', x, 520);
    g.fillStyle = '#f4eefb'; fit(v.number || '000', x, 575, max, 50, 'Atkinson');
    g.fillStyle = '#c3b4d3'; fit(v.motto, 70, H - 45, W - 140, 30, 'Atkinson');
    if (keeper) { g.save(); g.translate(1085, 640); g.fillStyle = '#ffcf40'; g.beginPath(); for (let i = 0; i < 48; i++) { const r = i % 2 ? 62 : 74, t = i * Math.PI / 24; g.lineTo(Math.cos(t) * r, Math.sin(t) * r) } g.fill(); g.fillStyle = '#17101f'; g.textAlign = 'center'; g.font = '700 22px Atkinson'; g.fillText('KEEPER', 0, -2); g.font = '18px Atkinson'; g.fillText('of the 13th', 0, 22); g.restore() }
    if (v.medal && medal.naturalWidth) g.drawImage(medal, keeper ? 846 : 950, 478, 152, 180);
    pour ||= makeSlop(W, H, g => {
      // a thin edge along the top, a few drops (place, length, half the neck, size), and a bit on the picture
      g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 20) g.lineTo(x, 13 + Math.sin(x / 37) * 4 + Math.sin(x / 83) * 5); g.lineTo(W, 0); g.fill();
      for (const [x, y, n, r] of [[34, 112, 5, 10], [92, 268, 6, 13], [150, 62, 4, 9], [322, 54, 4, 8], [446, 244, 5, 11], [690, 60, 4, 9], [868, 84, 5, 10], [1030, 48, 4, 8], [1146, 214, 6, 12], [1184, 104, 4, 9]]) {
        g.beginPath(); g.moveTo(x - n * 4, 0); g.lineTo(x - n * 4, 9); g.quadraticCurveTo(x - n, 16, x - n, 44); g.lineTo(x - n * .7, y - r); g.lineTo(x + n * .7, y - r); g.lineTo(x + n, 44); g.quadraticCurveTo(x + n, 16, x + n * 4, 9); g.lineTo(x + n * 4, 0); g.fill();
        g.beginPath(); g.ellipse(x, y - r, r, r * 1.35, 0, 0, 7); g.fill();
      }
      g.beginPath(); g.roundRect(384, 582, 92, 14, 7); g.fill(); for (const [x, y, r] of [[408, 622, 8], [456, 640, 10]]) { g.fillRect(x - 4, 588, 8, y - 596); g.beginPath(); g.ellipse(x, y - r, r, r * 1.3, 0, 0, 7); g.fill() }
    }, g => fit('Fellowship of the Slop', x, 235, max, 62, 'Wet', g));
    pour(g, c);
    cv.setAttribute('aria-label', `Membership card of ${v.name || 'nobody yet'}: ${v.title || 'no title yet'}, number ${v.number || '000'}, with${v.medal ? '' : 'out'} a slop medal`);
    at('[data-punk]').hidden = !pic; has.own.parentNode.hidden = has.motto.value !== 'own';
    said.textContent = +v.number === 10 && v.motto.endsWith('Player One') ? '🎮 The card winks at you. Fourth word: everyone is Player … what?' : '';
  };
  const change = () => { draw(); place.replaceChildren() }, picture = async file => { pic = file ? await createImageBitmap(file).catch(() => null) : null; change() };

  form.oninput = e => { if (e.target.id !== 'photo') change() };
  has.medal.onchange = () => { said.textContent ||= has.medal.checked ? 'Shiny.' : 'No medal. Very brave.' };
  at('#photo').onchange = e => picture(e.target.files[0]);
  at('[data-punk]').onclick = () => { at('#photo').value = ''; picture() };
  at('[data-lucky]').onclick = () => {
    if (!has.name.value.trim() || has.name.value === made) has.name.value = made = pick(NAMES);
    has.title.value = pick(TITLES); has.number.value = number(); has.motto.value = pick(MOTTOS); has.color.value = pick(COLOURS); change();
  };
  form.onsubmit = e => {
    e.preventDefault();
    cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'fellowship-card.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); said.textContent ||= 'Saved. Nobody will ever check it.' });
  };
  const url = SITE + (app ? 'card_maker.html' : 'membership-card.html');
  shareButton(at('[data-share-card]'), place, async () => {
    const v = read();
    return { kind: 'member', it: `${v.title.trim() || 'Official unofficial member'}, no. ${v.number.trim() || '000'}`, url, file: await asPng(await new Promise(r => cv.toBlob(r)), 'fellowship-card') };
  });
  pictureMaker(at('[data-horde]'), { url, ask: 'A purple raccoon in a neon hoodie', style: 'Character portrait, face and shoulders, one subject, bold colours, neon light', use: picture });
  has.color.value = getComputedStyle(document.documentElement).getPropertyValue('--goo').trim() || COLOURS[0]; has.number.value = number();
  draw(); Promise.all([document.fonts.load('60px Wet'), document.fonts.load('30px Atkinson'), medal.decode()].map(p => p.catch(() => {}))).then(() => { pour = null; draw() });
}
