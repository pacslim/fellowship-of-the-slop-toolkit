// The light side of every page: slogans, quotes, jokes, fake adverts and Rule 10. Needs app.js.
// To add something, add a line to a list. Calm (Easy access) switches the jokes, the adverts and the winks off; style.css does that.
// Keep out: anything about the puzzle on this site, real brands, and jokes about real people.

// At the bottom of every page. {tools} and friends are counted by build_site.py
const SLOGANS = ['{tools} free tools, {prompts} prompts and one website that loves itself.', 'Free tools, free prompts, free guides. The ego is included.', 'Our own apps. No account, no cookies. We ate the cookies.', 'A slot machine that pays out in picture ideas.',
  'Come for the tools. Stay for the lore.', 'More than a thousand AI videos in one playlist, and a horse that sweeps up at the end.', 'Lore, history and charts. We wrote it all down, so nobody can deny it.', 'The only website that talks back. Go on, press the crown.',
  'Type a word, get a face. Type nonsense, get a better face.', 'Guides for beginners, by people who also pressed the wrong button.', 'Works without internet too. The whole site fits in one file.', 'Made by humans and AIs. We stopped counting fingers.',
  'Leave a message in Tha SlopPad. It gets lonely.', 'Feed your AI our whole site. It is low in calories.', 'Free forever. Nobody here knows how to send an invoice.', 'Spam is not welcome. Slop is.', 'Somebody\'s first song is in here. And somebody\'s hundredth.',
  'Old cartoons, robot dolls and a sheep for your desktop. We have an attic.', 'One picture on X became all this. Sorry, X.', 'Create and spread more AI slop. It is our prime directive.', '{quotes} things people really said. We have the links.', '{pages} pages. The dice knows them all.', 'WE SLOPPERZ DON\'T DIE WE MULTIPLY', '{fellowz} fellowz, and everybody has a face. Go & claim yours.', '{games} games. The coin slot is only for show.'];

// The line about what we are not responsible for: another start and other things every time. All of it is from our own lore.
// Without this script the page shows one fixed line, SLOP in build_site.py
const SORRY = ['We, the staff & the volunteers are not responsible for', 'The staff can\'t help it, & neither can the volunteers. Don\'t blame us for', 'Nobody here takes the blame for', 'We asked the staff, the staff asked the volunteers, & nobody is responsible for', 'Signed by the staff, the volunteers & a duck: we are not responsible for', 'Our lawyer is a penguin. He says we are not responsible for'];
const NOT_US = ['runaway muffins', 'sudden taco cravings', 'self-aware AI slop', 'penguins licking your trophies', 'horses with too many legs', 'anything Kevin did', 'ducks that follow you home', 'crumbs in your keyboard', 'glitter that never goes away', 'teapots with opinions', 'toast that worries about you',
  'websites with a crown', 'medals nobody asked for', 'snails that overtake you', 'sandwiches that multiply', 'herrings with one more question', 'raccoons with spray cans', 'bananas that ring', 'songs that move into your head', 'slime on the ceiling', 'a sixth finger', 'a seventh finger', 'witches who know more than you', 'vampires made of cereal',
  'four moons, one of them broken', 'trains full of cranberries', 'hips that capitulate', 'elves in very large hats', 'spaceships made of food', 'your fridge falling in love', 'apologies to a bean taco', 'a couch that turns out to be a dragon', 'graphics cards that need a hug', 'bridges in front of your plane', 'robots with feelings', 'your cat\'s new pop career', 'missing socks in space', 'very small knights', 'the fear of missing out on slop', 'words that end with a z'];
const LAST = ['saying "just one more picture" at 3 a.m.', 'the eleventh "final" version', 'what you name your next file', 'the hours that went missing while you were here', 'what your AI remembers about it', 'anything you make after midnight', 'your sudden need to make a horse', 'the look on your neighbour\'s face'];

