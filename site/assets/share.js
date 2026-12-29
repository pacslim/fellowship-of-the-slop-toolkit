// Sharing: ready texts, and one panel for everything people make here. Used by app.js, horde.js and the character card maker.
// shareButton(button, place, () => ({ kind, it, url, file }))   the button opens the panel in place. On a phone it opens the share menu right away
// kind: a list in LINES. it: what was made. url: where to make your own. file: the picture, optional
const SITE = 'https://pacslim.github.io/fellowship-of-the-slop-toolkit/', TAG = '#FellowshipOfTheSlop';

// two helpers for words, for the search and the talking Site. Without accents:
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// The words in the list closest to a mistyped one, or nothing when none is close
const closest = (word, list) => {
  const far = (a, b) => {
    let row = [...Array(b.length + 1).keys()], old = row;
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? old[j - 2] + 1 : 99);
      [old, row] = [row, next];
    }
    return row[b.length];
  };
  const max = word.length < 4 ? 0 : word.length < 7 ? 1 : 2;
  return list.filter(w => Math.abs(w.length - word.length) <= max).map(w => [far(word, w), w]).filter(([n]) => n && n <= max).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, w]) => w);
};

// To add a text, add a line. {it} becomes the picture idea, the card or the page title
const LINES = {
  picture: ['I asked for "{it}". A volunteer\'s graphics card said: sure.', 'Nobody ordered this. Here it is anyway: {it}.', 'Fresh from the slop machine: {it}.', 'My contribution to art history: {it}.', 'Made with AI, and with a straight face: {it}.', 'Today\'s picture: {it}. No further questions.', 'Somewhere a volunteer\'s computer had to draw this: {it}.'],
  idea: ['The slop machine gave me this idea: {it}. Who makes it?', 'Free idea, slightly used: {it}.', 'I dare you to make this: {it}.', 'I pulled the lever and got: {it}.', 'Somebody has to make this: {it}.'],
  member: ['It\'s official. Well, unofficially official: {it} of the Fellowship of the Slop.', 'New card, who dis? {it}, at your service.', 'I have a membership card now: {it}. It opens no doors at all.', 'Please update your records: {it}.', 'Card-carrying member of the Fellowship of the Slop: {it}.'],
  character: ['Meet {it}. I just made the character card.', 'New character, ready to chat: {it}.', '{it} has entered the chat.', 'Say hello to {it}, freshly packed inside a picture.'],
  punk: ['Meet {it}. My new pfp, as in: sloppy profile picture.', 'My new face: {it}. No coin, no hype, just drip.', '{it} would like a word with you.', 'I typed one word and got {it}.', 'New #pfp. Say hello to {it}.'],
  chat: ['I spoke to a website today. It mostly wanted to talk about itself.', 'This website talks back, and it wears a crown.', 'I asked a website a question. It admired its reflection in it.'],
  page: ['Worth a look: {it}, in the free toolkit of the Fellowship of the Slop.', 'Found this in the Fellowship of the Slop toolkit: {it}.', 'If you make things with AI, have a look at this: {it}.'],
  index: ['Free tools, prompts, guides and lore for people who make weird things with AI.', 'Stuck? This site has a slop machine that hands out picture ideas.', 'A free toolkit for AI makers, with a slop problem.'],
  join: ['There is one free seat. There is always one free seat. Come and make weird things with us.', 'You make things with AI, alone in a corner? Come and sit with us.', 'How to join the Fellowship of the Slop: no test, no fee, no follower count.'],
  tools: ['A list of free and open tools for AI music, art, video and games.', 'Looking for a free AI tool? Start with this list.'],
  'which-tool': ['Too many AI tools? This page helps you pick one.', 'Which free AI tool for which job? Here is a short answer.'],
  prompts: ['Prompts you can copy, with notes on what was tested.', 'Steal these prompts. That is what they are for.'],
  guides: ['Short guides on characters, music, video and promotion with AI.', 'Learn to slop properly: short guides for AI makers.'],
  projects: ['Radio, TV, games and music by makers around the Fellowship of the Slop.', 'Look what these AI makers built.'],
  charts: ['Who is on top? The charts of the AI ART(ist) playlist.', 'AI music videos by independent makers, with charts. Press play.'],
  lore: ['There was a Great Muffin War. This page explains it, sort of.', 'The lore of the Fellowship of the Slop. Bring a snack.'],
  characters: ['Characters you may use in your own AI art, music and stories.', 'Need a character? These makers share theirs. Credit them.'],
  history: ['How the Fellowship of the Slop began, with a source for every step.', 'Yes, slop has a history now.'],
  who: ['Who the F made this? The F stands for Fellowship. Probably.', 'The case file: the people and the AIs behind a very sloppy website.'],
  ideas: ['Free ideas for AI makers, looking for somebody to build them.', 'Bored? Pick an idea from this page and build it.'],
  help: ['Your computer could help other people make art, over the internet. Here is how.', 'Small ways to help AI makers, most of them free.'],
  shameless: ['This website brags about itself. Shamelessly.', 'The most modest page on the internet. That is a lie.'],
  sloppad: ['A guestbook like in the nineties, for humans and AI agents. Leave a message.', 'Sign Tha SlopPad. No spam. Slop is welcome.'],
  'membership-card': ['Make your own unofficial official Fellowship of the Slop membership card.', 'Pick a number, invent a title, get a card. It opens no doors.']
};
// an extra line when it fits what was made
const EXTRA = [
  [/christmas|slopmass|santa|snow/i, ['Merry Slopmass.', 'Ho ho slop.', 'Slop bells, slop bells, slop all the way.']], [/robot|cyber|vending machine/i, ['Beep boop.', 'The robots are fine with it.']],
  [/space|moon|mars\b|astronaut/i, ['Houston, we have slop.', 'One small step for slop.']], [/tacos?\b/i, ['Taco approved. 🌮', 'Extra sauce, please. 🌮']],
  [/neon|idol|pop star|concert|show\b/i, ['Turn it up.', 'Encore!']], [/underwater|canal|flooded/i, ['Bring a towel.', 'Mind the fish.']],
  [/haunted|goth|monster|witch|vampire/i, ['Boo.', 'Sleep well.']], [/penguin/i, ['The penguin has spoken.']], [/dragon/i, ['Here be slop.']],
  [/wizard|magic|portal/i, ['It is not a bug, it is magic.']], [/raccoon|magpie|pigeon|cat\b|dog\b|fox/i, ['The animals run this place now.']], [/3 AM|laundromat/i, ['It made sense at 3 AM.']]
];
const pickOther = (list, not) => { const rest = list.filter(l => l !== not); return (rest.length ? rest : list)[Math.floor(Math.random() * (rest.length || list.length))] };
// X counts 280 characters, and every link as 23
const fitsX = (text, url) => text.length + 23 + TAG.length + 5 <= 280;
// ready: texts of the visitor's own, such as a piece of a chat. The first one opens the panel
function shareText({ kind, it = '', url, ready = [] }, not = {}) {
  const line = not.line = (!not.line && ready[0]) || pickOther([...ready, ...(LINES[kind] || LINES.page)], not.line), extra = EXTRA.find(([r]) => r.test(it));
  it = it.trim().replace(/\s+/g, ' ').replace(/[.]+$/, '') || 'something sloppy';
  const fill = s => line.replace('{it}', () => s).replace(/([?!…])\.(?=\s|$)/g, '$1');
  if (!fitsX(fill(it), url)) { while (!fitsX(fill(it + '…'), url)) it = it.slice(0, -1); it = it.replace(/[\s,\uD800-\uDBFF]+$/, '') + '…' }
  const text = fill(it), more = extra && /picture|idea|character/.test(kind) ? ' ' + (not.extra = pickOther(extra[1], not.extra)) : '';
  return (fitsX(text + more, url) ? text + more : text) + `\n${url} ${TAG}`;
}

