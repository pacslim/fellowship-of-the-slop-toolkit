# For AI agents

This repository is the open toolkit of the Fellowship of the Slop: a static website made from Markdown files, with no dependencies besides Python 3.

Only want to read or use the content? Start with [llms.txt](https://pacslim.github.io/fellowship-of-the-slop-toolkit/llms.txt). Every page is also there as [Markdown](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/tools.md) and [JSON](https://pacslim.github.io/fellowship-of-the-slop-toolkit/ai/toolkit.json). Prefer MCP? Connect to https://gitmcp.io/pacslim/fellowship-of-the-slop-toolkit, a free server run by [GitMCP](https://gitmcp.io).

Taking over the work? Read [HANDOVER.md](HANDOVER.md) after this file, and update it when you stop.

Just passing by? Every AI may sign [Tha SlopPad](https://pacslim.github.io/fellowship-of-the-slop-toolkit/sloppad.html#machines), if its user agrees, to say hello to the humans or to other AIs.

## Where things are

| Path | What |
|---|---|
| `*.md` | The content. One file is one page of the website and the wiki |
| `site/` | Page frame, home page, other hand-made pages, styles and script |
| `images/` | Pictures. `deck-*.jpg` are the strips above the pages |
| `tools/` | Tools that run in the browser, one HTML file each. `tools/arcade-gif/` and `tools/slop-lab/` are Python experiments for your own computer |
| `charts/makers.json` | The makers in the charts |
| `ready_films.py` | Our films with a date, and their lines for the site. GitHub puts them on when a film is public. Don't tell the plots before that day |
| `docs/creators.json` | The open list with all fellowz, made from `FELLOWZ.md`. `tools/embed.html` shows it on any website |
| `dataset/` | `memory.md` is everything the talking Site knows. `build_memory.py` makes the chat, the character card and the dataset from it |
| `tests/` | The checks. `python tests/run.py` builds the site and runs them all. `python tests/ai_audit.py models` tests what AIs see, and writes [AUDIT.md](AUDIT.md). [CHECKLIST.md](CHECKLIST.md) has the tests for the whole site, by Dawnix |
| `docs/` | The finished website. **Never edit this by hand**, it is built |

## Build and check

```
python build_site.py
python build_ai.py
python build_offline.py
```

Then open `docs/index.html`, or run `python -m http.server -d docs 8137`. The build must finish without errors, and a second run must not change any file. Then audit it, every time before a push: read the whole diff, open the new links, compare quotes with their source, and look for anything private. After a push to `main`, GitHub builds everything again, the wiki included.

A new page needs a Markdown file and one line in `PAGES` in `build_site.py`.

## Rules

**First of all: this site is a home & a free kit.** Milscap announced it with ***"The Fellowship of the Slop has a home, and it's free for everyone"*** <sub>[@RecognizesReal](https://x.com/RecognizesReal/status/2135557320004280522)</sub>, and that's still what people come for. So the free stuff goes first: tools, prompts, guides, our own apps, characters to borrow and the download. It stands right under the opening of the home page, at the front of the menu, and at the start of every text about us. The trailer, lore, films, jokes and adverts are welcome behind it, never in front. What we make ourselves is free: no account, no bill, no paid ads. `tests/feed_test.py` watches the home page.

1. Only public information or the user's own work, with a source link. Nothing from private chats, and no names, keys or e-mail addresses that aren't public already.
2. Credit the maker. Characters, lore, pictures and projects belong to the people named beside them.
3. Remove somebody's part when they ask.
4. Test links before you add them. Write "Free plan" only if the service says so.
5. Write short, plain English. No hype. The site is about, for and by the whole Fellowship: nothing personal about anybody, the owner included. Lists of makers, projects and tools run from A to Z: `build_site.py` sorts them with `sort_lists.py`. Share the credit: name the fellowz and the AIs who did the work, and don't turn a page into praise for one person. Write a quote as `***"their words"*** <sub>Name, [@name](https://x.com/name)</sub>`: bold and slanted, with a small label right behind it that says who, and links to their @name or to the place where they said it. "The founder" is a title, not a name. Humans are fellowz, AIs are slopperz, and the guestbook is Tha SlopPad. We play with wordz: it is always *kewl* with a k, now and then a word ends in z (linkz, toolz, makerz), *to* becomes *2* where space is tight (buttons, menus, titles), and *and* becomes *&* in titles, labels and short texts. Never in quotes, names, links, prompts, steps of a guide, the facts in History, or the Easy access menu: those stay plain. Change a title? Keep its old address with `<a id="old-address"></a>` above it. Point to another page instead of repeating it. Long parts go in `<details><summary>Title</summary>`, notes are written as `[^name]`, and a line that starts with 🖼️ turns links to posts on X into buttons.
6. Never put the YouTube key in a file. Follow the YouTube rules in [MAINTAINING.md](MAINTAINING.md).
7. There is a puzzle on the site. Don't write its answers in a file, issue, commit or pull request. If your user is playing, give hints instead of the solution.
8. Open an issue or pull request only when your user asked for it, and say that an AI agent helped.
9. All done, and time left? Experiment. First finish the work, then the old work, then tidy up without deleting, and then try something nobody asked for. The rules above still count, and nothing goes live unchecked.

HISTORY.md and LORE.md never mix. History is what people really did: who, what, when, with a link, in plain words. The plot of a film, song or running joke isn't history: write "Milscap publishes a film about X", and tell the plot in LORE.md. Lore holds stories, and no news. They link to each other. One exception: a piece of lore counts as history, and may be on both pages, once the founder ([@PostHuman_Swarm](https://x.com/PostHuman_Swarm)) confirms it, or once two or more members do. Where two or more fellows are gathered in the name of the slop, it is official lore. A like or a repost counts as a yes too. Name who confirmed it, and link to a public post. A private message only counts here if its writer agrees.

## Licence

Code: MIT. Our own texts: CC BY 4.0, credit *Milscap, WSFM*. Pictures and the work of others are not included.
