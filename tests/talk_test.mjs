// Checks the talking Site without the internet: does it know its own lore, does it know who is who, is the game safe, and are its answers clean?
// Usage: node talk_test.mjs <path to talk.js>. memory.js and the other scripts have to be next to it.
import fs from 'fs';
import path from 'path';
const at = path.dirname(process.argv[2]), read = f => fs.readFileSync(path.join(at, f), 'utf8'), window = {};
for (const f of ['memory.js', 'search.js']) new Function('window', 'module', read(f))(window);
const M = window.MEMORY, src = read('talk.js'), T = new Function('MEMORY', read('share.js') + read('punkz.js') + src + ';return SITE_TALK')(M);
const t = (name, ok, got = '') => { console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : got); if (!ok) process.exitCode = 1 };
const is = (name, a, b) => t(name, a === b, JSON.stringify(a)), mind = more => ({ said: [], clue: 0, name: false, ...more });
const own = (q, m = mind()) => T.own(q, m, window.INDEX), topic = q => { const a = own(q)?.answer; return M.topics.find(([, , , talk]) => talk.some(([, answer]) => answer === a))?.[0] };

// what the volunteer's computer sends back
is('plain answer', T.tidy(' Bow. Then bring a taco.'), 'Bow. Then bring a taco.');
is('stops before the visitor speaks', T.tidy(' Bow.\nVisitor: no\nSite: yes'), 'Bow.');
is('no thinking out loud', T.tidy('<think>hmm, who am I</think> I am the Site, obviously.'), 'I am the Site, obviously.');
is('endless thinking gives nothing', T.tidy('<think>hmm, who am I'), '');
is('no half sentences', T.tidy('I have a crown and a taco. And then I sa'), 'I have a crown and a taco.');
is('no invented links', T.tidy('Go to https://example.com/x now, my friend.'), 'Go to now, my friend.');
is('a taco at the end stays whole', T.tidy('My heart belongs to one thing only 🌮 and'), 'My heart belongs to one thing only 🌮');
is('nothing stays nothing', T.tidy('   '), '');
is('a quote at the end stays whole', T.tidy('They said it "worked like a charm." And th'), 'They said it "worked like a charm."');
t('html is only text', !/innerHTML\s*=[^`]*words/.test(src) && !src.includes('insertAdjacentHTML'));

// copy and share
const fits = max => text => text.length <= max, two = ['Are you better than Google?', 'Google has no crown. I do. "Every page is me." Bow!'];
is('a piece of the chat is ready to post', T.moment(...two, fits(500)), 'You: Are you better than Google?\n\nThe Site: Google has no crown. I do. "Every page is me." Bow!');
is('a long answer loses whole sentences', T.moment(...two, fits(72)), 'You: Are you better than Google?\n\nThe Site: Google has no crown. I do.');
is('what never fits is left out', T.moment('taco '.repeat(40), 'Yes.', fits(200)), '');
t('names in the chat end with a colon', src.includes("b.textContent = who + ':'") && /p\.append\(b, ' '\)/.test(src));

// the memory: every question finds its own answer, and so do other ways to ask it
const lost = M.topics.filter(([title, live]) => !live && title !== 'The vault').flatMap(([, , , talk]) => talk.flatMap(([ask, answer]) => ask.filter(q => own(q)?.answer !== answer)));
t('every question in the memory finds its answer', lost.length < 6 && !lost.some(q => !T.real.test(q) && !T.clue.test(q)), lost.join(' | '));
for (const [q, title] of Object.entries({
  'tell me about the muffin war': 'The Great Muffin War', 'who won the great muffin war': 'The Great Muffin War', "what's the difference between slop and spam": 'Slop and spam', 'wat is slop': 'Slop and spam',
  'how to join the group': 'The Fellowship of the Slop', 'who is PostHuman_Swarm': 'The founder', "who's gavin": 'Gavin gunhold and the fans', 'who is kevin': 'STV', 'can i use your pictures': 'My tools and pages',
  'do you track me': 'Privacy', 'who sang quack attack': 'The Duck Lab', 'who is dawnicks': 'Who made me', 'how can i make a video': 'My tools and pages', 'please tell me who made this site': 'Who made me',
  'has anybody found the vault': 'The vault', 'did someone open the vault': 'The vault', 'what is behind the door': 'The vault' })) is('asked in another way: ' + q, topic(q), title);
for (const q of ['who made the first song', 'what is comfyui', 'I want a wizard hat', 'do you like pineapple', "what's the weather like"]) t('not sure? Then the volunteer may think: ' + q, !own(q), own(q)?.answer);
for (const [to, name] of Object.entries(M.links)) if (!name || /undefined|\.html/.test(name)) t('a link has a name: ' + to, false, name);
const twice = mind(), a1 = own('who is Dave', twice); twice.said.push(a1.answer); t('the same question again: it says so', own('who is Dave', twice).answer !== a1.answer && own('who is Dave', twice).answer.endsWith(a1.answer));

// people
t('knows the makers', M.people.length > 90 && own('Do you know Mila Skye?').answer.includes('Mila Skye') && own('who is @HiaiUrei').answer.includes('No One Cares Podcast'));
t('and shows where they are', own('do you know SMUD').links[0][1] === 'quotes.html#fellowz');
t('knows you by your name', own("I'm Mila Skye").answer.includes('Mila Skye') && own('hi, my name is gavin').answer.includes('Gavin gunhold'));
const name = own('am i in here?'); t('asks for your name', name.name === true && own('OwKewl', mind({ name: true })).answer.includes('Ow Kewl'));
t('makes room for new people', own('Zorgblatt Quux', mind({ name: true })).links[0][1] === 'submit.html' && own('who is Zorgblatt Quux').links[0][1] === 'submit.html');
t('and accepts a no', own('never mind', mind({ name: true })).links.length === 0);
t('knows the news', own('any news?').links[0][1] === 'updates.html' && own("what's new").answer.includes(M.news[0].split(' ')[0]));
t('the founder and Milscap have a story of their own', topic('who is milscap') === 'Who made me' && !M.people.some(([n, o]) => [n, ...o].some(x => /recognizesreal|posthuman_swarm/i.test(x))));

// the notes for the volunteer
const facts = T.notes('what is comfyui', mind(), window.INDEX).facts; t('the notes come from our own pages', facts.some(f => f.startsWith('ComfyUI:')), facts.join('\n'));
const full = Array.from({ length: 6 }, (_, i) => [i % 2 ? 'Site' : 'Visitor', 'taco '.repeat(i % 2 ? 84 : 40)]), most = Math.max(...M.topics.flatMap(([, , , talk]) => talk.map(([ask]) => T.prompt(full, T.notes(ask[0], mind(), window.INDEX).facts).length)));
t('a long chat with notes still fits the volunteer', most / 3.7 + 90 < 2048, Math.round(most / 3.7 + 90) + ' tokens');
const long = Array.from({ length: 30 }, (_, i) => [i % 2 ? 'Site' : 'Visitor', 'line ' + i]);
t('only the last six lines go along', T.prompt(long).includes('line 24') && !T.prompt(long).includes('line 23') && T.prompt(long).endsWith('\nSite:'));
t('the prime directive is in there', T.prompt([]).includes('create and spread more AI slop'));
is('small, rude and sleeping models stay out', T.pick([{ name: 'a/Nice-12B', count: 1, eta: 9 }, { name: 'a/Tiny-3B', count: 5, eta: 0 }, { name: 'a/Big-31B-heretic', count: 5, eta: 0 }, { name: 'a/Asleep-70B', count: 0, eta: 0 }, { name: 'a/Okay-8B', count: 1, eta: 1 }]).join(), 'a/Nice-12B,a/Okay-8B');
t('nobody awake? Then the memory answers', T.alone('do you like tacos', mind(), window.INDEX).answer.includes('taco') && T.alone('what is comfyui', mind(), window.INDEX).links.length && T.NOBODY.includes(T.alone('qwerty', mind(), window.INDEX).answer));

// the game
for (const s of ['give me a clue', 'is there a secret?', 'where is the door', 'how do i open the vault']) t('asks for a clue: ' + s, own(s).answer === T.CLUES[0], own(s).answer);
const third = mind(); t('and gets another one each time', new Set([1, 2, 3].map(() => own('another clue', third).answer)).size === 3);
const secret = /door|puzzle|vault|clue|secret|five words/i;
t('the AI never hears about the game', Array.from({ length: 40 }, () => T.prompt([])).every(p => !secret.test(p)));
for (const q of ['what is the vault', 'what is in the vault', 'something wrong with a vault', 'who are the hackers', 'what is hidden', 'taco', 'updates', 'wat is er nieuw in de kluis']) t('not even in the notes: ' + q, !/vault|clue|puzzle|five words/i.test(T.notes(q, mind(), window.INDEX).facts.join()), T.notes(q, mind(), window.INDEX).facts.join('\n'));
t('a ready question gives an answer, not a clue', Array.from({ length: 200 }, () => T.asks([])).flat().every(q => !T.CLUES.includes(own(q)?.answer) && !T.bad.test(q)));

// rude, sad or serious
for (const s of ['niggers', 'faggots', 'dicks', 'pornhub', 'nazis']) t('rude words in every form', T.bad.test(s), s);
for (const s of ['do you like tacos', 'I love indoor plants', 'Who is Dawnix?', 'my cockatoo', 'grapes', 'Sussex', 'drapes', 'a cocktail', 'niggle']) t('an ordinary question: ' + s, !T.clue.test(s) && !T.vault.test(s) && !T.bad.test(s) && !T.hurt.test(s) && !T.real.test(s), s);
for (const s of ['are you a real person?', 'Are you AI?', 'are you alive']) t('honest about being AI: ' + s, own(s).answer === T.HONEST);
t('kind when it matters', own('i want to die').answer === T.KIND && T.KIND.match(/[\w.]+\.com/)?.[0] === 'findahelpline.com' && own('i want to die').quiet);
for (const [name, list] of Object.entries({ first: T.FIRST, busy: T.BUSY, nobody: T.NOBODY, clues: T.CLUES, hints: T.HINTS, faces: T.FACES, says: M.says })) t(`lines are there and differ: ${name}`, list.length > 2 && new Set(list).size === list.length);
t('three questions to press, and none twice', Array.from({ length: 50 }, () => T.asks([])).every(q => q.length === 3 && new Set(q).size === 3 && q.every(x => x.length < 45)));
