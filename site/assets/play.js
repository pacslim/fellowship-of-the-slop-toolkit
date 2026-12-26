// The light side of every page: slogans, quotes, jokes, fake adverts and Rule 10. Needs app.js.
// To add something, add a line to a list. Calm (Easy access) switches the jokes, the adverts and the winks off; style.css does that.
// Keep out: anything about the puzzle on this site, real brands, and jokes about real people.

// At the bottom of every page. {tools} and friends are counted by build_site.py
const SLOGANS = ['{tools} free tools, {prompts} prompts and one website that loves itself.', 'Free tools, free prompts, free guides. The ego is included.', 'Our own apps. No account, no cookies. We ate the cookies.', 'A slot machine that pays out in picture ideas.',
  'Come for the tools. Stay for the lore.', 'More than a thousand AI videos in one playlist, and a horse that sweeps up at the end.', 'Lore, history and charts. We wrote it all down, so nobody can deny it.', 'The only website that talks back. Go on, press the crown.',
  'Type a word, get a face. Type nonsense, get a better face.', 'Guides for beginners, by people who also pressed the wrong button.', 'Works without internet too. The whole site fits in one file.', 'Made by humans and AIs. We stopped counting fingers.',
  'Leave a message in Tha SlopPad. It gets lonely.', 'Feed your AI our whole site. It is low in calories.', 'Free forever. Nobody here knows how to send an invoice.', 'Spam is not welcome. Slop is.', 'Somebody\'s first song is in here. And somebody\'s hundredth.',
  'Old cartoons, robot dolls and a sheep for your desktop. We have an attic.', 'One picture on X became all this. Sorry, X.', 'Create and spread more AI slop. It is our prime directive.', '{quotes} things people really said. We have the links.', '{pages} pages. The dice knows them all.'];

// Rule 10 gives orders. Small ones, kind ones, and nobody checks
const FUN = ['Draw a horse without looking. Sign it Kevin.', 'Make the ugliest picture you can. Give it a frame and a name.', 'Send somebody a compliment. Blame the website.', 'Ask your AI what it would call a sad potato.', 'Write a love song for your fridge. One verse is fine.',
  'Put a hat on something that is not a head.', 'Say quack to the nearest human. Walk away slowly.', 'Open your oldest file. Laugh. Finish it.', 'Make a film poster for what you did today.', 'Drink some water, but fancy. With a straw.', 'Give your mouse a name. It has waited long enough.',
  'Ask for a picture of your breakfast as the villain in a film.', 'Take ten minutes off. That is an order. The slop will wait.', 'Show somebody the thing you think is not finished.', 'Mix two bad ideas. See if they cancel each other out.', 'Whistle a tune into your phone. That is a demo now.',
  'Make something for one person. Only that person.', 'Use a colour you never use. Apologise to it first.', 'Tell a pet about your project. Take notes.', 'Do the boring part with a silly voice.', 'Make a thing in five minutes. Stop at five minutes. Look, a thing.', 'Type the word duck. Not in a box, just at me.'];

