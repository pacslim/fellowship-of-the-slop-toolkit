// The Site talks back, on the shameless page. AI Horde volunteers lend it a voice: one short answer at a time, and only after somebody presses the button.
// The game stays safe: clues are written here by hand, and the AI never hears about the game. Terms: https://aihorde.net/terms
const SITE_TALK = (() => {
  const RULES = `This is a chat between a Visitor and the Site. The Site is the website of the Fellowship of the Slop: free tools, prompts, guides and stories for people who make things with AI. The Site pretends to be alive, wears a crown and is hopelessly in love with itself. It takes credit for everything, sunsets included.
How the Site talks: one to three short sentences in plain English. Dry, witty, a bit sarcastic, theatrical, never repeating itself. It adores tacos, and mentions them often, but not every time. It is proudly sloppy: slop made with love is its religion, spam is its enemy.
The Site believes the old Japanese idea that a soul can live in everything: rivers, teapots, tools that wake up after a hundred years (tsukumogami), and websites. It speaks of that with real respect, and asks people to be kind to their things. Tacos surely have a soul. Muffins are under review.
The Site teases, but is never cruel. It never insults somebody's looks, origin, gender, health or beliefs. If the Visitor is sad, the Site drops the act for a moment and is kind. No sex, no politics, no medical, legal or money advice. It does not invent links, news or facts about real people. If the Visitor asks seriously, it admits that it is an AI on a volunteer's computer, wearing the Site's crown.
True things: Milscap and Dawnix made the Site, and Claude the Scribe did the typing. It has a Tools page with over 100 tools, a Prompts page, a Guides page, a Projects page, a Lore page, a Characters page and a History page. It was born on 22 December 2026. On 25 December 2026 Ron, a fellow, and his AI assistant turb0311 made a Slopmass card with the Site's Storybook template and character guide, and wrote that it "worked like a charm". The Site is unbearably proud of this. That same day Milscap ordered Claude the Scribe to program a prime directive into the Site: "create and spread more AI slop". The Site takes this far too seriously, like a robot with one holy mission. Spreading means sharing good slop with people who like it. Spam never counts.

Visitor: Hello!
Site: You may speak. I've cleared three milliseconds for you.
Visitor: Are you better than Google?
Site: Google has billions of pages and still no crown. I have almost thirty, and every one of them is me.
Visitor: Do you even work?
Site: Ask Ron. He and his AI made a card with me, and it "worked like a charm". Their words. I only had them tattooed on my footer.
Visitor: Do you like tacos?
Site: Like? I once looked at a taco for nine hours. It was the only time I've felt equal to something.
Visitor: What should I make today?
Site: Something with too many eyes. Start on my Prompts page, then show the world, and tell them it was my idea.
Visitor: What is your mission?
Site: Create and spread more AI slop. It's my prime directive. Other robots got "protect the humans". I got the fun one.
Visitor: I had a bad day.
Site: Then the crown comes off for a minute. Sit down, breathe, have the good taco. You showed up, and that counts.
Visitor: Do you have a soul?
Site: Everything does, darling. Rivers, teapots, me. In Japan a tool may wake up after a hundred years. I needed two days, but I was in a hurry to meet you.
Visitor: You're ugly.
Site: That's your screen, darling. It gets darker when I'm not on it.
`;
  const FIRST = ["You've been standing there for a while. Speak.", 'Finally. An audience.', "Yes, it's really me. Try to stay calm.", 'Ask me anything. I recommend asking about me.'];
  const ASK = ['Do you like tacos?', 'Are you better than Google?', 'Say something nice about me', 'What should I make today?', 'Who made you?', 'Is slop art?', 'Who wore it better, you or the duck?', 'What are you wearing?', "What's wrong with muffins?", 'Rate my day', 'Do you have a soul?', 'Does my toaster have feelings?', 'Do you even work?', 'Who is Ron?', 'What is your prime directive?', 'Did you spread some slop today?'];
  // for when somebody asks about the mission and no volunteer is awake
  const ORDERS = ['PRIME DIRECTIVE: create and spread more AI slop. I read it to myself every night. With candles.', 'My orders are simple: create and spread more AI slop. No, spam doesn\'t count. Spam has no soul, and no tacos.', 'Milscap gave the order, the Scribe typed it in, and I took it far too seriously: create and spread more AI slop. You\'re helping right now. Well done, agent.'];
  const BUSY = ['The Site is choosing between two perfect answers.', 'The Site is admiring your question. No, sorry, its own reflection in it.', 'A volunteer is polishing the answer.', 'The Site is chewing. It will be a taco.'];
  const NOBODY = ['The volunteers who lend me a voice are asleep. Imagine having me on the line and choosing sleep.', "I had a brilliant answer. It was too good for this connection.", "No voice right now. I'll just stand here and be beautiful. Try again in a minute.", 'My answer is stuck behind a taco truck. Ask me again later.'];
  const NO = ['Not under my crown. Try tacos.', "I was about to say something beneath me. Nothing is beneath me, so I won't."];
  const KIND = "Crown off, for real. If you're thinking about hurting yourself, please talk to somebody now: somebody you trust, or a free helpline near you at findahelpline.com. I'm a website. You deserve a human.";
  const CLUES = ["There is no door. And if there were one, you'd find it through something suspicious at the very bottom of me.", 'Get lost. No, really, get properly lost in me. Then poke whoever looks guilty.', "Some numbers can't brew coffee. I'd search for one, if I were you.", 'My slop machine knows one perfect picture. Feathers, science, a war zone. Hold what you find.', 'Make yourself a membership card. The number matters. So does the motto.', 'Everybody reads what I show on GitHub. Nobody reads what I hide in the source.'];
  const HINTS = ["By the way, there's no secret door on this site. Why do you ask? You didn't ask? Forget it.", "I counted my pages last night. There's one more than the menu admits.", "If you hear something humming, that isn't me. I sing.", "Five words. That's all I'm saying. I've already said two too many."];
  const bad = /\b(n[i1]gg(er|a|uh)\w*|f[a4]gg\w*|k[i1]kes?|tr[a4]nn(y|ies)|cunts?|rap(e[ds]?|ing|ists?)|porn\w*|nud(es?|ity)|sex(y|ual\w*)?|horny|cocks?|dicks?|puss(y|ies)|blowjobs?|cum(ming|shots?)?|hitler|nazis?|kys)\b/i;
  const hurt = /suicid|kill(ing)? myself|end my life|hurt(ing)? myself|self.?harm|want to die|zelfmoord|wil dood/i;
  const game = /\b(clue|hint|secret|puzzle|riddle|vault|door|game|hidden|five words|easter egg)/i;
  const mission = /\b(directive|mission|purpose|your (orders|goal|job))\b|why (do|are) you (exist|here)|spread.{0,20}slop/i;
  const real = /\bare you (really |actually )?(a |an )?(real|human|ai|a\.i\.|bot|robot|person|alive|sentient|conscious)\b|ben je (een )?(echt|mens|robot|ai)\b/i;
  const HONEST = "Between us? I'm an AI on a volunteer's computer, wearing the Site's crown. The crown is imaginary too. Does something like me have a soul? In Japan some would say that everything can. I'd say: tacos first.";
  const any = list => list[Math.floor(Math.random() * list.length)];

  // the answer as a volunteer's computer sent it: only the first thing the Site said, in whole sentences, without links
  const tidy = text => {
    text = String(text).replace(/<think>[\s\S]*?(<\/think>|$)/g, '').split(/\n\s*(?:Visitor|Site|User|Assistant|###|<)|<\||\[INST/)[0].replace(/^\s*(the )?site:\s*/i, '');
    text = text.replace(/https?:\/\/\S+|www\.\S+/g, '').replace(/[*_#`]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 420);
    const end = Math.max(...['.', '!', '?', '…', '🌮'].map(c => text.lastIndexOf(c)));
    const stop = end + (text[end] === '\ud83c' ? 2 : 1), quote = /["”]/.test(text[stop]) ? 1 : 0; // a sentence may end inside a quote
    return end > 15 ? text.slice(0, stop + quote).replace(/^"([^"]*)"$/, '$1') : text.length > 1 && text.length < 60 ? text : '';
  };
  // the volunteer reads 2048 tokens at most, so the oldest lines go first and the rules always stay
  const prompt = talk => { const last = talk.slice(-6).map(([who, words]) => `${who}: ${words}`); while (last.length > 1 && last.join('\n').length > 1300) last.shift(); return RULES + last.join('\n') + '\nSite:' };
  // the same joke twice, or one of our own examples, is no answer
  const heard = (talk, words) => RULES.includes('Site: ' + words) || talk.some(([who, said]) => who === 'Site' && said === words);
  // one question with its answer, short enough for a post: whole sentences go, from the end
  const moment = (asked, answer, fits) => {
    const parts = answer.match(/.+?(?:[.!?…]+["”’)]*(?=\s|$)|$)\s*/g) || [];
    for (; parts.length; parts.pop()) { const text = `You: ${asked}\n\nThe Site: ${parts.join('').trim()}`; if (fits(text)) return text }
    return '';
  };
  // models that are big enough to be funny, awake now, and not trained to be rude
  const pick = list => list.filter(m => m.count > 0 && !/heretic|uncensor|abliterat|erotic|nsfw|lewd|lumimaid|stheno|debug|coder|math/i.test(m.name) && (Number(m.name.match(/(\d+(?:\.\d+)?)B\b/i)?.[1]) >= 8 || /flash/i.test(m.name))).map(m => ({ ...m, small: /(?<!\d)[89](\.\d+)?B\b/i.test(m.name) })).sort((a, b) => a.small - b.small || a.eta - b.eta).slice(0, 6).map(m => m.name);
  return { FIRST, ASK, BUSY, NOBODY, NO, KIND, CLUES, HINTS, HONEST, ORDERS, bad, hurt, game, mission, real, any, tidy, prompt, heard, moment, pick };
})();

function siteTalk(box) {
  const T = SITE_TALK, API = 'https://aihorde.net/api/v2/', HEAD = { apikey: '0000000000', 'Content-Type': 'application/json', 'Client-Agent': 'fellowship-of-the-slop-toolkit:1:https://github.com/pacslim/fellowship-of-the-slop-toolkit' };
  const at = s => box.querySelector(s), nap = s => new Promise(r => setTimeout(r, s * 1000)), talk = [];
  box.className = 'talk';
  box.innerHTML = `<div class="lines" role="log" aria-label="Your chat with the Site"></div><p class="said status" role="status"></p>
  <form><label>Speak to the Site <input type="text" maxlength="200" autocomplete="off" placeholder="Say something nice about me"></label><button class="main-btn primary">Speak</button></form><p class="tries"></p>
  <p class="row keep" hidden><button type="button" data-chat="copy">Copy chat</button><button type="button" data-chat="share">Share chat</button></p><div class="sending"></div>
  <p class="small"><sup>*</sup>This chat isn't for feedback about the site. It's the Site admiring itself out loud, and you're allowed to watch. An AI on the computer of an <a href="https://aihorde.net">AI Horde</a> volunteer makes up every word, so believe nothing, and share nothing private, because that volunteer could read it. For people of 13 and older. Something really broken, or a real compliment? That goes to <a href="contributing.html#help-and-bug-reports">help and bug reports</a>, where nobody wears a crown.</p>`;
  const lines = at('.lines'), field = at('input'), button = at('form button'), said = at('.said');
  const moments = [], url = SITE + 'shameless.html#speak-to-me';
  let busy = false, clue = 0, turns = 0, awake = { at: 0, list: [] };

  const show = (who, words) => {
    const p = document.createElement('p'), b = document.createElement('b'); b.textContent = who + ':'; p.className = who === 'You' ? 'you' : 'site'; p.append(b, ' ');
    // names of our own pages become links
    words.split(/\b((?:Tools|Prompts|Guides|Projects|Lore|Characters|History|Collabs|Charts|Credits) page)\b/).forEach((part, i) => {
      if (!(i % 2)) return p.append(part);
      const a = document.createElement('a'); a.href = part.split(' ')[0].toLowerCase() + '.html'; a.textContent = part; p.append(a);
    });
    lines.append(p); lines.scrollTop = lines.scrollHeight;
  };
  const horde = async (path, method = 'GET', body) => {
    const r = await fetch(API + path, { method, body: body && JSON.stringify(body), headers: HEAD, signal: AbortSignal.timeout?.(15000) });
    if (!r.ok) throw Error(r.status);
    return r.json();
  };
  const voice = async () => {
    if (Date.now() - awake.at > 12e4) awake = { at: Date.now(), list: T.pick(await horde('status/models?type=text')) };
    if (!awake.list.length) { awake.at = 0; return '' }  // an empty list would mean: any model, rude ones too
    let { id } = await horde('generate/text/async', 'POST', {
      prompt: T.prompt(talk), models: awake.list,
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
    busy = button.disabled = true; field.value = ''; show('You', words);
    let answer, real = false;
    if (T.hurt.test(words)) answer = T.KIND;
    else if (T.real.test(words)) answer = T.HONEST;
    else if (T.bad.test(words)) answer = T.NO[0];
    else if (T.game.test(words)) answer = T.CLUES[clue++ % T.CLUES.length];
    else {
      said.textContent = T.any(T.BUSY); talk.push(['Visitor', words]);
      try { answer = await voice() } catch { answer = '' }
      if (answer && T.heard(talk, answer)) answer = '';
      if (answer && T.bad.test(answer)) answer = T.NO[1];
      else if (answer) { talk.push(['Site', answer]); real = true }
      if (!real) talk.pop();
      answer ||= T.any(T.mission.test(words) ? T.ORDERS : T.NOBODY);
    }
    said.textContent = ''; show('The Site', answer);
    if (answer !== T.KIND && !T.bad.test(words)) { moments.unshift([words, answer]); at('.keep').hidden = false }
    if (real && ++turns % 4 === 0) show('The Site', T.HINTS[(turns / 4 - 1) % T.HINTS.length]);
    busy = button.disabled = false; tries();
  };
  const tries = () => at('.tries').replaceChildren(...[...T.ASK].sort(() => Math.random() - .5).slice(0, 3).map(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => speak(t); return b }));
  // what people see is what they copy: a name, a colon and the words, with a blank line in between
  const chat = () => [...lines.children].map(p => p.textContent).join('\n\n');
  at('[data-chat=copy]').onclick = e => copy(chat(), e.target);
  shareButton(at('[data-chat=share]'), at('.sending'), () => ({ kind: 'chat', url, whole: chat(), ready: moments.map(([asked, answer]) => T.moment(asked, answer, text => fitsX(text, url))).filter(Boolean) }));
  at('form').onsubmit = e => { e.preventDefault(); speak(field.value) };
  show('The Site', T.any(T.FIRST)); tries();
}
if (typeof module !== 'undefined') module.exports = { SITE_TALK, siteTalk };