// "Borrow a character" on the home page shows off another part of that page every time
const CAST = [['free-to-use', 'NEON//SYNTAX: four virtual idols, with cards, lore, lyrics & a song to remix.'], ['free-to-remix-same-electric-pulse', 'Four idols from Neo-Osaka, one song, & you may remix it.'], ['sloppunkz-faces-up-for-grabz', 'Type a word, get a face. Then claim it, before a duck does.'], ['sloppunkz-faces-up-for-grabz', 'Eight pixel punks & eight slimes, up for grabz. Put one on your profile.'],
  ['shared-by-other-fellowz', 'Fellowz lend out their own characters. Be nice to them, they have parents.'], ['virtual-singers-with-fan-rules', 'Virtual singers you may draw & sing with, & the rules of their makers.'], ['seen-around-the-fellowship', 'Who is who? The regulars of the Fellowship, & who made them.']];

// A sticker over the picture on the home page, another one every day: file, what is on it, and where a press goes
const STICKERS = [['alien-surf', 'A green alien in pink sunglasses on a skateboard', 'surf.html'], ['boombox', 'A green boombox with teeth, dripping with slime', 'projects.html#radio--charts'], ['brain-jar', 'A pink brain in a jar, under a green cloud', 'research.html'], ['cassette', 'A grinning cassette', 'guides.html#2-make-a-song'],
  ['floppy-ghost', 'A green ghost hugs a loudspeaker', 'surf.html#nostalgia'], ['guitar-monster', 'A purple monster with a pink guitar', 'projects.html#music'], ['mushroom', 'A grumpy mushroom in a leather jacket with studs', 'prompts.html'], ['penguin', 'A pirate penguin blows a golden horn', 'lore.html#the-cranberry-express'], ['raccoon-spray', 'A raccoon in a raincoat with a spray can', 'submit.html'],
  ['robot-cat', 'A punk cat with spikes and fangs', 'characters.html#sloppunkz-faces-up-for-grabz'], ['skeleton-dj', 'A laughing skeleton with a pink mohawk and headphones', 'index.html#watch'], ['slime-heart', 'A grinning green heart', 'fellowz.html'], ['slime-skater', 'A green slime on a skateboard', 'join.html'], ['snail-rocket', 'A purple snail with spots on its shell', 'games.html#snail-force'],
  ['spray-can', 'A spray can in a gas mask and pink boots', 'tools.html'], ['toaster', 'Angry toast in a purple toaster, with a boxing glove', 'lore.html#the-great-muffin-war-by-milscap--dawnix'], ['trash-artist', 'A slime with a pink beret in a purple trash can', 'research.html#trash-art--slop-art'], ['tv-tongue', 'A green television with a crown and its tongue out', 'lore.html#stv-by-milscap--claude-the-scribe']];

// Rule 10 gives orders. Small ones, kind ones, and nobody checks
const FUN = ['Draw a horse without looking. Sign it Kevin.', 'Make the ugliest picture you can. Give it a frame and a name.', 'Send somebody a compliment. Blame the website.', 'Ask your AI what it would call a sad potato.', 'Write a love song for your fridge. One verse is fine.',
  'Put a hat on something that is not a head.', 'Say quack to the nearest human. Walk away slowly.', 'Open your oldest file. Laugh. Finish it.', 'Make a film poster for what you did today.', 'Drink some water, but fancy. With a straw.', 'Give your mouse a name. It has waited long enough.',
  'Ask for a picture of your breakfast as the villain in a film.', 'Take ten minutes off. That is an order. The slop will wait.', 'Show somebody the thing you think is not finished.', 'Mix two bad ideas. See if they cancel each other out.', 'Whistle a tune into your phone. That is a demo now.',
  'Make something for one person. Only that person.', 'Use a colour you never use. Apologise to it first.', 'Tell a pet about your project. Take notes.', 'Do the boring part with a silly voice.', 'Make a thing in five minutes. Stop at five minutes. Look, a thing.', 'Type the word duck. Not in a box, just at me.'];

