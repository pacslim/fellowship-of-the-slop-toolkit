// The random page button and the slop level. Needs app.js.

// Picks a page you did not get yet. When you had them all, it starts over.
const nextPage = (pages, had, here, random = Math.random) => {
  const others = pages.filter(p => p !== here), fresh = others.filter(p => !had.includes(p)), from = fresh.length ? fresh : others;
  return { page: from[Math.floor(random() * from.length)], again: !fresh.length };
};
// The words in the list closest to a mistyped one, or nothing when none is close
const closest = (word, list) => {
  const far = (a, b) => {
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
      row = next;
    }
    return row[b.length];
  };
  const max = word.length < 4 ? 0 : word.length < 7 ? 1 : 2;
  return list.filter(w => Math.abs(w.length - word.length) <= max).map(w => [far(word, w), w]).filter(([n]) => n && n <= max).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, w]) => w);
};

if (typeof document !== 'undefined') {
  // kept for this tab only
  const recall = k => { try { return sessionStorage[k] || '' } catch { return '' } }, keep = (k, v) => { try { sessionStorage[k] = v } catch {} };

  const link = document.createElement('a'); link.hidden = true; document.body.append(link);
  const roll = () => {
    const pages = [...new Set($$('#menu a, footer a').map(a => a.getAttribute('href').split('#')[0]).filter(h => /^[\w-]+\.html$/.test(h) && h !== 'vault.html'))];
    const here = document.body.dataset.page + '.html', { page, again } = nextPage(pages, recall('had').split(' '), here);
    keep('had', `${again ? '' : recall('had')} ${here} ${page}`);
    link.href = page; link.click();
  };
  addEventListener('click', e => { if (e.target.closest('[data-random]')) roll() });
  addEventListener('keydown', e => {
    if (e.key === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey && !$('dialog[open]') && !/INPUT|TEXTAREA|SELECT|IFRAME/.test(document.activeElement.tagName)) roll();
  });

  // Make it sloppier: three levels, then clean again. style.css does the rest
  const SAYS = ['Make it sloppier', 'Sloppier', 'Even sloppier', 'Help, clean it up'], slop = $('[data-slop-up]');
  const level = n => { root.dataset.slop = n; slop.textContent = SAYS[n]; keep('slop', n) };
  level(+recall('slop') % 4 || 0);
  slop.onclick = () => { const n = (+root.dataset.slop + 1) % 4; level(n); if (n) drip() };
}
