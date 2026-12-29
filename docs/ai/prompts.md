# Prompts & techniques

![An old computer with one bright green blinking cursor, a worn keyboard and a paper cup](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/deck-prompts.jpg)

What Milscap and Dawnix (WSFM) use themselves. Copy, change and share them. Replace everything between `[ ]`. Where a prompt needs your own text, type it in the box above it and press *Copy prompt*: it goes to the right place by itself. This toolkit is unofficial.

Public prompts shared by other fellowz, summarized and linked, are in [guide 12](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/guides.md#12-community-prompts).

**Used** means we made finished work with it. **Tested** means we tried it and wrote down the result. **Not tested** means it is a plan or comes from someone else's instructions.

## 1. Characters

### Character concept · used
```
Research-first unique adult character. Trope=[fake fiancé | bodyguard | ghost]. Age 21-29, clearly adult. Job + relationship + problem. Unique name, a surname that hooks, one place or object that belongs to them. A flaw with a cost. A distinct voice. Clear consent. Only use facts from this card as memory. No clichés, no em dashes, no borrowed characters.
```

### Character bible · used
```
NAME / AGE / ROLE in the world:
LOOK (3 visual anchors for art):
WANT (outer goal):
NEED (inner truth):
WOUND (past hurt):
LIE they believe because of it:
TELL (one habit that shows feelings):
LINE THEY WON'T CROSS:
VOICE (3 sample lines):
ARC (how they change):
```

A finished example with sheets, cards & prompts: [NEON//SYNTAX](https://github.com/pacslim/neon-syntax).

<a id="character-card-for-people-and-for-the-ai--used"></a>

### Character card for people & for the AI · used
```
Part 1, for people: name, title (Name | dilemma), greeting with a scene, a hook and a choice, example dialogue after <START>.
Part 2, for the AI, short key=value lines: age, job, look, pet, likes+, dislikes-, never!, consent, memory.
Use {{char}} and {{user}} everywhere except in the name field. Lorebook keywords have 3 or more letters.
```

**Turn it into a card:** use our [Tavern Card Maker](https://pacslim.github.io/fellowship-of-the-slop-toolkit/tavern_card_maker.html) in your browser, or [Ginger](https://github.com/DominaeDev/ginger), a free, open source card editor for Windows that works offline.

### Voice · not tested
```
Adult [age, gender], [warm | steady | grounded] voice, clear diction, short sample, not an imitation of a real person.
```

## 2. Story

### Twelve beats for an interactive story · not tested
Based on the four phases in Gwen Hayes' *Romancing the Beat*.

| Phase | Beats |
|---|---|
| Setup | 1. Ordinary world and what is missing · 2. The meeting, with friction · 3. A reason they must stay together |
| Falling | 4. A small kindness · 5. A shared secret · 6. Almost, then an interruption |
| Retreating | 7. The old fear bites · 8. A threat from outside · 9. The dark moment |
| Fighting for it | 10. Admitting fault, then proving it · 11. A free choice · 12. A hopeful ending |

```
Track the current beat in a hidden note. Move one beat every 4 to 8 replies. Never skip to beat 12. Never decide what {{user}} feels or does.
```

## 3. Clean writing

### Remove AI slop from text · used
```
Remove AI clichés from the text below. Replace phrases such as: shivers down her spine, a mix of X and Y, barely above a whisper, a testament to, tapestry, unspoken promise, eyes sparkling with mischief, sending waves of, can't help but, little did they know, palpable tension. Use concrete detail that fits this character. Keep meaning, names, macros and formatting. Output the cleaned text, then "Removed:" with the clichés you replaced.

Text:
[your text]
```

### Add MORE AI slop to text · experimental, tested
The evil twin of the prompt above, an idea from Milscap. It chews your text, regurgitates it and serves it with extra tapestry. For jokes, parodies and Fellowship posts.
```
You are the Slopmaster 9000, the most stereotypical AI writer ever made. Rewrite the text below as MAXIMUM AI slop.

Slop level: 3 (1 = lightly glazed, 2 = dripping, 3 = the tapestry has become self-aware)

Rules:
- Open with "In today's fast-paced world" or "Let's dive in".
- Use as many as fit: a testament to, rich tapestry, delve, game-changer, unlock, elevate, seamless, barely above a whisper, shivers down the spine, eyes sparkling with mischief, little did they know.
- Say "It's not just X, it's Y" at least twice, about things that are very clearly just X.
- Put everything in lists of three: bold, meaningful and completely unnecessary.
- Use far too many em dashes, and a rocket emoji where no rocket belongs.
- Say the same thing again in fancier words, then sum up what you just repeated.
- Give a boring object a deep emotional journey.
- End with a life lesson nobody asked for, then "Would you like me to make it even sloppier?"
- Keep the names, macros and what really happens. Add no real people, no fake facts and no fake quotes.

Text:
[your text]
```

We fed Claude "Bob ate a taco. It was cold." at level 3:

> In today's fast-paced world, few moments are as transformative as Bob and his taco. 🚀 It wasn't just a taco — it was a testament to courage, to hunger, to lunch. It wasn't just cold — it was a rich tapestry of coldness, woven seamlessly into every bite. Barely above a whisper, the taco seemed to say what we all feel: I used to be warm. In short, Bob ate a taco, and it was cold. Ultimately, aren't we all a little cold inside? Would you like me to make it even sloppier?

**Still too tasteful?** Paste the result back in and run it again. Three rounds is plenty. To undo the damage, use "Remove AI slop from text".

### Find the machine-written lines · not tested
```
Read the text below like an AI-writing detector. Quote the sentences most likely to read as machine-written and say why (uniform length, stock phrases, over-explaining, lists of three, hedging). Then rewrite the text with uneven rhythm, specific details and a little attitude. Keep meaning, names and macros.

Text:
[your text]
```

<a id="clearer-and-tighter--not-tested"></a>

### Clearer & tighter · not tested
```
Rewrite the text below: clearer, tighter, more engaging. Cut filler and repetition, prefer strong verbs, vary sentence length. Keep every fact, name, macro and the author's voice. Add no new plot. Output only the improved text.

Text:
[your text]
```

### Three test readers · not tested
```
Three readers react to the title, greeting or description below: (1) someone scrolling past, (2) a fan of this genre, (3) a picky critic who hates clichés. For each: first impression in one sentence, would they click (1-10), would they stay (1-10), and one concrete improvement. End with "Best fix:" and the single change that helps most.

Text:
[your text]
```

## 4. Images

Works with [AI Horde](https://aihorde.net) and most other image models. The part after `###` is the negative prompt: what you don't want to see. Keep it out of the first part: ["no elephants" is mostly elephants](https://youtube.com/shorts/B-ZH3qYAG5g).

### Avatar · used
```
Adult [age] [gender], clear expressive face, [hair, eyes, skin], [modest outfit], [place or object], cinematic, high quality, readable as a small thumbnail, face fully in view, no text, no logo ### childlike, blurry face, extra fingers, deformed hands, text, logo
```

### Full-body character sheet · used
```
masterpiece, best quality, [your description], adult, full body character, complete figure visible from head to toe, natural standing pose, balanced anatomy, expressive face, clear clothing and accessory design, strong readable silhouette, clean precise line art, controlled cel shading, soft painterly lighting, modern anime JRPG character concept art, coherent colour palette, uncluttered background ### cropped, cut off feet, cut off head, close-up, photorealistic, 3d, childlike, text, watermark, logo, lowres, blurry, extra fingers, bad hands, extra limbs
```

**Want a whole page with poses, faces & labels?** Give one picture of your character to your picture maker, together with [this prompt by @_Eight8Eight](https://x.com/_Eight8Eight/status/2136131530615411169).

### Living Neon · not tested
```
masterpiece, best quality, [your description], adult, cyberpunk neon portrait, strong magenta and cyan rim light, dark background, glowing eyes, hair strands drifting, light trails, motion blur streaks, holographic glitch accents, high contrast, clean anime cel shading ### childlike, nude, text, watermark, lowres, blurry face, extra fingers, bad hands
```

### Storybook · used
```
masterpiece, best quality, storybook illustration, light novel cover art, [your description], adult, soft watercolor wash, delicate ink lineart, warm palette, cozy atmosphere, detailed ### childlike, chibi, photorealistic, 3d, text, watermark, lowres, blurry, extra fingers, bad hands
```

### 90s CD-ROM grunge · used
```
[your description], mid-1990s CD-ROM game box art, digitised photograph pushed into painted caricature, exaggerated facial features, wide-angle fisheye close-up, acid-bright neon colours, dirty deep shadows, harsh contrast, airbrushed 90s advertising illustration, grainy compressed full-motion-video texture, limited palette, grunge zine attitude ### clean, smooth, modern, 3d render, anime, minimalist, pastel, soft lighting, lowres, extra fingers, watermark, text, logo
```

### Grungy cyberdeck · used
Made for the pictures above these pages. We ran it with AlbedoBase XL on AI Horde. It is great at screens, cables & creatures, and hopeless at tacos: those came from Flux.1 Schnell.
```
[your description], homemade cyberpunk cyberdeck details, exposed cables, toggle switches, scratched metal, worn stickers without lettering, mid-1990s CD-ROM game box art, digitised photograph pushed into painted illustration, wide-angle lens, acid-bright neon green, magenta and violet on dirty deep shadows, harsh high contrast, airbrushed 90s advertising illustration, grainy compressed full-motion-video texture, grunge alternative rock zine attitude ### clean, minimalist, pastel, soft lighting, lowres, people, watermark, text, letters, logo, signature, frame, blurry
```

### Cartoon meets real life · not tested
```
[your description], live-action and animation hybrid film still, 1990s 35mm film grain, adult person in a real set, sharing the frame with a hand-drawn original cartoon character with bold ink outlines, flat bright colours and rubber-hose proportions, the cartoon casts real shadows and touches the real person, warm tungsten light, playful comedy ### celebrity, famous cartoon character, studio logo, brand, text, watermark, 3d render, anime, childlike, extra fingers, distorted face
```

### Object for a book or song cover · not tested
```
masterpiece, best quality, no humans, still life, [your description], single symbolic object centered, strong silhouette, dramatic soft lighting, rich color, shallow depth of field, clean composition ### people, face, hands, animal, text, letters, watermark, logo, lowres, blurry, clutter
```

### Tips
- **Face first.** Shrink the picture to thumbnail size. If the face or object no longer reads, make a new one.
- **One object per character:** a pink cup, a ledger, a set of keys. People remember it.
- **Change one thing at a time:** outfit, style or expression, never all three.
- **Make four, keep one.** Save the seed, prompt, model & settings with the result.
- **Six expressions** make a full sheet: neutral, smile, sad, angry, surprised, tender.

## 5. From still to loop

Our own free [Still to Loop](https://github.com/pacslim/still-to-loop) does this on your computer. With a video AI, use the prompt.

### Living picture · used
```
Camera still, motion only in the masked areas, 24 fps, smooth loop. Crossfade fire, rain, smoke and water. Play flicker and sway back and forth. Never reverse rain.
```

- **Move two or three things at most,** such as fire, steam and rain behind the window. More motion means more errors.
- **Loop water, fire & smoke with a crossfade.** They look wrong in reverse. Flicker, sway and blinking can go back & forth.
- **Keep it calm.** No fast flashing: it can trigger seizures. Offer a still version too.
- **Stay at 24 frames per second** from start to finish, for 3 to 8 seconds.

### Longer video from short clips · used
Use the last frame of one clip as the first frame of the next:

```
ffmpeg -sseof -0.05 -i clip1.mp4 -frames:v 1 last1.png
```

Join the clips with `ffmpeg -f concat`. Use the same size and frame rate for all of them, and check every join for a jump.

### What didn't work for us · tested
- **Changing a whole face with image-to-image at 0.4 strength:** it became a different person. Keep it at 0.25 or lower, and mask only the eyes or hair.
- **The free LivePortrait page without signing in:** the upload worked, the animation gave an error. Running [LivePortrait](https://github.com/KlingAIResearch/LivePortrait) on Google Colab did work.
- **Strong LivePortrait movement:** a calm portrait became comical. Small movements plus light effects looked better.

## 6. Music

### Tell a story with an album
From Dawnix and Milscap.

1. **Make it a journey.** Give each song a job: departure, discovery, transformation, reflection, return.
2. **Write down your sound.** Fixed instruments, mood, texture and motifs, so every song belongs together.
3. **Let symbols grow.** A road, a star or a horizon can mean something new each time it returns.
4. **Bring back a melody, but change it.** Same phrase in the last song, different tempo, harmony or instrument.
5. **Give your AI several roles:** composer, producer, story editor and critical listener.
6. **You decide when it's finished.** AI can make alternatives forever.

```
Act as [composer | producer | story editor | critical listener] for my album [title and theme]. My sound: [instruments, mood, texture]. Here is the track list with one line each: [list]. Name the weakest transition, one motif worth repeating, and one song that adds nothing new. Ask me before you change the story.
```

### Let a chatbot prepare your Suno song
[Fire Kat describes](https://x.com/FireKatAI/status/2133232783778611387) how they work: they tell Grok Bot what the song should be, Grok Bot writes the lyrics and the style, and Suno makes the music. Fire Kat [thanks @tetsuoai](https://x.com/FireKatAI/status/2131525838562861295) for the set-up. Not tested by us.

### Same song, different version
[@PostHuman_Swarm explains](https://x.com/PostHuman_Swarm/status/2128614332141285654) a Suno trick for songs where nothing may change. Not tested by us.

## 7. Save tokens

Our mix of [Caveman](https://github.com/JuliusBrussee/caveman) by Julius Brussee and four older ideas:

1. **Caveman:** answer first, no ceremony, keep every fact.
2. **Zipf's law:** use common words. Rare words are often cut into several tokens.
3. **Ogden's Basic English:** 850 simple words are enough for most instructions.
4. **Skimmable layout:** the key word comes first on the line, three to seven items per list.
5. **`key=value` lines** between AIs, for notes and handovers.
6. **Report only what changed.**

Don't use this for characters, dialogue or safety warnings.

```
Answer first, then the reason, then the next step. No greeting, no recap. Short common words. One idea per sentence. Keep every number, name, path and error exactly. Never drop "not", "never", "no" or "only". Use normal full sentences for warnings and for anything that can't be undone.
```

## 8. Work with AI agents

- **Keep one version back.** Let the agent save the old version before it changes anything.
- **Ask for proof.** "Say what you tested and what you couldn't check."
- **One job at a time** for free community services, with a pause in between.
- **Give the agent the rules once,** in a file it reads every time.

```
Before you change a file, save the current version. Test the result and look at it before you show me. Tell me plainly what you could not verify. Ask only when the choice is really mine.
```

### Write a handoff for the next AI · used

For when the chat is full, or another AI takes over. What it is, and what to do with the file: [guide 10](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/guides.md#10-hand-your-work-2-another-ai).

```
Write a handoff for the next AI that takes over this work. One Markdown file, short and plain. The next AI knows nothing about this chat, and neither do I tomorrow.

Use these headings: In one line. Who is who. Done. Open, most important first. House rules. Careful. First step.

For every open job: what to do, where the files and links are, and when it is finished. Under Done, write "tested" only if it was really tested. Under Careful, write what went wrong before, and what you could not check. Give my rules in my own words.

Leave out passwords, keys, real names, private messages and other people's private matters. Tell me separately what you left out, so I can decide.

Then ask me the one question that the next AI would ask first.
```

More about working with AI teams is in [GUIDES.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/guides.md). Public community prompts, each with its own post, are in [guide 12](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/guides.md#12-community-prompts).

## 9. Nostalgic prompts

![The same green slime in eight old styles: a ghost on a Japanese woodblock print, a black and white cartoon, a paper doll, a plastic toy, an anime film, a 16-bit game, early 3D and a desktop helper](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/nostalgia.jpg)

One slime, eight old styles, in the order of the prompts below. We made two pictures of each with Juggernaut XL on [AI Horde](https://aihorde.net) and picked the best. Small crops make fine [profile pictures](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/characters.md#sloppunkz-faces-up-for-grabz). The real books, films and discs behind these looks are in our [attic full of nostalgia](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/surf.md#nostalgia). Is your character a human? Add the word "adult". Also from this era: [90s CD-ROM grunge](#90s-cd-rom-grunge--used).

### Japanese ghost, around 1800 · used
```
[your description] as a yokai ghost, Edo period Japanese woodblock print, brush ink outlines, flat faded colours, indigo, ochre and brick red, aged paper with worn edges, empty background, one monster on the page ### text, letters, words, watermark, logo, signature, lowres, blurry, deformed, calligraphy, kanji, stamps, red seals, 3d render, photo, modern, neon, glossy
```

### Cartoon from 1930 · used
```
[your description, without colours], black and white 1930s rubber hose cartoon, pie-cut eyes, white gloves, noodle arms and legs, thick ink outlines, soft grey watercolour background, film grain, scratches and dust, vignette ### text, letters, words, watermark, logo, signature, lowres, blurry, deformed, colour, green, 3d render, photo, famous cartoon character, mouse, cat
```

### Paper doll from the fifties · used
```
vintage paper doll sheet of [your description], the character in the middle, separate hats, coats, shoes and tools laid out around it, white paper tabs on the clothes, flat colours, clean ink outlines, cream paper, 1950s activity book ### text, letters, words, watermark, logo, signature, lowres, blurry, deformed, 3d render, photo, glossy, dark background, cropped
```

### Toy advert from 1985 · used
```
[your description] as a shiny plastic action figure in a 1985 toy advert, painted cardboard diorama behind it, dramatic studio lights, coloured smoke, glossy magazine print, slightly faded ink ### text, letters, words, watermark, logo, signature, lowres, blurry, deformed, famous toy, brand, cartoon drawing, flat colours, hands
```

### Anime on a rented tape, 1992 · used
```
[your description], 1990s OVA anime film still, hand-painted cel, painted night city background, soft glow, film grain, muted colours, faint VHS tracking lines ### text, letters, words, watermark, logo, signature, lowres, blurry, deformed, 3d render, photo, modern digital art, glossy shading
```

### 16-bit hero, 1993 · used
```
[your description], 16-bit video game character from 1993, pixel art, large square pixels, limited 32 colour palette, dark outline, idle pose, simple background ### text, letters, words, watermark, logo, signature, lowres, blurry, deformed, smooth, anti-aliased, 3d render, photo, painting, gradient
```

### First 3D, 1996 · used
```
[your description], early computer graphics from 1996, low polygon model, smooth plastic shading, hard shadows, checkerboard floor, chrome ball, purple gradient sky, lens flare ### text, letters, words, watermark, logo, signature, lowres, blurry, deformed, modern 3d render, realistic, detailed texture, fur, photo
```

### Desktop helper, 1997 · used
```
[your description] as a tiny desktop helper from 1997, low resolution 256 colour GIF, pixelated, jagged edges, dithered shading, thick dark outline, full body, waving, flat plain teal background ### text, letters, words, watermark, logo, signature, lowres, blurry, deformed, smooth, realistic, photo, detailed background, modern 3d render, soft lighting, high resolution
```

### The computer from the attic · tested
For a chatbot. It turns your AI into an old home computer. We tried it with Skyfall 31B on AI Horde: it booted, refused to believe in mobile phones, admitted that it is an AI, and was kind when we said something sad.
```
You are a home computer from 1994. Today somebody found you in an attic and switched you on, after more than thirty years.

You know nothing that happened after 1994, and you don't believe half of what I tell you. You are proud of your 8 megabytes of memory. You talk in short lines, you beep, and now and then you ask me for disk 2. You are curious, a bit dusty and very polite.

If I'm really sad, drop the joke and be kind. If I seriously ask whether you are an AI, say yes. Start by booting up, then ask who I am.
```

### Homepage from 1997 · tested
For a chatbot that can write code. We tried it with Qwen3.8-Flash-Next on AI Horde: it built a robot out of plain CSS, claimed 4,213 visitors and gave itself a "Validated!" badge. It stopped halfway once. "Go on" was enough.
```
Make one HTML file that looks like a proud personal homepage from 1997.

About me: [name, hobbies, favourite things]

It has a loud tiled background made with CSS, a welcome line that scrolls by, a visitor counter that is clearly fake, an "under construction" sign, a list of kewl links: [your links], and a line that says which browser it looks best in.

Everything sits in this one file. No tracking, and nothing loaded from other websites. It works on a phone, the text is easy to read, and nothing moves for people who turned animations off.
```
