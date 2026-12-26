"""The mind of the talking Site. dataset/memory.md goes in, and out come:

docs/assets/memory.js             for the chat (site/assets/talk.js, tools/talking_site.html)
docs/ai/the-site.json             a character card with a lorebook, for SillyTavern and other chat apps
dataset/slopperbot-chat.jsonl     every question with its answer, for post-training
dataset/slopperbot-text.jsonl     the same facts as short texts
dataset/README.md                 what is in there. dataset/dataset-metadata.json tells it to Kaggle

build_site.py runs this file, because the memory also knows who is on which page and what is new.
"""
import json, re
from build_site import OUT, PAGES, ROOT, SITE, cells, js_json, link, plain, rows, save

DATA = ROOT / "dataset"
CREDIT = re.compile(r"\[@(\w+)\]\(https://x\.com/[^)]*\)")
NAMES = {page: name for _, page, name, _ in PAGES} | {"index": "Home", "membership-card": "Membership card", "sloppad": "Tha SlopPad", "submit": "Submit your slop", "charts": "Charts",
                                                       "slop_punkz": "slopPunkz maker", "card_maker": "The card maker", "talking_site": "The talking Site", "tavern_card_maker": "Tavern Card Maker", "platform_converter": "Platform Converter"}


def read(numbers):
    """memory.md in parts, and its lorebook as a list of topics."""
    text = (DATA / "memory.md").read_text("utf-8")
    for name, n in numbers.items():
        text = text.replace("`{" + name + "}`", "").replace("{" + name + "}", f"{n:,}")
    parts = {name: words.strip() for name, words in re.findall(r"^# ([^\n]+)\n(.*?)(?=^# |\Z)", text, re.M | re.S)}
    topics = []
    for block in re.split(r"^## ", parts.pop("Lorebook"), flags=re.M)[1:]:
        title, *lines = [line for line in block.split("\n") if line]
        topic = {"title": title, "link": "", "by": "", "keys": [], "live": False, "talk": [], "says": []}
        for line in lines:
            kind, words = line.split(": ", 1)
            if kind == "Q":
                topic["talk"].append({"ask": [q.strip() for q in words.split("|")]})
            elif kind == "A":
                words, _, to = words.partition(" => ")
                topic["talk"][-1] |= {"answer": words, "link": to or topic["link"]}
            elif kind == "S":
                topic["says"].append(words)
            else:
                assert kind in topic, f"{title}: what is {kind}?"
                topic[kind] = [k.strip() for k in words.split(",")] if kind == "keys" else words == "yes" if kind == "live" else words
        assert all("answer" in t for t in topic["talk"]), f"{title}: a question without an answer"
        topics.append(topic)
    return parts, topics


def tables(name):
    """Every row of every table on a page: the heading above it, and the cells by the name of their column."""
    here, head = "", None
    for line in (ROOT / name).read_text("utf-8").split("\n"):
        if m := re.match(r"#+ (.+)", line):
            here = m[1]
        if not line.startswith("|"):
            head = None
        elif not head:
            head = cells(line)
        elif not re.match(r"\|[ :|-]+\|\s*$", line):
            yield here, dict(zip(head, cells(line)))


def makers(cell):
    """The people in a table cell: 'Music by Pixi, [@Pixi_Punk](…), video by Nisha, [@nishaaiceo](…)'. Gives (names, handle)."""
    at = 0
    for m in CREDIT.finditer(cell):
        words = re.sub(r"[\s,]+(?:by)?[\s,]*$", "", plain(cell[at:m.start()]))
        words = re.sub(r"^(?:[\s,()]|(?:and|with|by|as|music|video|idea|shared|made)\b)+", "", words, flags=re.I)
        yield [n for n in re.split(r" aka |, also known as ", words) if n], m[1]
        at = m.end()


