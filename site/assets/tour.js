// "New here?" A tour for new people, as a small game. Every quest shows one thing that makes this site easier, and ticks itself off when somebody tries it.
// No clock, no losing, stop whenever you like. What you did stays in this browser. Needs app.js.
// A quest: id, page ('' is every page), what to look at, what finishes it (event: thing), a name, one line about it, and what we say after it.
const QUESTS = [
  ['dice', '', '[data-random]', { click: '[data-random]' }, 'Roll the dice', 'The dice at the top takes you to a page you have not seen yet. The R key does the same.', 'You are somewhere else now. That was the whole trick.'],
  ['find', '', '#find', { input: '#q' }, 'Find something', 'The magnifier searches every page at once. One word is enough, for example: song. The / key opens it too.', 'Found it. Even a typo works, it asks what you meant.'],
  ['filter', 'tools', '.filter input', { input: '.filter input', click: '[data-tool]' }, 'Shrink the list', 'A lot of tools live here. Type what you want to make, like music, and the list gets short. Or let it pick one for you.', 'Much better. Nobody reads the whole list. We tried.'],
  ['prompt', 'prompts', '.doc pre button', { click: '.doc pre button' }, 'Take a prompt', 'Every prompt has a button that copies it. Paste it into any AI you like.', 'It is yours now. No, really, keep it.'],
  ['spin', 'index', '[data-spin]', { click: '[data-spin], .lever' }, 'Pull the lever', 'No idea what to make? The slop machine hands out picture ideas. Press a box to hold it, and spin the rest.', 'Somebody has to make that. You, probably.'],
  ['talk', 'shameless', '.talk input', { submit: '.talk form', click: '.tries button' }, 'Ask the Site', 'This website talks back. Ask it where something is, or what it thinks of itself. It wears a crown, so be nice.', 'You talked to a website. It will not stop telling people.'],
  ['share', '', '#share-open', { click: '#share-open' }, 'Pass it on', 'Share sends a page to people, with a text that is ready to post. It can also feed this whole site to your own AI, so that one looks things up for you.', 'Good. Nobody can say you kept it for yourself.'],
  ['color', '', '#shuffle', { click: '#shuffle' }, 'Paint the slop', 'The drop changes the colours: green, gold or neon, dark or light. This browser remembers what you like.', 'That suits you. Press again if it does not.'],
  ['calm', '', '#easy-open', { input: '[data-easy]' }, 'Make it yours', 'Too busy? The little person opens Easy access. Calm stops the drips, the movement and the jokes. There are bigger letters, a reading window and a voice too. Try one.', 'Now it fits you, and not the other way round.'],
  ['join', '', '.hey > div a', { click: '[href="join.html"]' }, 'Come and sit with us', 'Do you like it here? Next to the button of this tour is one that says Join us. It shows how you get into the group chat.', 'There is one free seat. There is always one free seat.']
];
// the first quest that is not done and not skipped
const nextQuest = (done, skipped) => QUESTS.find(([id]) => !done.includes(id) && !skipped.includes(id));

if (typeof document !== 'undefined') {
  const box = $('#tour'), open = $('[data-tour]'), at = s => $(s, box), list = k => (stored(k) || '').split(' ').filter(Boolean);
  let skipped = [], praise = '';
  const label = () => { $('span', open).textContent = list('tour').length === QUESTS.length ? 'Not so new' : 'New here?'; open.setAttribute('aria-expanded', !box.hidden) };
  const show = () => {
    const done = list('tour'), quest = nextQuest(done, skipped), here = document.body.dataset.page;
    at('[data-tour-count]').textContent = `${done.length} of ${QUESTS.length}`;
    at('.dots').replaceChildren(...QUESTS.map(([id]) => { const i = document.createElement('i'); i.className = done.includes(id) ? 'on' : quest?.[0] === id ? 'now' : ''; return i }));
    at('[data-tour-praise]').textContent = praise; at('img').hidden = !!quest;
    $$('.look').forEach(e => e.classList.remove('look'));
    if (!quest) {
      at('h2').textContent = done.length === QUESTS.length ? 'You know the way' : done.length ? 'That will do' : 'Fair enough';
      at('[data-tour-text]').textContent = done.length === QUESTS.length ? 'All of it! Here is a slop medal, first class. You can wear it on your membership card.' : `You tried ${done.length} of ${QUESTS.length}. That is more than Kevin. Have a medal anyway.`;
      at('[data-tour-go]').textContent = 'Make my card'; at('[data-tour-go]').href = 'membership-card.html'; at('[data-tour-skip]').textContent = 'Once more';
    } else {
      const [, page, look, , name, text] = quest;
      at('h2').textContent = name; at('[data-tour-text]').textContent = text; at('[data-tour-skip]').textContent = 'Skip this one';
      at('[data-tour-go]').textContent = !page || page === here ? 'Show me where' : 'Take me there'; at('[data-tour-go]').href = !page || page === here ? '#' : page + '.html';
      if (page === here) $(look)?.classList.add('look');
    }
    label();
  };
  const start = () => { box.hidden = false; store('touring', '1'); show() }, stop = () => { box.hidden = true; store('touring', ''); $$('.look').forEach(e => e.classList.remove('look')); label() };
  open.onclick = () => { if (!box.hidden) return stop(); praise = ''; if (!nextQuest(list('tour'), skipped)) skipped = []; start(); at('h2').focus() };
  at('[data-tour-stop]').onclick = () => { stop(); open.focus() }; box.addEventListener('keydown', e => { if (e.key === 'Escape') { stop(); open.focus() } });
  at('[data-tour-skip]').onclick = () => { const quest = nextQuest(list('tour'), skipped); praise = ''; if (quest) skipped.push(quest[0]); else { skipped = []; store('tour', '') } show() };
  at('[data-tour-go]').addEventListener('click', e => {
    if (e.currentTarget.getAttribute('href') !== '#') return;
    e.preventDefault(); e.stopPropagation();
    const thing = $(nextQuest(list('tour'), skipped)[2]); if (!thing) return;
    thing.classList.add('look'); thing.scrollIntoView({ block: 'center' }); thing.focus({ preventScroll: true });
  });
  // the game listens before everything else, because the dice leaves the page
  for (const kind of ['click', 'input', 'submit']) addEventListener(kind, e => {
    if (box.hidden || e.target.hidden) return;   // a hidden link is the dice at work, not a person
    const done = list('tour'), quest = QUESTS.find(q => !done.includes(q[0]) && q[3][kind] && e.target.closest?.(q[3][kind]) && (kind !== 'input' || e.target.type === 'checkbox' || e.target.value)); if (!quest) return;
    store('tour', [...done, quest[0]].join(' ')); praise = quest[6]; try { sessionStorage.praise = praise } catch {}
    setTimeout(() => { show(); $('#heard').textContent = `Quest done: ${quest[4]}. ${praise}` }, 60);
  }, true);
  addEventListener('newpage', () => { if (!box.hidden) show() });
  label();
  if (stored('touring')) { try { praise = sessionStorage.praise || ''; delete sessionStorage.praise } catch {} start() }
}
