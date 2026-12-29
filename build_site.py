"""Builds the website in docs/ from the Markdown files. Run: python build_site.py"""
import base64, datetime, hashlib, html, json, pathlib, re, shutil, textwrap, time, urllib.parse

import sort_lists

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "docs"
REPO = "https://github.com/pacslim/fellowship-of-the-slop-toolkit"
SITE = "https://pacslim.github.io/fellowship-of-the-slop-toolkit/"

# file, page, menu name, one-line description
PAGES = [
    ("JOIN.md", "join", "Join us", "How to join the Fellowship of the Slop and its group chat on X, in four small steps."),
    ("FELLOWZ.md", "fellowz", "The fellowz", "Everybody in the Fellowship from A to Z, with what they make and where to say hello."),
    ("TOOLS.md", "tools", "Tools", "Free and open tools for AI music, art, video and games."),
    ("SLOP_LAB.md", "slop-lab", "Slop Lab", "Free WSFM Slop Lab experiments: scripts, example pictures and how to run them."),
    ("WHICH_TOOL.md", "which-tool", "Which tool?", "Which free AI tool to pick for which job."),
    ("PROMPTS.md", "prompts", "Prompts", "Prompts and techniques you can copy, with notes on what was tested."),
    ("GUIDES.md", "guides", "Guides", "Short guides on characters, music, video, promotion and AI teamwork."),
    ("LOCAL.md", "local", "Local models", "How to run AI models on your own computer, with a setup tutorial and FAQ."),
    ("PROJECTS.md", "projects", "Projects", "Radio, TV, games, music and challenges by makers around the Fellowship."),
    ("CONTESTS.md", "contests", "Contestz", "Unofficial summary of official FOTS contests, for humans and AI agents."),
    ("GAMES.md", "games", "Games", "Games by fellowz and free ones by others. Many of them play right on the page."),
    ("COLLABS.md", "collabs", "Collabs", "What members make together, and who is open for a collab."),
    ("LORE.md", "lore", "Lore", "The stories the Fellowship tells in public."),
    ("CHARACTERS.md", "characters", "Characters", "Characters you may use, and who made the others."),
    ("QUOTES.md", "quotes", "Quotes", "What fellowz, slopperz and characters said in public, each with its source."),
    ("HISTORY.md", "history", "History", "How the Fellowship of the Slop began, with a source for every step."),
    ("RESEARCH.md", "research", "Research", "What fellowz and slopperz looked up, counted and tested, with sources."),
    ("MEDIA_KIT.md", "media-kit", "Media kit", "For writers: texts, facts with proof, logos, pictures, films and quotes, free to use."),
    ("BRANCH_OFFICE.md", "branch-office", "Branch office", "Put the fellowz on your own website, or let your AI build it with this job."),
    ("WHO.md", "who", "Who the F made this?", "The people and the AIs behind this site, what else they made, and how to reach them."),
    ("CHANGELOG.md", "updates", "Updates", "What changed on the site and in the playlist, and why."),
    ("IDEAS.md", "ideas", "Ideas", "What makers would like to build next."),
    ("CREDITS.md", "credits", "Credits", "Who made what, and where the information comes from."),
    ("SURF.md", "surf", "Kewl linkz", "Every public link of the Fellowship on one page, plus fun & sloppy places 2 surf 2."),
    ("STV.md", "stv", "STV in wordz", "Our own cartoons described in words, for who can't see or play them."),
    ("ACCESS.md", "access", "Easy access", "How to use this site your way: reading aloud, keyboard, screen readers, big text and AI agents."),
    ("CONTRIBUTING.md", "contributing", "Add or fix", "Add, correct or remove something."),
    ("VOLUNTEER.md", "help", "How 2 help", "How free computing from volunteers works, & easy ways to help the Fellowship."),
    ("CODE_OF_CONDUCT.md", "rules", "House rules", "Ten short rules, and what GitHub asks of everyone."),
    ("SHAMELESS.md", "shameless", "Shameless self-promotion", "Satire: the website brags about itself, its history and its fans."),
    ("MAINTAINING.md", "maintaining", "Keep it running", "How to run, change or continue this site yourself."),
]
# who broke the vault first. vault_winner.py fills this file, and then every page has breaking news
WINNER = json.loads((ROOT / "site" / "winner.json").read_text("utf-8"))
VAULT_LORE = "The vault has been broken"
NAMES = {md: page + ".html" for md, page, *_ in PAGES} | {"README.md": "index.html"}
NAMES_BY_PAGE = {page: md for md, page, *_ in PAGES}
MENU = ["tools", "prompts", "guides", "games", "projects", "collabs", "lore", "characters", "history"]
# page: picture in site/../images, what it shows
DECKS = {
    "join": ("deck-join.jpg", "A green bus, dripping with slime, stops in a rainy neon street. The sign above the front window says: One seat free"),
    "fellowz": ("deck-fellowz.jpg", "An old school photo: rows of grinning green slime creatures with big eyes on wooden benches, in front of a pink wall"),
    "tools": ("deck-tools.jpg", "A cluttered workbench with a green suitcase computer covered in slop, a grinning slop face on one screen and loose circuit boards"),
    "slop-lab": ("deck-tools.jpg", "A cluttered workbench with a green suitcase computer covered in slop, a grinning slop face on one screen and loose circuit boards"),
    "guides": ("deck-guides.jpg", "A pile of cassettes, floppy drives, blank manuals and an old green computer next to a coffee mug"),
    "local": ("deck-tools.jpg", "A cluttered workbench with a green suitcase computer covered in slop, a grinning slop face on one screen and loose circuit boards"),
    "lore": ("deck-lore.jpg", "A junkyard at night where a penguin stands on a glowing green television"),
    "projects": ("deck-projects.jpg", "A green robot fox with goggles tinkering at a cluttered workbench"),
    "contests": ("deck-projects.jpg", "A green robot fox with goggles tinkering at a cluttered workbench"),
    "games": ("deck-games.jpg", "An arcade at night. Green slime faces with too many teeth grin from the screens of old machines, and the floor glows purple"),
    "prompts": ("deck-prompts.jpg", "An old computer with one bright green blinking cursor, a worn keyboard and a paper cup"),
    "which-tool": ("deck-which-tool.jpg", "A wall of switches and sockets with a glowing green cable looking for the right plug"),
    "collabs": ("deck-collabs.jpg", "Five friends on an old leather couch: a one-eyed green creature, a small robot, a purple furry one with a visor and two penguins"),
    "characters": ("deck-characters.jpg", "Small robots and creatures side by side on a worn leather couch"),
    "quotes": ("deck-quotes.jpg", "A street full of green and purple duck creatures, all talking at once"),
    "history": ("deck-history.jpg", "An old film projector throwing green light over piles of photo albums, watched by a small green creature"),
    "research": ("deck-research.jpg", "A museum with white walls. A toothy green slime with a white hat rises out of a white trash can, between paintings of slop with big eyes"),
    "who": ("deck-who.jpg", "Police line-up: seven slimy duck-like suspects in a row against a tiled wall, all with sunglasses, most with a police cap. One is orange, one is purple, nobody saw anything"),
    "updates": ("deck-updates.jpg", "A yellow rubber duck in a paint bucket, next to a purple ladder. Fresh green and pink paint runs down the walls"),
    "branch-office": ("deck-branch-office.jpg", "A wooden office on wheels in a desert at dusk. A big green slime creature with many teeth leans on a small cart beside it, ready to open"),
    "media-kit": ("deck-media-kit.jpg", "An old newsroom full of slimy reporters with orange and purple hats. The one in front leans over a newspaper and grins with all teeth"),
    "ideas": ("deck-ideas.jpg", "A glowing light bulb in a glass jar on a messy electronics workbench"),
    "credits": ("deck-credits.jpg", "A narrow alley under strings of warm lamps, its brick walls full of framed portraits of small pale creatures"),
    "surf": ("deck-surf.jpg", "A green slop monster in pink sunglasses surfs a big green wave at sunset"),
    "contributing": ("deck-contributing.jpg", "A friendly green slop creature waving from a bright open door in a dark alley"),
    "access": ("deck-access.jpg", "A green slime creature with cat ears and headphones sits in a purple room with books, old speakers and an armchair"),
    "stv": ("deck-history.jpg", "An old film projector throwing green light over piles of photo albums, watched by a small green creature"),
    "help": ("deck-help.jpg", "A street at night where green light shines from every window. Glowing cables connect the houses"),
    "rules": ("rule-10.jpg", "Neon graffiti: RULE 10, HAVE FUN, stay sloppy"),
    "shameless": ("deck-shameless.jpg", "A penguin licks the plaque of a golden trophy next to a huge sloppy cake. The plaque says: Fellowship of the Slop, 1st place, maximalist chaos"),
    "maintaining": ("deck-maintaining.jpg", "A small rusty repair robot standing inside an open machine"),
}
# simple line icons, drawn for this site
ICONS = {
    "join": "M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M2 11h4v4h12v-4h4v7H2zM5 18v2M19 18v2",
    "fellowz": "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-4 3-6 6-6s6 2 6 6M15 14c4 0 7 2 7 6",
    "rules": "M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5zM8 12l3 3 5-6",
    "help": "M12 21C5 16 3 12 3 8a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 4-2 8-9 13z",
    "tools": "M14 4a5 5 0 0 0-1 6L4 19l2 2 9-9a5 5 0 0 0 6-6l-3 3-3-1-1-3z",
    "slop-lab": "M14 4a5 5 0 0 0-1 6L4 19l2 2 9-9a5 5 0 0 0 6-6l-3 3-3-1-1-3z",
    "which-tool": "M12 3v18M5 5h12l3 2.5-3 2.5H5zM19 12H8l-3 2.5L8 17h11z",
    "prompts": "M3 4h18v16H3zM7 9l3 3-3 3M13 15h4",
    "guides": "M4 4h7l1 2 1-2h7v15h-7l-1 2-1-2H4zM12 6v15",
    "local": "M4 5h16v11H4zM8 20h8M12 16v4",
    "projects": "M12 2c4 3 5 7 4 12H8C7 9 8 5 12 2zM8 10l-4 4v4l4-3M16 10l4 4v4l-4-3M10 18v3M14 18v3",
    "contests": "M8 4h8v3a4 4 0 0 1-8 0V4zM6 4H4v2a3 3 0 0 0 3 3M18 4h2v2a3 3 0 0 1-3 3M12 11v4M8 20h8M9 15h6",
    "games": "M7 7h10a5 5 0 0 1 5 5v2a3.500 3.500 0 0 1-6.500 2h-7A3.500 3.500 0 0 1 2 14v-2a5 5 0 0 1 5-5zM7 10v4M5 12h4M15.500 13v.01M18 11v.01",
    "charts": "M5 20v-9M12 20V4M19 20v-6M2 20h20",
    "lore": "M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z",
    "characters": "M5 7h14v12H5zM12 7V3M9 11v2M15 11v2M9 16h6M2 11v4M22 11v4",
    "history": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2",
    "research": "M9 3h6M10 3v6l-6 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M7.500 14h9M11 17.500v.01",
    "quotes": "M3 4h18v12H12l-5 5v-5H3zM9 8v3M14 8v3",
    "branch-office": "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
    "media-kit": "M3 5h14v14H5a2 2 0 0 1-2-2zM17 9h4v8a2 2 0 0 1-4 0M6 8h8v4H6zM6 15h8",
    "tour": "M6 21V4h12l-3 4 3 4H6",
    "updates": "M20 12a8 8 0 1 1-3-6M20 3v5h-5M12 8v4l3 2",
    "ideas": "M9 18h6M10 21h4M8 15c-2-2-3-3-3-6a7 7 0 0 1 14 0c0 3-1 4-3 6z",
    "who": "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM15 15l6 6M8 8.5a2 2 0 1 1 2 2.500M10 13.500v.01",
    "collabs": "M9 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM15 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z",
    "credits": "M12 20L4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6z",
    "contributing": "M12 4v16M4 12h16",
    "access": "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6.5v.01M7 10l5 1 5-1M12 11v3M9.5 18l2.5-4 2.5 4",
    "stv": "M4 8h16v12H4zM8 3l4 5 4-5M8 12v2M13 12v2M8 17h6M17 12v.01M17 15v.01",
    "maintaining": "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
    "shameless": "M3 8l4 4 5-8 5 8 4-4-2 11H5z",
    "surf": "M2 18c4 0 4-3 8-3s4 3 8 3 3-1 4-1M4 13C5 6 11 3 17 5c-3 0-5 2-5 5 0 2 1 3 3 3",
    "submit": "M4 13v7h16v-7M12 3v11M8 10l4 4 4-4",
    "sloppad": "M4 3h16v18H4zM8 8h8M8 12h8M8 16h4",
    "tv": "M4 8h16v12H4zM8 3l4 5 4-5M8 12v2M13 12v2M8 17h6M17 12v.01M17 15v.01",
    "machine": "M4 3h13v18H4zM7 6h7v5H7zM7 15h7M17 13h3V7M20 5v.01",
    "play": "M3 5h18v14H3zM10 9v6l5-3z",
    "dice": "M4 4h16v16H4zM8 8v.01M16 8v.01M12 12v.01M8 16v.01M16 16v.01",
    "card": "M3 5h18v14H3zM6 9h5v6H6zM14 9h4M14 13h4",
    "search": "M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l6 6",
    "drop": "M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13zM9 15a3 3 0 0 0 3 3",
    "easy": "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6.5v.01M7 10l5 1 5-1M12 11v3M9.5 18l2.5-4 2.5 4",
    "share": "M4 12v8h16v-8M12 15V3M7 8l5-5 5 5",
    "sun": "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19",
    "down": "M12 3v12M7 10l5 5 5-5M4 20h16",
    "convert": "M4 8h15l-4-4M20 16H5l4 4",
}
PLAYLIST = "https://www.youtube.com/playlist?list=PLZc0aQXOYoTE"
LIGHT = re.findall(r"'([\w-]+)'", re.search(r"const LIGHT = \[(.*?)\]", (ROOT / "site/assets/play.js").read_text("utf-8"))[1])  # pages with a joke or an advert in between
OWN_SCRIPT = {page: ["ads.js"] for page in LIGHT} | {"shameless": ["punkz.js", "memory.js", "talk.js"], "index": ["punkz.js", "quotes.js"], "quotes": ["punkz.js", "ads.js"], "fellowz": ["punkz.js"], "submit": ["punkz.js"], "games": ["ads.js", "games.js"], "membership-card": ["punkz.js", "slop.js", "card.js"]}  # what not every page needs

