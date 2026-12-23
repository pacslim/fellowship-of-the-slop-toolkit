const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

// menu and colours
const menu = $('#menu'), burger = $('.burger');
burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('open'));
const theme = $('#theme'), isLight = () => root.dataset.theme === 'light';
const label = () => theme.textContent = isLight() ? 'Dark' : 'Light';
theme.onclick = () => { root.dataset.theme = isLight() ? 'dark' : 'light'; try { localStorage.theme = root.dataset.theme } catch {} label() };
label();

// copy buttons
async function copy(text, btn) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied' }
  catch {
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select();
    btn.textContent = document.execCommand('copy') ? 'Copied' : 'Select and copy by hand'; t.remove();
  }
  setTimeout(() => btn.textContent = old, 1500);
}
$$('.doc pre').forEach(p => {
  const b = document.createElement('button'), text = $('code', p).textContent;
  b.textContent = 'Copy'; b.onclick = () => copy(text, b); p.append(b);
});
$$('.doc h2[id], .doc h3[id]').forEach(h => {
  const a = document.createElement('a'); a.href = '#' + h.id; a.className = 'here'; a.textContent = '#';
  a.setAttribute('aria-label', 'Link to ' + h.textContent); h.append(a);
});

// search
const box = $('#search'), q = $('#q'), hits = $('#hits');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const names = { index: 'Home', 'which-tool': 'Which tool?', contributing: 'Join in' };
function search() {
  const words = norm(q.value).split(/\s+/).filter(Boolean); hits.replaceChildren();
  if (!words.length) return;
  const seen = new Set(), found = window.INDEX.map(([page, a, title, text]) => {
    const t = norm(title), x = norm(text);
    if (!words.every(w => t.includes(w) || x.includes(w))) return null;
    return { page, a, title, text, score: words.reduce((n, w) => n + (t.startsWith(w) ? 5 : t.includes(w) ? 3 : 1), 0) };
  }).filter(r => r && !seen.has(r.page + r.a + r.title) && seen.add(r.page + r.a + r.title)).sort((a, b) => b.score - a.score).slice(0, 20);
  for (const r of found) {
    const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small');
    a.href = r.page + '.html' + (r.a ? '#' + r.a : ''); a.textContent = r.title;
    s.textContent = (names[r.page] || r.page[0].toUpperCase() + r.page.slice(1).replace(/[-_]/g, ' ')) + (r.text ? ': ' + r.text : '');
    a.onclick = () => box.close(); a.append(s); li.append(a); hits.append(li);
  }
  if (!found.length) { const p = document.createElement('p'); p.textContent = 'Nothing found. Try one shorter word.'; hits.append(p) }
}
const openSearch = () => { box.showModal(); q.select() };
$('#find').onclick = openSearch; q.oninput = search;
q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#hits a')?.click() } };
addEventListener('keydown', e => { if (e.key === '/' && !box.open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch() } });
$$('[data-search]').forEach(b => b.onclick = openSearch);

// filter on the tools page
if (document.body.dataset.page === 'tools') {
  const rows = $$('.doc tbody tr'), bar = document.createElement('div'); bar.className = 'filter';
  bar.innerHTML = '<input type="search" placeholder="Filter: music, video, voice…" aria-label="Filter tools"><label><input type="checkbox" value="open"> Open source</label><label><input type="checkbox" value="local"> On your own computer</label><output></output>';
  $('.doc h2').before(bar);
  const input = $('input', bar), out = $('output', bar);
  const heading = r => { let e = r.closest('.table'); while (e && e.tagName !== 'H2') e = e.previousElementSibling; return e };
  rows.forEach(r => { r.h = heading(r); r.t = norm(r.textContent + ' ' + r.h.textContent) });
  const run = () => {
    const words = norm(input.value).split(/\s+/).filter(Boolean), on = v => $(`[value=${v}]`, bar).checked;
    const active = words.length || on('open') || on('local'); let n = 0;
    rows.forEach(r => {
      const ok = words.every(w => r.t.includes(w)) && (!on('open') || /open source|agpl|gpl-|apache-2|\bmit\b/.test(r.t)) && (!on('local') || /own computer|without internet|local model|cards on windows/.test(r.t));
      r.hidden = !ok; n += ok;
    });
    $$('.doc > *').forEach(e => {
      if (e === bar || e.tagName === 'H1' || e.classList.contains('edit')) return;
      if (e.classList.contains('table')) e.hidden = !$$('tbody tr', e).some(r => !r.hidden);
      else if (e.tagName === 'H2') e.hidden = active && !rows.some(r => r.h === e && !r.hidden);
      else e.hidden = !!active;
    });
    out.textContent = n === 1 ? '1 tool' : n + ' tools';
  };
  bar.oninput = run; run();
}

