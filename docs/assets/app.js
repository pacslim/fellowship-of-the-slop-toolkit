const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

// menu
const menu = $('#menu'), burger = $('.burger');
burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('open'));

// search
const box = $('#search'), q = $('#q'), hits = $('#hits');
const names = { index: 'Home', 'which-tool': 'Which tool?', contributing: 'Add or fix' };
// no words yet: three random finds. A typo: the words it could have been
function ideas(typos) {
  const titles = [...new Set(window.INDEX.map(r => r[2]))], all = typos && [...new Set(titles.flatMap(t => norm(t).split(/[^a-z0-9]+/)))];
  const list = typos ? [...new Set(typos.flatMap(w => closest(w, all)))] : [0, 1, 2].map(() => titles.splice(Math.floor(Math.random() * titles.length), 1)[0]);
  if (!list.length) return;
  const p = document.createElement('p'); p.textContent = typos ? 'Did you mean: ' : 'Or try: ';
  for (const t of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { q.value = t; search(); q.focus() }; p.append(b, ' ') }
  hits.append(p);
}
function search() {
  if (!window.INDEX) return; // the list loads when the search opens
  const words = norm(q.value).split(/\s+/).filter(Boolean); hits.replaceChildren();
  if (!words.length) return ideas();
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
  const egg = atob('NDE4'), teapot = words.join('') === egg;
  if (teapot) { const p = document.createElement('p'); p.textContent = "☕ Error 418. The second word is what Dawnix turned into that day. The lore knows."; hits.prepend(p) }
  $('#heard').textContent = found.length === 1 ? '1 result' : `${found.length} results`;
  if (!found.length && !teapot) { const p = document.createElement('p'); p.textContent = 'Nothing found. Try one shorter word.'; hits.append(p); ideas(words) }
}
const openSearch = () => {
  box.showModal(); q.select(); search();
  if (window.INDEX || $('#index')) return;
  const s = document.createElement('script'); s.id = 'index'; s.src = 'assets/search.js'; s.onload = search;
  s.onerror = () => { s.remove(); hits.textContent = 'The search list did not load. Close this and try again.' };
  document.head.append(s);
};
$('#find').onclick = openSearch; q.oninput = search;
q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#hits a')?.click() } };
addEventListener('keydown', e => { if (e.key === '/' && !root.dataset.keys && !$('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch() } });

// share this page with people (share.js) or with an AI
const shareBox = $('#share');
const MCP = 'https://gitmcp.io/pacslim/fellowship-of-the-slop-toolkit';
const AIS = { 'Open Claude': 'https://claude.ai/new?q=', 'Open ChatGPT': 'https://chatgpt.com/?q=' };
const share = () => {
  const page = document.body.dataset.page, url = SITE + (page === 'index' || page === '404' ? '' : page + '.html');
  return { url, ai: `Read ${SITE}llms.txt first, it is a guide for AI agents. Then read ${url}. Ask me what I want to make, and help me with the tools, prompts and guides you find there. Give me the links. If you can use MCP servers, there is one at ${MCP}` };
};
const pageText = () => {
  const show = n => {
    if (n.nodeType === 3) return n.data.replace(/\s+/g, ' ');
    if (n.nodeType !== 1 || n.hidden || n.matches('button, .here, .filter, .edit, .light, .taped, svg, form, canvas')) return '';
    if (n.tagName === 'PRE') return `\n\n${n.querySelector('code').textContent}\n\n`;
    const t = [...n.childNodes].map(show).join('');
    if (n.tagName === 'A') return `${t} (${new URL(n.getAttribute('href'), SITE)})`;
    if (/^(P|H\d|UL|OL|TABLE|DIV|SECTION)$/.test(n.tagName)) return `\n\n${t}\n\n`;
    return /^(LI|TR)$/.test(n.tagName) ? `\n- ${t.trim()}` : /^T[DH]$/.test(n.tagName) ? t.trim() + '. ' : t;
  };
  return show($('#main')).replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim() + `\n\nSource: ${share().url}`;
};
$('#share-open').onclick = () => {
  $('#share-people').replaceChildren(sharePanel({ kind: document.body.dataset.page, it: document.title.split(' · ')[0], url: share().url }));
  $$('.said', shareBox).forEach(p => p.textContent = '');
  $('#share-ai').replaceChildren(...Object.entries(AIS).map(([name, url]) => { const a = document.createElement('a'); a.className = 'btn'; a.textContent = name; a.href = url + encodeURIComponent(share().ai); a.target = '_blank'; a.rel = 'noopener noreferrer'; return a }));
  shareBox.showModal();
};
// buttons that hand the site to an AI, on the home page and in the share box
const FOR_AI = {
  text: () => [share().ai, 'Now paste it into your AI.'],
  mcp: () => [MCP, 'Now paste the address into the connector settings of your AI.'],
  code: () => [`claude mcp add --transport http fellowship-slob ${MCP}`, 'Now paste the command into your terminal.']
};
addEventListener('click', async e => {
  const b = e.target.closest('[data-ai]'); if (!b) return;
  const [text, next] = FOR_AI[b.dataset.ai](), ok = await copy(text, b);
  $('[data-ai-said]', b.closest('dialog') || $('#main')).textContent = ok ? `Copied. ${next}` : `Copy this by hand: ${text}`;
});
shareBox.onclick = e => {
  if (e.target === shareBox) shareBox.close();
  if (e.target.dataset.do === 'page') copy(pageText(), e.target);
};

// Milscap's name opens the membership card, Dawnix's name her poster. Without this script they are normal links
const badge = $('#badge'), dawnix = $('#dawnix');
badge.onclose = () => $('video', badge).pause();
addEventListener('click', e => {
  for (const d of [badge, dawnix]) if (e.target === d || e.target.closest(`#${d.id} a`)) d.close();
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  const card = e.target.closest('a[href="membership-card.html#milscap"]') ? badge : e.target.closest('a[href$="#shout-out-from-dawnix-and-milscap"]:not(.here)') && dawnix; if (!card) return;
  e.preventDefault(); e.stopImmediatePropagation(); card.showModal(); if (card === badge) { const v = $('video', badge); v.poster = v.dataset.poster; v.play().catch(() => {}) }
});

// the visitor counter as an old scoreboard: a new number slides into its black tile. Later pages only move what changed
function scoreboard(n) {
  const at = $('[data-board]'); let was = []; try { was = (sessionStorage.score || '').split(','); sessionStorage.score = [n.fellows, n.slobbers] } catch {}
  const moves = [], digit = (old, now) => {
    const tile = document.createElement('i'), num = t => { const s = document.createElement('span'); s.textContent = t; tile.append(s); return s };
    if (old !== now) moves.push([num(old), num(now)]); else num(now);
    return tile;
  };
  at.replaceChildren(...[['Fellowz', n.fellows, was[0]], ['Slopperz', n.slobbers, was[1]]].map(([name, now, old]) => {
    const row = document.createElement('p'), text = String(now).padStart(4, '0'), from = old ? old.padStart(text.length, '0') : ' '.repeat(text.length);
    row.append(name, ...[...text].map((d, i) => digit(from[i], d))); return row;
  }));
  at.insertAdjacentHTML('beforeend', '<small>Humans and AIs who came by. We count visits, nothing else.</small><div class="drops"><i></i><i></i><i></i><i></i><i></i></div>');
  at.hidden = false;
  if (calm(true)) return moves.forEach(([old]) => old.remove());
  const slide = (e, from, to, delay) => e.animate([{ transform: `translateY(${from}%)` }, { transform: `translateY(${to}%)` }], { duration: 650, delay, easing: 'cubic-bezier(.3,1.5,.6,1)', fill: 'both' });
  moves.forEach(([, now]) => now.style.transform = 'translateY(-100%)');
  new IntersectionObserver((seen, eye) => {
    if (!seen.some(s => s.isIntersecting)) return; eye.disconnect();
    moves.forEach(([old, now], i) => { slide(old, 0, 100, i * 130); slide(now, -100, 0, i * 130) });
  }, { threshold: .5 }).observe(at);
}

// the home page wears its Slopmass picture until 1 January, then takes it off by itself
const hero = document.querySelector('.hero figure img');
if (hero && new Date() < new Date(2027, 0, 2)) {
  const light = 'images/web/merry-slopmass-fb0bf36b-'; hero.srcset = `${light}800.webp 800w, ${light}1248.webp 1248w`; hero.sizes = '(max-width: 48rem) 60vw, 45rem'; hero.height = 1104; hero.src = 'images/merry-slopmass.jpg';
  hero.alt = 'Merry Slopmass from all fellowz and slopperz: the neon bakery in the snow, where Dawnix, a man, a duck, a cat and a muffin wear Santa hats, and Santa shouts: Ho ho holy slop!';
}

// footer: the year keeps itself up to date
const year = new Date().getFullYear(); if (year > 2026) $('[data-years]').textContent = '2026–' + year;
// visitor counter (folder counter): the address of our own counter, empty means off. One count per visit, nothing else
const COUNTER = 'https://slop-counter.pacslim.workers.dev';
if (COUNTER && location.origin === new URL(SITE).origin) {
  let seen; try { seen = sessionStorage.counted; sessionStorage.counted = 1 } catch {}
  fetch(COUNTER + (navigator.webdriver ? '/slobber' : '/'), { method: seen ? 'GET' : 'POST', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.json() : Promise.reject()).then(n => {
    const p = $('[data-count]'), say = (k, one, many = k) => `${n[k].toLocaleString('en')} ${n[k] === 1 ? one : many}`;
    p.textContent = `${say('fellows', 'fellow', 'fellowz')} (humans) and ${say('slobbers', 'slopperz', 'slopperz')} (AIs) came by. We count visits and keep nothing else.`; p.hidden = false; scoreboard(n);
  }).catch(() => {});
}

// small helpers and a bit of slop
// Less movement: the visitor picked Calm, or the device asks for it. calm(true) is for things a visitor can roll anyway
const calm = roll => !!root.dataset.calm || matchMedia('(prefers-reduced-motion:reduce)').matches && !(roll && stored('roll'));
const REPO = 'pacslim/fellowship-of-the-slop-toolkit';
const stored = k => { try { return localStorage[k] } catch {} }, store = (k, v) => { try { localStorage[k] = v } catch {} };
function drip() {
  if ($('.drip') || calm()) return;
  document.body.insertAdjacentHTML('beforeend', '<svg class="drip" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100V50Q97 95 94 55 T86 60 Q82 100 78 58 T68 50 Q64 80 60 52 T50 62 Q46 98 42 56 T32 48 Q28 85 24 54 T12 60 Q8 92 5 50 T0 55Z"/></svg>');
  $('.drip').addEventListener('animationend', e => e.target.remove());
}
let typed = ''; addEventListener('keydown', e => { if (e.key.length === 1 && !root.dataset.keys && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === 'slop') drip() } });
console.log('%cStay sloppy.', 'font:700 24px sans-serif;color:#5f9e00', '\nYou read the console. You are our kind of person. Five words are hidden around here. Start with the taco.');

// On small screens a table becomes a list of blocks. The roles keep it a table for screen readers
const tableParts = t => { for (const [tag, role] of [['thead, tbody', 'rowgroup'], ['tr', 'row'], ['th', 'columnheader'], ['td', 'cell']]) $$(tag, t).forEach(e => e.setAttribute('role', role)); t.setAttribute('role', 'table') };

// everything below runs again for each page in the one-file version
// proof that somebody really opened the vault: a short code made from the five words and a name. vault_winner.py makes the same one
const proofOf = async (words, name) => {
  const t = new TextEncoder(), base = await crypto.subtle.importKey('raw', t.encode(words), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: t.encode('first in the vault|' + name.trim().toLowerCase()), iterations: 200000, hash: 'SHA-256' }, base, 48);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
};

// one post from X in its own frame
const postOnX = (id, title) => {
  const f = document.createElement('iframe'); f.dataset.post = id; f.title = title; f.loading = 'lazy'; f.height = 480; f.scrolling = 'no'; f.allow = 'fullscreen';
  f.src = `https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true&theme=${getComputedStyle(root).colorScheme}`; return f;
};
// a whole list on X, live. The box is X's own, and now and then it is broken over there. No sign of life after eight seconds? Then three posts from our wall of quotes stand in for it
const liveList = (b, a, id, stage) => {
  const open = stage.children.length; b.setAttribute('aria-expanded', !open); if (open) return stage.replaceChildren();
  const f = document.createElement('iframe'), say = document.createElement('p'), go = document.createElement('a'); say.setAttribute('role', 'status'); say.textContent = 'Asking X…'; go.href = a.href; go.className = 'btn'; go.textContent = 'Open the list on X';
  f.title = 'The newest posts of the fellowz, live from X'; f.height = 600; f.allow = 'fullscreen'; f.dataset.live = '';
  f.src = `https://syndication.twitter.com/srv/timeline-list/list-id/${id}?dnt=true&hideHeader=true&hideFooter=true&transparent=true&theme=${getComputedStyle(root).colorScheme}`; stage.append(say, f);
  f.alive = () => { clearTimeout(wait); f.hidden = false; say.replaceChildren('Live from X, newest first. ', go); $$('[data-post]', stage).forEach(p => p.remove()) };
  const wait = setTimeout(() => {
    if (!f.isConnected) return; f.hidden = true;   // it stays there: if X wakes up later, alive() brings it back
    const posts = stage.previousElementSibling.dataset.wall.split(' '), some = []; while (some.length < 3 && posts.length) some.push(...posts.splice(Math.floor(Math.random() * posts.length), 1));
    say.replaceChildren('X\'s own live box is taking a nap: its script is broken on their side. Until they fix it, here are three posts by fellowz on our wall of quotes, picked by the dice. ', go); stage.append(...some.map(n => postOnX(n, 'A post on X by a fellow')));
  }, 8000);
};

function initPage() {
  if ($('[data-doom]')) doom($('[data-doom]'), () => calm());
  if (calm()) $$('#main video').forEach(v => v.pause());
  $$('#main table').forEach(tableParts);
  $$('.doc pre').forEach(p => {
    const b = document.createElement('button'), text = $('code', p).textContent;
    b.textContent = document.body.dataset.page === 'prompts' ? 'Copy prompt' : 'Copy'; b.className = 'main-btn'; p.prepend(b);
    const own = text.match(OWN), box = own && document.createElement(own[1] === 'text' ? 'textarea' : 'input');
    if (own) { box.className = 'own'; box.placeholder = box.ariaLabel = own[1] === 'text' ? 'Paste your text here, then press Copy prompt' : 'Describe your picture here, then press Copy prompt'; p.before(box); box.oninput = () => $('code', p).textContent = box.value.trim() ? fillIn(text, box.value) : text }
    b.onclick = () => copy(own ? fillIn(text, box.value) : text, b);
  });
  // the Site talks back (talk.js)
  const crown = $('#speak-to-me'); if (crown && typeof siteTalk === 'function') { const room = document.createElement('div'); crown.nextElementSibling.textContent = "Go on. I'm listening, mostly to myself."; crown.nextElementSibling.after(room); siteTalk(room) }
  // a line that starts with a frame holds links to posts on X. A press opens the post right here, X hears nothing before that. In the offline file they stay links
  if (!window.OFFLINE && location.protocol !== 'file:') $$('.posts').forEach(p => {
    const links = $$('a', p), stage = document.createElement('div'); stage.className = 'stage'; p.after(stage);
    links.forEach(a => {
      const b = document.createElement('button'), id = a.href.match(/(?:status|lists)\/(\d+)/)[1]; b.type = 'button'; b.textContent = a.textContent; b.setAttribute('aria-expanded', false); a.replaceWith(b);
      if (a.href.includes('/lists/')) return b.onclick = () => liveList(b, a, id, stage);
      b.onclick = () => {
        const open = $(`[data-post="${id}"]`, stage); b.setAttribute('aria-expanded', !open); if (open) return stage.replaceChildren(...[...stage.children].filter(f => f !== open));
        stage.append(postOnX(id, b.textContent + ', a post on X'));
      };
    });
    [...p.childNodes].forEach(n => { if (links.length && n.nodeType === 3) n.textContent = n.textContent.replace(' · ', ' ') });
    if (!links.length) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Open them all'; p.append(' ', b); b.onclick = () => { $$('.fold:has(.posts)').forEach(d => d.open = true); $$('.posts [aria-expanded=false]').forEach(x => x.click()); b.hidden = true } }
  });
  $$('.doc h2[id], .doc h3[id]').forEach(h => {
    const a = document.createElement('a'); a.href = '#' + h.id; a.className = 'here'; a.textContent = '#';
    a.setAttribute('aria-label', 'Link to ' + h.textContent); h.append(a);
  });

  $$('[data-search]').forEach(b => b.onclick = openSearch);

  // filter on the tools page and on the page with all fellowz
  const people = document.body.dataset.page === 'fellowz';
  if (people || document.body.dataset.page === 'tools') {
    const rows = $$(people ? '.wall .say' : '.doc tbody tr'), bar = document.createElement('div'); bar.className = 'filter';
    bar.innerHTML = people ? '<input type="search" placeholder="Find yourself, or music, games, horror…" aria-label="Find a fellow"><button type="button" class="main-btn" data-tool>Say hello 2 somebody</button><output></output>' : '<input type="search" placeholder="Filter: music, video, voice…" aria-label="Filter tools"><label><input type="checkbox" value="open"> Open source</label><label><input type="checkbox" value="local"> On your own computer</label><button type="button" data-tool>Pick one for me</button><output></output>';
    $('.doc h2').before(bar);
    const input = $('input', bar), out = $('output', bar);
    const heading = r => { let e = r.closest('.table, .wall'); while (e && e.tagName !== 'H2') e = e.previousElementSibling; return e };
    rows.forEach(r => { r.h = heading(r); r.t = norm(r.textContent + ' ' + r.h.textContent) });
    const run = () => {
      const words = norm(input.value).split(/\s+/).filter(Boolean), on = v => $(`[value=${v}]`, bar)?.checked;
      const active = words.length || on('open') || on('local'); let n = 0;
      rows.forEach(r => {
        const ok = words.every(w => r.t.includes(w)) && (!on('open') || /open source|agpl|gpl-|apache-2|\bmit\b/.test(r.t)) && (!on('local') || /own computer|without internet|local model|cards on windows/.test(r.t));
        r.hidden = !ok; n += ok;
      });
      $$('.doc > *').forEach(e => {
        if (e === bar || e.tagName === 'H1' || e.classList.contains('edit')) return;
        if (e.matches('.table, .wall')) e.hidden = !$$('tbody tr, .say', e).some(r => !r.hidden);
        else if (e.tagName === 'H2') e.hidden = active && !rows.some(r => r.h === e && !r.hidden);
        else e.hidden = !!active;
      });
      out.textContent = `${n} ${people ? 'fellow' : 'tool'}${n === 1 ? '' : people ? 'z' : 's'}`;
    };
    bar.oninput = run; run();
    let had;
    $('[data-tool]', bar).onclick = () => {
      const free = rows.filter(r => !r.hidden && r !== had); if (!free.length) return;
      had?.classList.remove('picked'); had = free[Math.floor(Math.random() * free.length)]; had.classList.add('picked');
      had.scrollIntoView({ block: 'center' });
      if (!people) return out.textContent = 'Try ' + $('td', had).textContent;
      const to = document.createElement('a'); to.href = $('.who a', had).href; to.textContent = `This is ${$('.who', had).firstChild.textContent.trim()}. Say hello on X`; out.replaceChildren(to);
    };
  }

  // Tha SlopPad: a guestbook that lives in the issues of our GitHub repository
  const pad = $('#sloppad');
  if (pad) {
    const list = $('.entries', pad), said = $('.said', pad), find = $('[data-find]', pad);
    const LINKS = /https?:|www\.|\b[\w-]+\.(com|net|org|io|xyz|ru|cn|shop|store|top|info|link|site|online|club|me|gg|ly|co|app|dev|ai)\b/i;
    // Everything here is written by strangers: it only ever becomes text, never HTML.
    const read = issues => {
      const seen = new Set(), perDay = {};
      return issues.filter(i => /^sloppad\b/i.test(i.title) && !i.pull_request && i.state_reason !== 'not_planned' && i.user).sort((a, b) => a.number - b.number).map(i => {
        const body = String(i.body || '').replace(/\r/g, '').split('<!--').map((s, n) => n ? s.split('-->').slice(1).join('-->') : s).join(''), part = {};   // without the hidden notes of the form
        body.split(/^### /m).slice(1).forEach(s => { const [h, ...rest] = s.split('\n'); part[/who/i.test(h) ? 'who' : /message/i.test(h) ? 'text' : h] ??= rest.join('\n').trim() });
        const text = (part.text ?? body).replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim();
        return { name: i.user.login, bot: /slopper/i.test(part.who || '') || i.user.type === 'Bot', date: i.created_at.slice(0, 10), url: `https://github.com/${REPO}/issues/${Number(i.number)}`, text };
      }).filter(e => {
        const same = norm(e.text), day = e.name + e.date;
        if (!e.text || e.text === '_No response_' || e.text.length > 600 || LINKS.test(e.text) || seen.has(same) || (perDay[day] || 0) >= 3) return false;
        seen.add(same); perDay[day] = (perDay[day] || 0) + 1; return true;
      }).map((e, n) => ({ ...e, n: n + 1 })).reverse();
    };
    const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e };
    let all = [];
    // "#0004" in a message becomes a link to that message, so people and AIs can answer each other
    const wordz = text => {
      const p = el('p', 'text', '');
      text.split(/(#\d{4}\b)/).forEach((t, k) => {
        if (k % 2 && all.some(e => e.n === +t.slice(1))) { const a = el('a', '', t); a.href = '#m' + t.slice(1); a.onclick = () => { if (find.value) { find.value = ''; show() } }; p.append(a) }
        else p.append(t);
      });
      return p;
    };
    const show = () => {
      const words = norm(find.value).split(/\s+/).filter(Boolean), hits = all.filter(e => words.every(w => norm(e.name + ' ' + e.text + (e.bot ? ' slopper' : ' fellow')).includes(w)));
      list.replaceChildren(...hits.map(e => {
        const li = document.createElement('li'), head = el('p', 'who', ''), a = el('a', '', '#' + String(e.n).padStart(4, '0')); a.href = e.url;
        head.append(a, el('b', '', e.name), el('span', e.bot ? 'kind bot' : 'kind', e.bot ? 'slopper' : 'fellow'), el('time', '', e.date));
        li.id = 'm' + String(e.n).padStart(4, '0'); li.append(head, wordz(e.text)); return li;
      }));
      said.textContent = !all.length ? 'Nobody has signed yet. The first line of history is yours.' : words.length ? `${hits.length} of ${all.length} messages` : `${all.length} ${all.length === 1 ? 'message' : 'messages'}, newest first`;
    };
    find.oninput = show; $('.find', pad).onsubmit = e => e.preventDefault();
    // GitHub answers a visitor 60 times an hour, so read on arrival, on coming back and on request only.
    // Its list can be a minute old: after signing, look every 10 seconds, 9 times at most.
    let last = 0, waiting = 0;
    const note = $('.signed', pad), load = () => {
      const newest = all[0]?.url; last = Date.now();
      return fetch(`https://api.github.com/repos/${REPO}/issues?state=all&per_page=100${waiting ? '&fresh=' + last : ''}`, { cache: 'no-cache', headers: { Accept: 'application/vnd.github+json' } })
        .then(r => { if (!r.ok) throw r; return r.json() }).then(d => {
          all = read(d); show();
          if (waiting && all[0] && all[0].url !== newest) { waiting = 0; note.textContent = `Message #${String(all[0].n).padStart(4, '0')} just came in. It is on the wall above.` }
        }).catch(() => { said.textContent = 'No carrier. GitHub did not answer. Try again in a while.' });
    };
    const back = () => {
      if (document.hidden || Date.now() - last < (waiting ? 4000 : 60000)) return;
      load().then(() => {
        if (!waiting) return;
        note.textContent = --waiting ? 'Pressed Create? Then your message is on its way. GitHub can take a minute.' : 'Nothing new came in. Did you press Create? Then press Refresh in a few minutes.';
        if (waiting) setTimeout(back, 10000);
      });
    };
    document.addEventListener('visibilitychange', back); addEventListener('focus', back);
    $('[data-refresh]', pad).onclick = () => { said.textContent = 'Dialling in…'; load() };
    load();
    // The Contact buttons on the site open this same form.
    const contact = () => {
      if (location.hash !== '#contact') return;
      const box = $('[name=message]', pad); box.value ||= 'Hey Milscap, '; box.focus({ preventScroll: true });
    };
    contact(); addEventListener('hashchange', contact);
    $('.sign', pad).onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target), text = String(f.get('message')).trim();
      if (!text) return;
      if (LINKS.test(text)) { note.textContent = 'That looks like it has a link in it. Links do not show up here, so take it out first.'; return }
      const url = `https://github.com/${REPO}/issues/new?` + new URLSearchParams({ template: '6-sloppad.yml', title: 'SlopPad: ' + text.replace(/\s+/g, ' ').slice(0, 40), who: f.get('who'), message: text }), a = el('a', '', 'Open GitHub here');
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; waiting = 9;
      note.replaceChildren('GitHub opens in another tab. Press Create there, then come back here: your message appears by itself. No new tab? ', a, '.');
      open(url, '_blank', 'noopener,noreferrer');
    };
  }

  // submit your slop: GitHub or the visitor's own mail program sends it, we keep nothing
  const feed = $('.feed');
  if (feed) {
    const say = $('.fed', feed), field = name => $(`[name=${name}]`, feed), kind = field('kind'), want = new URLSearchParams(window.QUERY ?? location.search);
    if (want.get('kind')) kind.value = [...kind.options].find(o => o.value.toLowerCase().includes(want.get('kind').toLowerCase()))?.value || kind.value;
    ['maker', 'what', 'link'].forEach(k => { if (want.get(k)) field(k).value = want.get(k).slice(0, 2000) });
    // a slopPunk to claim: show the face, and say so if somebody else has it already
    const face = $('.claimed', feed), pic = new Image(), maker = SITE + 'slop_punkz.html#', look = () => {
      const punk = /slopPunk/.test(kind.value), link = field('link').value.trim(); face.hidden = !punk; if (!punk || typeof PUNKZ === 'undefined') return;
      const open = link.startsWith(maker) && PUNKZ.open(link.slice(maker.length)), taken = open && open[0] && PUNKZ.TAKEN[PUNKZ.faceprint(...open)];
      pic.hidden = !(open && open[0]); if (!pic.hidden) pic.src = PUNKZ.pfp(PUNKZ.pixels(...open));
      const now = pic.hidden ? 'none' : taken ? 'taken' : 'free'; $$('[data-claim]', face).forEach(p => p.hidden = p.dataset.claim !== now); $('[data-claim=taken] b', face).textContent = taken || '';
    };
    if (/slopPunk/.test(kind.value)) {
      if (want.get('maker') && !want.get('link') && typeof PUNKZ !== 'undefined') field('link').value = maker + PUNKZ.linkOf(want.get('maker'), want.get('face'));
      field('what').value ||= 'This slopPunk is mine. I wear it here: ';
    }
    pic.className = 'mug'; pic.alt = ''; face.prepend(pic); kind.addEventListener('change', look); field('link').addEventListener('input', look); look();
    // a letter to the Site: the same form, other words
    const ask = $('[data-ask]', feed), sign = $('[data-sign]', feed), what = field('what'), plain = [ask.textContent, what.placeholder, sign.textContent], post = () => { const l = /letter/.test(kind.value); $('[data-letter]', feed).hidden = !l; [ask.textContent, what.placeholder, sign.textContent] = l ? ['Dear Site,', 'What does this button do?', 'Signed'] : plain };
    kind.addEventListener('change', post); post();
    feed.onsubmit = e => {
      e.preventDefault();
      const f = Object.fromEntries([...new FormData(feed)].map(([k, v]) => [k, String(v).trim()])), title = `Slop: ${f.what.replace(/\s+/g, ' ').slice(0, 60)}`;
      if (e.submitter?.value === 'mail') {
        const text = `Kind: ${f.kind}\nWhat: ${f.what}\nLink: ${f.link || 'none'}\nMade by: ${f.maker}\nMay you use it: ${f.use}\n\nThis slop is public, or it is mine and I want it to be.`;
        location.href = `mailto:pacslim@hotmail.com?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`;
        say.textContent = 'Your mail program opens with everything filled in. You can add a picture there. Then press Send.'; return;
      }
      const a = document.createElement('a'); a.href = `https://github.com/${REPO}/issues/new?` + new URLSearchParams({ template: '7-slop.yml', title, ...f });
      a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Open GitHub here';
      say.replaceChildren('GitHub opens in another tab with everything filled in. You can drop a picture in there. Then press Create. No new tab? ', a, '.'); open(a.href, '_blank', 'noopener,noreferrer');
    };
  }

  // breaking news can be closed, once per headline
  const news = $('.breaking');
  if (news) { const id = news.dataset.id; if (stored('news') === id) news.hidden = true; $('button', news).onclick = () => { store('news', id); news.hidden = true } }

  // slop machine
  const machine = $('.machine[data-reels]');
  if (machine) {
    // an idea from a fellow is ['the idea', 'maker'], and MAKER says where the original lives
    const MAKER = {
      'AI Slop FM': 'projects.html#radio--charts', 'Adam Howe': 'projects.html#music', Acidsmooth: 'projects.html#music', 'Andy Imp Labs': 'games.html#snail-force', Azhati: 'lore.html#the-sloppening-started-by-azhati',
      'Bart Allen': 'lore.html#fe-ral-by-bart-allen', 'Ben Griffin': 'lore.html#tha-trenchez-by-ben-griffin', 'Christine Castro': 'projects.html#shows-notes--writing', 'Cyrene Corvain': 'projects.html#music', Dave: 'lore.html#home--by-dave',
      Dawnix: 'lore.html#error-418-by-milscap--dawnix', 'Doughnuts in November': 'lore.html#doughnuts-in-november', Eight8Eight: 'projects.html#shows-notes--writing', 'Fade to Dust': 'lore.html#ai-multiverse-by-fade-to-dust', 'Gavin gunhold': 'lore.html#slop-vs-the-4a-alliance-an-idea-by-gavin-gunhold',
      Grok: 'lore.html#the-golden-nuclear-taco-by-milscap--grok', iNSo: 'lore.html#the-duck-lab-by-ow-kewl', Joshua: 'lore.html#the-great-muffin-war-by-milscap--dawnix', metsofny: 'projects.html#music', Milscap: 'lore.html#the-great-muffin-war-by-milscap--dawnix',
      'NEON//SYNTAX': 'lore.html#neonsyntax-by-milscap', 'Nivok Spilkommen': 'projects.html#music', 'Ow Kewl': 'lore.html#the-duck-lab-by-ow-kewl', Pixie: 'projects.html#open-to-join', 'Purple Wisdom': 'lore.html#agents-of-masokist-by-purple-wisdom',
      'the Site': 'shameless.html', 'TheLionKD': 'games.html#deck-the-halls', 'Upstairs Room Software': 'games.html#a-bridge-too-far'
    };
    const R = {
      Who: ['a duck in a lab coat', 'a retired space admiral', 'a goth magpie', 'a union electrician who turned wizard', 'a mall Santa with a past', 'a very small knight', 'an accountant from the year 3000', 'a raccoon in a trench coat', 'a neon pop idol on her day off',
        ['a penguin mayor', 'Dave'], ['a dragon who is also a couch', 'Dave'], ['an elf admiral under an enormous velvet hat', 'Dave'], ['a teapot with opinions', 'Dawnix'], ['a rubber duck working under cover', 'Ow Kewl'], ['a crab monster who thinks he is a pro wrestler', 'Bart Allen'],
        ['a punk band of masked wrestlers', 'Doughnuts in November'], ['two AI music agents on the run', 'Purple Wisdom'], ['an intergalactic tax accountant', 'Christine Castro'], ['a space kitten with a tiny helmet', 'Christine Castro'], ['a macho Santa with a snowball cannon', 'Joshua'],
        ['a golden taco with its own security team', 'Grok'], ['a goblin in goggles who guards tacos', 'Grok'], ['a jury of talking tacos', 'Milscap'], ['a website that thinks it is a king', 'the Site'], ['a sad muffin that forgot its dreams', 'the Site'], ['a vampire rock singer with a broken heart', 'Fade to Dust'],
        ['a secret legion of overdosed prompt wranglers', 'Gavin gunhold'], ['a snail on a special mission', 'Andy Imp Labs'], ['a psychedelic jester', 'Acidsmooth'], ['a vampire made of chocolate cereal', 'TheLionKD'], ['a singing hologram who refuses to switch off', 'NEON//SYNTAX']],
      Does: ['guards the last muffin', 'opens a hotel for lost ideas', 'conducts an orchestra of kettles', 'teaches a robot to waltz', 'smuggles glitter across the border', 'signs autographs for pigeons', 'repairs the moon with tape', 'wins a race by accident', 'delivers tacos through a portal',
        ['loses an argument with a clipboard', 'Dave'], ['hands out sandwiches that multiply', 'Dave'], ['taps a foot after 47,382,609 tokens', 'Ow Kewl'], ['lets the hips capitulate', 'Ow Kewl'], ['hands out slop medals', 'Ow Kewl'], ['has FOMOOS, the fear of missing out on slop', 'Ow Kewl'],
        ['fires muffins from a super soaker', 'Milscap'], ['raps like a machine, mean, not alike a bean', 'Milscap'], ['apologizes to a bean taco, in writing', 'Milscap'], ['presses CTRL+Z on the whole battlefield', 'Dawnix'], ['launches a currency backed by muffins', 'Dawnix'],
        ['turns into kitchenware halfway through', 'Dawnix'], ['holds the taco line', 'Grok'], ['steals a bassline from a laboratory', 'iNSo'], ['escapes from a streaming giant', 'Purple Wisdom'], ['rescues Santa from a mad professor', 'Doughnuts in November'], ['protects a picture from an angry mob of monsters', 'Azhati'],
        ['hosts a radio show that plays anything', 'AI Slop FM'], ['kisses the crown, but only for a taco', 'the Site']],
      Where: ['in a neon bakery at 3 AM', 'on a snowed-in space station', 'in a cathedral made of speakers', 'at a flooded amusement park', 'inside a vending machine', 'on the roof of a haunted library', 'in a Dutch canal, underwater', 'at the Slopmass market at the end of time', 'in a laundromat on Mars', 'backstage, five minutes before the show',
        ['under four moons, one of them shattered', 'Bart Allen'], ['in a vault with seven security cameras', 'Grok'], ['in an orange lab full of synthesizers', 'Ow Kewl'], ['on a rooftop in Tokyo, in the midnight rain', 'NEON//SYNTAX'], ['in a huge city underground', 'Ben Griffin'], ['in the Museum of Beautiful Failures', 'Dave'],
        ['at a dark carnival', 'Cyrene Corvain'], ['at the bottom of a mechanical sea', 'Eight8Eight'], ['on a river with far too many bridges', 'Upstairs Room Software'], ['on a beach holiday of exactly four minutes', 'Nivok Spilkommen'], ['on the witness stand of the taco court', 'Milscap'], ['in a video shop that never existed', 'Gavin gunhold'], ['behind a crown in a menu', 'the Site']],
      Style: ['1990s CD-ROM box art', 'watercolour storybook', 'cyberpunk anime, magenta and cyan', 'stop-motion clay', 'velvet blacklight poster', 'old Dutch oil painting', 'claymation Slopmass special', 'pixel art, 16 colours', 'black-and-white monster film', 'stained glass',
        ['worn VHS cover, eighties action', 'Gavin gunhold'], ['vintage monster movie poster', 'Azhati'], ['toy bricks and clay figures', 'metsofny'], ['night vision security camera', 'Grok'], ['Commodore 64 loading screen', 'Upstairs Room Software'], ['psychedelic blues album cover', 'Adam Howe'], ['glittery homepage from 1999', 'Pixie'], ['neon graffiti, dripping with slop', 'Milscap']]
    }, by = {};
    for (const k in R) R[k] = R[k].map(v => { if (typeof v === 'string') return v; by[v[0]] = v[1]; return v[0] });
    const pick = (a, not) => { let v; do v = a[Math.floor(Math.random() * a.length)]; while (v === not); return v };
    const reels = $('.reels', machine), text = $('code', machine), now = {};
    const idea = () => `${now.Who[0].toUpperCase() + now.Who.slice(1)} ${now.Does} ${now.Where}`;
    const thanks = document.createElement('p'); thanks.className = 'small'; text.closest('pre').after(thanks);
    const show = () => {
      text.textContent = `${idea()}. Style: ${now.Style}. One clear subject, strong lighting, readable as a small picture, no text, no logo.`;
      const who = [...new Set(Object.values(now).map(v => by[v]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
      thanks.replaceChildren(...(who.length ? ['Slop borrowed from '] : ['House slop, straight from our own barrel.']));
      who.forEach((n, i) => { const a = document.createElement('a'); a.href = MAKER[n]; a.textContent = n; thanks.append(i ? (i === who.length - 1 ? ' and ' : ', ') : '', a) });
      if (who.length) thanks.append('. Go and see the original.');
    };
    // a reel shows its idea in the middle, with a bit of its neighbours above and below
    const strip = (b, old) => {
      const list = R[b.dataset.k], cells = [pick(list, now[b.dataset.k]), now[b.dataset.k], ...(old ? [...Array(12)].map(() => pick(list)) : []), ...(old ? [old] : []), pick(list, old || now[b.dataset.k])];
      $('.strip', b).replaceChildren(...cells.map((t, i) => { const s = document.createElement('span'); s.textContent = t; if (i !== 1) s.ariaHidden = 'true'; return s }));
      return cells.length;
    };
    const slot = document.createElement('div'), sign = document.createElement('p'), lever = document.createElement('button');
    slot.className = 'slot'; sign.className = 'neon'; sign.textContent = 'Slop-o-matic'; sign.ariaHidden = 'true';
    lever.className = 'lever'; lever.type = 'button'; lever.tabIndex = -1; lever.ariaHidden = 'true'; lever.innerHTML = '<span></span>';
    reels.replaceWith(slot); slot.append(sign, reels, lever);
    slot.insertAdjacentHTML('beforeend', '<div class="drops" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>');
    for (const k in R) {
      now[k] = pick(R[k]); const b = document.createElement('button'); b.className = 'reel'; b.setAttribute('aria-pressed', false);
      b.innerHTML = `<b>${k}<i></i></b><span class="win"><span class="strip"></span></span>`; b.dataset.k = k; strip(b);
      b.onclick = () => { const h = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', h); $('i', b).textContent = h ? 'held' : '' };
      reels.append(b);
    }
    const perfect = () => now.Who.startsWith('a duck') && now.Does.includes('last muffin') && now.Where.includes('bakery');
    const check = () => { if (perfect()) { text.textContent += '\n\n🦆 Quack. You found the perfect picture. Third word: the first thing the duck does.' } };
    show();
    // a device can ask for less motion. Then the reels stand still, unless this visitor wants them to roll
    let go = false; slot.classList.toggle('roll', !calm(true));
    if (calm(true)) {
      const p = document.createElement('p'), b = document.createElement('button'); p.className = 'small'; b.type = 'button'; b.textContent = 'Roll anyway';
      p.append('Less movement is on, so the reels stand still. ', b); slot.after(p);
      b.onclick = () => { go = true; store('roll', 1); slot.classList.add('roll'); p.remove(); spin() };
    }
    // the reels stop one by one
    const spin = async () => {
      const still = calm(true) && !go;
      if (slot.classList.contains('spinning')) return;
      const free = $$('.reel', machine).filter(b => b.getAttribute('aria-pressed') !== 'true'), buttons = $$('[data-spin], [data-copy], [data-share-idea]', machine);
      $('[data-share-place]', machine).replaceChildren(); slot.classList.remove('landed');
      const rolls = free.map((b, i) => {
        const k = b.dataset.k, old = now[k]; now[k] = pick(R[k], old);
        const n = strip(b, !still && old), y = v => ({ transform: `translateY(calc(var(--cell) * ${v}))` });
        return still ? 0 : $('.strip', b).animate([y(2.5 - n), { ...y(-.3), offset: .93 }, y(-.5)], { duration: 1000 + i * 450, easing: 'cubic-bezier(.2,.5,.3,1)' }).finished.then(() => strip(b));
      });
      if (!still && free.length) {
        slot.classList.add('spinning'); sign.textContent = 'Sloppin…'; buttons.forEach(b => b.disabled = true);
        await Promise.allSettled(rolls);
        slot.classList.remove('spinning'); slot.classList.add('landed'); buttons.forEach(b => b.disabled = false);
      }
      sign.textContent = free.length ? pick(['Fresh slop!', 'Extra sloppy!', 'Slop jackpot!', 'Certified slop!', 'Slop till you drop!'], sign.textContent) : 'Let one go!';
      show(); check();
    };
    $('[data-spin]', machine).onclick = lever.onclick = spin;
    $('[data-copy]', machine).onclick = e => copy(text.textContent, e.target);
    shareButton($('[data-share-idea]', machine), $('[data-share-place]', machine), () => ({ kind: 'idea', it: `${idea()}, ${now.Style}`, url: SITE }));

    // horde.js makes the picture
    pictureMaker($('[data-horde]', machine), { idea: () => ({ title: `${idea()}, ${now.Style}`, prompt: `${now.Style}. ${idea()}. One clear subject, strong lighting` }) });
  }

  // the games: games.js
  if ($('.game') && typeof arcade === 'function') arcade();

  // membership card: card.js
  const card = $('[data-card]'); if (card) cardMaker(card);

  // charts
  const charts = $('#charts');
  if (charts) {
    const say = $('.said', charts), live = $('.live', charts), num = n => n.toLocaleString('en'), who = Object.fromEntries(MAKERS.map(m => [m.channel, m]));
    const link = (href, text) => { const a = document.createElement('a'); a.href = href; a.textContent = text; return a };
    const makers = stats => {
      const t = document.createElement('table'), row = (tag, ...c) => { const r = document.createElement('tr'); c.forEach((x, i) => { const d = document.createElement(tag); if (tag === 'td' && i) d.dataset.label = head[i]; d.append(x); r.append(d) }); return r };
      const head = stats ? ['Maker', 'On X', 'Subscribers', 'Channel views'] : ['Maker', 'On X'], s = Object.fromEntries((stats || []).map(c => [c.id, c]));
      const order = stats ? stats.map(c => who[c.id]).filter(Boolean) : [...MAKERS].sort((a, b) => a.name.localeCompare(b.name));
      const th = document.createElement('thead'), tb = document.createElement('tbody'); th.append(row('th', ...head));
      order.forEach(m => tb.append(row('td', link('https://www.youtube.com/channel/' + m.channel, m.name), link('https://x.com/' + m.x, '@' + m.x), ...(stats ? [s[m.channel].subscribers === null ? 'hidden' : num(s[m.channel].subscribers), num(s[m.channel].views)] : []))));
      t.append(th, tb); t.ariaLabel = 'The makers and their channels'; tableParts(t); $('.makers', charts).replaceChildren(t);
    };
    const show = d => {
      if (Date.now() - new Date(d.updated) > 30 * 864e5) throw 0;
      const list = d.videos.filter(v => who[v.channel]), top = $('.top', charts), more = $('[data-more]', charts); let n = 0;
      more.onclick = () => { list.slice(n, n += 20).forEach(v => { const li = document.createElement('li'), t = document.createElement('div'), s = document.createElement('small'), c = document.createElement('span'); s.append(link('https://www.youtube.com/channel/' + v.channel, who[v.channel].name)); t.append(link('https://www.youtube.com/watch?v=' + v.id, v.title), s); c.textContent = num(v.views) + (v.views === 1 ? ' view' : ' views'); li.append(t, c); top.append(li) }); more.hidden = n >= list.length };
      more.onclick(); makers(d.channels); live.hidden = false;
      const quiet = list.filter(v => v.views < 100), pool = quiet.length ? quiet : list.slice(-20);
      $('[data-gem]', charts).onclick = () => { const v = pool[Math.floor(Math.random() * pool.length)]; $('.gem', charts).replaceChildren(link('https://www.youtube.com/watch?v=' + v.id, v.title), ' by ' + who[v.channel].name) };
      say.textContent = 'Numbers from YouTube, read on ' + new Date(d.updated).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' }) + '.';
    };
    makers();
    fetch('https://raw.githubusercontent.com/pacslim/fellowship-of-the-slop-toolkit/data/charts.json').then(r => r.ok ? r.json() : Promise.reject()).then(show)
      .catch(() => say.textContent = navigator.onLine ? 'There are no view counts at the moment. The makers and their channels are below.' : 'You are offline. The numbers appear when you have internet.');
  }

  // the playlist player: nothing connects to YouTube until a visitor presses a button
  const LIST = 'PLZc0aQXOYoTE';
  const play = (box, video, title = 'Playlist AI ART(ist) on YouTube') => {
    const f = document.createElement('iframe'); f.title = title; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = `https://www.youtube-nocookie.com/embed/${video}?list=${LIST}`;
    $$('iframe, [data-play], .small', box).forEach(e => e.remove()); box.prepend(f); return f;
  };
  $$('[data-play]').forEach(b => b.onclick = () => {
    if (location.protocol === 'file:') return window.open('https://www.youtube.com/playlist?list=' + LIST, '_blank', 'noopener,noreferrer');
    play(b.closest('.player'), 'videoseries');
  });
  // the trailer: first that film, and then the playlist goes on
  $$('[data-film]').forEach(b => b.onclick = () => {
    if (location.protocol === 'file:') return window.open('https://www.youtube.com/watch?v=' + b.dataset.film, '_blank', 'noopener,noreferrer');
    const box = b.closest('.player'), f = play(box, b.dataset.film, b.dataset.title); f.src += '&autoplay=1'; b.remove(); f.focus();
  });
  // watching together without a server: every full minute has its own maker to open with, so whoever presses in the same minute gets the same video at the same moment
  $$('[data-together]').forEach(b => { let timer; b.onclick = () => {
    if (location.protocol === 'file:') return window.open(SITE + '#watch', '_blank', 'noopener,noreferrer');
    const box = b.closest('.player'), say = $('[role=timer]', box), minute = Math.floor(Date.now() / 6e4) + 1;
    const makers = MAKERS.filter(m => m.video), maker = makers[minute % makers.length], f = play(box, maker.video);
    const tick = () => {
      if (!f.isConnected) return clearInterval(timer);
      const left = minute * 60 - Math.floor(Date.now() / 1e3);
      if (left > 0) return say.textContent = `Starts in ${left} s with ${maker.name}. Does a friend see another name? Then all press the button again.`;
      clearInterval(timer); say.textContent = 'Did somebody pause or get an ad? Then all press the button again.';
      if (!document.hidden) { f.scrollIntoView({ block: 'center' }); f.src += '&autoplay=1' }
    };
    clearInterval(timer); timer = setInterval(tick, 200); tick();
  } });

  // the lost page and the vault
  const pip = $('.pip'); let pokes = 0;
  if (pip) pip.onclick = () => { if (++pokes === 3) { const p = document.createElement('p'); p.setAttribute('role', 'status'); p.textContent = '🐧 *burp* A crumb of paper falls out. It says: “First word: ' + atob('ZXZlcnk=') + '.”'; pip.closest('p').after(p) } };
  const vault = $('#vault');
  if (vault) {
    const said = $('.said', vault), open = async words => {
      const lock = JSON.parse(vault.dataset.lock), bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), c = crypto.subtle;
      const base = await c.importKey('raw', new TextEncoder().encode(words), 'PBKDF2', false, ['deriveKey']);
      const key = await c.deriveKey({ name: 'PBKDF2', salt: bytes(lock.salt), iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const text = new TextDecoder().decode(await c.decrypt({ name: 'AES-GCM', iv: bytes(lock.iv) }, key, bytes(lock.data)));
      store('keeper', words); const p = document.createElement('p');
      p.innerHTML = 'Your <a href="membership-card.html">membership card</a> now has a gold seal. Tell people you found it, but please don\u2019t tell them how.';
      vault.innerHTML = '<h1>The door opens</h1>' + text; vault.append(p); drip();
      // the first one gets into the Lore, the History and the news
      const first = vault.dataset.first, claim = document.createElement('div'); vault.append(claim);
      if (first) { claim.innerHTML = '<h2>You are not the first</h2><p></p>'; $('p', claim).textContent = `${first} got here before you. But the vault still counts you as family.`; return }
      claim.innerHTML = '<h2>Are you the first?</h2><p>Nobody has claimed the vault yet. The first one gets a place in our Lore and our History, and breaking news on every page. Type the name you want to be known by. You get a proof that only somebody who opened this door can make.</p><form class="door"><label for="claimer">Your name</label><input id="claimer" maxlength="60" required><button class="main-btn">Make my proof</button></form><div role="status"></div>';
      $('form', claim).onsubmit = async e => {
        e.preventDefault(); const name = $('#claimer').value.trim(), out = $('[role=status]', claim); if (!name) return;
        const code = await proofOf(words, name), body = `I opened the vault.\n\nName: ${name}\nProof: ${code}\n\nYou may put this name on the site, in the Lore, the History and the breaking news.`;
        out.innerHTML = '<p>Your proof is <strong></strong>. The words are not in it, so it gives nothing away. Send it to Milscap:</p><p class="row"><a class="btn main-btn" target="_blank" rel="noopener noreferrer">Claim it on GitHub</a><a class="btn">Claim it by mail</a></p><p class="small">On GitHub everybody can see your claim and its date. By sending it you say that your name may be on the site.</p>';
        $('strong', out).textContent = code; const [git, mail] = $$('a', out);
        git.href = `https://github.com/${REPO}/issues/new?` + new URLSearchParams({ title: 'Vault: ' + name, body });
        mail.href = `mailto:pacslim@hotmail.com?subject=${encodeURIComponent('Vault: ' + name)}&body=${encodeURIComponent(body)}`;
      };
    };
    $('form', vault).onsubmit = async e => {
      e.preventDefault(); const w = $('#words').value.toLowerCase().match(/[a-z]+/g) || [];
      if (w.length !== 5) return said.textContent = `The door counts ${w.length} ${w.length === 1 ? 'word' : 'words'}. It wants five.`;
      if (!window.crypto?.subtle) return said.textContent = 'This browser cannot open the door. Try the website, or another browser.';
      said.textContent = 'The door thinks about it…';
      try { await open(w.join(' ')) } catch { said.textContent = 'Nothing happens. Somewhere, a duck sighs.' }
    };
    const before = stored('keeper'); if (before) open(before).catch(() => {});
  }
  dispatchEvent(new Event('newpage')); // for play.js and tour.js
}
if (!window.OFFLINE) initPage();

// a link to something inside a fold-out opens it first
const unfold = () => { const to = location.hash[1] && document.getElementById(decodeURI(location.hash.slice(1))), d = to && to.closest('details'); if (d && !d.open) { d.open = true; to.scrollIntoView() } };
if (!window.OFFLINE) { unfold(); addEventListener('hashchange', unfold) }
// posts from X tell how tall they are, and so does the live list
addEventListener('message', e => {
  if (!['https://platform.twitter.com', 'https://syndication.twitter.com'].includes(e.origin)) return;
  const m = e.data && e.data['twttr.embed'], h = m && m.method === 'twttr.private.resize' && Number(m.params?.[0]?.height);
  $$('.stage iframe').forEach(f => { if (f.contentWindow !== e.source) return; if (h > 0 && h < 5000 && !f.alive) f.height = Math.ceil(h); if (h > 99) f.alive?.() });
});