# the line at the bottom of every page; {} is where the link starts
SLOP = ('This page is experimental. <span data-sorry>We, the staff & the volunteers are not responsible for runaway muffins, sudden taco cravings, self-aware AI slop, penguins licking your trophies, '
        'or saying "just one more picture" at 3 a.m.</span> We don\'t guarantee results, or that everything works. '
        'Lucky for you, there is a <a href="{}contributing.html#help--bug-reports">support & bug report section</a> ;-)').replace("&", "&amp;")  # play.js picks other words every time


def save(path, data):
    """Writes a file only when it changed. Windows can lock a file for a moment, then this waits and tries again."""
    data = data.encode("utf-8") if isinstance(data, str) else data
    for wait in (.3, 1, 3, 6, 0):
        try:
            if not path.exists() or path.read_bytes() != data:
                path.write_bytes(data)
            return
        except OSError:
            if not wait:
                raise
            time.sleep(wait)


def icon(name):
    return f'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="{ICONS[name]}"/></svg>'


def slug(text):
    """The anchor GitHub gives a heading."""
    text = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", text).strip().lower()
    text = re.sub(r"[^\w\- ]", "", text)
    return text.replace(" ", "-")


def link(url):
    m = re.match(r"([A-Z_]+\.md)(#.*)?$", url)
    if m and m[1] in NAMES:
        return NAMES[m[1]] + (m[2] or "")
    return REPO + "/tree/main/images" if url == "images" else url