// Silly adverts: name, sales talk, and a link to something of ours that does exist. No link? Then it is truly fake, and two of those is enough.
// The adverts with a picture, for our own apps, come from TOOLS.md through build_site.py
const FAKES = [['Six-finger gloves', 'Made by an AI, for hands made by an AI. Sold in pairs of three.', 'https://youtu.be/5Zsy7kqZMxE', 'Meet Harold, our model'],
  ['Muffin insurance', 'Covers crumbs, war and ducks. Read the small print. There is no small print.', 'lore.html#the-great-muffin-war-by-milscap--dawnix', 'See why you need it'],
  ['Rent a penguin', 'Stands in your kitchen. Judges. By the hour.', 'lore.html#the-cranberry-express', 'Ask his last employer'],
  ['Toaster 3000, now with feelings', 'It knows when you are hungry. It worries about you.', 'https://youtube.com/shorts/_XvqbH0vEBc', 'See it worn as a hat'],
  ['Kevin\'s driving school', 'He does not look either. The first lesson is free. There is no second lesson.', 'https://youtube.com/shorts/154jOqkLzus', 'Watch Kevin at work'],
  ['For sale: house horse', 'Eight legs, two bedrooms, sea view when it feels like it.', 'https://youtube.com/shorts/v_AKDtrZLV0', 'Come to the viewing'],
  ['Wi-Fi by the slice', 'Thin crust, five bars. Extra cheese costs extra.', 'surf.html', 'Surf on it'],
  ['Left-handed cloud storage', 'For people who always grab the wrong cloud.', 'tools.html#free-computing-from-volunteers', 'Borrow a better cloud'],
  ['Slop-B-Gone', 'Removes slop from every surface. We tested it on this website. Look how well that went.', 'prompts.html#remove-ai-slop-from-text--used', 'Get the real one, it is a prompt'],
  ['Pre-scrolled timeline', 'We already read it for you. It was a duck. Go outside.', 'guides.html#9-follow--join-the-fellowship-gallery-on-x', 'Or get a nicer one'],
  ['Evening course: drawing hands', 'By a professor who has nine of them.', 'guides.html#1-keep-a-character-looking-the-same', 'Take the real lesson'],
  ['Emotional support RAM', 'Sixteen gigabytes that believe in you.', 'https://youtube.com/shorts/RqmqKPv1TRs', 'Be nice to it'],
  ['Problem upscaler', 'Your same old problem, now in 4K. Money back if it gets smaller.', 'contributing.html#help--bug-reports', 'Show us your problem'],
  ['Herring, slightly used', 'Still has one question.', 'lore.html#murder-mystery-hour-the-case-of-the-thirteenth-chime', 'Question the herring'],
  ['Invisible ink, now in blue', 'You cannot see the difference. That is quality.', 'prompts.html#find-the-machine-written-lines--not-tested', 'Find what you cannot see'],
  ['Crown polish', 'For websites that think a lot of themselves. We buy it by the bucket.', 'shameless.html', 'See how it shines'],
  ['Medals by the kilo', 'For everybody who won, nearly won, or just walked past.', 'membership-card.html', 'Pin one on your card'],
  ['Second-hand microphone', 'Has heard everything. Says nothing.', 'guides.html#2-make-a-song', 'Make it sing'],
  ['Chair for a thousand films', 'Rent the chair. The films are free.', 'https://www.youtube.com/playlist?list=PLZc0aQXOYoTE', 'Sit down'],
  ['Front row seats', 'The founder has a YouTube channel. The first 200 seats go fast. Then we build a balcony.', 'https://www.youtube.com/@POST-HUMAN-SWARM', 'Take a seat'],
  ['Dehydrated water', 'Just add water. Now also in sparkling.'], ['Socks for snakes', 'One size. Very long. No returns.']];