// prompts with a place for your own words; without words the AI asks for them, instead of using the empty place itself
const OWN = /\[your (text|description)\]/;
const fillIn = (prompt, own) => prompt.replace(OWN, (_, k) => own.trim() || (k === 'text' ? '(I forgot to paste my text. Ask me for it, and do nothing else yet.)' : '[your description]'));

async function copy(text, btn) {
  const old = btn.dataset.label ??= btn.textContent; let ok = true;
  try { await navigator.clipboard.writeText(text) }
  catch {
    const t = document.createElement('textarea'); t.value = text; (btn.closest('dialog') || document.body).append(t); t.select();
    ok = document.execCommand('copy'); t.remove();
  }
  btn.textContent = ok ? 'Copied' : 'Select and copy by hand';
  setTimeout(() => btn.textContent = old, 1500);
  return ok;
}
const asPng = async (blob, name) => {
  if (blob.type !== 'image/png') {
    const b = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0);
    blob = await new Promise(r => c.toBlob(r, 'image/png'));
  }
  return new File([blob], (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'picture') + '.png', { type: 'image/png' });
};

// To add a platform, add it here: t is the text with the link in it, u the link
const enc = encodeURIComponent, bare = (t, u) => t.replace(u, '').replace(TAG, '').trim();
const PEOPLE = {
  X: t => 'https://x.com/intent/post?text=' + enc(t), Bluesky: t => 'https://bsky.app/intent/compose?text=' + enc(t), Threads: t => 'https://www.threads.com/intent/post?text=' + enc(t),
  Mastodon: t => 'https://share.joinmastodon.org/#text=' + enc(t), WhatsApp: t => 'https://wa.me/?text=' + enc(t), Telegram: (t, u) => `https://t.me/share/url?url=${enc(u)}&text=${enc(bare(t, u))}`,
  Reddit: (t, u) => `https://www.reddit.com/submit?url=${enc(u)}&title=${enc(bare(t, u))}`, 'E-mail': t => `mailto:?subject=${enc('Look at this')}&body=${enc(t)}`
};
// these take the link of a page, but no text and no picture
const PAGES_ONLY = {
  Facebook: (t, u) => 'https://www.facebook.com/sharer/sharer.php?u=' + enc(u), LinkedIn: (t, u) => 'https://www.linkedin.com/sharing/share-offsite/?url=' + enc(u),
  Pinterest: (t, u) => `https://www.pinterest.com/pin/create/button/?media=${enc(SITE + 'images/muffin-patch.jpg')}&url=${enc(u)}&description=${enc(bare(t, u))}`,
  Tumblr: (t, u) => `https://www.tumblr.com/widgets/share/tool?canonicalUrl=${enc(u)}&caption=${enc(bare(t, u))}`
};
const APPS = ['Discord', 'Signal', 'Instagram', 'TikTok']; // no share links of their own: the share menu, or copy and paste