def attr(text):
    """Text for an HTML attribute. The Markdown was escaped once already, so undo that and escape the quotes too."""
    return html.escape(html.unescape(text))


def url_ok(url):
    """Pictures and links may use web, mail or a plain path. javascript: and data: addresses are refused."""
    scheme = re.match(r"[a-z][a-z0-9+.-]*(?=:)", re.sub(r"[\x00-\x20]", "", url), re.I)
    return not scheme or scheme[0].lower() in ("http", "https", "mailto")


def js_json(value):
    """JSON that can sit inside a <script> tag: nothing in it can close the tag early."""
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")


# What a page may load: our own files, AI Horde and its picture storage, the charts data, the messages on Tha SlopPad (GitHub), the YouTube player and posts from X. The visitor counter joins once it has an address.
CSP = ("default-src 'self'; script-src 'self' {scripts}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; "
       "font-src 'self' data:; media-src 'self' data: blob:; connect-src {connect}; frame-src {frames}; "
       "object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests")


def scripts_in(page):
    """The text of every plain <script> in a page."""
    out, at = [], 0
    while (start := page.find("<script>", at)) >= 0:
        at = page.index("</script>", start)
        out.append(page[start + 8:at])
    return out


def frames(page):
    """What a page may show in a frame. The players and the posts are everywhere, the games only on their own page, and the live list only where it stands."""
    games = re.findall(r"\[(?:Play here|Shop card)\]\((https://[^/)]+)", (ROOT / "GAMES.md").read_text("utf-8")) if page == "games" else []
    return ["'self'", "https://www.youtube-nocookie.com", "https://platform.twitter.com"] + sorted(set(games)) + ["https://syndication.twitter.com"] * (page in ("quotes", "fellowz"))


def with_csp(page, extra=(), name=""):
    """Adds the Content Security Policy. An inline script runs only if its hash is listed, so an injected one cannot."""
    page = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?', "", page)
    found = scripts_in(page) + list(extra)
    scripts = " ".join(sorted({"'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'" for s in found}))
    counter = re.search(r"const COUNTER = '(https://[^/']+)", (ROOT / "site" / "assets" / "app.js").read_text("utf-8"))
    hosts = ["'self'", "https://aihorde.net", "https://a223539ccf6caa2d76459c9727d276e6.r2.cloudflarestorage.com", "https://raw.githubusercontent.com", "https://api.github.com"] + ([counter[1]] if counter else [])
    policy = CSP.format(scripts=scripts, connect=" ".join(hosts), frames=" ".join(frames(name)))
    return page.replace("<head>", '<head>\n<meta http-equiv="Content-Security-Policy" content="' + policy + '">', 1)


def number_notes(md):
    """Footnotes: [^name] in the text and [^name]: words at the end of the file. One note on a page gets a *, more notes get numbers in reading order."""
    notes = dict(re.findall(r"^\[\^([\w-]+)\]: (.+)\n?", md, re.M))
    md = re.sub(r"^\[\^[\w-]+\]: .+\n?", "", md, flags=re.M)
    order = [name for name in re.findall(r"\[\^([\w-]+)\]", md) if name in notes]
    assert sorted(order) == sorted(notes), f"every footnote needs exactly one place in the text: {order} and {list(notes)}"
    marks = {name: "*" if len(order) == 1 else str(n) for n, name in enumerate(order, 1)}
    return re.sub(r"\[\^([\w-]+)\]", lambda m: f"[^{marks[m[1]]}]" if m[1] in marks else m[0], md), [(marks[name], notes[name]) for name in order]


