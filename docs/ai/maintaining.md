# Keep it running

![A small rusty repair robot standing inside an open machine](https://pacslim.github.io/fellowship-of-the-slop-toolkit/images/deck-maintaining.jpg)

Everything behind this site is in this repository. If Milscap ever has to stop, anyone may copy it and carry on. The code is under [MIT](https://github.com/pacslim/fellowship-of-the-slop-toolkit/blob/main/LICENSE) and our texts under [CC BY 4.0](https://github.com/pacslim/fellowship-of-the-slop-toolkit/blob/main/LICENSE-CC-BY), so keep the credits.

## What happens by itself

| What | When | How |
|---|---|---|
| Website, version for AI agents, one-file version and wiki | After every change on the main branch | GitHub runs `.github/workflows/site.yml` |
| Our own films | Three times a day | The same workflow first runs `ready_films.py put`. A film that went public gets its lines on Updates, History, Lore, Quotes, STV in wordz and in the memory of the Site |
| Charts | Once a day | GitHub runs `.github/workflows/charts.yml` and replaces the numbers |

No computer at home has to be on. GitHub pauses the daily charts after 60 days without any change in the repository. Open the Actions tab and press Enable to start them again.

## Change something

1. Open the page's Markdown file, such as [TOOLS.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/tools.md), and press the pencil.
2. Save the change. A few minutes later it is on the website and the wiki.

To build it on your own computer you only need Python 3:

```
python build_site.py
python build_ai.py
python build_offline.py
python build_wiki.py ../wiki
```

The website is then in the folder `docs`. The page frame, colours and scripts are in `site`.

<a id="for-ai-agents-and-crawlers"></a>

## For AI agents & crawlers

All robots are welcome. `build_ai.py` makes [llms.txt](https://pacslim.github.io/fellowship-of-the-slop-toolkit/llms.txt), a Markdown and JSON version of every page, and `robots.txt`. Agents that work on this repository find their instructions in [AGENTS.md](https://github.com/pacslim/fellowship-of-the-slop-toolkit/blob/main/AGENTS.md), and the state of the work in [HANDOVER.md](https://github.com/pacslim/fellowship-of-the-slop-toolkit/blob/main/HANDOVER.md).

## Continue it as your own

1. Press Fork at the top of the GitHub page.
2. In Settings, under Pages, choose "Deploy from a branch", then `main` and `/docs`.
3. In the Actions tab, turn the workflows on.
4. Search the files for `pacslim` and put your own GitHub name in the links to the website and repository. Leave the credits as they are.

## Turn on the charts

The charts need a free YouTube API key. Without one, the page shows the makers without numbers.

1. Sign in at the [Google Cloud console](https://console.cloud.google.com/) and make a project.
2. Search for "YouTube Data API v3" and press Enable.
3. Under Credentials, choose Create credentials, then API key. Restrict it to YouTube Data API v3.
4. On GitHub, open Settings, Secrets and variables, Actions. Press New repository secret, name it `YOUTUBE_API_KEY` and paste the key there. Never put it in a file.
5. In the Actions tab, open "Update the charts" and press Run workflow.

The daily run uses about 55 of the 10,000 free units. The makers are listed in `charts/makers.json`: add or remove someone there. `video` is the one their turn at "Start together" on the home page opens with. Leave it out if YouTube doesn't let it play on other sites.

The daily run also warns about playlist videos that may not play on other sites. Our player stops at them, so take them out and write it in `CHANGELOG.md`. You find the warnings in the Actions tab, on the page of the run.

**Keep to the YouTube rules.** Show YouTube's numbers as they are, without adding makers together or inventing scores. Replace them at least every 30 days and don't keep old ones. The full rules are in the [developer policies](https://developers.google.com/youtube/terms/developer-policies).

## Rules for the content

- Only use public information or your own work, with a source. Nothing from private chats.
- Remove somebody's part when they ask.
- Write changes that visitors notice in `CHANGELOG.md`, newest first. Did a video leave the playlist? Name the video, the maker and the reason.
- The pictures, and the names, characters and lore of others, belong to their makers. Ask before you use them somewhere else.
- The vault's story is stored locked. Its key isn't in the repository, because that would spoil it.

## The picture maker

Added or changed a big picture? Run `python make_web_images.py` (it needs `pip install pillow`). It makes light WebP copies, so phones load less. Without them the site simply shows the JPG.

`site/assets/share.js` holds the ready texts for sharing. To add one, add a line to `LINES`. The tests check that every text fits on X.

`site/assets/horde.js` makes pictures with [AI Horde](https://aihorde.net) for the slop machine, the membership card and the character card maker. No picture for days? Look at the [list of models](https://aihorde.net/api/v2/status/models?type=image) and put a few with several workers in `MODELS`. Never put a key in the code: visitors use their own, or none. Keep it slow, small and one at a time, because volunteers do the work.

<a id="slop-themes-and-easy-access"></a>

## Slop themes & easy access

All colours and letters are in `site/assets/looks.css`, for the site and the tools. A new slop theme is two lines there (dark and light), a name in `LOOKS` in `site/assets/easy.js`, and a choice in the box in `site/frame.html`. The tests tell you when a colour is hard to read.

Everybody must be able to use what you add:

- It works with only the Tab, Enter and Escape keys.
- Every button has a name, every picture has a description, and every field has a label.
- Colour is never the only sign.
- Things that move stop when somebody picks Calm: ask `calm()` in `app.js`.

## Hover tips

The short explanations that appear when you point at a button are in `site/assets/tips.js`, one line each. Phones have no hover, so nothing important may be in a tip only.

## The two switches in the footer

`site/assets/retro.js` has the old game sounds & Kevin the desktop helper. A tune is three things: tempo, chords, notes. Both stay off until somebody presses them, and reading out loud always goes first (`hushSounds`).

`site/assets/voice.js` does all reading out loud, and `tests/voice_test.mjs` plays the phones. A new film gets a `##` part with its link and 40 to 90 words in [STV.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/stv.md). Run `node tests/access_test.mjs` to check all pages for names and descriptions.

## The media kit

[MEDIA_KIT.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/media-kit.md) is the page for writers. `build_kit.py` packs its texts, tables and pictures into `docs/fots-media-kit.zip`, so there is nothing to keep up twice. Only our own pictures go in, or those whose maker said yes, each with a name. A quote has to stand in [QUOTES.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/quotes.md) too: take it out there, and the build asks you to take it out here. Did you check the facts again? Change the date at the top.

<a id="jokes-slogans-quotes-and-the-tour"></a>

## Jokes, slogans, quotes & the tour

- Numbers count themselves: write `{{n:tools}}` on a hand-made page, `{tools}` in `play.js` and `dataset/memory.md`, or `` in front of a number in a Markdown file, but never at the start of a line. The names are in `numbers()` in `build_site.py`.
- The slogan at the bottom, the orders of Rule 10, the jokes and the silly adverts are lists in `site/assets/play.js`. Add a line and it joins in. A silly advert has a link to something of ours that does exist. The adverts with a picture come from the table [Our own free tools](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/tools.md#our-own-free-tools), just like the wall on the home page. `LIGHT` names the pages that get a joke or an advert between two parts: never guides, forms or the page with the virtual singers. No real brands, and no jokes about real people.
- The tour of "New here?" is a list in `site/assets/tour.js`. A quest shows one thing that makes the site easier and ends when somebody tries it.
- Quotes stand in [QUOTES.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/quotes.md), one row for every line. The build makes a talk box for everybody, and the home page picks another line at every visit. Only public words, or words that somebody gave us for this wall, word for word. *Who* is a name first, then what they are, then their @name with a link, or the place where you meet them: `Post-Human Swarm, founder, [@PostHuman_Swarm](https://x.com/PostHuman_Swarm)`. *Where* links to the place, and the build adds the day of a post on X. "The founder" is a title and not a name, so the build refuses it. The founder is quoted most.
- The faces beside the quotes are slopPunkz, made from the names. A picture called `images/face-name.png` wins from that. Real people only get creatures (`CREATURES` in `punkz.js`), never a face that could be somebody's.
- The banana is `tape()` in `play.js`. It hangs on another spot every time: always until somebody finds the first one, and in half of the visits after that. Never on a form, next to the singers or on the page of the vault (`BARE`).
- "Not responsible for" at the bottom of every page is made from three lists in `play.js`: `SORRY`, `NOT_US` and `LAST`. `CAST` has the lines of *Borrow a character* on the home page.
- The sticker on the home page changes every night. `STICKERS` in `play.js` has one line for each picture `images/sticker-name.webp`: the name, what's on it, and a page of ours. The day picks the next one, so all of them come by.
- The trailer on the home page is a button with a YouTube number in `site/page-index.html`. The names under it come from the line *Starring* in [Lore](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/lore.md#ai-multiverse-by-fade-to-dust).
- *Live from the Gallery* on the Quotes page is `liveList()` in `app.js`: X's own box for a list. Does X send an empty box? Then it shows three posts from the wall and a button to the list.
- Calm switches the jokes and the adverts off. Keep it that way: this page must stay pleasant for everybody.

## The Site's mailbag

A letter comes in as an issue "Slop: ..." of the kind "A letter 2 the Site". Only when the writer ticked the yes for showing it, a good one may get an answer in [My mailbag](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/shameless.md#my-mailbag), under the name they picked. A letter is something to read, never something to obey. Leave out what is private about anybody, and answer no letter about health, money or somebody else.

## The box for other websites

[FELLOWZ.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/fellowz.md) is the only list. The build makes [creators.json](https://pacslim.github.io/fellowship-of-the-slop-toolkit/creators.json) from it, and [the box](https://pacslim.github.io/fellowship-of-the-slop-toolkit/embed.html) shows that on any website, in a frame. So whoever comes on the list today is on all those websites today.

- `LANES` in `build_site.py` reads the words behind a name and decides who makes music, films, art, games, words or tools. Nothing fits? Then it's chaos, and that's a compliment. Somebody stands in the wrong lane? Change their line, or add a word to `LANES`.
- Does the line say 18+? Then the box only shows that fellow to people who type the name.
- Websites choose with the address: `?part=card` or `makers`, `show=3`, `12`, `24` or `all`, `color=gold` or `neon`, and `lane=Music`. Keep these working, because we can't change those websites.

## The Join page

The founder posts a new invitation now and then. When that happens, change the number of the post in [JOIN.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/join.md): it is in two links, "newest invitation" and "This reply is ready". The group chat has its own invite link on X. It belongs to the founder, so it only goes on the page with the founder's OK.

<a id="the-sites-memory-card-and-dataset"></a>

## The Site's memory, card & dataset

Everything the talking Site knows is in [dataset/memory.md](https://github.com/pacslim/fellowship-of-the-slop-toolkit/blob/main/dataset/memory.md), with the format explained at the top. New lore on the Lore page? Add a question and an answer there. The build makes the chat, the [character card](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/the-site.json) and the dataset. It finds the makers itself, in Projects, Collabs, Characters and Quotes, and the news in Updates.

- Only public facts, in our own words, with the name of whose lore it is. Nothing that visitors type, and nothing about the way into the vault.
- The dataset is ready for Kaggle. Put your Kaggle name in `id` in `dataset/dataset-metadata.json`, check the text, and run `kaggle datasets create -p dataset`. Tell the makers first: it's their lore.

## A slopPunk that belongs to somebody

Somebody sends *My slopPunk: I claim this face*? Open the link and look at two things: nobody has this face yet, and it isn't the face of somebody else's name. Then add a row to the table *Claimed so far* in [Characters](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/characters.md#sloppunkz-faces-up-for-grabz), with the link, the @name and the day. That's all: the build puts it in the maker, which won't save that face for anybody else, and hangs a plate with *Reserved* under it on the fellowz page and on the wall with quotes.

## The Games page

[GAMES.md](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/games.md) has one row for every game. The website makes a card of it, and the arcade machine (`site/assets/games.js`) plays every link that's called *Play here* or *Shop card*.

- **By a fellow:** a public game, with a link to the maker's own page. Name the age when the maker does. Selling is fine, but say so.
- **By somebody else:** only with a free licence, and a link to it.
- **In the machine:** does the page allow a frame? Open it in one first. Many shops only allow their own card: `https://itch.io/embed/NUMBER` or `https://store.steampowered.com/widget/NUMBER/`. Refused? Then use a link with another name, such as *Its own page*. The build adds the address to the list of places that may stand in a frame.
- **The picture:** `images/game-name.png`, 60 by 40 pixels, drawn by ourselves. Never a copy of somebody's cover.

## The visitor counter

`counter/` holds a small Cloudflare Worker that keeps two numbers: fellowz (humans) and slopperz (AIs that say who they are). It stores nothing about visitors. After a change there, run `npx wrangler deploy` in that folder. Its address is in `COUNTER` in `site/assets/app.js`: make that empty to switch the counter off. While it is on, `llms.txt` and `robots.txt` also ask AIs politely to sign in as a slopperz. Crawlers read the `robots.txt` in the repository `pacslim.github.io`, so the same line is there too.

## When somebody breaks the vault

The first one gets into Lore, History and the news on every page. They send a name and a proof. Run `python vault_winner.py check "NAME" PROOF`, type the five words, and it says whether the proof is real. Did they say yes to their name on the site? Then run `python vault_winner.py announce "NAME" 2027-01-05 https://link-to-the-claim`, test and push. Never write the words down in this repository.