def people():
    """Everybody whose work is on the site, with the place where it stands: [name, other names, [[title, link], …], what they do]."""
    names, works, loose = {}, {}, []

    def add(handle, title, to):
        mine = works.setdefault(handle.lower(), [])
        if title and [title, to] not in mine and title not in [t for t, _ in mine]:
            mine.append([title, to])

    for file in ("PROJECTS.md", "COLLABS.md", "CHARACTERS.md"):
        for here, row in tables(file):
            first, *rest = row
            if here in ("Free to use", "Virtual singers with fan rules") or here.startswith("Free to remix"):
                continue  # our own characters have topics of their own, and Miku isn't a fellow
            to = link(file) + "#" + re.sub(r"[^\w\- ]", "", here.lower()).replace(" ", "-")
            title = re.search(r"\[(.+?)\]\(", row[first].replace("**", ""))
            title = plain(title[1] if title else row[first])
            who = row.get("By") or row.get("Who") or row.get("Started by") or (row.get("Maker") if first != "Maker" else row[first]) or row[first].partition("), by ")[2].replace("**", "")
            if first == "Maker":
                title = "an open invitation to work together"
            found = list(makers(who))
            for called, handle in found:
                names.setdefault(handle.lower(), {handle: 0})
                for n in called:
                    names[handle.lower()][n] = names[handle.lower()].get(n, 0) + 1
                add(handle, title if title.lower() not in {n.lower() for n in names[handle.lower()]} else "", to)
            loose.append((CREDIT.sub("", who), title, to))
    for who, _, where in rows("QUOTES.md"):
        if (m := re.search(r"x\.com/(\w+)/status", where)) and (m[1].lower() in names or m[1] not in ("RecognizesReal", "DavidB65036", "PostHuman_Swarm", "PandoraParallel")):
            called = plain(who).split(",")[0]
            if m[1].lower() not in ("recognizesreal", "davidb65036", "posthuman_swarm") and not called.startswith(("Nixed", "The herring")):
                names.setdefault(m[1].lower(), {m[1]: 0})[called] = names.get(m[1].lower(), {}).get(called, 0) + 1
                add(m[1], "a line on the wall with quotes", "quotes.html#fellowz")
    # a name without an address belongs to the one who has it elsewhere
    known = {n.lower(): h for h, all_names in names.items() for n in all_names if len(n) > 3}
    for words, title, to in loose:
        for n, h in known.items():
            if re.search(rf"(?<!\w){re.escape(n)}(?!\w)", plain(words).lower()):
                add(h, title, to)
    makes = {}  # what everybody does, from the page with all fellowz. The name there is the best one
    for _, row in tables("FELLOWZ.md"):
        for called, handle in makers(row["Who"]):
            makes[handle.lower()] = plain(row["What they do"])
            for n in called:
                names.setdefault(handle.lower(), {handle: 0})[n] = 99 - called.index(n)
    out = []
    for h, all_names in names.items():
        if h in ("recognizesreal", "posthuman_swarm") or not (works.get(h) or h in makes):
            continue  # Milscap and the founder have topics of their own
        best, *others = sorted(all_names, key=lambda n: (-all_names[n], n))
        out.append([best, others, works.get(h, []), makes.get(h, "")])
    return sorted(out, key=lambda p: re.sub(r"^the ", "", p[0].lower()))


def news():
    """The newest day in CHANGELOG.md, and its headlines."""
    day, text = re.search(r"\n## ([^\n]+)\n(.*?)(?=\n## )", (ROOT / "CHANGELOG.md").read_text("utf-8"), re.S).groups()
    return [day, [re.sub(r"[.:]$", "", plain(h)) for h in re.findall(r"^- \*\*(.+?)\*\*", text, re.M)]]


def label(to, index):
    """What a link opens, in words: 'Lore: The Duck Lab, by Ow Kewl'."""
    file, _, anchor = to.partition("#")
    page = file.removesuffix(".html")
    head = next((title for p, a, title, _ in index if (p, a) == (page, anchor) and anchor), "")
    return NAMES.get(page, file) + (f": {head}" if head else "")


