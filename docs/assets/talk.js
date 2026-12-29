// The Site talks back, on the shameless page and in its own app (tools/talking_site.html).
// It looks in its memory first (memory.js, made from dataset/memory.md), then on its own pages. Only when it has to make something up, a volunteer of AI Horde lends it a voice,
// and gets the facts along as notes. The game stays safe: clues are written here by hand, and the AI never hears about the game. Terms: https://aihorde.net/terms
// Needs share.js, punkz.js, voice.js and memory.js.
const SITE_TALK = (() => {
  const M = MEMORY, any = list => list[Math.floor(Math.random() * list.length)];
  const BUSY = ['Choosing between two perfect answers.', 'Admiring your question. No, sorry, its own reflection in it.', 'A volunteer is polishing the answer.', 'Chewing. It will be a taco.', 'Asking the footer for advice.'];
  const NOBODY = ['The volunteers who lend me a voice are asleep. Imagine having me on the line and choosing sleep.', "I had a brilliant answer. It was too good for this connection.", "No voice right now. I'll just stand here and be beautiful. Try again in a minute.", 'My answer is stuck behind a taco truck. Ask me again later.'];
  const NO = ['Not under my crown. Try tacos.', "I was about to say something beneath me. Nothing is beneath me, so I won't."];
  const KIND = "Crown off, for real. If you're thinking about hurting yourself, please talk to somebody now: somebody you trust, or a free helpline near you at findahelpline.com. I'm a website. You deserve a human.";
  const HONEST = "Between us? I'm an AI on a volunteer's computer, wearing the Site's crown. The crown is imaginary too. Does something like me have a soul? In Japan some would say that everything can. I'd say: tacos first.";
  const CLUES = ["Officially there is no door. Unofficially, you'd find it through something suspicious at the very bottom of me.", 'Get lost. No, really, get properly lost in me. Then poke whoever looks guilty.', "Some numbers can't brew coffee. I'd search for one, if I were you.", 'My slop machine knows one perfect picture. Feathers, science, a war zone. Hold what you find.', 'Make yourself a membership card. The number matters. So does the motto.', 'Everybody reads what I show on GitHub. Nobody reads what I hide in the source.'];
  // now and then the Site says something by itself: a memory, or one of these
  const HINTS = ["I counted my pages last night. There's one more than the menu admits.", "If you hear something humming, that isn't me. I sing.", "Five words. That's all I'm saying. I've already said two too many."];
  const FACES = ['New face. Same me.', 'This one has my eyes.', 'I look like somebody who would steal a taco.', 'My good side. All of them are.', 'I feel sloppier already.', 'Too much? There is no too much.'], MYSELF = "And back to the original. You can't improve perfection.";
  const KNOWN = [n => `${n}? Of course I know that name. I dust it every morning.`, n => `Ah, ${n}. I whisper that name to my footer at night.`, n => `${n} is in here, and the pages around it are jealous.`, n => `${n}! I'd know that name with my screen off.`];
  const YOU = [n => `You're ${n}? THE ${n}? In my chat? Sit down, I'll straighten my crown.`, n => `${n}! I've been standing on my best page all day, in case you came by.`, n => `${n}, in person. I had a speech ready, and now I've forgotten it. It was about me anyway.`];
  const AGAIN = [a => `Again? Fine. ${a}`, a => `I said it so beautifully the first time. ${a}`, a => `You just want to hear me say it. ${a}`];
  const MISSING = ["That name isn't in here yet. I looked everywhere, even under the crown. Submit your slop, and I'll make room. I'm good at being bigger.", "Not in here yet, and that's a hole in me the size of you. Submit your slop, and it's gone tomorrow."];
  const STRANGER = ["That name is on none of my pages, and I'm not going to make something up. Do they make slop? Send it in, and I'll make room.", "Never met them. I only know people who are in me. It sounds worse than it is. Do they make slop? Then send it in."];
  const SHY = ['Mysterious. I like it. I was like that for almost four minutes once.', "Fine, keep it. I'll call you my audience."];
  const FOUND = ["I have something about that. I have something about everything. Here, look.", 'I keep that on one of my pages. They are all excellent, but try these.', "Ask my pages. They know me best."];

  const bad = /\b(n[i1]gg(er|a|uh)\w*|f[a4]gg\w*|k[i1]kes?|tr[a4]nn(y|ies)|cunts?|rap(e[ds]?|ing|ists?)|porn\w*|nud(es?|ity)|sex(y|ual\w*)?|horny|cocks?|dicks?|puss(y|ies)|blowjobs?|cum(ming|shots?)?|hitler|nazis?|kys)\b/i;
  const hurt = /suicid|kill(ing)? myself|end my life|hurt(ing)? myself|self.?harm|want to die|zelfmoord|wil dood/i;
  const real = /\bare you (really |actually )?(a |an )?(real|human|ai|a\.i\.|bot|robot|person|alive|sentient|conscious)\b|ben je (een )?(echt|mens|robot|ai)\b/i;
  // the game: whoever asks for help gets a clue. What happened to the vault so far is in the memory, and may be told
  const clue = /\b(clues?|hints?|puzzles?|riddles?|secrets?|hidden|five words|easter eggs?)\b|\b(how|where|help)\b.*\b(vault|door)\b|\b(vault|door)\b.*\b(how|where|help)\b/i, vault = /\b(vaults?|doors?)\b/i;
  const fresh = /\bnews?\b|\blatest\b|\bupdates?\b|did i miss|(has|have|what) changed|what happened (today|yesterday|lately|recently|this week)/i;
  const iAm = /^(?:(?:hi|hey|hello|yo)[,!.]? +)?(?:i['’]?m|i am|my name is|it['’]?s me,?|this is|call me) +(.+?)[.!?]*$/i, search = /^(?:who (?:is|are|was)|who['’]?s|do you know|have you (?:heard of|seen)|look up|search(?: for)?|find) +(.+?)[.!?]*$/i;

  // Words: small ones weigh little, rare ones a lot, and a typo is forgiven
  const SHORT = { whats: 'what is', whos: 'who is', wheres: 'where is', hows: 'how is', whens: 'when is', im: 'i am', ive: 'i have', youre: 'you are', dont: 'do not', doesnt: 'does not', didnt: 'did not', cant: 'can not', isnt: 'is not', u: 'you', ur: 'your', r: 'are', wanna: 'want to', gonna: 'going to', wie: 'who', wat: 'what', waar: 'where', hoe: 'how', waarom: 'why', wanneer: 'when', xmas: 'slopmass', christmas: 'slopmass', fots: 'fellowship of the slop', website: 'site', someone: 'somebody', everyone: 'everybody', colour: 'color', colours: 'color' };
  // "Tell me about", "do you know" and so on say nothing about the question
  const opening = /^(?:(?:hey|hi|hello|yo|ok|okay|so|well|please|pls|and|but|now|oh|um|dear|site)\b[\s,!.]*)+(?=\w)|^(?:can|could|will|would) you (?:please )?(?=tell|explain|show)|^(?:tell|show|explain to) (?:me|us)(?: (?:more|something|everything|all))?(?: about)? |^(?:explain|describe) |^(?:what|how) about |^(?:do|did) you (?:even |still )?(?:know|remember|hear)(?: (?:who|what|something))?(?: about| of)? |^i(?:['’]d| would)? (?:want|like|love) to (?:know|hear)(?: (?:more|something))?(?: about)? /i;
  const flat = text => norm(text).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const bag = text => { let was; text = text.trim(); do { was = text; text = text.replace(opening, '') } while (text !== was); return [...new Set(flat(text).split(' ').flatMap(w => (SHORT[w] || w).split(' ')).map(w => w.length > 3 ? w.replace(/(?<!s)s$/, '') : w))].filter(Boolean) };
  const lore = M.topics.flatMap(([topic, live, keys, talk]) => talk.map(([ask, answer, link]) => ({ topic, live, keys: keys.map(bag), ask, answer, link, game: vault.test(topic), bags: ask.map(bag) })));
  const often = {}, asked = lore.flatMap(l => l.bags); asked.flat().forEach(w => often[w] = (often[w] || 0) + 1);
  const known = [...new Set([...Object.keys(often), ...lore.flatMap(l => l.keys.flat()), ...M.people.flatMap(([name, others]) => [name, ...others].flatMap(bag))])], knows = new Set(known);
  const SMALL = new Set('a an the i me my you your it its is are am was were do does did can could will would to of in on at by for from with and or so that this thi these those there here what who how when where why which have has ha had be been not no we us our they them he she his her'.split(' '));
  const weight = w => Math.min(SMALL.has(w) ? 1.2 : 9, Math.log(asked.length / (often[w] || 1))), sum = words => words.reduce((n, w) => n + weight(w), 0);
  const spell = words => words.map(w => w.length < 5 || knows.has(w) ? w : closest(w, known.filter(k => k[0] === w[0]))[0] || w);
  const like = (a, b) => 2 * sum(a.filter(w => b.includes(w))) / (sum(a) + sum(b) || 1);
  // what the Site remembers, best match first. said: answers it gave before in this chat
  const recall = (text, said = []) => { const a = spell(bag(text)); return lore.filter(l => !said.includes(l.answer)).map(l => ({ ...l, score: Math.max(...l.bags.map(b => like(a, b))) })).sort((x, y) => y.score - x.score) };
  const topicWords = words => words.filter(w => weight(w) > 3.3);
  // sure enough to answer at once: much alike, and no word in the question that belongs to another memory
  const sure = (l, text) => l.score > .8 || l.score >= .7 && l.bags.some(b => topicWords(spell(bag(text))).every(w => b.includes(w) || !often[w]));

  // Somebody from our pages. Only a name, or a question about that name, counts: "a wizard hat" is not about Wizard
  const PLAIN = new Set(['know', 'here', 'there', 'about', 'make', 'made', 'work', 'site', 'song', 'music', 'video', 'my', 'me', 'name', 'page', 'where', 'in', 'on', 'am', 'and', 'say', 'said', 'tell', 'guy', 'person', 'maker', 'fellow', 'please', 'it', 'that', 'thi', 'find', 'look', 'up', 'for', 'show', 'who', 'was', 'by', 'from', 'with', 'did', 'ha', 'has', 'done', 'you', 'of', 'the']);
  const first = name => { const [a, b] = name.split(' '); return b && a.length > 2 && !/^(the|new|fire|fade|flesh|music|memories|trash|danger|japan|lucky|andy|mutual|asunder|saints|silky|alpaca)$/i.test(a) ? flat(a) : '' };
  const meet = text => {
    const t = ` ${flat(text)} `; let best;
    for (const [name, others, works, does] of M.people) for (const n of [name, ...others].map(flat)) if (n.length > 2 && t.includes(` ${n} `) && n.length > (best?.n.length || 0)) best = { name: name.replace(/^The /, 'the '), n, works, does };
    // only a first name? Then there has to be exactly one
    if (!best) { const same = M.people.filter(([name]) => first(name) === t.trim()); if (same.length === 1) best = { name: same[0][0], n: t.trim(), works: same[0][2], does: same[0][3] } }
    if (!best) return;
    const rest = bag(t.replace(best.n, ' ')).filter(w => weight(w) > 2.3 && !PLAIN.has(w));
    return { ...best, name: best.name[0].toUpperCase() + best.name.slice(1), only: !rest.length };
  };
  const quoted = t => /^an? /.test(t) ? t : `“${t}”`, list = works => { const w = works.slice(0, 4).map(([t]) => quoted(t)); return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w.at(-1)}` : w[0] };
  const worksOf = p => [...p.works.slice(0, 4).filter(([, to], i, all) => all.findIndex(w => w[1] === to) === i).map(([title, to]) => [title, to]), ...(p.does ? [['The fellowz', 'fellowz.html']] : [])];
  const does = p => p.does ? `My guest list says: ${/[.!?"”]$/.test(p.does) ? p.does : p.does + '.'}` : '';

  // The search list of the site: [page, place, title, text]. Every rare word has to be there
  const find = (text, index) => {
    const words = topicWords(spell(bag(text))).filter(w => w.length > 2 && !PLAIN.has(w)); if (!words.length || !index) return [];
    const seen = new Set();
    return index.map(([page, place, title, body]) => { const t = norm(title), b = norm(body); return { to: `${page}.html${place ? '#' + place : ''}`, title, body, score: words.every(w => t.includes(w) || b.includes(w)) ? words.reduce((n, w) => n + (t.startsWith(w) ? 5 : t.includes(w) ? 3 : 1), 0) : 0 } })
      .filter(r => r.score && r.title).sort((a, b) => b.score - a.score).filter(r => !seen.has(r.to) && seen.add(r.to)).slice(0, 3);
  };

  // What the Site can say without a volunteer. mind: { said: [], clue: 0, name: false }. index: the search list, or nothing when it isn't there yet. Gives { answer, links } or nothing
  const own = (words, mind, index) => {
    const say = (answer, links = [], more = {}) => ({ answer, links, ...more }), of = l => { const name = /^Tell me the name/.test(l.answer); return say(l.answer, name ? [] : [[M.links[l.link], l.link]], { game: l.game, name }) };
    if (hurt.test(words)) return say(KIND, [], { quiet: true });
    if (bad.test(words)) return say(NO[0], [], { quiet: true });
    if (real.test(words)) return say(HONEST);
    const best = recall(words)[0], wanted = mind.name;
    if (clue.test(words) && !(best.score > .9)) return say(CLUES[mind.clue++ % CLUES.length], [], { game: true });
    if (vault.test(words) && (/vault/i.test(words) || best.game && best.score > .4)) { const l = recall(words, mind.said).find(l => l.game); return l ? of(l) : say(CLUES[mind.clue++ % CLUES.length], [], { game: true }) }
    const me = words.match(iAm), p = meet((me || words.match(search))?.[1] || words);
    if (!me && fresh.test(words) && !topicWords(spell(bag(words))).some(w => !/^(new|latest|update|miss|changed?|happened|today|yesterday|tonight|any|anything|something|lately|recently|got|site|week|day)$/.test(w))) {
      const heads = [...M.news[1]].sort(() => Math.random() - .5).slice(0, 3).map(h => `“${h}”`);
      return say(`Hot from ${M.news[0].replace(/ \d{4}$/, '')}: ${heads[0]}, ${heads[1]} and ${heads[2]}. All of it is about me, if you read carefully.`, [['Updates', 'updates.html']]);
    }
    if (!best.live && !(me && p?.only) && sure(best, words)) return mind.said.includes(best.answer) ? { ...of(best), answer: any(AGAIN)(best.answer) } : of(best);
    if (wanted && /^(no|nope|nah|nothing|nobody|never ?mind|not telling|skip|secret|why)\b/i.test(words)) return say(any(SHY));
    if (p?.only) return say([any(me || wanted ? YOU : KNOWN)(p.name), does(p), p.works.length ? `${me || wanted ? "You're in here with" : 'Look for'} ${list(p.works)}.` : ''].filter(Boolean).join(' '), worksOf(p));
    // a name that we don't have: maybe it's on a page, and otherwise there is room for it
    const name = wanted ? (me ? me[1] : words.replace(/[.!?]+$/, '')) : (words.match(search)?.[1] || ''), looks = wanted ? !/\?$/.test(words) && name.split(' ').length < 6 : /^(?:@|[A-Z])/.test(name) && name.split(' ').length < 4;
    if (looks && index) { const hits = find(name, index); return hits.length ? say(any(FOUND), hits.map(h => [h.title, h.to])) : say(any(wanted ? MISSING : STRANGER), [['Submit your slop', 'submit.html']]) }
  };
  // for when nobody is awake: the closest memory, or the search
  const alone = (words, mind, index) => {
    const best = recall(words).find(l => !l.game); if (best?.score > .45) return { answer: mind.said.includes(best.answer) ? any(AGAIN)(best.answer) : best.answer, links: best.link && !best.live ? [[M.links[best.link], best.link]] : [] };
    const hits = find(words, index); return hits.length ? { answer: any(FOUND), links: hits.map(h => [h.title, h.to]) } : { answer: any(NOBODY), links: [] };
  };

  // the facts that go along to the volunteer, so nothing has to be made up. Nothing about the game
  const notes = (words, mind, index) => {
    const p = meet(words), a = spell(bag(words)), about = l => l.score > .34 || l.keys.some(k => k.length && k.every(w => a.includes(w)) && sum(k) > 3.3);
    const mine = recall(words).filter(l => !l.game && about(l)).slice(0, 3), pages = mine[0]?.live && mine[0].score > .8 ? [] : find(words, index).filter(h => !clue.test(h.title + h.body) && !vault.test(h.title + h.body));
    const facts = [...(p && (p.only || p.works.length) ? [[`${p.name}, a fellow.`, does(p), p.works.length ? `Made ${list(p.works)}.` : ''].filter(Boolean).join(' ')] : []), ...mine.map(l => l.answer), ...pages.map(h => `${h.title}: ${h.body}`.slice(0, 200))], out = [];
    for (const f of facts) if (out.join().length + f.length < 850) out.push(f);
    return { facts: out, links: mine[0]?.score > .5 && !mine[0].live ? [[M.links[mine[0].link], mine[0].link]] : p ? worksOf(p).slice(0, 2) : pages.slice(0, 2).map(h => [h.title, h.to]) };
  };
  const small = lore.filter(l => l.live && l.ask[0].length < 45);
  // the volunteer reads 2048 tokens at most, so the oldest lines go first and the rules always stay
  const prompt = (talk, facts = [], examples = [...small].sort(() => Math.random() - .5).slice(0, 5)) => {
    const last = talk.slice(-6).map(([who, words]) => `${who}: ${words}`); while (last.length > 1 && last.join('\n').length > 1300) last.shift();
    return `This is a chat between a Visitor and the Site. ${M.who}\n\nRules for the Site:\n${M.rules}\n\nHow the Site talks:\n${examples.map(l => `Visitor: ${l.ask[0]}\nSite: ${l.answer}`).join('\n')}\n\n${facts.length ? `What the Site knows about this. It is all true: use what fits, in other words, and add no other facts.\n${facts.map(f => '- ' + f).join('\n')}\n\n` : ''}The chat:\n${last.join('\n')}\nSite:`;
  };
  // the answer as a volunteer's computer sent it: only the first thing the Site said, in whole sentences, without links
  const tidy = text => {
    text = String(text).replace(/<think>[\s\S]*?(<\/think>|$)/g, '').split(/\n\s*(?:Visitor|Site|User|Assistant|###|<)|<\||\[INST/)[0].replace(/^\s*(the )?site:\s*/i, '');
    text = text.replace(/https?:\/\/\S+|www\.\S+/g, '').replace(/[*_#`]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 420);
    const end = Math.max(...['.', '!', '?', '…', '🌮'].map(c => text.lastIndexOf(c)));
    const stop = end + (text[end] === '\ud83c' ? 2 : 1), quote = /["”]/.test(text[stop]) ? 1 : 0; // a sentence may end inside a quote
    return end > 15 ? text.slice(0, stop + quote).replace(/^"([^"]*)"$/, '$1') : text.length > 1 && text.length < 60 ? text : '';
  };
  // one question with its answer, short enough for a post: whole sentences go, from the end
  const moment = (asked, answer, fits) => {
    const parts = answer.match(/.+?(?:[.!?…]+["”’)]*(?=\s|$)|$)\s*/g) || [];
    for (; parts.length; parts.pop()) { const text = `You: ${asked}\n\nThe Site: ${parts.join('').trim()}`; if (fits(text)) return text }
    return '';
  };
  // questions to press: one about nothing, and two that show what it remembers
  const asks = (had = []) => { const pick = (from, n) => from.filter(l => !had.includes(l.answer)).map(l => l.ask.find(q => /\?$/.test(q) && q.length < 45)).filter(Boolean).sort(() => Math.random() - .5).slice(0, n); return [...pick(lore.filter(l => !l.live), 2), ...pick(small, 1)] };
  // a memory that comes up by itself, and once in a while something that sounds like a clue
  const remark = had => any([...M.says, ...HINTS].filter(s => !had.includes(s)).concat(any(M.says)));
  // models that are big enough to be funny, awake now, and not trained to be rude
  const pick = list => list.filter(m => m.count > 0 && !/heretic|uncensor|abliterat|erotic|nsfw|lewd|lumimaid|stheno|debug|coder|math/i.test(m.name) && (Number(m.name.match(/(\d+(?:\.\d+)?)B\b/i)?.[1]) >= 8 || /flash/i.test(m.name))).map(m => ({ ...m, small: /(?<!\d)[89](\.\d+)?B\b/i.test(m.name) })).sort((a, b) => a.small - b.small || a.eta - b.eta).slice(0, 6).map(m => m.name);
  const topics = M.topics.map(([title, , , talk]) => [title, talk.map(([ask]) => ask[0])]).sort(([a], [b]) => a.replace(/^The /, '').localeCompare(b.replace(/^The /, '')));
  return { topics, FIRST: M.first, BUSY, NOBODY, NO, KIND, HONEST, CLUES, HINTS, FACES, MYSELF, bad, hurt, real, clue, vault, any, own, alone, notes, recall, meet, find, prompt, tidy, moment, asks, remark, pick };
})();

function siteTalk(box) {
  const T = SITE_TALK, API = 'https://aihorde.net/api/v2/', HEAD = { apikey: '0000000000', 'Content-Type': 'application/json', 'Client-Agent': 'fellowship-of-the-slop-toolkit:1:https://github.com/pacslim/fellowship-of-the-slop-toolkit' };
  const at = s => box.querySelector(s), nap = s => new Promise(r => setTimeout(r, s * 1000)), talk = [], mind = { said: [], clue: 0, name: false };
  // on the site a link goes to the page next door, in the app to the website
  const PAGE = Object.fromEntries(['Tools', 'Prompts', 'Guides', 'Projects', 'Lore', 'Characters', 'History', 'Research', 'Collabs', 'Charts', 'Credits', 'Quotes'].map(n => [n, n.toLowerCase() + '.html'])), NAMED = new RegExp(`\\b((?:${Object.keys(PAGE).join('|')}) page)\\b`);
  const app = !document.body.dataset.page, open = (to, words) => { const a = document.createElement('a'); a.href = (app ? SITE : '') + to; if (app) { a.target = '_blank'; a.rel = 'noopener noreferrer' } a.textContent = words; return a };
  box.className = 'talk';
  box.innerHTML = `<div class="me"><button type="button" class="face" aria-label="Give the Site another face"><img alt="" width="64" height="64"></button><p><strong>The Site</strong><span class="said status" role="status"></span></p></div>
  <div class="lines" role="log" aria-label="Your chat with the Site"></div>
  <form><label>Speak to the Site <input type="text" maxlength="200" autocomplete="off" placeholder="Ask about the lore, or about yourself"></label><button class="main-btn primary">Speak</button></form><label class="loud"><input type="checkbox"><span>Say every answer out loud</span></label><p class="ears" role="status"></p><p class="tries"></p>
  <details class="book"><summary>My lorebook</summary><p class="tries"></p></details>
  <p class="row keep" hidden><button type="button" data-chat="copy">Copy chat</button><button type="button" data-chat="share">Share chat</button></p><div class="sending"></div>
  <p class="small"><sup>*</sup>What the Site remembers comes from its own pages, and the link shows you where. The rest is made up on the spot, by an AI on the computer of an <a href="https://aihorde.net">AI Horde</a> volunteer. So believe half of it, and share nothing private, because that volunteer could read it. For people of 13 and older. Something really broken, or a real compliment? That goes to <a data-help>help and bug reports</a>, where nobody wears a crown.</p>`;
  at('[data-help]').replaceWith(open('contributing.html#help--bug-reports', 'help and bug reports'));
  const lines = at('.lines'), field = at('form input'), button = at('form button'), said = at('.said'), face = at('.face img'), moments = [], url = SITE + (app ? 'talking_site.html' : 'shameless.html#speak-to-me'), READY = 'Online. Where else?';
  let busy = false, turns = 0, looks = 0, awake = { at: 0, list: [] }, index = window.INDEX || (app ? [] : null);

  // its own face, and now and then another one from the slopPunkz maker. Never one that somebody claimed
  const wear = other => { face.src = other ? PUNKZ.anyFace() : PUNKZ.pfp(PUNKZ.SITE_FACE) };
  const guest = Math.random() < .3; wear(guest); said.textContent = guest ? 'New face today. Be honest. No, not that honest.' : READY;
  at('.face').onclick = () => { const back = ++looks % 5 === 0; wear(!back); if (!busy) said.textContent = back ? T.MYSELF : T.any(T.FACES) };

  // the Site out loud: a button at every answer, and a switch for all of them. Nothing speaks before somebody asks
  const loud = at('.loud input'), ears = at('.ears'); loud.checked = !!ALOUD.kept('sayall');
  const hear = (p, words) => {
    const b = p.querySelector('.hear'), set = on => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Stop reading' : 'Read it to me') }; let left = [{ text: words }];
    ALOUD.read(() => p.isConnected && left.shift(), { note: ears, state: () => set(true), end: () => set(false) });
  };
  loud.onchange = () => { ALOUD.keep('sayall', loud.checked ? '1' : ''); if (!loud.checked) return ALOUD.stop(); const last = [...lines.querySelectorAll('.site')].at(-1); hear(last, last.words) };

  const show = (who, words) => {
    const p = document.createElement('p'), b = document.createElement('b'); b.textContent = who + ':'; p.className = who === 'You' ? 'you' : 'site'; p.append(b, ' ');
    // names of our own pages become links
    words.split(NAMED).forEach((part, i) => p.append(i % 2 ? open(PAGE[part.split(' ')[0]], part) : part));
    if (who !== 'You') { const b = document.createElement('button'); b.type = 'button'; b.className = 'hear'; b.setAttribute('aria-label', 'Read it to me'); b.setAttribute('aria-pressed', false); b.onclick = () => b.getAttribute('aria-pressed') === 'true' ? ALOUD.stop() : hear(p, words); p.words = words; p.append(b) }
    lines.append(p); lines.scrollTop = lines.scrollHeight; return p;
  };
  // the page behind the answer. Not a line of the chat, so it doesn't come along in a copy
  const source = links => { if (!links.length) return; const p = document.createElement('p'); p.className = 'source'; p.append(...links.flatMap(([words, to]) => [open(to, words), ' '])); lines.append(p); lines.scrollTop = lines.scrollHeight };
  // the search list of the site, once somebody asks something that is not in the memory. The app has none
  const pages = () => index || new Promise(r => { const s = document.createElement('script'); s.src = 'assets/search.js'; s.onload = s.onerror = () => r(index = window.INDEX || []); document.head.append(s) });
  const horde = async (path, method = 'GET', body) => {
    const r = await fetch(API + path, { method, body: body && JSON.stringify(body), headers: HEAD, signal: AbortSignal.timeout?.(15000) });
    if (!r.ok) throw Error(r.status);
    return r.json();
  };
  const voice = async facts => {
    if (Date.now() - awake.at > 12e4) awake = { at: Date.now(), list: T.pick(await horde('status/models?type=text')) };
    if (!awake.list.length) { awake.at = 0; return '' }  // an empty list would mean: any model, rude ones too
    let { id } = await horde('generate/text/async', 'POST', {
      prompt: T.prompt(talk, facts), models: awake.list,
      params: { max_context_length: 2048, max_length: 90, temperature: .9, top_p: .92, rep_pen: 1.08, stop_sequence: ['\nVisitor:', '\nSite:', '\n\n'] }
    });
    // whoever leaves, or gives up, sets the volunteer free again
    const stop = () => { fetch(API + 'generate/text/status/' + id, { method: 'DELETE', headers: HEAD, keepalive: true }).catch(() => {}) };
    addEventListener('pagehide', stop);
    try {
      for (let waited = 0, missed = 0; waited < 75 && box.isConnected;) {
        const pause = waited < 12 ? 2 : 4; await nap(pause); waited += pause;
        let s; try { s = await horde('generate/text/status/' + id) } catch { if (++missed > 2) break; continue }  // one bad connection is no reason to throw the answer away
        if (s.done) { id = ''; return T.tidy(s.generations?.[0]?.text ?? '') }
        if (s.faulted || s.is_possible === false) break;
      }
      return '';
    } finally { removeEventListener('pagehide', stop); if (id) stop() }
  };
  const speak = async words => {
    words = words.replace(/\s+/g, ' ').trim(); if (!words || busy) return;
    ALOUD.stop(); if (loud.checked) ALOUD.unlock();
    busy = button.disabled = true; field.value = ''; show('You', words); said.textContent = T.any(T.BUSY);
    let got = T.own(words, mind, index);
    if (got) await nap(.6);
    else {
      await pages(); got = T.own(words, mind, index);   // now with the pages, for names that are not in the memory
      if (!got) {
        talk.push(['Visitor', words]); const { facts, links } = T.notes(words, mind, index); let answer = '';
        try { answer = await voice(facts) } catch {}
        if (answer && T.bad.test(answer)) got = { answer: T.NO[1], links: [] };
        else if (answer && !mind.said.includes(answer)) got = { answer, links };
        else got = T.alone(words, mind, index);
        talk.pop();
      }
    }
    said.textContent = READY; const p = show('The Site', got.answer); let heard = got.answer; source(got.links); mind.said.push(got.answer); mind.name = !!got.name;
    if (!got.game && !got.quiet) talk.push(['Visitor', words], ['Site', got.answer]);   // the volunteers never hear about the game
    if (!got.quiet) { moments.unshift([words, got.answer]); at('.keep').hidden = false; if (++turns % 4 === 0) { const r = T.remark(mind.said); mind.said.push(r); await nap(.9); show('The Site', r); heard += ' ' + r } }
    if (loud.checked && p.isConnected) hear(p, heard);
    busy = button.disabled = false; tries();
  };
  const press = (words, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = words; b.onclick = act; return b };
  const tries = () => at('.tries').replaceChildren(...T.asks(mind.said).map(t => press(t, () => speak(t))));
  // the whole memory as a list. A press asks something about that topic, and next time something else
  at('.book .tries').append(...T.topics.map(([title, asks]) => press(title, () => { at('.book').open = false; speak(asks[0]); asks.push(asks.shift()); at('.lines').scrollIntoView({ block: 'nearest' }) })));
  // what people see is what they copy: a name, a colon and the words, with a blank line in between
  const chat = () => [...lines.querySelectorAll('.you, .site')].map(p => p.textContent).join('\n\n');
  at('[data-chat=copy]').onclick = e => copy(chat(), e.target);
  shareButton(at('[data-chat=share]'), at('.sending'), () => ({ kind: 'chat', url, whole: chat(), ready: moments.map(([asked, answer]) => T.moment(asked, answer, text => fitsX(text, url))).filter(Boolean) }));
  at('form').onsubmit = e => { e.preventDefault(); speak(field.value) };
  show('The Site', T.any(T.FIRST)); tries();
}
if (typeof module !== 'undefined') module.exports = { SITE_TALK, siteTalk };
