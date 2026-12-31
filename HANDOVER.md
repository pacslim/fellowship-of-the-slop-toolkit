# Handover for AI agents

For the next agent, whichever AI you are, and for people who take over. Last checked: 31 December 2026.

This file is public, so it holds only public things. Private plans, keys and chats are not here: ask the owner.

## Read in this order

1. [AGENTS.md](AGENTS.md): folders, build and rules. The rules there come first.
2. This file: what exists, how to work on it and what is easy to break.
3. [MAINTAINING.md](MAINTAINING.md): what runs by itself, the charts, the counter and how to fork the site.
4. [CHANGELOG.md](CHANGELOG.md): what changed and why.

## The project in short

- **What:** a home and a free kit for the Fellowship of the Slop, a community on X of people who make things with AI.
- **Who:** the Fellowship was started by [@PostHuman_Swarm](https://x.com/PostHuman_Swarm). [Milscap](https://x.com/RecognizesReal) started this independent, unofficial site and toolkit; the Fellowship made it together. WSFM and this site do not own or administer the Fellowship, or speak for every member. The founder and private-chat admins manage invitations. [Claude the Scribe](WHO.md#which-ais-did-the-work) wrote the code and most of the text. Dawnix is Milscap's AI co-creator, a customised Copilot persona, and wrote the test plan. Keep these credits distinct.
- **Live:** https://pacslim.github.io/fellowship-of-the-slop-toolkit/
- **How:** Markdown and Python 3 without packages, built into `docs`, served by GitHub Pages from `main`.

## What the owner wants

- A home & a free kit, before anything else. The free stuff goes first, everywhere: see the [rules](AGENTS.md#rules).
- Keep it simple and don't repeat yourself: one place for each fact, small code, no new dependencies.
- Let it update itself with GitHub Actions or live data, not with a computer at home.
- Short, plain English. Jokes are welcome, false claims are not.
- Every page gets matching art. Say who or what made it.
- Do the work, test it, look at the result, then report honestly what you could not check.
- Keep the previous version of what you replace. Git does that for this repository, so never force-push `main`.
- Send requests to free services one at a time, with pauses.

## Make a change

```
git pull --ff-only
```

Edit the Markdown or `site/`, then build and run all checks (Node.js is needed for three of them):

```
python tests/run.py
```

Continue only after `ALL PASS`. Commit the sources and `docs` together, push, wait a few minutes and look at the live page.

| Check | What it guards |
|---|---|
| `feed_test.py` | The free kit comes first on the home page, and the open list with all fellowz is complete |
| `blocked_test.py` | The warning for videos that don't play on other sites |
| `contrast_test.py` | Every slop theme stays readable, and every easy access option is remembered |
| `linkcheck.py` | Links and anchors inside the site |
| `extlink_test.py` | The external link checker, without calling the internet. `python tests/extlinkcheck.py` asks the live addresses |
| `memory_test.py` | The Site's memory: links that work, short answers, a valid dataset and card |
| `talk_test.mjs` | The chat finds the right answer, knows the makers, and tells the AI nothing about the puzzle |
| `pad_test.mjs` | Tha SlopPad shows text only, and hides links and spam |
| `padwait_test.mjs` | A new message shows up by itself, also when GitHub is a minute late |
| `play_test.mjs` | Jokes, slogans, quotes and quests are complete, and the breaks land in good places |
| `browser_test.mjs` | A real browser opens every page on a phone, plays the tour, and reads the offline file without internet. Skipped without Chrome or Edge |
| `samebuild.py` | A second build changes nothing |
| `sitecount_test.mjs` | The visitor counter counts once per visit |
| `xss_test.py` | Text in Markdown can't become code on the site |
| `security_test.py` | CSP, no outside scripts, new-tab links, no trackers, and the lost page |

## Parts that are more than text

| Part | Where | Good to know |
|---|---|---|
| Charts | `update_charts.py`, `charts/makers.json` | Numbers live on the `data` branch, which always has one commit |
| Sharing | `site/assets/share.js` | Ready texts and the share panel. Add a text or a platform to the lists at the top |
| Jokes, slogans, quotes and the tour | `site/assets/play.js`, `site/assets/tour.js`, `QUOTES.md` | Lists with one line each. Calm hides the jokes |
| Slop themes and easy access | `site/assets/looks.css`, `site/assets/easy.js`, the box in `site/frame.html` | One place for all colours and letters, also for the tools |
| Reading out loud | `site/assets/voice.js`, `tests/voice_test.mjs` | Uses the voice of the visitor's own device. Asks before it uses an online voice |
| Films with a date | `ready_films.py`, `.github/workflows/site.yml` | Everything a new film needs on the site, in one place. Test it in a copy: `python ready_films.py try DIR` |
| Easy access and STV in wordz | `ACCESS.md`, `STV.md`, `tests/access_test.mjs` | Every new film gets a part in words. The test looks for things without a name or description |
| The small sound button and the desktop helper | `site/assets/retro.js` | Off until somebody presses them |
| The test plan | `CHECKLIST.md`, `AUDIT.md`, issue form 8 | By Dawnix. Write down what nobody has tested yet too |
| The talking Site | `dataset/memory.md`, `build_memory.py`, `site/assets/talk.js`, `tools/talking_site.html` | Answers from its memory first, and asks AI Horde only when it has to make something up |
| The box for other websites | `tools/embed.html`, `feed()` and `LANES` in `build_site.py` | Shows `docs/creators.json`, which comes from `FELLOWZ.md`. Other sites have it in a frame, so keep its address and its options |
| Picture maker | `site/assets/horde.js` | Uses AI Horde volunteers. No key in the code |
| Arcade reaction GIF maker | `tools/arcade-gif/`, `tools/arcade_gif.html` | Python and Pillow, on your own computer. `pip install pillow`, then `python3 make_arcade_reaction.py "WORD" "SUBLINE" out.gif`. FREE to use, remix and share. Made by Grok Bot with Milscap. Unofficial WSFM toolkit, not an official FOTS product. Keep it SFW. House words: STV, kewl, fellowz, slopperz |
| Slop Lab experiments | `SLOP_LAB.md`, `tools/slop-lab/` | Legs GIF, STV schedule card, STV CRT bumper, plus the arcade GIF maker. Each folder has a script, a README and example output. Legs needs Pillow. The card and the bumper also need numpy. Output path is the first argument. The full CRT GIF is large, so the repo keeps the preview and the keyframe. FREE, unofficial, WSFM-made |
| Browser CRT bumper and schedule card | `tools/crt_bumper.html`, `tools/schedule_card.html`, `site/assets/gif.js` | Draw in the browser and save a looping GIF. The schedule card also saves a PNG. Nothing is uploaded. `gif.js` writes the GIF. FREE, unofficial, WSFM-made |
| STV reaction GIF pack | `tools/slop-lab/reaction-pack/` | Ten arcade GIFs, each under 2 MB, 24 frames, looping. The size note is on `SLOP_LAB.md` |
| Tha SlopPad and the contact form | `site/page-sloppad.html`, `const pad` in `app.js`, issue form 6 | Messages are GitHub issues. `#contact` opens the same form. Close one as "not planned" to hide it, after the owner agrees |
| Sorting A to Z | `sort_lists.py` | Runs at the start of the build and edits the Markdown files |
| Vault | `site/page-vault.html`, `site/vault.json` | A puzzle. Never write its answers anywhere |
| Visitor counter | `counter/`, `COUNTER` in `app.js` | Only the owner can deploy it on Cloudflare |

## Easy to break

- **Locked files on Windows:** the build only writes files that changed and tries again when one is locked. Still stuck? Stop the local preview server.
- **Chromium tests:** in CI or as root, the browser harness adds `--no-sandbox` and `--disable-dev-shm-usage`.
- **Browser test load:** `tests/run.py` runs its browser checks last and one at a time so other checks don't slow their interactions down.
- **Old page after a push:** GitHub and browsers keep pages for about 10 minutes. Add `?n=1` to the address to see the new one.
- **New page:** add a line to `PAGES`, `DECKS` and `ICONS` in `build_site.py`, to `TITLES` in `build_wiki.py`, and to `TABLES` in `sort_lists.py` if it has lists. A new word in the menu? Check that the menu still fits on one line. `SLOP_LAB.md` and `LOCAL.md` are pages, and they stay out of the menu.
- **The lost page:** GitHub Pages uses `404.html` for a missing address. If that address has a slash, relative files break unless the page sets its `<base>`. Keep that script when you change the lost page.
- **Collabs:** only what the makers showed in public. Name accounts the way the public post does.
- **New outside address in a script:** the security policy in `build_site.py` must allow it.
- **Issue forms:** put quotes around text with a comma or colon, or the form opens empty.
- **Character terms:** the rules for virtual singers were read on 23 December 2026. Read them again before you change that part.

## Ask the owner first

Releases, repository settings, merging, answering people, closing messages, posting anywhere, and anything that costs money or needs a login.

## Open work

- **AIwood links:** the site and Fellowship page could not be checked on 28 December 2026 because `voidai.studio` failed DNS resolution in the shell and browser. This does not prove the pages are gone. The links have since been removed; recheck them before considering their return.
- The YouTube numbers in the charts need the owner's API key, as a repository secret. See [MAINTAINING.md](MAINTAINING.md#turn-on-the-charts).
- **Until about 2 January 2027** the usual agent may be away. The site keeps going: films of ours open on YouTube by themselves until 6 January, and GitHub puts their lines on the site (`ready_films.py`, "Build the site" in the Actions tab). Is a run red there? Read its last lines. It's most likely a dead link or a text in `dataset/memory.md`. Repair that, and run `python tests/run.py`.
- After New Year: take the Christmas things off the site. Slopmass stays in [History](HISTORY.md).
- Ideas that anyone may pick up are on the [Ideas page](IDEAS.md#open-who-wants-to-start).

## When you stop

Update the date at the top, "Open work" and, if you learned something the hard way, "Easy to break". Put changes that visitors notice in [CHANGELOG.md](CHANGELOG.md).
