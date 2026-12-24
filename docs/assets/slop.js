// Wet, see-through slop on a canvas. You draw a flat shape, this gives it thickness, light, shine and bubbles.
// makeSlop(width, height, shape, words) works everything out once. After that, pour(g, '#b8f53d') lays it over the picture on g.
const makeSlop = (W, H, shape, words) => {
  const N = W * H, ROUND = 11;
  let seed = 418; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const flat = paint => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = g.strokeStyle = '#fff'; paint(g);
    const d = g.getImageData(0, 0, W, H).data, a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = d[i * 4 + 3] / 255; return a;
  };
  // a soft blur: the average of the neighbours, across and then down
  const blur = (a, r, times = 2) => {
    const line = (from, to, start, step, n) => {
      let sum = from[start] * (r + 1); for (let i = 0; i < r; i++) sum += from[start + Math.min(i, n - 1) * step];
      for (let i = 0; i < n; i++) { sum += from[start + Math.min(i + r, n - 1) * step] - from[start + Math.max(i - r - 1, 0) * step]; to[start + i * step] = sum / (2 * r + 1) }
    };
    let b = new Float32Array(N);
    while (times--) { for (let y = 0; y < H; y++) line(a, b, y * W, 1, W); a = new Float32Array(N); for (let x = 0; x < W; x++) line(b, a, x, W, H) }
    return a;
  };

  // blurring a shape and making it hard again lets drops melt together. The words stay sharp
  const goo = blur(flat(shape), 3), text = flat(words), cover = new Float32Array(N);
  for (let i = 0; i < N; i++) cover[i] = Math.max(Math.min(1, Math.max(0, (goo[i] - .5) * 5 + .5)), text[i]);

  // how far is every point from the edge?
  const far = new Float32Array(N), near = (i, j, d) => { if (far[j] + d < far[i]) far[i] = far[j] + d };
  for (let i = 0; i < N; i++) far[i] = cover[i] > .5 ? 1e4 : 0;
  for (let y = 1; y < H; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) if (far[i]) { near(i, i - 1, 1); near(i, i - W, 1); near(i, i - W - 1, 1.414); near(i, i - W + 1, 1.414) }
  for (let y = H - 2; y >= 0; y--) for (let x = W - 2, i = y * W + x; x > 0; x--, i--) if (far[i]) { near(i, i + 1, 1); near(i, i + W, 1); near(i, i + W + 1, 1.414); near(i, i + W - 1, 1.414) }

  // the thickness: round at the edges, with lumps and bubbles in it
  const grain = Float32Array.from({ length: N }, rnd), lumps = blur(grain, 9), ripples = blur(grain, 3, 1);
  let high = new Float32Array(N);
  for (let i = 0; i < N; i++) if (far[i]) { const t = Math.min(1, far[i] / ROUND); high[i] = ROUND * Math.sqrt(t * (2 - t)) + t * ((lumps[i] - .5) * 110 + (ripples[i] - .5) * 16) }
  high = blur(high, 2);
  const dots = [];
  for (let k = 0; k < 9000 && dots.length < 90; k++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H), r = 1.2 + rnd() ** 3 * 4; if (far[y * W + x] < r + 3 || text[y * W + x]) continue;
    const speck = rnd() < .3; dots.push(0);
    for (let v = -Math.ceil(r); v <= r; v++) for (let u = -Math.ceil(r); u <= r; u++) {
      const q = u * u + v * v, i = (y + v) * W + x + u; if (q > r * r || i < 0 || i >= N) continue;
      if (speck) grain[i] = -1; else high[i] += Math.sqrt(r * r - q) * .75;
    }
  }
  const shade = blur(cover, 6);

  return (g, colour) => {
    const c = [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16)), pic = g.getImageData(0, 0, W, H), out = pic.data;
    // a shadow on the card, down and to the right
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const s = shade[Math.max(0, y - 9) * W + Math.max(0, x - 6)]; if (s > .01) for (let k = 0, i = (y * W + x) * 4; k < 3; k++) out[i + k] *= 1 - s * .6 }
    const under = out.slice(), norm = Math.hypot(.5, .7, .75), [lx, ly, lz] = [-.5 / norm, -.7 / norm, .75 / norm], hz = Math.hypot(lx, ly, lz + 1);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (!cover[i]) continue;
      let nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - W] - high[i + W]) / 2; const len = Math.hypot(nx, ny, 1), nz = 1 / len; nx /= len; ny /= len;
      const thick = Math.min(1.3, high[i] / ROUND), light = Math.max(0, nx * lx + ny * ly + nz * lz), half = Math.max(0, (nx * lx + ny * ly + nz * (lz + 1)) / hz);
      const shine = half ** 110 * 1.25 + half ** 18 * .2, glow = Math.max(0, -(nx * lx + ny * ly)) ** 1.3 * .75, rim = .68 + .32 * Math.min(1, far[i] / 3);
      // light bends in slop, so what lies below seems to shift
      const bend = 2.2 * high[i], at = Math.min(H - 1, Math.max(0, Math.round(y - ny * bend))) * W + Math.min(W - 1, Math.max(0, Math.round(x - nx * bend)));
      const milk = text[i] ? .92 : .34 + .16 * thick, speck = grain[i] < 0 ? .45 : 1;
      for (let k = 0; k < 3; k++) {
        const below = under[at * 4 + k] * (.25 + 1.15 * c[k] / 255), slop = c[k] * (.72 + .75 * light);
        out[i * 4 + k] = under[i * 4 + k] * (1 - cover[i]) + cover[i] * (((below * (1 - milk) + slop * milk) * rim + c[k] * glow) * speck + 255 * shine);
      }
    }
    g.putImageData(pic, 0, 0);
  };
};