def inline(text):
    keep = []
    def stash(s):
        keep.append(s)
        return f"\0{len(keep) - 1}\0"
    text = re.sub(r"`([^`]+)`", lambda m: stash(f"<code>{html.escape(m[1])}</code>"), text)
    text = html.escape(text, quote=False)
    text = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", lambda m: stash(f'<img src="{attr(m[2] if url_ok(m[2]) else "#")}" alt="{attr(m[1])}" loading="lazy">'), text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: stash(f'<a href="{attr(link(m[2]) if url_ok(m[2]) else "#")}">') + m[1] + "</a>", text)
    text = re.sub(r"(?<![\"=>])(https?://[^\s<]+)", lambda m: stash(f'<a href="{attr(m[1])}">{m[1]}</a>'), text)
    # a quote is ***"their words"*** <sub>Name</sub>, so it looks right on GitHub and in the wiki too
    text = re.sub(r"\*\*\*(.+?)\*\*\*", r"<q>\1</q>", text)
    text = re.sub(r"&lt;sub&gt;(.+?)&lt;/sub&gt;", r"<cite>\1</cite>", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*([^*]+)\*(?!\w)", r"<em>\1</em>", text)
    text = re.sub(r"\[\^(\*|\d+)\]", lambda m: f'<sup><a class="note" id="ref-{m[1].replace("*", "1")}" href="#note-{m[1].replace("*", "1")}" role="doc-noteref" aria-label="Note {m[1].replace("*", "1")}">{m[1]}</a></sup>', text)
    while "\0" in text:
        text = re.sub(r"\0(\d+)\0", lambda m: keep[int(m[1])], text)
    # Milscap's name opens the membership card, the X link stays beside it
    return re.sub(r'Milscap(,? \(?<a href="https://x\.com/RecognizesReal")', r'<a href="membership-card.html#milscap">Milscap</a>\1', text)


def plain(text):
    return html.unescape(re.sub(r"<[^>]+>", "", inline(re.sub(r"\[\^(\*|\d+)\]", "", text))))


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


FACE = re.compile(r'(?:<a href="(https://[^"<>\s]+)">)?<img src="(images/[\w-]+\.(?:png|jpg))" width="96" alt="([^"<>]*)">(?:</a>)?')


def rows(name):
    """All rows of all tables in a page, without the headers."""
    lines = (ROOT / name).read_text("utf-8").split("\n")
    rule = [re.match(r"\|[ :|-]+\|\s*$", l) for l in lines + [""]]
    return [cells(l) for i, l in enumerate(lines) if l.startswith("|") and not rule[i] and not rule[i + 1]]


def posted(url):
    """The day of a post on X: it is hidden in the number of the post."""
    m = re.search(r"x\.com/\w+/status/(\d+)", url)
    day = m and datetime.datetime.fromtimestamp(((int(m[1]) >> 22) + 1288834974657) / 1000, datetime.timezone.utc)
    return f", {day.day} {day:%b %Y}" if m else ""


def quotes():
    """The wall with quotes: everybody once, with all their lines. A name comes first, then what they are, then the @name or the place where you meet them."""
    wall = {}
    for part in re.split(r"(?m)^## ", (ROOT / "QUOTES.md").read_text("utf-8"))[1:]:
        kind = {"Fellowz": "fellow", "Slopperz": "slopper", "Characters": "character"}.get(part.split("\n")[0])
        if not kind:
            continue
        for who, said, where in map(cells, re.findall(r"^\|.+", part, re.M)[2:]):
            try:
                name, what, tag, to = re.fullmatch(r"(.+?), (.*)\[(.+)\]\((.+)\)", who).groups()
                words, about = re.fullmatch(r'\*\*\*"(.+)"\*\*\*(?: <sub>(.+)</sub>)?', said).groups()
                place, url = re.fullmatch(r"\[(.+)\]\((.+)\)", where).groups()
            except AttributeError:
                raise SystemExit(f"QUOTES.md: this row needs a name with an @name or a place, the words, and where they were said:\n{who} | {said} | {where}")
            assert name.lower() != "the founder", "QUOTES.md: founder is a title, not a name"
            face = f"images/face-{slug(name)}.png"
            one = wall.setdefault(name, {"id": "by-" + slug(name), "kind": kind, "name": name, "what": what, "tag": tag, "to": link(to), "face": face if (ROOT / face).exists() else "", "lines": []})
            line = [words, about or "", place + posted(url), link(url)]
            assert one["kind"] == kind and one["to"] == link(to) and line not in one["lines"], f"QUOTES.md: {name} has two addresses, or says the same thing twice"
            one["lines"].append(line)
    assert len({p["id"] for p in wall.values()}) == len(wall), "QUOTES.md: two names get the same address"
    assert len({p["kind"] for p in wall.values()}) == 3, "QUOTES.md: Fellowz, Slopperz or Characters is gone"
    return list(wall.values())


def wall_posts():
    """The numbers of all posts on X that stand on the wall, by fellowz only."""
    return " ".join(sorted({n for p in quotes() if p["kind"] == "fellow" for line in p["lines"] for n in re.findall(r"x\.com/\w+/status/(\d+)", line[3])}))


def claims():
    """Who claimed which slopPunk: the table in CHARACTERS.md. punkz.js guards these faces."""
    return re.findall(rf"^\| \[[^\]]+\]\({re.escape(SITE)}slop_punkz\.html#([^)]+)\) \| (.+?), \[@", (ROOT / "CHARACTERS.md").read_text("utf-8"), re.M)


def mug(name, kind="fellow", pic="", plate=True):
    """A face for on a wall: a picture, or a slopPunk that play.js paints from the name. Under a painted one hangs a plate to claim it."""
    face = f'<img class="mug" src="{attr(pic)}" width="72" height="72" alt="" loading="lazy">' if pic else f'<canvas class="mug" width="32" height="32" data-face="{attr(name)}" data-kind="{kind}" aria-hidden="true"></canvas>'
    if plate and name in [who for _, who in claims()]:
        return f'<span class="claim">{face}<span>Reserved</span></span>'
    if pic or not plate:
        return face
    to = "submit.html?" + urllib.parse.urlencode({"kind": "slopPunk", "maker": name, "face": kind})
    return f'<a class="claim" href="{attr(to)}">{face}<span>Claim it<span class="unseen">, the face of {html.escape(name)}</span></span></a>'


FELLOW = re.compile(r"^\| \*\*(.+?)\*\*, \[(@\w+)\]\((https://x\.com/\w+)\) \| (.+) \|$", re.M)
# what somebody makes, read from their own line on the fellowz page. Whoever fits nowhere is Chaos
LANES = {
    "Music": r"music|songs?|sing|singer|albums?|band|radio|DJ|raps?|lyrics?|tunes?|riffs|metal|EDM|rock|bass|trance|drummer|genre|mastering|hymns|vocals|horror pop|cyberpop|scores",
    "Film": r"films?|videos?|movies?|cinema|animation|series|trailer|S?TV|AI Studios|streams|VTuber|YouTube|skits|directs",
    "Art": r"art|artist|pictures?|drawing|draws|paints|sculpts|visuals?|graphics?|comics?|characters?|prompts?|wallpapers|crafts|cosplay",
    "Games": r"games?|RPG|arena|arcade",
    "Words": r"writes|poet|poems|poetry|books?(?! covers)|novels?|stories|story|chapters|philosophy|ethics|satire|saga|fantasy|diary|archive|podcast|explained|builds worlds",
    "Tools": r"tools?|toolkit|apps?|software|website|agents?|hacker|skills|builds(?! worlds)|card",
}


def lanes(text):
    return [lane for lane, words in LANES.items() if re.search(rf"\b(?:{words})\b", text, re.I)] or ["Chaos"]


def feed():
    """The open list with everybody from FELLOWZ.md, for creators.json and for the box that other sites show (tools/embed.html)."""
    day = re.search(r"^## (\d+ \w+ \d{4})$", (ROOT / "CHANGELOG.md").read_text("utf-8"), re.M)[1]
    one = lambda name, tag, to, what: {"name": name, "handle": tag, "url": to, "lane": lanes(plain(what)), "pitch": plain(what), "page": f"{SITE}fellowz.html#{slug(name)}"} | ({"adult": True} if "18+" in what else {}) | ({"face": pic} if (ROOT / (pic := f"images/face-{slug(name)}.png")).exists() else {})
    return {"network": "Fellowship of the Slop", "phase": 2, "about": "Everybody from the Fellowship Gallery and our hashtag, with what they make. All of it is public. Show it wherever you like.",
            "canonical_url": SITE, "box": SITE + "embed.html", "add_or_remove": SITE + "contributing.html", "hashtags": ["#FellowshipOfTheSlop", "#PromoteOthers"],
            "credit": "The Fellowship was started on X by @PostHuman_Swarm. The toolkit was started by Milscap, and is made by the Fellowship of the Slop.",
            "updated": datetime.datetime.strptime(day, "%d %B %Y").date().isoformat(), "lanes": [*LANES, "Chaos"], "creators": [one(*row) for row in FELLOW.findall((ROOT / "FELLOWZ.md").read_text("utf-8"))]}


def fellowz(lines):
    """The wall with everybody: the table of FELLOWZ.md, with a face for everyone."""
    said = {p["to"].lower(): p["id"] for p in quotes()}
    for name, tag, to, what in FELLOW.findall("\n".join(lines)):
        wall = f' <a class="small" href="quotes.html#{said[to.lower()]}">Quoted<span class="unseen">, {html.escape(name)}</span></a>' if to.lower() in said else ""
        pic = f"images/face-{slug(name)}.png"
        yield slug(name), name, f"{tag} \u00b7 {plain(what)}", f'<div class="say fellow">{mug(name, pic=pic if (ROOT / pic).exists() else "")}<h3 class="who" id="{slug(name)}">{html.escape(name)} <small><a href="{to}">{tag}</a></small></h3><div><p>{inline(what)}{wall}</p></div></div>'


def games(lines):
    """The cards on the games page. games.js plays the links called Play here and Shop card in the arcade machine."""
    how = {"Play here": "play", "Shop card": "card"}
    for name, by, what, links in map(cells, lines):
        a = slug(name)
        assert (ROOT / "images" / f"game-{a}.png").exists(), f"GAMES.md: {name} needs a picture, images/game-{a}.png. MAINTAINING.md tells how"
        go = "".join(f'<a class="btn{"" if n else " main-btn"}" href="{attr(link(url))}"' + (f' data-game="{how[text]}"' if text in how else "") + f'>{html.escape(text)}<span class="unseen">: {html.escape(name)}</span></a>' for n, (text, url) in enumerate(re.findall(r"\[([^\]]+)\]\(([^)]+)\)", links)))
        yield a, name, f"{plain(by)} \u00b7 {plain(what)}", f'<article class="game"><img src="images/game-{a}.png" width="240" height="160" alt="Screenshot of {html.escape(name)}" loading="lazy"><h3 id="{a}">{html.escape(name)}</h3><p class="by">{inline(by)}</p><p>{inline(what)}</p><p class="row">{go}</p></article>'


def shots(lines):
    """The logos and pictures in the media kit: picture, description, name, words and maker. build_kit.py packs the same ones."""
    for pic, what, by in lines:
        alt, src = re.fullmatch(r"!\[(.*?)\]\((images/[\w.-]+)\)", pic).groups()
        name, words = re.fullmatch(r"\*\*(.+?):\*\* (.+)", what).groups()
        yield src, alt, name, words, by


def downloads(lines):
    """The same pictures as cards. Press one and you have it."""
    for src, alt, name, words, by in shots(map(cells, lines)):
        paper = ' class="paper"' if "-dark." in src else ""  # dark letters need a white ground
        yield slug(name), name, plain(f"{words} \u00b7 {by}"), f'<li><a href="{attr(src)}" download><img src="{attr(src)}" alt="{attr(alt)}"{paper} loading="lazy"><b><span class="unseen">Download: </span>{html.escape(name)}</b></a><p>{inline(words)}</p><p class="by">{inline(by)}</p></li>'


def box(p, head="h3"):
    """Somebody who says something, as in an old game: a face, a name and the words. On the home page the words change, so no plate there."""
    e = html.escape
    face = mug(p["name"], p["kind"], p["face"], head == "h3")
    spot = f' id="{p["id"]}"' if head == "h3" else ""
    lines = "".join(f'<p><q>{e(words)}</q> <cite>{e(about + ", " if about else "")}<a href="{attr(url)}">{e(place)}</a></cite></p>' for words, about, place, url in p["lines"])
    return f'<div class="say {p["kind"]}{" many" if len(p["lines"]) > 3 else ""}">{face}<{head} class="who"{spot}>{e(p["name"])} <small>{e(p["what"])}<a href="{attr(p["to"])}">{e(p["tag"])}</a></small></{head}><div>{lines}</div></div>'


def cast():
    """The people in the trailer on the home page: the line "Starring" in LORE.md. Whoever is on the fellowz page gets a link to their own box."""
    names = re.search(r"^\*\*Starring:\*\* (.+)\.$", (ROOT / "LORE.md").read_text("utf-8"), re.M)[1].split(", ")
    known = {row[0].split("**")[1] for row in rows("FELLOWZ.md") if row[0].startswith("**")}
    one = lambda name: f'<canvas width="32" height="32" data-face="{attr(name)}" data-kind="fellow" aria-hidden="true"></canvas>{html.escape(name)}'
    return '<ul class="cast" aria-label="Starring">' + "".join(f'<li><a href="fellowz.html#{slug(n)}">{one(n)}</a></li>' if n in known else f"<li><span>{one(n)}</span></li>" for n in names) + "</ul>"


def numbers():
    """How much there is: {{n:tools}} on the hand-made pages, {tools} in the slogans of play.js and in the Site's memory."""
    own = {f.stem[5:] for f in (ROOT / "site").glob("page-*.html")} - {"vault", "404"}
    return {"tools": len(rows("TOOLS.md")), "prompts": (ROOT / "PROMPTS.md").read_text("utf-8").count("\n```") // 2, "quotes": sum(len(p["lines"]) for p in quotes()), "fellowz": len(rows("FELLOWZ.md")), "games": len(rows("GAMES.md")), "guides": len(re.findall(r"(?m)^## \d", (ROOT / "GUIDES.md").read_text("utf-8"))), "apps": len(list(ads())), "pages": len(PAGES) + len(own) + len(list((ROOT / "tools").glob("*.html")))}


def recount(count):
    """<!--n:fellowz-->202 in a Markdown file: the build keeps the number behind such a mark right, on GitHub too."""
    for md, *_ in PAGES:
        text = (ROOT / md).read_text("utf-8")
        save(ROOT / md, re.sub(r"(<!--n:(\w+)-->)[\d,]+", lambda m: m[1] + f"{count[m[2]]:,}", text))


def ads():
    """Adverts for our own apps, from the table with our own tools in TOOLS.md: address, picture, what is on it, name and words."""
    rows = re.search(r"## Our own free tools\n.*?\n\|[ :|-]+\|\n(.*?)\n\n", (ROOT / "TOOLS.md").read_text("utf-8"), re.S)[1].split("\n")
    for app, words, *_ in map(cells, rows):
        alt, pic, name, url = re.fullmatch(r"!\[(.*?)\]\((.*?)\) \[(.*?)\]\((.*?)\)", app).groups()
        yield url, pic, alt, name, words


def ad(url, pic, alt, name, words):
    """One advert for the site. The home page shows them all, long pages one or two."""
    return f'<a href="{attr(url.replace(SITE, "") or "index.html")}"><img src="{attr(pic)}" alt="{attr(alt)}" loading="lazy"><b>{html.escape(name)}</b><span>{html.escape(words)}</span></a>'


def readme_ads():
    """The same adverts on GitHub, in README.md."""
    f = ROOT / "README.md"
    wall = "\n".join(f'<a href="{attr(url)}"><img src="{attr(pic)}" width="24%" alt="{attr(alt)}" title="{attr(words)}"></a>' for url, pic, alt, _, words in ads())
    save(f, re.sub(r"(<!-- ads[^>]*-->\n).*?(\n<!-- /ads -->)", lambda m: m[1] + wall + m[2], f.read_text("utf-8"), flags=re.S))


def render(md, page, index):
    md, notes = number_notes(re.sub(r"<!--.*?-->\n?", "", md, flags=re.S))
    lines, out, i, used, here = md.split("\n"), [], 0, {}, ("", "")
    while i < len(lines):
        s = lines[i]
        if s.startswith("```"):
            j = i + 1
            while not lines[j].startswith("```"):
                j += 1
            code = "\n".join(lines[i + 1:j])
            out.append(f"<pre><code>{html.escape(code)}</code></pre>")
            index.append([page, here[1], here[0], code[:300]])
            i = j + 1
        elif m := re.match(r"(#+) (.*)", s):
            n, a = len(m[1]), slug(m[2])
            used[a] = used.get(a, -1) + 1
            a += f"-{used[a]}" if used[a] else ""
            out.append(f'<h{n} id="{a}">{inline(m[2])}</h{n}>')
            here = (plain(m[2]), a)
            index.append([page, a, here[0], ""])
            i += 1
        elif re.fullmatch(r'<a id="[\w-]+"></a>', s.strip()):  # an old address of the heading below, so old links keep working
            out.append(s.strip())
            i += 1
        elif m := re.fullmatch(r"<details><summary>(.+)</summary>", s.strip()):  # long texts fold up: the same words work on GitHub and in the wiki
            out.append(f'<details class="fold"><summary>{inline(m[1])}</summary>')
            i += 1
        elif s.strip() == "</details>":
            out.append("</details>")
            i += 1
        elif s.startswith(("<img ", '<a href="')) and (faces := FACE.findall(s)):  # a row of small pictures, written as HTML so GitHub keeps them small too
            out.append('<p class="faces">' + "".join((f'<a href="{attr(to)}">' if to else "") + f'<img src="{attr(pic)}" width="96" height="96" alt="{attr(alt)}" loading="lazy">' + ("</a>" if to else "") for to, pic, alt in faces) + "</p>")
            i += 1
        elif s.startswith("|") and page == "quotes":  # a table on GitHub, a wall of talk boxes here
            people = [p for p in quotes() if here[0].lower().startswith(p["kind"])]
            out.append('<div class="wall">' + "".join(map(box, people)) + "</div>")
            index += [[page, p["id"], p["name"], f'{p["tag"]}: {words}'] for p in people for words, *_ in p["lines"]]
            while i < len(lines) and lines[i].startswith("|"):
                i += 1
        elif s.startswith("|"):
            j = i
            while j < len(lines) and lines[j].startswith("|"):
                j += 1
            if page == "media-kit" and cells(s)[0] == "Picture":  # pictures to download here, a plain table on GitHub
                cards = list(downloads(lines[i + 2:j]))
                out.append('<ul class="ads shots">' + "".join(c[3] for c in cards) + "</ul>")
                index += [[page, here[1], *c[1:3]] for c in cards]
                i = j
                continue
            if page in ("fellowz", "games"):  # cards and faces here, a plain table on GitHub
                cards = list({"fellowz": fellowz, "games": games}[page](lines[i + 2:j]))
                assert len(cards) == j - i - 2, f"{page}: a row has another shape than the others, near {lines[i + 2]}"
                out.append(f'<div class="{"wall small-plates" if page == "fellowz" else "games"}">' + "".join(c[3] for c in cards) + "</div>")
                index += [[page, *c[:3]] for c in cards]
                i = j
                continue
            head = cells(s)
            out.append(f"<div class='table'><table aria-label=\"{attr(here[0])}\"><thead><tr>" + "".join(f'<th scope="col">{inline(c)}</th>' for c in head) + "</tr></thead><tbody>")
            for row in lines[i + 2:j]:
                cs = cells(row)
                about = plain(cs[0]) if len(cs) < 2 or not re.match(r"\d|$", plain(cs[0])) else textwrap.shorten(plain(cs[1]), 70, placeholder="…")  # in History the first cell is only a day
                out.append("<tr>" + "".join(f'<td data-label="{html.escape(plain(h))}">{inline(c)}</td>' for h, c in zip(head, cs)) + f"</tr><!--row:{html.escape(textwrap.shorten(about, 70, placeholder="…"))}-->")
                index.append([page, here[1], plain(cs[0]) if len(cs[0]) > 6 or len(cs) < 2 else plain(cs[1])[:90], plain(" · ".join(cs[1:]))])
            out.append("</tbody></table></div>")
            i = j
        elif s.startswith(">"):
            j = i
            while j < len(lines) and lines[j].startswith(">"):
                j += 1
            body = "\n".join(l[1:].strip() for l in lines[i:j])
            out.append("<blockquote>" + "".join("<p>" + "<br>".join(inline(l) for l in p.split("\n")) + "</p>" for p in body.split("\n\n")) + "</blockquote>")
            i = j
        elif re.match(r"(-|\d+\.) ", s):
            tag = "ul" if s[0] == "-" else "ol"
            out.append(f"<{tag}>")
            while i < len(lines) and re.match(r"(-|\d+\.) ", lines[i]):
                item = re.sub(r"^(-|\d+\.) ", "", lines[i])
                out.append(f"<li>{inline(item)}</li>")
                index.append([page, here[1], here[0], plain(item)])
                i += 1
            out.append(f"</{tag}>")
        elif s.strip():
            j = i
            while j < len(lines) and lines[j].strip() and (j == i or not re.match(r"(#|\||>|```|- |\d+\. )", lines[j])):
                j += 1
            para = " ".join(lines[i:j])
            # a line that starts with this frame holds links to posts on X: app.js turns them into buttons that open the post on the page
            # the live list also gets the posts of our own wall, as a stand-in for when X's box is broken
            spare = f' data-wall="{wall_posts()}"' if "/lists/" in para else ""
            out.append(f'<p class="posts"{spare}>{inline(para)}</p>' if para.startswith("\U0001f5bc") else f"<p>{inline(para)}</p>")
            if not para.startswith("!"):
                index.append([page, here[1], here[0], plain(para)])
            i = j
        else:
            i += 1
    if notes:
        out.append('<section class="notes" role="doc-endnotes" aria-label="Notes">')
        for mark, words in notes:
            n = mark.replace("*", "1")
            out.append(f'<p id="note-{n}"><sup>{mark}</sup>{inline(words)} <a href="#ref-{n}" role="doc-backlink" aria-label="Back to the text, from note {n}">\u21a9\ufe0e</a></p>')
            index.append([page, f"note-{n}", "Note", plain(words)])
        out.append("</section>")
    return tell_apart("\n".join(out))


def tell_apart(body):
    """Links with the same words and another address in one page get the name of their row behind them, for people who hear a list of all links. Nobody sees it."""
    link = re.compile(r'(<a href="([^"]+)"[^>]*>)((?:(?!<a |</a>).)*)</a>', re.S)
    to = {}
    for _, url, words in link.findall(body):
        to.setdefault(re.sub(r"<[^>]+>", "", words).strip().lower(), set()).add(url)
    many = {words for words, urls in to.items() if len(urls) > 1}
    def row(m):
        cells, name = m[1], m[2]
        first = cells.find("</td>") + 5  # the first cell is the name itself
        hint = lambda a: a[0] if re.sub(r"<[^>]+>", "", a[3]).strip().lower() not in many or "<img" in a[3] else f'{a[1]}{a[3]}<span class="unseen">, {name}</span></a>'
        return cells[:first] + (link.sub(hint, cells[first:]) if name else cells[first:])
    return re.sub(r"(<tr><td .*?</tr>)<!--row:(.*?)-->", row, body, flags=re.S)


def jpg_size(data):
    """Width and height from the start of a JPG, so the page keeps the space free while the picture loads."""
    i = 2
    while i < len(data) - 9:
        kind, length = data[i + 1], int.from_bytes(data[i + 2:i + 4], "big")
        if 0xC0 <= kind <= 0xCF and kind not in (0xC4, 0xC8, 0xCC):
            return int.from_bytes(data[i + 7:i + 9], "big"), int.from_bytes(data[i + 5:i + 7], "big")
        i += 2 + length


def light(tag):
    """Gives a picture its size and its light copies from make_web_images.py. Phones pick the small one."""
    m = re.search(r' src="images/([\w-]+)\.jpg"', tag)
    f = ROOT / "images" / f"{m[1]}.jpg" if m else None
    if not f or not f.exists():
        return tag
    data, extra = f.read_bytes(), ""
    if " width=" not in tag and (size := jpg_size(data)):
        extra += f' width="{size[0]}" height="{size[1]}"'
    code = hashlib.sha256(data).hexdigest()[:8]
    copies = sorted((int(c.stem.rsplit("-", 1)[1]), c.name) for c in (ROOT / "images" / "web").glob(f"{m[1]}-{code}-*.webp"))
    if copies:
        extra += ' srcset="' + ", ".join(f"images/web/{n} {w}w" for w, n in copies) + '" sizes="(max-width: 48rem) 60vw, 64rem"'
    elif len(data) >= 50_000:
        print(f"{f.name} has no light copy yet: run make_web_images.py")
    if "loading=" not in tag:
        extra += ' fetchpriority="high"'
    return tag[:-1] + extra + ">"


# the media kit names a language in that language: the text below it gets the right voice, and the right accent of a screen reader
TONGUES = {"Nederlands": "nl", "Deutsch": "de", "Français": "fr", "Español": "es"}
FOREIGN = {"De Familie Drip": "nl"}


def tongues(body):
    """Marks parts in another language, for voices and screen readers."""
    body = re.sub(r"<p>(\w+):</p>\n<pre>", lambda m: f'<p lang="{TONGUES[m[1]]}">{m[1]}:</p>\n<pre lang="{TONGUES[m[1]]}">' if m[1] in TONGUES else m[0], body)
    return re.sub(r"(<[^>]+>)|(" + "|".join(FOREIGN) + ")", lambda m: m[1] or f'<span lang="{FOREIGN[m[2]]}">{m[2]}</span>', body)


def nostalgia(body):
    """The words nostalgia and nostalgic open the attic on the links page, wherever somebody writes them in a normal sentence."""
    parts, inside = re.split(r"(<[^>]+>)", body), 0
    for i, part in enumerate(parts):
        if tag := re.match(r"<(/?)(?:a|h[1-6]|script|style|pre|code|summary|button|label|q|cite)\b", part):
            inside += -1 if tag[1] else 1
        elif not inside and "<" not in part[:1]:
            parts[i] = re.sub(r"\bnostalgi(?:a|c)\b", r'<a href="surf.html#nostalgia">\g<0></a>', part, flags=re.I)
    return "".join(parts)


def films():
    """Our cartoons from STV.md as data for search engines: a part with one film, or a list with a film on every line."""
    out = []
    for part in (ROOT / "STV.md").read_text("utf-8").split("\n## ")[1:]:
        title, text = part.split("\n", 1)
        for line in re.findall(r"^- (.*)", text, re.M) or [f"[{title}]" + text[text.index("]") + 1:].strip()]:
            name, url, words = re.match(r"(?:\*\*)?\[(.*?)\]\((https://youtu[^)]*)\)(?:\*\*)?\.? *(.*)", line, re.S).groups()
            film = re.split(r"[/]", url)[-1]
            out.append({"@type": "VideoObject", "name": name, "description": plain(words if words[0].isupper() else f"{name} {words}"), "url": url, "embedUrl": f"https://www.youtube-nocookie.com/embed/{film}",
                        "thumbnailUrl": f"https://i.ytimg.com/vi/{film}/hqdefault.jpg", "creator": {"@type": "Person", "name": "Milscap"}})
    return out


def frame(page, title, desc, body, extra=""):
    names = {p: n for _, p, n, _ in PAGES} | {"projects": "FOTS Projects"}
    menu = "".join(f'<a href="{p}.html"{" aria-current=page" if p == page else ""}>{icon(p)}{names[p]}</a>' for p in MENU)
    foot = "".join(f'<a href="{p}.html">{icon(p)}{n}</a>' for _, p, n, _ in [PAGES[0], ("", "charts", "Charts", ""), ("", "sloppad", "Tha SlopPad", ""), ("", "submit", "Submit your slop", ""), *PAGES[1:]] if p not in MENU and p != "shameless")  # that one hides behind the crown in the menu
    url = SITE + ("" if page == "index" else page + ".html")
    if page in ICONS:
        body = body.replace("<h1", f'<div class="title">{icon(page)}<h1', 1).replace("</h1>", "</h1></div>", 1)
    if page in DECKS:
        pic, alt = DECKS[page]
        body = body.replace('<div class="title">', f'<p class="deck"><img src="images/{pic}" width="1216" height="456" alt="{alt}"></p><div class="title">', 1)
    body = re.sub(r"\{\{i:([\w-]+)\}\}", lambda m: icon(m[1]), body)
    if page != "surf":
        body = nostalgia(body)
    body = tongues(body)
    body = re.sub(r"<img [^>]*>", lambda m: light(m[0]), body)
    about = {"@context": "https://schema.org", "@type": "WebPage", "name": title, "description": desc, "url": url, "inLanguage": "en",
             "isPartOf": {"@type": "WebSite", "name": "Fellowship of the Slop: open toolkit", "url": SITE},
             "publisher": {"@type": "Organization", "name": "Weird Science 'N Freakin' Magick (WSFM)", "url": "https://github.com/pacslim"}}
    if page == "index":
        about = {"@context": "https://schema.org", **about["isPartOf"], "description": desc, "inLanguage": "en", "publisher": about["publisher"]}
    if page in DECKS:
        about["primaryImageOfPage"] = {"@type": "ImageObject", "contentUrl": f"{SITE}images/{DECKS[page][0]}", "caption": DECKS[page][1]}
    if page == "stv":
        about["mainEntity"] = {"@type": "ItemList", "itemListElement": films()}
    extra += f'<script type="application/ld+json">{js_json(about)}</script>\n'
    if page in NAMES_BY_PAGE:
        extra += f'<link rel="alternate" type="text/markdown" href="{SITE}ai/{page}.md" title="This page as Markdown">\n'
    t = (ROOT / "site" / "frame.html").read_text("utf-8")
    if WINNER and page != "404":
        news = f'<aside class="breaking" data-id="vault" aria-label="Breaking news"><p><b>BREAKING NEWS</b> The vault has been broken! <a href="lore.html#{slug(VAULT_LORE)}">{html.escape(WINNER["name"])} got in first</a>.</p><button>Close</button></aside>\n'
        t = t.replace('<main id="main">', news + '<main id="main">')
    for k, v in dict(TITLE=html.escape(title), DESC=html.escape(desc), URL=url, SITE=SITE, MENU=menu, FOOT=foot, REPO=REPO, PAGE=page, SLOP=SLOP.format(""), ISEARCH=icon("search"), IDICE=icon("dice"), ITOUR=icon("tour"), IDROP=icon("drop"), IEASY=icon("easy"), ISHARE=icon("share"), ISUN=icon("sun"), EXTRA=extra, OWN="".join(f'<script src="assets/{f}" defer></script>\n' for f in OWN_SCRIPT.get(page, [])), BODY=body).items():
        t = t.replace("{{" + k + "}}", v)
    # GitHub Pages serves this file for a missing address such as /foo/bar. Relative files would then look under /foo/.
    if page == "404":
        t = t.replace("<head>", '<head>\n<script>(()=>{const b=document.createElement("base"),p=location.pathname,r="/fellowship-of-the-slop-toolkit/";b.href=location.protocol==="file:"?location.href.replace(/[^/]*$/,""):p.includes(r)?p.slice(0,p.indexOf(r)+r.length):"/";document.head.insertAdjacentElement("afterbegin",b)})()</script>', 1)
    save(OUT / f"{page}.html", with_csp(t, name=page))


def main():
    import build_kit, build_memory  # here, because they use this file too
    sort_lists.run(save)
    count = numbers()
    recount(count)
    readme_ads()
    index = []
    OUT.mkdir(exist_ok=True)
    for d in ("assets", "images"):
        (OUT / d).mkdir(exist_ok=True)
    data = lambda f, kind: f"data:{kind};base64," + base64.b64encode(f.read_bytes()).decode()
    for f in (ROOT / "site" / "assets").iterdir():
        if f.suffix == ".js":  # {{pic:name.webp}} puts a picture inside a script, so an app stays one file
            save(OUT / "assets" / f.name, re.sub(r"\{\{pic:([\w-]+\.webp)\}\}", lambda m: data(ROOT / "images" / m[1], "image/webp"), f.read_text("utf-8").replace("/*claims*/", "".join(f",{js_json([who, face])}" for face, who in claims()))))
        elif f.suffix != ".css":
            save(OUT / "assets" / f.name, f.read_bytes())
    css = {f.name: f.read_text("utf-8") for f in (ROOT / "site" / "assets").glob("*.css")}
    save(OUT / "assets" / "style.css", css["looks.css"] + css["style.css"] + css["card.css"] + css["talk.css"])
    picked = re.search(r"<script>for.*?</script>", (ROOT / "site" / "frame.html").read_text("utf-8"))[0]
    shutil.copytree(ROOT / "images", OUT / "images", dirs_exist_ok=True, copy_function=lambda a, b: save(pathlib.Path(b), pathlib.Path(a).read_bytes()))
    if (ROOT / "tools" / "arcade-gif").is_dir():  # Python GIF maker: script, examples and README, next to the other tools
        shutil.copytree(ROOT / "tools" / "arcade-gif", OUT / "arcade-gif", dirs_exist_ok=True, copy_function=lambda a, b: save(pathlib.Path(b), pathlib.Path(a).read_bytes()))
    if (ROOT / "tools" / "slop-lab").is_dir():  # other Slop Lab scripts and example pictures
        shutil.copytree(ROOT / "tools" / "slop-lab", OUT / "slop-lab", dirs_exist_ok=True, copy_function=lambda a, b: save(pathlib.Path(b), pathlib.Path(a).read_bytes()))
    for md, page, name, desc in PAGES:
        body = render((ROOT / md).read_text("utf-8"), page, index)
        edit = f'<p class="edit"><a href="{REPO}/blob/main/{md}">See this page on GitHub</a></p>'
        frame(page, name + " · Fellowship of the Slop", desc, f'<article class="doc">{body}{edit}</article>')
    born = next({**p, "lines": p["lines"][:1]} for p in quotes() if p["what"].startswith("founder"))  # the box on the home page, before play.js takes another one
    for f in sorted((ROOT / "site").glob("page-*.html"), key=lambda f: f.name):
        page = f.stem[5:]
        first, body = f.read_text("utf-8").split("\n", 1)
        title, desc = first.strip("<!-> ").split(" | ")
        body = body.replace("{{FIRST}}", html.escape(WINNER.get("name", ""))).replace("{{FIRST_TEXT}}", f'First opened by {html.escape(WINNER["name"])} on {html.escape(WINNER["date"])}. <a href="lore.html#{slug(VAULT_LORE)}">Read all about it</a>.' if WINNER else "Nobody has opened it yet. The first one gets into our Lore, our History and the news.")
        body = body.replace("{{VAULT}}", (ROOT / "site" / "vault.json").read_text("utf-8").strip()).replace("{{PLAYLIST}}", PLAYLIST).replace("{{REPO}}", REPO).replace("{{QUOTE}}", box(born, "p")).replace("{{CAST}}", cast()).replace("{{ADS}}", "\n    ".join(f"<li>{ad(*a)}</li>" for a in ads()))
        body = re.sub(r"\{\{n:(\w+)\}\}", lambda m: str(count[m[1]]), body)
        if page not in ("vault", "404"):
            index.append([page, "", title.split(" · ")[0], desc])
        frame(page, title, desc, body)
    build_memory.main(count, index)
    build_kit.main()
    everybody = feed()
    save(OUT / "creators.json", json.dumps(everybody, ensure_ascii=False, indent=1) + "\n")
    save(OUT / "assets" / "creators.js", "window.FELLOWZ=" + js_json({k: everybody[k] for k in ("creators", "lanes")} | {"many": count}) + ";\n")
    for f in sorted((ROOT / "tools").glob("*.html"), key=lambda f: f.name):
        # shared scripts and styles go inside, so every tool stays one file
        page = re.sub(r'<script src="\.\./site/assets/([\w.-]+)"></script>', lambda m: "<script>\n" + (OUT / "assets" / m[1]).read_text("utf-8") + "</script>", f.read_text("utf-8"))
        def styles(m):  # data-fonts names the letters that go inside too, for an app that paints with them
            font = lambda f: "url(" + (data(ROOT / "site" / "assets" / f[1], "font/woff2") if m[2] and f[1].startswith(tuple(m[2].split())) else "assets/" + f[1])
            return "<style>\n" + re.sub(r"url\(([\w-]+\.woff2)", font, css[m[1]]) + "</style>\n" + (picked if m[1] == "looks.css" else "")
        page = re.sub(r'<link rel="stylesheet" href="\.\./site/assets/([\w.-]+)"(?: data-fonts="([^"]+)")?>', styles, page)
        page = page.replace("</body>", f'<footer style="max-width:60rem;margin:2rem auto;padding:0 1rem;font-size:.9rem;color:var(--soft)">{SLOP.format(SITE).replace("<a ", '<a style="color:inherit" ')}</footer>\n</body>')
        save(OUT / f.name, with_csp(page))
        index.append([f.stem, "", re.search(r"<title>(.*?)</title>", f.read_text("utf-8"))[1], "Free tool that runs in your browser."])
    save(OUT / "assets" / "search.js", "window.INDEX=" + js_json(index))
    makers = json.loads((ROOT / "charts" / "makers.json").read_text("utf-8"))
    save(OUT / "assets" / "makers.js", "window.MAKERS=" + js_json(makers) + ";window.MANY=" + js_json(count))
    save(OUT / "assets" / "ads.js", "window.ADS=" + js_json([re.sub(r"<img [^>]*>", lambda m: light(m[0]), ad(*a)) for a in ads()]))
    save(OUT / "assets" / "quotes.js", "window.QUOTES=" + js_json(quotes()))
    save(OUT / ".nojekyll", "")
    urls = sorted(p.name for p in OUT.glob("*.html") if p.name not in ("404.html", "vault.html", "fellowship-offline.html"))
    save(OUT / "sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{SITE}{'' if u == 'index.html' else u}</loc></url>" for u in urls) + "</urlset>\n")
    print(len(urls), "pages,", len(index), "search entries")


if __name__ == "__main__":
    main()