def card(parts, topics):
    """The Site as a character card, version 2. The lorebook has one entry per topic."""
    name = lambda words: words.replace("the Visitor", "{{user}}").replace("The Visitor", "{{user}}")
    first = [line[2:] for line in parts["First words"].split("\n")]
    small = [t for topic in topics if topic["live"] for t in topic["talk"]]
    book = [{"keys": t["keys"], "content": f"{t['title']}: " + " ".join(a["answer"] for a in t["talk"]), "extensions": {}, "enabled": True, "insertion_order": 100, "name": t["title"], "comment": f"By {t['by']}. {SITE}{t['link']}"}
            for t in topics if not t["live"]]
    return {"spec": "chara_card_v2", "spec_version": "2.0", "data": {
        "name": "The Site", "description": parts["Personality"], "personality": "vain, witty, theatrical, sloppy, kind when it matters",
        "scenario": "{{user}} found the crown in the menu of a website. The website speaks.", "first_mes": first[0], "alternate_greetings": first[1:],
        "mes_example": "\n".join(f"<START>\n{{{{user}}}}: {t['ask'][0]}\n{{{{char}}}}: {t['answer']}" for t in small[2:9]),
        "creator_notes": f"The website of the Fellowship of the Slop, as a character. Speak to the real one: {SITE}shameless.html#speak-to-me. Satire: the website pretends to be alive. The stories in the lorebook belong to the makers named there. CC BY 4.0, credit Milscap, WSFM.",
        "system_prompt": "", "post_history_instructions": name(parts["Rulebook"]).replace("The Site", "{{char}}").replace("the Site's", "{{char}}'s").replace("the Site", "{{char}}"),
        "tags": ["website", "satire", "comedy", "tacos", "lore"], "creator": "Milscap and Claude the Scribe (WSFM)", "character_version": "1.0", "extensions": {},
        "character_book": {"name": "What the Site remembers", "extensions": {}, "entries": book}}}


def readme(topics, lines, day):
    answers = sum(len(t["talk"]) for t in topics)
    shown = next(l for l in lines if l["topic"] == "The Great Muffin War")
    shown = "[\n" + ",\n".join("    " + json.dumps(m, ensure_ascii=False) for m in shown["messages"]) + "\n  ]", {k: shown[k] for k in ("id", "topic", "source", "credit")}
    return f"""# Slopperbot: lore of the Fellowship of the Slop

A small dataset that teaches a language model to talk like [the Site](https://pacslim.github.io/fellowship-of-the-slop-toolkit/shameless.html#speak-to-me): a website with a crown, a weakness for tacos and a very high opinion of itself. It's full of lore, and every line is short.

The [Fellowship of the Slop](https://pacslim.github.io/fellowship-of-the-slop-toolkit/) is a community on X of people who make music, art, films and games with AI.

| File | What is in it |
|---|---|
| `slopperbot-chat.jsonl` | {len(lines)} short chats: a system line, a question and an answer. Made for post-training (supervised fine-tuning) |
| `slopperbot-text.jsonl` | {len(topics)} short texts, one for each topic, with the same facts. A little extra for pretraining |
| `memory.md` | The source, readable for humans. The other files are made from it, and so is the chat on the website |

There are {answers} different answers about {len(topics)} topics, from the Great Muffin War to the house rules. Most answers can be reached by several ways of asking. The facts are from {day}.

## One line

```json
{{
  "messages": {shown[0]},
  {json.dumps(shown[1], ensure_ascii=False, indent=2)[4:-2]}
}}
```

`id` is the same for every way to ask the same thing. `source` is the page with the whole story, and `credit` is whose story it is.

## How to use it

- The column `messages` is the usual chat format, so tools like [TRL](https://huggingface.co/docs/trl/main/en/dataset_formats) read it as it is.
- Split it by `id`, and not by line. Otherwise the same answer stands in your training set and in your test.
- It's small on purpose: enough for a voice and some facts on top of a model that can already chat, for example with LoRA. Mix it with ordinary conversations, or your model will talk about tacos only. You have been warned.
- Facts change. For fresh ones, let your model read the [website](https://pacslim.github.io/fellowship-of-the-slop-toolkit/llms.txt) as well.

## Good to know

- **It's satire.** The Site isn't alive and isn't superior. What it tells about people, dates and works is real, public, and linked in `source`.
- **Everything is written by us:** Claude the Scribe, an AI, wrote the answers, with ideas from Milscap and Dawnix. Nothing comes from private chats, and nothing from what visitors type into the website.
- **The licence** for our words is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit: *Milscap, WSFM*, with a link to the toolkit. The characters, stories and names belong to the makers in `credit`. Name them, and ask them before you build something on their world.
- **Are you in here and don't want to be?** [Say so](https://pacslim.github.io/fellowship-of-the-slop-toolkit/contributing.html), and you're out. No reason needed.
"""


