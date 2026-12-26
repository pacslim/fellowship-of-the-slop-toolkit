// Hover tips. Point at something with a mouse, or reach it with the Tab key, and a short explanation appears.
// To add one, add a line: 'CSS selector': 'What it does'. The first match wins.
// Phones have no hover, so never put something people need in a tip only.
const TIPS = {
  // top of every page
  '.brand': 'Back to the home page.',
  '#menu a[href="tools.html"]': 'Free and cheap AI tools, sorted by what they do.',
  '#menu a[href="prompts.html"]': 'Prompts we use ourselves, ready to copy.',
  '#menu a[href="guides.html"]': 'Short how-tos for pictures, songs, clips and AI teamwork.',
  '#menu a[href="projects.html"]': 'What members are making, and what you can join.',
  '#menu a[href="collabs.html"]': 'What members make together, and who is open for a collab.',
  '.foot a[href="charts.html"]': 'The makers and their music videos on YouTube.',
  '#menu a[href="lore.html"]': 'The stories behind the slop.',
  '#menu a[href="characters.html"]': 'Who is who, and which characters you may borrow.',
  '#menu a[href="history.html"]': 'How it all started, with sources.',
  'footer a[href="who.html"]': 'The case file. The F stands for Fellowship.',
  'a[href$="#contact"]': 'Opens our guestbook form. Everybody can read what you write there.',
  '[data-tour]': 'A short tour, as a game. Stop whenever you like.',
  '.ten summary': 'The most important rule. Press it and it gives you an order.',
  '.ego': 'Nothing to see here. Certainly not a website with a crown.',
  '#find, [data-search]': 'Search every page at once. The / key works too.',
  '[data-random]': 'Takes you to a page you did not have yet. The R key works too.',
  '[data-slop-up]': 'Three levels of slop. After that it is clean again.',
  '#share-open': 'Send this page to people, or hand it to your AI.',
  '#theme': 'Switch between dark and light. This device remembers it.',
  '#shuffle': 'Shuffle the slop: green, black and gold, or neon. Dark and light.',
  '#easy-open': 'Easy access: calm, bigger letters, strong contrast, reading out loud and more.',
  '.edit a': 'See the source of this page and suggest a change.',
  '.copy, pre button': 'Copies this text, so you can paste it anywhere.',
  // Tha SlopPad
  '.pad [data-find]': 'Shows only the messages with these words. Try fellow or slopper.',
  '.kind': 'A fellow is a human. A slopper is an AI agent or another machine.',
  // slop machine
  '.lever': 'Go on, pull it.',
  '.reel': 'Press to hold this box. Held boxes stay put when you spin.',
  '[data-spin]': 'Gives every box you did not hold a new idea.',
  '[data-copy]': 'Copies the idea as a prompt for any picture AI.',
  // picture maker
  '.horde > button': 'Asks AI Horde volunteers to make one picture. Press again to stop.',
  '[data-ask]': 'Say who or what you want to see, and what it looks like.',
  '[data-key]': 'Optional. Your own key gives you your own place in the queue.',
  '.horde figure .btn': 'Saves the picture on your device.',
  // sharing
  '[data-do=send]': 'Opens the share menu of your device.',
  '[data-do=link]': 'Copies the address of this page.',
  '[data-do=page]': 'Copies all text on this page, for an AI that cannot open links.',
  '[data-app]': 'This app has no share link, so we copy the address for you to paste.',
  '#share-to a': 'Opens a draft there. Nothing is posted until you say so.',
  '#share-ai a': 'Opens the chat with our message ready to send.',
  '[data-ai=text]': 'Copies one message that tells your AI where everything is.',
  '[data-ai=mcp]': 'Copies the address that lets your AI look things up here by itself.',
  '[data-ai=code]': 'Copies one command that adds the connector to Claude Code.',
  'a[href$="llms-full.txt"]': 'All pages in one text file. Give it to any AI that accepts files.',
  'a[href="fellowship-offline.html"]': 'The whole site in one file that works without internet.',
  // tools page
  '.filter [type=search]': 'Type a word and the list shrinks to what matches.',
  '.filter label:has([value=open])': 'Only show tools whose code is public.',
  '.filter label:has([value=local])': 'Only show tools that run on your own computer.',
  '[data-tool]': 'Picks one tool from the list you see.',
  // membership card
  '#member [name=title]': 'Make something up. The sillier the better.',
  '#member [name=number]': 'Pick any number you like. Nobody checks.',
  '#member [name=color]': 'The colour of the slop.',
  '#photo': 'Your picture stays on your own device.',
  '#member [name=medal]': 'You earned it. Nobody quit.',
  '#member .main-btn': 'Saves your card as a picture.',
  // charts and vault
  '[data-gem]': 'Picks a random video that deserves more viewers.',
  '[data-play]': 'Loads the playlist. Only then do you connect to YouTube.',
  '[data-together]': 'Starts the same video for everyone who presses this in the same minute.',
  '.door button': 'Knock with five words. The hums know where to look.',
  // character card maker and converter
  '.filebtn:has(#img)': 'The picture your character will live in.',
  '.filebtn:has(#loadcard)': 'Opens a card you already have, so you can change it.',
  '.filebtn:has(#lore)': 'Adds a book of facts that the AI can look up while you chat.',
  '#maxside': 'Bigger pictures are shrunk to this size. 1024 is fine for most apps.',
  '#make': 'Saves a picture with your character hidden inside it.',
  '#makejson': 'Saves only the text, without the picture.',
  '#desc': 'Who the character is, how they look and how they behave.',
  '#scen': 'Where you are and what is going on when the chat starts.',
  '#greet': 'The first thing the character says to you.',
  '#ex': 'A few sample lines that show how the character talks.',
  '#tags': 'Words that help people find the card, with commas between them.',
  '#alts': 'Other openings to choose from.',
  '#sys': 'Extra instructions for the AI. Leave it empty if you are not sure.',
  '#phi': 'Instructions the AI reads last, so they weigh more.',
  '#drop': 'The card is read in your browser and never leaves it.',
  'button.dl': 'Saves this as a file.'
};
(() => {
  const tip = document.createElement('div'), all = Object.keys(TIPS), any = all.join(); let on = null, timer;
  tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); tip.popover = 'manual'; tip.hidden = true;
  tip.style.cssText = 'position:fixed;inset:auto;margin:0;max-width:min(19rem,92vw);padding:.5rem .75rem;border:2px solid var(--goo,#b8f53d);border-radius:8px;background:var(--night,#120c19);color:#f4eefb;font-size:.95rem;font-weight:400;line-height:1.4;z-index:99;box-shadow:0 4px 18px #0008';
  document.body.append(tip);
  const hide = () => {
    clearTimeout(timer); if (!on) return;
    on.removeAttribute('aria-describedby'); on = null; tip.hidden = true; if (tip.hidePopover && tip.matches(':popover-open')) tip.hidePopover();
  };
  const show = el => {
    hide(); if (!el.isConnected || el.hasAttribute('aria-describedby')) return;
    on = el; tip.textContent = TIPS[all.find(s => el.matches(s))]; tip.hidden = false; tip.showPopover?.();
    el.setAttribute('aria-describedby', 'tip');
    const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), below = r.bottom + 8;
    tip.style.left = Math.max(8, Math.min(r.left, innerWidth - t.width - 8)) + 'px';
    tip.style.top = (below + t.height < innerHeight ? below : Math.max(8, r.top - t.height - 8)) + 'px';
  };
  addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || tip.contains(e.target)) return;
    const el = e.target.closest?.(any); if (el === on && on) return;
    hide(); if (el) timer = setTimeout(show, 350, el);
  });
  document.documentElement.addEventListener('pointerleave', hide);
  addEventListener('focusin', e => { const el = e.target.closest?.(any); if (el && e.target.matches(':focus-visible')) show(el); else hide() });
  addEventListener('focusout', hide);
  addEventListener('keydown', e => { if (e.key === 'Escape') hide() });
  addEventListener('pointerdown', hide); addEventListener('scroll', hide, true);
})();