// slop machine
const machine = $('.machine[data-reels]');
if (machine) {
  const R = {
    Who: ['a penguin mayor', 'a duck in a lab coat', 'a retired space admiral', 'a goth magpie', 'a union electrician who turned wizard', 'a dragon who is also a couch', 'a teapot with opinions', 'a mall Santa with a past', 'a very small knight', 'an accountant from the year 3000', 'a raccoon in a trench coat', 'a neon pop idol on her day off'],
    Does: ['guards the last muffin', 'opens a hotel for lost ideas', 'conducts an orchestra of kettles', 'loses an argument with a clipboard', 'teaches a robot to waltz', 'smuggles glitter across the border', 'signs autographs for pigeons', 'repairs the moon with tape', 'wins a race by accident', 'delivers tacos through a portal'],
    Where: ['in a neon bakery at 3 a.m.', 'on a snowed-in space station', 'in a cathedral made of speakers', 'at a flooded amusement park', 'inside a vending machine', 'on the roof of a haunted library', 'in a Dutch canal, underwater', 'at the Christmas market at the end of time', 'in a laundromat on Mars', 'backstage, five minutes before the show'],
    Style: ['1990s CD-ROM box art', 'watercolour storybook', 'cyberpunk anime, magenta and cyan', 'stop-motion clay', 'velvet blacklight poster', 'old Dutch oil painting', 'claymation Christmas special', 'pixel art, 16 colours', 'black-and-white monster film', 'stained glass']
  };
  const pick = (a, not) => { let v; do v = a[Math.floor(Math.random() * a.length)]; while (v === not); return v };
  const reels = $('.reels', machine), text = $('code', machine), now = {};
  const show = () => text.textContent = `${now.Who[0].toUpperCase() + now.Who.slice(1)} ${now.Does} ${now.Where}. Style: ${now.Style}. One clear subject, strong lighting, readable as a small picture, no text, no logo.`;
  for (const k in R) {
    now[k] = pick(R[k]); const b = document.createElement('button'); b.className = 'reel'; b.setAttribute('aria-pressed', false);
    b.innerHTML = `<b>${k}<i></i></b><span></span>`; $('span', b).textContent = now[k]; b.dataset.k = k;
    b.onclick = () => { const h = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', h); $('i', b).textContent = h ? 'held' : '' };
    reels.append(b);
  }
  show();
  $('[data-spin]', machine).onclick = () => {
    $$('.reel', machine).forEach(b => { if (b.getAttribute('aria-pressed') !== 'true') $('span', b).textContent = now[b.dataset.k] = pick(R[b.dataset.k], now[b.dataset.k]) }); show();
  };
  $('[data-copy]', machine).onclick = e => copy(text.textContent, e.target);
}

// membership card
const form = $('#member');
if (form) {
  const cv = $('#card'), g = cv.getContext('2d'); let pic = null;
  const fit = (t, x, y, max, size, font) => { do g.font = `${size}px ${font}`; while (g.measureText(t).width > max && --size > 14); g.fillText(t, x, y) };
  const draw = () => {
    const v = Object.fromEntries(new FormData(form)), W = cv.width, H = cv.height, c = v.color;
    g.fillStyle = '#17101f'; g.fillRect(0, 0, W, H);
    g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 60);
    for (let i = 12, x = W; i > 0; i--) { const w = W / 12, d = 30 + (i * 53 % 7) * 14; g.lineTo(x, 60); g.bezierCurveTo(x, 60 + d, x - w * .55, 60 + d, x - w * .55, 60); g.quadraticCurveTo(x - w * .78, 40, x - w, 60); x -= w }
    g.closePath(); g.fill();
    const px = 70, py = 190, ps = 400; g.save(); g.beginPath(); g.roundRect(px, py, ps, ps, 28); g.clip(); g.fillStyle = '#2c1e3d'; g.fillRect(px, py, ps, ps);
    if (pic) { const s = Math.max(ps / pic.width, ps / pic.height), w = pic.width * s, h = pic.height * s; g.drawImage(pic, px + (ps - w) / 2, py + (ps - h) / 2, w, h) }
    else { g.fillStyle = c; g.textAlign = 'center'; g.font = '240px Wet'; g.fillText((v.name.trim() || '?')[0].toUpperCase(), px + ps / 2, py + 285) }
    g.restore(); g.textAlign = 'left';
    const x = 530, max = W - x - 70;
    g.fillStyle = c; fit('Fellowship of the Slop', x, 235, max, 62, 'Wet');
    g.fillStyle = '#c3b4d3'; g.font = '28px Atkinson'; g.fillText('Official unofficial member', x, 282);
    g.fillStyle = '#f4eefb'; fit(v.name || 'Your name', x, 385, max, 66, 'Atkinson');
    g.fillStyle = c; fit(v.title || 'Your title', x, 440, max, 38, 'Atkinson');
    g.fillStyle = '#c3b4d3'; g.font = '26px Atkinson'; g.fillText('Member no.', x, 520);
    g.fillStyle = '#f4eefb'; fit(v.number || '000', x, 575, max, 50, 'Atkinson');
    g.fillStyle = '#c3b4d3'; fit(v.motto, 70, H - 45, W - 140, 30, 'Atkinson');
  };
  $('#motto').onchange = draw; form.oninput = draw;
  $('#photo').onchange = async e => { const f = e.target.files[0]; pic = f ? await createImageBitmap(f).catch(() => null) : null; draw() };
  form.onsubmit = e => { e.preventDefault(); cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'fellowship-card.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }) };
  form.elements.number.value = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  draw(); Promise.all([document.fonts.load('60px Wet'), document.fonts.load('30px Atkinson')]).then(draw);
}