// what the adverts really say
const UNDER = ['Have fun', 'Have fun', 'Have fun', 'Make something', 'Be kind', 'Stay sloppy', 'Rest is allowed', 'Show it to somebody', 'Nobody counts the fingers', 'You are doing fine'];

const JOKES = ['How many AIs does it take to change a light bulb? Great question! The bulb is now a horse.', 'Why did the prompt cross the road? Masterpiece, 8K, trending, other side.', 'My AI never forgets a thing. It also remembers things that never happened.', 'What do you call a muffin with a diploma? Overbaked.',
  'Negative prompt: Mondays.', 'A duck walks into a bar. The AI adds eleven ducks and removes the bar.', 'The cloud is just somebody else\'s computer. That computer is tired too.', 'Loading a very good joke. 99%. Still 99%. It was a joke about patience.', 'I told my AI a joke. It explained the joke back to me in four paragraphs, with a summary.',
  'Final_final_v7_REALLY_final.png has entered the chat.', 'What does a tired horse use to make pictures? Stable Diffusion.', 'My graphics card is also my heating. In summer I only make text.', 'Robots never get lost. They call it exploring the latent space.', 'I trained a model on my own cooking. It refuses to continue.',
  'Slop is like soup. The more people stir it, the fewer questions you should ask.', 'Somebody asked for fewer ducks on this page. The ducks have been informed.', 'There was a joke here. It was removed for quality reasons.', 'An AI, a human and a muffin walk into a group chat. Four hundred messages later nobody knows who started it.',
  'Prove that you are human: forget why you opened this page.', 'Press save. Press it again. Nobody knows why, but it helps.', 'Two pixels meet. "You look square today." "Thanks, so do you."', 'I asked for a simple logo. Now I have a simple logo and nine horses.'];

// long pages get a silly break here and there. Never in the middle of a guide, on forms, or next to pictures that may not stand beside adverts
const ORDER = [['ours', 'joke', 'fake'], ['fake', 'ours', 'joke'], ['joke', 'ours', 'fake'], ['ours', 'joke', 'ours']];   // one of our own is always among the first two
const LIGHT = ['tools', 'games', 'projects', 'collabs', 'lore', 'history', 'updates', 'ideas', 'credits', 'surf', 'who', 'quotes', 'research'];

const one = (list, not) => pickOther(list, not);
const counted = text => text.replace(/\{(\w+)\}/g, (_, k) => window.MANY?.[k] ?? 'many');
// where the breaks go: not before the first two headings, not next to each other, two or three on a page
const breakSpots = (n, random = Math.random) => {
  const from = 2, room = n - from, many = room < 1 ? 0 : room < 4 ? 1 : room < 9 ? 2 : 3;
  return [...Array(many).keys()].map(i => { const a = from + Math.floor(room * i / many), b = from + Math.floor(room * (i + 1) / many) - (many > 1 ? 1 : 0); return a + Math.floor(random() * Math.max(1, b - a)) });
};