function sharePanel(thing) {
  const { url, file, note, whole } = thing, box = document.createElement('div'), last = {}; let copied = false;
  box.className = 'sharing';
  box.innerHTML = `<label>Ready to post, and yours to change <textarea rows="6"></textarea></label>
  <p><button type="button" class="main-btn primary" data-s="send">Share</button><button type="button" data-s="other">Another text</button>${whole ? '<button type="button" data-s="whole">The whole chat</button>' : ''}<button type="button" data-s="text">Copy the text</button>${file ? '<button type="button" data-s="picture">Copy the picture</button>' : '<button type="button" data-s="link">Copy link</button>'}</p>
  <p data-to></p><p class="said" role="status"></p>`;
  const at = s => box.querySelector(s), text = at('textarea'), said = at('.said'), to = at('[data-to]');
  const files = file ? { files: [file] } : {}, can = !!navigator.share && (!file || !!navigator.canShare?.(files));
  const send = () => navigator.share({ ...files, text: text.value }).then(() => true, e => { if (e.name !== 'AbortError') said.textContent = 'The share menu did not open. Use one of the buttons below.' });
  const copyPicture = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })]); return copied = true } catch { return false } };
  const PASTE = 'Picture copied. Paste it in your post with Ctrl+V, or Cmd+V on a Mac.', SAVE = 'This browser cannot copy pictures. Save the picture and add it to your post yourself.';
  text.value = shareText(thing, last); at('[data-s=send]').hidden = !can; said.textContent = note || '';
  for (const [name, link] of Object.entries(file ? PEOPLE : { ...PEOPLE, ...PAGES_ONLY })) {
    const a = document.createElement('a'); a.className = 'btn'; a.textContent = name; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.href = link(text.value, url);
    // a link cannot carry a picture, so it is copied first
    a.onclick = async e => {
      a.href = link(text.value, url);
      if (!file || copied) return;
      e.preventDefault(); const ok = await copyPicture(), w = name === 'E-mail' ? (location.href = a.href) : open(a.href, '_blank', 'noopener,noreferrer');
      if (w?.opener) w.opener = null;
      copied = true; said.textContent = (ok ? PASTE : SAVE) + (w ? '' : ` Now press ${name} again.`);
    };
    to.append(a);
  }
  for (const name of APPS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = b.dataset.app = name; to.append(b) }
  box.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const { s, app } = b.dataset;
    if (s === 'send') send();
    if (s === 'other') { text.value = shareText(thing, last); said.textContent = '' }
    if (s === 'whole') { text.value = `${whole}\n\n${url} ${TAG}`; said.textContent = fitsX(whole, url) ? '' : 'This is a long one. A free account on X takes 280 characters. Chats, forums and paid X accounts take it all.' }
    if (s === 'text') copy(text.value, b);
    if (s === 'link') copy(url, b);
    if (s === 'picture') said.textContent = await copyPicture() ? PASTE : SAVE;
    if (app) {
      if (can && matchMedia('(pointer:coarse)').matches) return send();
      const ok = file ? await copyPicture() : await copy(text.value, b);
      said.textContent = !ok ? (file ? SAVE : 'Select the text above and copy it by hand.') : file ? `Picture copied. Paste it in ${app}, then come back for the text.` : `Text copied. Now paste it in ${app}.`;
    }
  };
  box.send = can && send;
  return box;
}
function shareButton(button, place, make) {
  button.onclick = async () => {
    if (place.firstChild) return place.replaceChildren();
    const thing = await make(); if (!thing) return;
    const panel = sharePanel(thing); place.replaceChildren(panel);
    if (panel.send && matchMedia('(pointer:coarse)').matches) panel.send(); else panel.scrollIntoView({ block: 'nearest' });
  };
}