def main(numbers, index):
    parts, topics = read(numbers)
    day, heads = news()
    links = sorted({t["link"] for topic in topics for t in topic["talk"]} | {topic["link"] for topic in topics})
    memory = {
        "who": parts["Personality"], "rules": parts["Rulebook"], "first": [line[2:] for line in parts["First words"].split("\n")],
        "topics": [[t["title"], int(t["live"]), t["keys"], [[a["ask"], a["answer"], a["link"]] for a in t["talk"]]] for t in topics],
        "says": [s for t in topics for s in t["says"]], "links": {to: label(to, index) for to in links}, "people": people(), "news": [day, heads]}
    save(OUT / "assets" / "memory.js", "window.MEMORY=" + js_json(memory) + ";if(typeof module!=='undefined')module.exports=window.MEMORY\n")
    (OUT / "ai").mkdir(exist_ok=True)
    save(OUT / "ai" / "the-site.json", json.dumps(card(parts, topics), ensure_ascii=False, indent=1) + "\n")

    name = lambda title: re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    lines = [{"messages": [{"role": "system", "content": parts["System prompt"]}, {"role": "user", "content": q}, {"role": "assistant", "content": a["answer"]}],
              "id": f"{name(t['title'])}-{n}", "topic": t["title"], "source": SITE + a["link"], "credit": t["by"]} for t in topics for n, a in enumerate(t["talk"], 1) for q in a["ask"]]
    texts = [{"text": f"{t['title']}\n\n" + " ".join(a["answer"] for a in t["talk"]), "topic": t["title"], "source": SITE + t["link"], "credit": t["by"]} for t in topics]
    jsonl = lambda items: "".join(json.dumps(i, ensure_ascii=False) + "\n" for i in items)
    save(DATA / "slopperbot-chat.jsonl", jsonl(lines))
    save(DATA / "slopperbot-text.jsonl", jsonl(texts))
    about = readme(topics, lines, day)
    save(DATA / "README.md", about)
    save(DATA / "dataset-metadata.json", json.dumps({
        "title": "Slopperbot: Fellowship of the Slop lore", "subtitle": "Short lore questions and answers, in the voice of a very vain website",
        "id": "YOUR-KAGGLE-NAME/slopperbot-fellowship-of-the-slop-lore", "licenses": [{"name": "CC-BY-4.0"}], "keywords": ["nlp", "text", "question answering", "conversation"],
        "description": about.split("\n", 2)[2],
        "resources": [{"path": "slopperbot-chat.jsonl", "description": "Questions and answers as chats, for post-training"}, {"path": "slopperbot-text.jsonl", "description": "The same facts as short texts"}, {"path": "memory.md", "description": "The source of both, readable for humans"}],
    }, ensure_ascii=False, indent=2) + "\n")
    print(len(topics), "topics,", sum(len(t["talk"]) for t in topics), "answers,", len(lines), "chat lines and", len(memory["people"]), "makers in the memory")