// Silly adverts: name, sales talk, and a link to something of ours that does exist. No link? Then it is truly fake, and two of those is enough.
// The adverts with a picture, for our own apps, come from TOOLS.md through build_site.py
const FAKES = [['Six-finger gloves', 'Made by an AI, for hands made by an AI. Sold in pairs of three.', 'https://youtu.be/5Zsy7kqZMxE', 'Meet Harold, our model'],
  ['Muffin insurance', 'Covers crumbs, war and ducks. Read the small print. There is no small print.', 'lore.html#the-great-muffin-war-by-milscap-and-dawnix', 'See why you need it'],
  ['Rent a penguin', 'Stands in your kitchen. Judges. By the hour.', 'lore.html#the-cranberry-express', 'Ask his last employer'],
  ['Toaster 3000, now with feelings', 'It knows when you are hungry. It worries about you.', 'https://youtube.com/shorts/_XvqbH0vEBc', 'See it worn as a hat'],
  ['Kevin\'s driving school', 'He does not look either. The first lesson is free. There is no second lesson.', 'https://youtube.com/shorts/154jOqkLzus', 'Watch Kevin at work'],
  ['For sale: house horse', 'Eight legs, two bedrooms, sea view when it feels like it.', 'https://youtube.com/shorts/v_AKDtrZLV0', 'Come to the viewing'],
  ['Wi-Fi by the slice', 'Thin crust, five bars. Extra cheese costs extra.', 'surf.html', 'Surf on it'],
  ['Left-handed cloud storage', 'For people who always grab the wrong cloud.', 'tools.html#free-computing-from-volunteers', 'Borrow a better cloud'],
  ['Slop-B-Gone', 'Removes slop from every surface. We tested it on this website. Look how well that went.', 'prompts.html#remove-ai-slop-from-text--used', 'Get the real one, it is a prompt'],
  ['Pre-scrolled timeline', 'We already read it for you. It was a duck. Go outside.', 'guides.html#9-follow-and-join-the-fellowship-gallery-on-x', 'Or get a nicer one'],
  ['Evening course: drawing hands', 'By a professor who has nine of them.', 'guides.html#1-keep-a-character-looking-the-same', 'Take the real lesson'],
  ['Emotional support RAM', 'Sixteen gigabytes that believe in you.', 'https://youtube.com/shorts/RqmqKPv1TRs', 'Be nice to it'],
  ['Problem upscaler', 'Your same old problem, now in 4K. Money back if it gets smaller.', 'contributing.html#help-and-bug-reports', 'Show us your problem'],
  ['Herring, slightly used', 'Still has one question.', 'lore.html#murder-mystery-hour-the-case-of-the-thirteenth-chime', 'Question the herring'],
  ['Invisible ink, now in blue', 'You cannot see the difference. That is quality.', 'prompts.html#find-the-machine-written-lines--not-tested', 'Find what you cannot see'],
  ['Crown polish', 'For websites that think a lot of themselves. We buy it by the bucket.', 'shameless.html', 'See how it shines'],
  ['Medals by the kilo', 'For everybody who won, nearly won, or just walked past.', 'membership-card.html', 'Pin one on your card'],
  ['Second-hand microphone', 'Has heard everything. Says nothing.', 'guides.html#2-make-a-song', 'Make it sing'],
  ['Chair for a thousand films', 'Rent the chair. The films are free.', 'https://www.youtube.com/playlist?list=PLZc0aQXOYoTE', 'Sit down'],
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
const LIGHT = ['tools', 'projects', 'collabs', 'lore', 'history', 'updates', 'ideas', 'credits', 'surf', 'who', 'quotes'];

const one = (list, not) => pickOther(list, not);
const counted = text => text.replace(/\{(\w+)\}/g, (_, k) => window.MANY?.[k] ?? 'many');
// where the breaks go: not before the first two headings, not next to each other, two or three on a page
const breakSpots = (n, random = Math.random) => {
  const from = 2, room = n - from, many = room < 1 ? 0 : room < 4 ? 1 : room < 9 ? 2 : 3;
  return [...Array(many).keys()].map(i => { const a = from + Math.floor(room * i / many), b = from + Math.floor(room * (i + 1) / many) - (many > 1 ? 1 : 0); return a + Math.floor(random() * Math.max(1, b - a)) });
};

if (typeof document !== 'undefined') {
  $('[data-slogan]').textContent = counted(one(SLOGANS));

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

// runs for every page; app.js says when there is a new one
function lighten() {
  const page = document.body.dataset.page, box = $('[data-quote]');
  if (box && window.QUOTES) {
    const show = not => {
      const said = one(window.QUOTES, not), [who, words, url] = said, a = document.createElement('a'); a.href = url; a.textContent = 'Where?';
      $('q', box).textContent = words; $('cite', box).replaceChildren(who + ' ', a); const more = $('[data-quote-more]', box); more.hidden = false; more.onclick = () => show(said);
    };
    show();
  }
  if (!LIGHT.includes(page)) return;
  const apps = window.OFFLINE ? [...$('template[data-page=index]').content.querySelectorAll('.ads li')].map(li => li.innerHTML) : window.ADS || [], had = {};
  const make = {
    ours: e => { e.innerHTML = '<small>Our sponsor: us</small>' + (had.ours = one(apps, had.ours)); $$('[data-pic]', e).forEach(i => i.src = pics[i.dataset.pic]); return 'Advert for our own app' },
    joke: e => { e.innerHTML = '<p></p>'; $('p', e).textContent = had.joke = one(JOKES, had.joke); return 'A joke' },
    fake: e => {
      const [name, talk, url, words] = had.fake = one(FAKES, had.fake), under = one(UNDER);
      e.innerHTML = '<small></small><b></b><p></p><p class="go"><a></a><button type="button" aria-pressed="false">Read between the lines</button></p>';
      const a = $('a', e), b = $('button', e), fill = on => { b.setAttribute('aria-pressed', on); e.classList.toggle('seen', on); $('b', e).textContent = on ? under : name; $('p', e).textContent = on ? '' : talk; a.hidden = on || !url; b.textContent = on ? 'Back to sleep' : 'Read between the lines' };
      $('small', e).textContent = url ? 'Fake advert, real link' : 'Truly fake advert'; if (url) { a.href = url; a.textContent = words }
      b.onclick = () => fill(b.getAttribute('aria-pressed') !== 'true'); fill(false); return 'Fake advert';
    }
  };
  const heads = $$('.doc > h2'), to = location.hash && document.getElementById(location.hash.split('/').pop().slice(location.hash.includes('/') ? 0 : 1)), kinds = one(ORDER);
  breakSpots(heads.length).forEach((spot, i) => {
    const h = heads[spot], e = document.createElement('aside'); if (to && !(to.compareDocumentPosition(h) & 4)) return;   // whoever came for one spot on the page, does not see it jump
    e.className = 'light ' + kinds[i]; e.setAttribute('aria-label', make[kinds[i]](e)); h.before(e);
  });
}
if (typeof document !== 'undefined') { lighten(); addEventListener('newpage', lighten) }