if (typeof document !== 'undefined') {
  $('[data-slogan]').textContent = counted(one(SLOGANS));
  const three = []; while (three.length < 4) three.push(one(NOT_US.filter(t => !three.includes(t)))); $('[data-sorry]').textContent = `${one(SORRY)} ${three.join(', ')}, or ${one(LAST)}`;

  // Rule 10: every time it opens, there is another order
  const ten = $('.ten'); let order, times = 0;
  ten.ontoggle = () => { if (ten.open) $('p', ten).textContent = order = ++times === 10 ? 'That was number ten. You have completed Rule 10. Nobody has ever done that.' : one(FUN, order) };
  addEventListener('click', e => { if (ten.open && !ten.contains(e.target)) ten.open = false });

  // whoever types duck, gets a duck
  let keys = ''; addEventListener('keydown', e => {
    if (e.key.length !== 1 || root.dataset.keys || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    keys = (keys + e.key.toLowerCase()).slice(-4); if (keys !== 'duck' || calm() || $('.waddle')) return;
    const duck = document.createElement('i'); duck.className = 'waddle'; duck.textContent = '🦆'; duck.setAttribute('aria-hidden', true); document.body.append(duck);
    duck.onanimationend = () => duck.remove(); $('#heard').textContent = 'Quack.';
  });
}

// whoever came for one spot on the page, does not see it jump: only what comes after that spot may get something new
const free = h => { const to = location.hash && document.getElementById(location.hash.split('/').pop().slice(location.hash.includes('/') ? 0 : 1)); return !to || !!(to.compareDocumentPosition(h) & 4) };

// faces beside the names: the slopPunk somebody claimed, or else one made from the name (punkz.js)
const paint = (canvas, name, kind) => {
  const g = canvas.getContext('2d'), N = PUNKZ.N;
  (name === 'The Site' ? PUNKZ.SITE_FACE : PUNKZ.faceOf(name, kind)).forEach((colour, i) => { g.fillStyle = colour; g.fillRect(i % N, Math.floor(i / N), 1, 1) });
};
function quote() {
  const spot = $('[data-quote]'), near = new IntersectionObserver(seen => seen.forEach(({ isIntersecting, target: c }) => { if (isIntersecting) { near.unobserve(c); paint(c, c.dataset.face, c.dataset.kind) } }), { rootMargin: '400px' });
  $$('canvas[data-face]').forEach(c => near.observe(c));
  if (!spot || !window.QUOTES) return;
  const all = window.QUOTES.flatMap(p => p.lines.map(line => [p, ...line])), box = $('.say', spot), more = $('[data-quote-more]', spot), a = (href, text) => Object.assign(document.createElement('a'), { href, textContent: text }); let typing;
  const show = not => {
    const said = one(all, not), [p, words, about, place, url] = said, small = document.createElement('small'), face = document.createElement(p.face ? 'img' : 'canvas');
    box.className = 'say ' + p.kind; face.className = 'mug';
    if (p.face) { face.alt = ''; face.src = p.face } else { face.width = face.height = PUNKZ.N; face.setAttribute('aria-hidden', true); paint(face, p.name, p.kind) }
    $('.mug', box).replaceWith(face); small.append(p.what, a(p.to, p.tag)); $('.who', box).replaceChildren(p.name + ' ', small); $('cite', box).replaceChildren(about && about + ', ', a(url, place));
    // the words come letter by letter, like in an old game. The rest is there already but not visible yet, so the box keeps its size
    const q = $('q', box), letters = [...words], rest = document.createElement('span'); let n = not && !calm() ? 0 : letters.length; clearInterval(typing); rest.className = 'later';
    const type = () => { rest.textContent = letters.slice(n).join(''); q.replaceChildren(letters.slice(0, n).join(''), rest); if ((n += 2) > letters.length + 1) clearInterval(typing) };
    typing = setInterval(type, 25); type(); if (not) $('#heard').textContent = `${p.name}: ${words}`; more.hidden = false; more.onclick = () => show(said);
  };
  show();
}

// runs for every page; app.js says when there is a new one
function lighten() {
  const page = document.body.dataset.page;
  if (!LIGHT.includes(page)) return;
  const apps = window.OFFLINE ? [...$('template[data-page=index]').content.querySelectorAll('.ads li')].map(li => li.innerHTML) : window.ADS || [], had = {};
  const make = {
    ours: e => { e.innerHTML = '<small>Our sponsor: us</small>' + (had.ours = one(apps, had.ours)); $$('[data-pic]', e).forEach(i => i.src = pics[i.dataset.pic]); return 'Advert for our own app' },
    joke: e => { e.innerHTML = '<p></p>'; $('p', e).textContent = had.joke = one(JOKES, had.joke); return 'A joke' },
    fake: e => {
      const [name, talk, url, words] = had.fake = one(FAKES, had.fake), under = one(UNDER);
      e.innerHTML = '<small></small><b></b><p></p><p class="go"><a></a><button type="button" aria-pressed="false">Read between the lines</button></p>';
      const a = $('a', e), b = $('button', e), fill = on => { b.setAttribute('aria-pressed', on); e.classList.toggle('seen', on); $('b', e).textContent = on ? under : name; $('p', e).textContent = on ? '' : talk; a.hidden = on || !url; b.textContent = on ? 'Back 2 sleep' : 'Read between the lines' };
      $('small', e).textContent = url ? 'Fake advert, real link' : 'Truly fake advert'; if (url) { a.href = url; a.textContent = words }
      b.onclick = () => fill(b.getAttribute('aria-pressed') !== 'true'); fill(false); return 'Fake advert';
    }
  };
  const heads = $$('.doc > h2'), kinds = one(ORDER);
  breakSpots(heads.length).forEach((spot, i) => {
    const h = heads[spot], e = document.createElement('aside'); if (!free(h)) return;
    e.className = 'light ' + kinds[i]; e.setAttribute('aria-label', make[kinds[i]](e)); h.before(e);
  });
}
// The bananas of the Like-a-thon kept ringing, so one is taped down. Another page, another spot. An idea by Milscap
const BANANA = '<svg viewBox="0 0 120 104" aria-hidden="true"><path class="cord" d="M17 57c-9 3-9 9 0 9s9 7 0 8-9 8 0 9 9 7 0 8-7 7 1 9" fill="none" stroke="#ff8fdb" stroke-width="3" stroke-linecap="round"/><g class="fruit" stroke="#3b2a08" stroke-width="2" stroke-linejoin="round"><path d="M98 9c1 21-13 37-41 40-17 1-31-3-41-8-5 1-6 7-2 11 15 16 39 24 61 17 24-9 34-32 32-61z" fill="#ffd93b"/><path d="M16 51c15 14 37 21 57 14 22-8 32-29 31-56l3-1c2 29-8 52-32 61-22 7-46-1-61-17z" fill="#dd9f1c" stroke="none"/><path d="M101 13c-2 25-18 41-46 43-14 0-24-3-34-8" fill="none" stroke="#b97f10" stroke-width="1.6"/><path d="M97 2l11-1-1 9-9 1z" fill="#7a5a1d"/><path d="M16 41c-5 1-6 7-2 11l4-2 1-8z" fill="#4a3512"/></g><g class="fruit" fill="#8a5f14"><ellipse cx="88" cy="42" rx="3" ry="2" transform="rotate(-50 88 42)"/><ellipse cx="82" cy="52" rx="2" ry="1.300"/><ellipse cx="35" cy="54" rx="2.500" ry="1.500" transform="rotate(15 35 54)"/><circle cx="94" cy="30" r="1.300"/></g><g transform="translate(61 53) rotate(-58)"><path d="M-46-10H45l-3 4 4 4-4 4 4 4-2 5h-90l3-5-4-3 4-4-3-4z" fill="#19191d" stroke="#6d6d78" stroke-width="1.200"/><path d="M-40-6H40M-40 6.500H40" stroke="#3a3a42" stroke-width="1"/><path d="M-26-9.400l9 20M8-9.400l9 20M13-9.400l9 20" stroke="#fff" stroke-opacity=".16" stroke-width="3"/></g></svg>';
const BARE = ['submit', 'sloppad', 'membership-card', 'characters', 'vault', '404'];   // no art near forms, the singers or the vault
const ring = () => {
  const A = new AudioContext(), t = A.currentTime, bell = A.createOscillator(), shake = A.createOscillator(), wide = A.createGain(), loud = A.createGain();
  bell.type = 'triangle'; bell.frequency.value = 950; shake.type = 'square'; shake.frequency.value = 22; wide.gain.value = 180; loud.gain.value = 0;
  shake.connect(wide).connect(bell.frequency); bell.connect(loud).connect(A.destination);
  [0, .5].forEach(s => { loud.gain.setTargetAtTime(.06, t + s, .01); loud.gain.setTargetAtTime(0, t + s + .34, .03) });
  bell.start(); shake.start(); bell.stop(t + 1.2); bell.onended = () => A.close();
};
function tape() {
  const found = +stored('bananas') || 0, heads = $$('.doc > h2, section[class=wide] > h2').slice(1).filter(h => free(h) && !h.previousElementSibling?.matches('.light'));
  if (BARE.includes(document.body.dataset.page) || !heads.length || found && Math.random() < .5) return;
  const e = document.createElement('aside'); e.className = 'taped'; e.setAttribute('aria-label', 'Art');
  e.style.setProperty('--x', Math.random() * 75 + '%'); e.style.setProperty('--tilt', Math.random() * 26 - 15 + 'deg');
  e.innerHTML = `<button type="button" aria-expanded="false" aria-label="A banana, stuck to the page with black tape. It rings">${BANANA}</button>
    <div hidden><p><b>The Last Call</b>, 2026<br>Banana, black duct tape, one website</p>
    <p class="about">The bananas kept ringing, so we taped one down. It still rings. In 2024 a banana with grey tape was sold for 6.2 million dollars, and the buyer ate it. Ours is free. <a href="research.html#everything-else-we-found-out">But is it art?</a></p>
    <p class="row"><button type="button">Let it ring</button><button type="button">Eat it</button></p><p class="small"></p></div>`;
  const [fruit, bell, eat] = $$('button', e), shake = () => { fruit.classList.remove('rings'); fruit.offsetWidth; fruit.classList.add('rings') };
  fruit.onclick = () => {
    const card = $('div', e), first = !$('.small', e).textContent; card.hidden = !card.hidden; fruit.setAttribute('aria-expanded', !card.hidden);
    if (first) { store('bananas', found + 1); $('.small', e).textContent = found ? `That was banana number ${found + 1}. You have an eye for art.` : 'Your first one. There are more, on other pages.' }
  };
  bell.onclick = () => { shake(); try { ring() } catch {} };
  eat.onclick = () => {
    e.classList.add('eaten'); $('.row', e).hidden = true; $('.about', e).textContent = 'You ate the art. It happens to the famous one too. We\'ll tape up a new one somewhere else.';
    fruit.setAttribute('aria-label', 'A strip of black tape. The banana is gone'); fruit.focus(); $('#heard').textContent = 'Crunch.';
  };
  one(heads).before(e);
  new IntersectionObserver((seen, eye) => { if (seen.some(s => s.isIntersecting)) { shake(); eye.disconnect() } }, { threshold: 1 }).observe(fruit);
}
// the home page: the sticker of the day, and another line at "Borrow a character"
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) };   // the day where the visitor lives
const stickerOf = day => STICKERS[day * 7 % STICKERS.length];   // seven doesn't fit in the list, so all of them come by before one returns
function fresh() {
  const tile = $('[data-cast]'), figure = $('.hero figure'); if (!tile) return;
  const [id, words] = one(CAST); $('a', tile).href = 'characters.html#' + id; $('p', tile).textContent = words;
  if (!figure || window.OFFLINE) return;
  const day = today(), [file, what, to] = stickerOf(day), a = document.createElement('a'), i = document.createElement('img'), spot = day % 2 ? '26% -.6rem auto auto' : 'auto -.6rem 1.7rem auto';   // two places without words underneath
  a.className = 'sticker'; a.href = to; a.title = 'Today\'s sticker. Tomorrow another one'; i.alt = `Sticker of the day: ${what}`; i.src = `images/sticker-${file}.webp`;
  a.style.inset = spot; a.style.setProperty('--tilt', (day * 5 % 7 - 3) * 5 + 'deg'); a.append(i); $('img', figure).after(a);
}
if (typeof document !== 'undefined') { const play = () => { quote(); lighten(); tape(); fresh() }; play(); addEventListener('newpage', play) }
