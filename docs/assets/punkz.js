// slopPunkz: a word goes in, a pixel face comes out. Used by the maker (tools/slop_punkz.html), the talking Site (talk.js), the membership card (card.js) and the walls with faces (play.js).
const PUNKZ = (() => {
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function fnv1a(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }
function RNG(seed) {
  let a = fnv1a(String(seed));
  const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  return { r, range: (a, b) => a + r() * (b - a), int: (a, b) => Math.floor(a + r() * (b - a + 1)), pick: l => l[Math.floor(r() * l.length)], chance: p => r() < p,
    picks(l, n) { const c = l.slice(), o = []; while (n-- && c.length) o.push(c.splice(Math.floor(r() * c.length), 1)[0]); return o } };
}

/* ---------- pixel punks: a grid of 32 by 32. Every part gets its own dark outline by itself.
   To add a part: add a line to CREW, HEAD, EYES, MOUTH or WEAR. p(x, y, w, h, colour) paints, m() paints the mirror side too ---------- */
const N = 32, INK = '#140c1e', WHITE = '#fdf8ff', SKINS = ['#f6d3b8', '#eab98f', '#d29a6c', '#b07a4e', '#875636', '#5f3a26', '#b9a2f2', '#7fd6c8', '#f59bc0'];
const HAIRS = ['#1d1626', '#4a2c1a', '#8f5a2c', '#e2b34d', '#f2f0f7', '#ff4fa3', '#9d5cff', '#35c8ff', '#b2ff2e', '#ff6a3d'];
const INKS = { slop: ['#b2ff2e', '#ff3ea5', '#3ce2ff', '#ffd628', '#7a3cff'], cyber: ['#00f0ff', '#ff2bd6', '#f9f871', '#5b2bff', '#16ff9c'], pastel: ['#ffc4dd', '#c4e8ff', '#d9ffc9', '#fff0b8', '#dccbff'], goth: ['#5a1030', '#2c1c4a', '#113a38', '#3a3444', '#7a1f1f'], sunset: ['#ff7a3d', '#ff3e6c', '#ffc23d', '#9d2c7a', '#ffe1a8'], mono: ['#f4f4f4', '#bdbdbd', '#7a7a7a', '#4a4a4a', '#dcdcdc'] };
const VIBE = { any: 'Surprise me', slop: 'Slop', cyber: 'Neo cyber', pastel: 'Pastel', goth: 'Goth', sunset: 'Sunset', mono: 'Black and white' };
const mix = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('') };

const box = (g, x, y, w, h, c) => { g.p(x + 1, y, w - 2, h, c); g.p(x, y + 1, w, h - 2, c); g.p(x + w - 2, y + 1, 2, h - 2, mix(c, -.16)); g.p(x + 1, y + 1, 3, 1, mix(c, .35)) };
const CREW = {
  human: { n: 'Human', w: 30, skin: SKINS, d(g, c) { g.m(8, 15, 1, 3, c); box(g, 9, 8, 14, 16, c); g.x(9, 23, 1, 1); g.x(22, 23, 1, 1); g.p(15, 18, 2, 1, mix(c, -.2)) } },
  slop: { n: 'Slop', w: 16, skin: ['#b2ff2e', '#8ee53f', '#ff7ac6', '#6fe0ff'], d(g, c, r) { box(g, 8, 8, 16, 15, c); [9, 12, 15, 18, 21].forEach(x => g.p(x, 22, 2, 2 + r.int(0, 5), c)); g.p(10, 10, 2, 2, WHITE) } },
  robot: { n: 'Robot', w: 10, skin: ['#9fb4c8', '#c8ccd6', '#7f8ea8', '#d8a657'], d(g, c) { box(g, 8, 9, 16, 15, c); g.m(6, 14, 2, 4, mix(c, -.35)); g.m(9, 10, 1, 1, mix(c, -.5)); g.m(9, 22, 1, 1, mix(c, -.5)); g.p(10, 12, 12, 6, '#1b2233') }, dark: 1 },
  tv: { n: 'TV head', w: 10, skin: ['#b2ff2e', '#ff8a3d', '#3ce2ff', '#b0713e'], d(g, c) { box(g, 5, 8, 22, 17, c); g.p(8, 10, 14, 13, '#fbf6e2'); g.p(24, 11, 1, 2, '#ff3ea5'); g.p(24, 15, 1, 2, '#ffd628'); g.p(24, 19, 1, 4, mix(c, -.35)) }, ex: -1, top: ['none', 'antenna'] },
  duck: { n: 'Duck', w: 8, skin: ['#ffd628', '#fff3c4', '#4fae6a'], d(g, c) { box(g, 9, 7, 14, 17, c); g.p(8, 10, 16, 9, c); g.p(15, 5, 2, 2, c) }, mouth: 'bill' },
  cat: { n: 'Cat', w: 9, skin: ['#4a4452', '#f0a04b', '#f4efe8', '#8d8794'], d(g, c) { g.m(8, 5, 4, 5, c); g.m(9, 6, 2, 3, '#ff9ec4'); box(g, 8, 9, 16, 15, c); g.p(15, 18, 2, 1, '#ff7fae'); g.m(9, 19, 2, 1, WHITE); g.m(9, 21, 2, 1, WHITE) }, top: ['none', 'crown', 'halo', 'phones', 'party'] },
  skull: { n: 'Skeleton', w: 7, skin: ['#f3efe2'], d(g, c) { box(g, 8, 7, 16, 13, c); g.p(11, 19, 10, 5, c); g.p(15, 17, 2, 2, INK); g.m(10, 13, 4, 4, INK) }, dark: 1 },
  horse: { n: 'House horse', w: 5, skin: ['#8f5a34', '#c79a68', '#6f6676'], d(g, c) { g.m(10, 3, 2, 5, c); box(g, 9, 7, 14, 12, c); box(g, 8, 18, 16, 8, mix(c, .4)); g.m(11, 20, 2, 2, mix(c, -.5)) }, my: 3, top: ['none', 'mohawk', 'tophat', 'crown', 'phones', 'cone'] },
  muffin: { n: 'Muffin', w: 4, skin: ['#c98a4b', '#8a5230', '#f1b0cf'], d(g, c, r) { g.p(10, 15, 12, 10, '#f4e3b2'); [11, 14, 17, 20].forEach(x => g.p(x, 15, 1, 10, '#d8b56c')); box(g, 6, 6, 20, 8, c); for (let i = 0; i < 6; i++) g.p(r.int(8, 22), r.int(7, 11), 1, 1, '#3b2050') }, ey: 2, top: ['none', 'crown', 'halo', 'party'] },
  eye: { n: 'Suspicious triangle', w: 3, skin: ['#f3d27a', '#9ad7c0', '#d9b8ff'], d(g, c) { for (let i = 0; i < 18; i++) { const w = 2 + i * 1.25 | 0; g.p(16 - w, 6 + i, w * 2, 1, i % 5 === 4 ? mix(c, -.25) : c) } }, one: 1, top: ['none', 'none', 'halo'] },
  taco: { n: 'Golden taco', w: 1, rare: 1, skin: ['#ffc928'], d(g, c) { g.p(9, 7, 14, 3, '#7ed957'); g.m(8, 8, 3, 2, '#ff5b4a'); g.p(13, 6, 3, 2, '#ff5b4a'); [[9, 9, 14], [7, 10, 18], [6, 12, 20], [5, 14, 22]].forEach(([x, y, w]) => g.p(x, y, w, 24 - y, c)); g.p(23, 12, 3, 11, mix(c, -.18)); [[9, 13], [20, 11], [12, 21], [19, 21]].forEach(([x, y]) => g.p(x, y, 1, 1, mix(c, -.35))) }, top: ['none'] }
};
const HEAD = {
  none: ['Nothing', 12], mohawk: ['Mohawk', 14, (g, c) => { [[14, 2, 4, 7], [13, 5, 6, 4]].forEach(a => g.p(...a, c)); g.p(14, 2, 1, 6, mix(c, .4)) }],
  spikes: ['Spikes', 9, (g, c) => { [8, 12, 16, 20].forEach((x, i) => { g.p(x + 1, 3 + i % 2, 2, 6, c); g.p(x, 6, 4, 4, c) }); g.m(8, 9, 1, 5, c) }],
  long: ['Long hair', 8, (g, c) => { g.p(8, 5, 16, 5, c); g.p(9, 4, 14, 1, c); g.m(6, 7, 3, 18, c); g.p(12, 5, 4, 1, mix(c, .4)) }],
  curls: ['Curls', 7, (g, c) => { g.p(7, 3, 18, 6, c); g.p(9, 2, 14, 1, c); g.m(5, 5, 3, 11, c); for (let i = 0; i < 9; i++) g.p(7 + i * 2, 3 + i % 3 * 2, 1, 1, mix(c, .35)) }],
  buns: ['Space buns', 7, (g, c) => { g.m(6, 2, 5, 5, c); g.p(8, 6, 16, 3, c); g.m(8, 8, 2, 4, c); g.m(7, 3, 1, 1, mix(c, .5)) }],
  cables: ['Cables', 6, (g, c, a) => { g.p(8, 5, 16, 4, '#2b2540'); [6, 8, 22, 24].forEach((x, i) => { const k = i % 2 ? a[0] : a[1]; g.p(x, 6, 2, 18 - i % 3 * 3, k); g.p(x, 23 - i % 3 * 3, 2, 2, '#e8e8f0') }) }],
  beanie: ['Beanie', 7, (g, c, a) => { g.p(9, 4, 14, 4, a[0]); g.p(8, 7, 16, 3, mix(a[0], -.25)); g.p(14, 2, 4, 2, a[1]) }],
  cap: ['Cap', 7, (g, c, a) => { g.p(9, 4, 14, 5, a[1]); g.p(5, 8, 13, 2, mix(a[1], -.3)); g.p(14, 5, 4, 2, WHITE) }],
  crown: ['Crown', 4, g => { g.p(9, 6, 14, 3, '#ffd628'); [9, 15, 21].forEach(x => g.p(x, 3, 2, 3, '#ffd628')); g.p(12, 7, 1, 1, '#ff3ea5'); g.p(16, 7, 1, 1, '#3ce2ff'); g.p(20, 7, 1, 1, '#ff3ea5') }],
  tophat: ['Top hat', 4, (g, c, a) => { g.p(10, 1, 12, 7, '#2b2238'); g.p(10, 5, 12, 2, a[0]); g.p(6, 8, 20, 2, '#2b2238') }],
  cone: ['Traffic cone', 3, g => { g.p(14, 1, 4, 3, '#ff7a28'); g.p(13, 3, 6, 2, WHITE); g.p(12, 5, 8, 3, '#ff7a28'); g.p(8, 8, 16, 2, '#ff7a28') }],
  tinfoil: ['Tinfoil hat', 4, g => { g.p(15, 1, 2, 2, '#e6ebf2'); g.p(13, 3, 6, 2, '#c3ccd8'); g.p(10, 5, 12, 2, '#e6ebf2'); g.p(7, 7, 18, 3, '#aeb8c6'); g.p(12, 6, 2, 1, WHITE); g.p(18, 8, 3, 1, WHITE) }],
  propeller: ['Propeller cap', 4, (g, c, a) => { g.p(9, 5, 7, 4, a[0]); g.p(16, 5, 7, 4, a[3]); g.p(15, 3, 2, 2, '#5a5068'); g.p(9, 2, 14, 1, a[1]) }],
  phones: ['Headphones', 5, (g, c, a) => { g.p(8, 4, 16, 2, '#38304a'); g.m(6, 5, 2, 8, '#38304a'); g.m(4, 12, 4, 7, a[0]) }],
  halo: ['Halo', 3, g => { g.p(10, 1, 12, 1, '#ffe66b'); g.p(8, 2, 3, 1, '#ffe66b'); g.p(21, 2, 3, 1, '#ffe66b'); g.p(10, 3, 12, 1, '#ffc928') }],
  horns: ['Horns', 4, (g, c, a) => { g.m(8, 3, 2, 6, a[1]); g.m(7, 2, 2, 3, a[1]); g.m(9, 6, 3, 3, a[1]) }],
  party: ['Party hat', 3, (g, c, a) => { g.p(15, 1, 2, 2, WHITE); g.p(14, 3, 4, 2, a[0]); g.p(13, 5, 6, 2, a[1]); g.p(12, 7, 8, 2, a[0]) }],
  antenna: ['Antenna', 0, (g, c, a) => { [[14, 6], [12, 4], [10, 2]].forEach(([x, y]) => g.m(x, y, 2, 2, '#5a5068')); g.m(8, 1, 3, 2, a[1]) }]
};
// eyes: e(g, x, y, side) draws one eye of three pixels wide, or all(g, a, y) draws one thing over both
const pupil = (g, x, y, c = INK, w = WHITE) => { g.p(x, y, 3, 3, w); g.p(x + 1, y + 1, 1, 2, c) };
const EYES = {
  open: ['Awake', 16, { e: (g, x, y, s, a, r, i) => { pupil(g, x, y, i); g.p(x, y - 1, 3, 1, INK) } }], sleepy: ['Sleepy', 9, { e: (g, x, y) => { g.p(x, y, 3, 1, INK); g.p(x, y + 1, 3, 1, WHITE); g.p(x + 1, y + 1, 1, 1, INK) } }],
  shock: ['Shocked', 7, { e: (g, x, y) => { g.p(x - 1, y - 1, 5, 5, WHITE); g.p(x + 1, y + 1, 1, 1, INK) }, big: 1 }], crossed: ['X X', 4, { e: (g, x, y, s, a, r, i, k) => { const c = k ? WHITE : INK; g.p(x, y, 1, 1, c); g.p(x + 2, y, 1, 1, c); g.p(x + 1, y + 1, 1, 1, c); g.p(x, y + 2, 1, 1, c); g.p(x + 2, y + 2, 1, 1, c) } }],
  odd: ['Two sizes', 6, { e: (g, x, y, s) => { if (s) pupil(g, x, y); else { g.p(x - 1, y - 1, 5, 5, WHITE); g.p(x + 1, y + 1, 2, 2, INK) } }, big: 1 }], hearts: ['In love', 4, { e: (g, x, y) => { g.p(x, y, 3, 2, '#ff2e6d'); g.x(x + 1, y, 1, 1); g.p(x + 1, y + 1, 1, 2, '#ff2e6d') } }],
  glow: ['Glowing', 6, { e: (g, x, y, s, a) => { g.p(x, y, 3, 3, a[0]); g.p(x + 1, y + 1, 1, 1, WHITE) } }], visor: ['Cyber visor', 9, { all: (g, a, y) => { g.p(7, y - 1, 18, 5, '#241a3a'); g.p(8, y, 16, 3, a[0]); g.p(9, y, 5, 1, WHITE); g.p(20, y + 1, 3, 1, a[1]) } }],
  shades: ['Shades', 9, { all: (g, a, y) => { g.p(8, y - 1, 16, 1, INK); g.m(9, y, 6, 3, INK); g.m(10, y, 2, 1, '#8c86a8') } }], glasses: ['Glasses', 6, { all: (g, a, y) => { g.m(9, y - 2, 6, 6, a[2]); g.m(10, y - 1, 4, 4, WHITE); g.m(12, y, 1, 2, INK); g.p(15, y, 2, 1, a[2]) } }],
  goggles: ['VR goggles', 6, { all: (g, a, y) => { g.p(7, y - 2, 18, 6, '#ececf4'); g.p(9, y - 1, 14, 4, '#2a2340'); g.p(10, y - 1, 3, 1, a[0]); g.p(7, y + 3, 18, 1, '#b8b8c8') } }], three: ['3D glasses', 5, { all: (g, a, y) => { g.p(8, y - 1, 16, 5, WHITE); g.p(10, y, 4, 3, '#ff3b4e'); g.p(18, y, 4, 3, '#2ec4ff') } }],
  patch: ['Eye patch', 5, { e: (g, x, y, s) => s ? pupil(g, x, y) : (g.p(x - 1, y - 1, 5, 4, INK), g.p(8, y - 2, 16, 1, INK)) }], third: ['Third eye', 3, { e: (g, x, y, s) => { pupil(g, x, y); if (!s) { g.p(15, y - 4, 2, 3, WHITE); g.p(15, y - 3, 2, 1, '#7a3cff') } } }]
};
const MOUTH = {
  smile: ['Smile', 14, (g, y) => { g.p(12, y, 1, 1, INK); g.p(19, y, 1, 1, INK); g.p(13, y + 1, 6, 1, INK) }], flat: ['Not impressed', 10, (g, y) => g.p(13, y, 6, 1, INK)], grin: ['Big grin', 10, (g, y) => { g.p(11, y - 1, 10, 4, INK); g.p(12, y, 8, 2, WHITE); [14, 16, 18].forEach(x => g.p(x, y, 1, 2, '#cfc6dc')) }],
  tongue: ['Tongue out', 8, (g, y) => { g.p(12, y, 8, 1, INK); g.p(16, y + 1, 3, 2, '#ff5d8f') }], gold: ['Gold tooth', 5, (g, y) => { g.p(12, y - 1, 8, 3, INK); g.p(13, y, 6, 1, WHITE); g.p(17, y, 1, 1, '#ffc928') }], fangs: ['Fangs', 5, (g, y) => { g.p(12, y, 8, 1, INK); g.m(13, y + 1, 1, 2, WHITE) }],
  gum: ['Bubblegum', 5, (g, y) => { g.p(13, y - 1, 6, 5, '#ff8fcb'); g.x(13, y - 1, 1, 1); g.x(18, y - 1, 1, 1); g.p(14, y, 1, 1, WHITE) }], lolly: ['Lollipop', 5, (g, y, a) => { g.p(12, y, 8, 1, INK); g.p(20, y, 3, 1, WHITE); g.p(23, y - 2, 4, 4, a[1]); g.x(23, y - 2, 1, 1); g.x(26, y - 2, 1, 1); g.x(23, y + 1, 1, 1); g.x(26, y + 1, 1, 1); g.p(24, y - 1, 2, 1, WHITE) }],
  tache: ['Moustache', 5, (g, y, a, h) => { g.p(11, y - 1, 10, 2, h); g.m(10, y, 2, 2, h); g.p(14, y + 2, 4, 1, INK) }], mask: ['Cyber mask', 6, (g, y, a) => { g.p(9, y - 2, 14, 6, '#2a2340'); [11, 14, 17, 20].forEach(x => g.p(x, y - 1, 1, 3, a[0])) }],
  oh: ['Oh', 5, (g, y) => g.p(14, y - 1, 4, 3, INK)], bill: ['Bill', 0, (g, y) => { g.p(10, y - 1, 12, 2, '#ff9d2e'); g.p(9, y, 14, 2, '#ff9d2e'); g.p(11, y + 2, 10, 1, '#d97a12'); g.m(13, y - 1, 1, 1, '#a85a08') }]
};
const WEAR = {
  tee: ['T-shirt', 10, (g, a, r) => { g.p(7, 27, 18, 5, a[2]); g.p(5, 28, 22, 4, a[2]); g.p(14, 29, 4, 2, a[0]) }], stripes: ['Stripes', 9, (g, a) => { g.p(5, 27, 22, 5, WHITE); g.p(5, 28, 22, 1, a[1]); g.p(5, 30, 22, 1, a[1]) }],
  jacket: ['Spiked jacket', 11, (g, a) => { g.p(4, 28, 24, 4, '#2a2238'); g.p(7, 26, 18, 2, '#2a2238'); g.p(13, 27, 6, 5, a[1]); g.m(4, 27, 1, 1, '#dfe3ee'); g.m(6, 26, 1, 1, '#dfe3ee'); g.m(8, 25, 1, 1, '#dfe3ee') }], hoodie: ['Hoodie', 10, (g, a) => { g.p(5, 25, 22, 7, a[0]); g.p(10, 25, 12, 3, mix(a[0], -.4)); g.m(13, 28, 1, 3, WHITE) }],
  suit: ['Suit', 6, (g, a) => { g.p(5, 27, 22, 5, '#343048'); g.p(13, 27, 6, 5, WHITE); g.p(15, 27, 2, 5, a[1]) }], armour: ['Neon armour', 8, (g, a) => { g.p(3, 27, 26, 5, '#39405a'); g.p(8, 26, 16, 1, '#55607f'); g.m(4, 28, 5, 1, a[0]); g.p(14, 28, 4, 3, a[0]); g.p(15, 29, 2, 1, WHITE) }],
  scarf: ['Scarf', 6, (g, a) => { g.p(6, 28, 20, 4, a[3]); g.p(9, 25, 14, 3, a[1]); g.p(18, 28, 4, 4, a[1]); g.p(18, 30, 4, 1, WHITE) }], chain: ['Gold chain', 6, (g, a) => { g.p(5, 27, 22, 5, a[4]); [[11, 27], [12, 28], [13, 29], [14, 30]].forEach(([x, y]) => g.m(x, y, 1, 1, '#ffc928')); g.p(15, 30, 2, 2, '#ffc928') }],
  cape: ['Cape', 4, (g, a) => { g.p(2, 27, 28, 5, a[1]); g.p(9, 25, 14, 2, '#ffd628'); g.p(13, 28, 6, 4, a[2]) }]
};
const BACK = { plain: ['Plain', 10], sun: ['Sunrise', 7], dots: ['Dots', 7], city: ['Neon city', 7], drip: ['Slop from above', 7], check: ['Checks', 4], rain: ['Code rain', 5] };
const PARTS = { crew: ['Who', CREW], head: ['On top', HEAD], eyes: ['Eyes', EYES], mouth: ['Mouth', MOUTH], wear: ['Clothes', WEAR], back: ['Background', BACK] };
const nameOf = v => v.n || v[0], weight = v => v.w ?? v[1];

// what a word gives. Every part has its own dice, so changing one part keeps the others
function punk(seed, o) {
  const roll = (what, list) => { const r = RNG(seed + '|' + what), ks = Object.keys(list), all = ks.reduce((s, k) => s + weight(list[k]), 0); let q = r.r() * all; return ks.find(k => (q -= weight(list[k])) < 0) || ks[0] };
  const f = {}, r = RNG(seed + '|tint'); for (const k in PARTS) f[k] = PARTS[k][1][o[k]] ? o[k] : roll(k, PARTS[k][1]);
  const who = CREW[f.crew]; f.vibe = INKS[o.vibe] ? o.vibe : r.pick(Object.keys(INKS)); f.ink = r.picks(INKS[f.vibe], 5); f.skin = r.pick(who.skin); f.hair = f.vibe === 'mono' ? r.pick(['#1d1626', '#f2f0f7', '#8a8494']) : r.pick(HAIRS); f.iris = r.pick([INK, '#2a6bd6', '#2f8a4a', '#a23cc9', '#c43a3a']);
  if (f.vibe === 'mono') f.skin = '#' + (v => v.repeat(3))(Math.round([1, 3, 5].reduce((s, i) => s + parseInt(f.skin.slice(i, i + 2), 16), 0) / 3).toString(16).padStart(2, '0'));
  if (who.top && !HEAD[o.head]) f.head = RNG(seed + '|top').pick(who.top);
  if (who.mouth && !MOUTH[o.mouth]) f.mouth = who.mouth; else if (!who.mouth && f.mouth === 'bill' && o.mouth !== 'bill') f.mouth = 'smile';
  f.ground = RNG(seed + '|ground').pick(f.ink.map(c => c === f.skin ? mix(c, -.45) : c).filter((c, i) => i < 3)); return f;
}
function pixels(seed, f, alpha) {
  const out = new Array(N * N).fill(alpha ? null : f.ground), r = RNG(seed + '|draw'), a = f.ink, who = CREW[f.crew], b = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < N && j < N) out[j * N + i] = c };
  if (!alpha) {
    const lo = mix(f.ground, -.22), hi = mix(f.ground, .28);
    if (f.back === 'sun') { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((Math.atan2(y - 18, x - 15.5) + Math.PI) / TAU * 16 % 2 < 1) out[y * N + x] = hi }
    if (f.back === 'dots') for (let y = 1; y < N; y += 4) for (let x = y % 8 === 1 ? 1 : 3; x < N; x += 4) b(x, y, 1, 1, hi);
    if (f.back === 'check') for (let y = 0; y < N; y += 4) for (let x = y % 8 ? 0 : 4; x < N; x += 8) b(x, y, 4, 4, lo);
    if (f.back === 'city') { b(0, 0, N, N, '#1c1236'); for (let x = 0; x < N;) { const w = r.int(3, 6), h = r.int(8, 22); b(x, N - h, w, h, mix(f.ground, -.62)); for (let y = N - h + 1; y < N; y += 2) for (let i = x + 1; i < x + w - 1; i += 2) if (r.chance(.45)) b(i, y, 1, 1, r.pick(a)); x += w } }
    if (f.back === 'drip') for (let x = 0; x < N; x += 2) { const h = r.int(1, 9); b(x, 0, 2, h, hi); b(x, h, 2, 1, mix(f.ground, .5)) }
    if (f.back === 'rain') { b(0, 0, N, N, '#10151c'); for (let x = 0; x < N; x += 2) { const y = r.int(-6, 26), h = r.int(5, 16); for (let j = 0; j < h; j++) if (r.chance(.75)) b(x, y + j, 1, 1, j === h - 1 ? WHITE : mix(a[0], j / h * .5 - .55)) } }
  }
  const part = (paint, line = true) => {                       // a part on its own sheet: outline around it, then on top of the rest
    const s = new Array(N * N).fill(null), at = (x, y) => x >= 0 && y >= 0 && x < N && y < N ? s[y * N + x] : null;
    const p = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < N && j < N) s[j * N + i] = c };
    paint({ p, x: (x, y, w, h) => p(x, y, w, h, null), m: (x, y, w, h, c) => { p(x, y, w, h, c); p(N - x - w, y, w, h, c) } });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (s[y * N + x]) out[y * N + x] = s[y * N + x]; else if (line && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) out[y * N + x] = INK;
  };
  const skin = f.skin, ey = 14 + (who.ey || 0), behind = ['long', 'cables', 'curls'].includes(f.head);
  if (behind) part(g => { g.m(6, 8, 4, 16, f.head === 'cables' ? '#2b2540' : mix(f.hair, -.3)) });
  part(g => { g.p(13, 22, 6, 6, mix(skin, -.25)) }); part(g => WEAR[f.wear][2](g, a, r)); part(g => who.d(g, skin, r));
  const eye = EYES[f.eyes][2];
  if (eye.all) part(g => eye.all(g, a, ey)); else if (who.one) part(g => { g.p(12, 15, 8, 4, WHITE); g.x(12, 15, 1, 1); g.x(19, 15, 1, 1); g.x(12, 18, 1, 1); g.x(19, 18, 1, 1); g.p(15, 15, 2, 4, f.iris === INK ? '#2a6bd6' : f.iris) }); else part(g => [11, 18].forEach((x, s) => eye.e(g, x + (who.ex || 0), ey, s, a, r, f.iris, who.dark)), !!eye.big && !who.dark);
  if (!(who.one && f.mouth !== 'mask')) part(g => MOUTH[f.mouth][2](g, 20 + (who.my || 0) + (who.ey ? 1 : 0), a, f.hair), ['gum', 'mask', 'bill'].includes(f.mouth));
  if (HEAD[f.head][2]) part(g => HEAD[f.head][2](g, f.hair, a));
  return out;
}
const svgOf = px => { let s = ''; for (let y = 0; y < N; y++) for (let x = 0; x < N;) { const c = px[y * N + x]; let w = 1; while (x + w < N && px[y * N + x + w] === c) w++; if (c) s += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${c}"/>`; x += w } return s };

// Faces that somebody claimed. build_site.py puts them in from the table "Claimed so far" in CHARACTERS.md: the name, and what comes after # in the link of the punk
const CLAIMS = [,["Milscap","seed=Byte+4446\u0026crew=muffin\u0026head=crown\u0026eyes=three\u0026mouth=oh\u0026wear=tee\u0026vibe=cyber"]].filter(Boolean), faceprint = (seed, f) => fnv1a(pixels(seed, f, true).join());   // the print of a face, without its background
const open = link => { const o = Object.fromEntries(new URLSearchParams(link)); return [o.seed, punk(o.seed, o)] }, TAKEN = Object.fromEntries(CLAIMS.map(([who, link]) => [faceprint(...open(link)), who]));

// the face of the Site itself: a window with a crown on
const SITE_FACE = (() => {
  const s = new Array(N * N).fill('#3b1a5c'), p = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) s[j * N + i] = c };
  p(4, 9, 24, 21, INK); p(3, 10, 26, 19, INK); p(4, 10, 24, 19, '#ece6fa'); p(6, 14, 20, 13, INK); p(7, 15, 18, 11, '#30104c');
  [['#ff3b4e', 6], ['#ffd628', 9], ['#5adc6e', 12]].forEach(([c, x]) => p(x, 11, 2, 2, c));
  [9, 19].forEach(x => { p(x, 19, 1, 1, '#ff6fbd'); p(x + 1, 18, 2, 1, '#ff6fbd'); p(x + 3, 19, 1, 1, '#ff6fbd') });
  p(12, 22, 1, 1, '#ff6fbd'); p(13, 23, 6, 1, '#ff6fbd'); p(19, 22, 1, 1, '#ff6fbd');
  p(9, 5, 14, 5, INK); [9, 14, 19].forEach(x => p(x, 2, 4, 4, INK)); p(10, 6, 12, 3, '#ffd628'); [10, 15, 20].forEach(x => p(x, 3, 2, 3, '#ffd628'));
  p(12, 7, 1, 1, '#ff3ea5'); p(15, 7, 2, 1, '#3ce2ff'); p(19, 7, 1, 1, '#ff3ea5'); return s;
})();
// a picture address for an <img>, sharp at any size
const pfp = px => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">${svgOf(px)}</svg>`);
// a face nobody has claimed, as pixels or as a picture address. Give it a word, or it makes one up. picks: the parts you choose yourself
const freeFace = (seed = 'face ' + Math.random(), picks = {}) => { for (let i = 0; ; i++) { const s = i ? seed + i : seed, f = punk(s, picks); if (!TAKEN[faceprint(s, f)]) return pixels(s, f) } }, anyFace = seed => pfp(freeFace(seed));
// the face that belongs to a name: the one its owner claimed, or else one made from the name. On the walls stand real people, so only creatures that nobody can take for a real face
const CREATURES = ['slop', 'robot', 'tv', 'duck', 'cat'], crewOf = (name, kind) => ({ slopper: 'robot', character: 'tv' })[kind] || CREATURES[fnv1a(name) % CREATURES.length];
const linkOf = (name, kind) => { const mine = CLAIMS.find(([who]) => who === name), picks = { crew: crewOf(name, kind) }; if (mine) return mine[1]; for (let i = 0; ; i++) { const s = i ? name + i : name; if (!TAKEN[faceprint(s, punk(s, picks))]) return new URLSearchParams({ seed: s, ...picks }).toString() } };
const faceOf = (name, kind) => pixels(...open(linkOf(name, kind)));
return { TAU, clamp, fnv1a, RNG, N, CREW, EYES, INKS, VIBE, PARTS, CLAIMS, TAKEN, CREATURES, SITE_FACE, nameOf, punk, pixels, svgOf, faceprint, pfp, freeFace, anyFace, open, linkOf, faceOf };
})();
if (typeof module !== 'undefined') module.exports = PUNKZ;
