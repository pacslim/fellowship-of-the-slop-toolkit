"""Builds the website in docs/ from the Markdown files. Run: python build_site.py"""
import html, json, pathlib, re, shutil

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "docs"
REPO = "https://github.com/pacslim/fellowship-of-the-slop-toolkit"
SITE = "https://pacslim.github.io/fellowship-of-the-slop-toolkit/"

# file, page, menu name, one-line description
PAGES = [
    ("TOOLS.md", "tools", "Tools", "Free and open tools for AI music, art, video and games."),
    ("WHICH_TOOL.md", "which-tool", "Which tool?", "Which free AI tool to pick for which job."),
    ("PROMPTS.md", "prompts", "Prompts", "Prompts and techniques you can copy, with notes on what was tested."),
    ("GUIDES.md", "guides", "Guides", "Short guides on characters, music, video, promotion and AI teamwork."),
    ("PROJECTS.md", "projects", "Projects", "Radio, TV, games, music and challenges by makers around the Fellowship."),
    ("LORE.md", "lore", "Lore", "The stories the Fellowship tells in public."),
    ("CHARACTERS.md", "characters", "Characters", "Characters you may use, and who made the others."),
    ("HISTORY.md", "history", "History", "How the Fellowship of the Slop began, with a source for every step."),
    ("IDEAS.md", "ideas", "Ideas", "What makers would like to build next."),
    ("CREDITS.md", "credits", "Credits", "Who made what, and where the information comes from."),
    ("CONTRIBUTING.md", "contributing", "Join in", "Add, correct or remove something."),
    ("MAINTAINING.md", "maintaining", "Keep it running", "How to run, change or continue this site yourself."),
]
NAMES = {md: page + ".html" for md, page, *_ in PAGES} | {"README.md": "index.html"}
MENU = ["tools", "prompts", "guides", "projects", "charts", "lore", "characters", "history"]
PLAYLIST = "https://www.youtube.com/playlist?list=PLZc0aQXOYoTE"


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


def inline(text):
    keep = []
    def stash(s):
        keep.append(s)
        return f"\0{len(keep) - 1}\0"
    text = re.sub(r"`([^`]+)`", lambda m: stash(f"<code>{html.escape(m[1])}</code>"), text)
    text = html.escape(text, quote=False)
    text = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", lambda m: stash(f'<img src="{m[2]}" alt="{html.escape(m[1])}" loading="lazy">'), text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: stash(f'<a href="{html.escape(link(m[2]))}">') + m[1] + "</a>", text)
    text = re.sub(r"(?<![\"=>])(https?://[^\s<]+)", lambda m: stash(f'<a href="{m[1]}">{m[1]}</a>'), text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*([^*]+)\*(?!\w)", r"<em>\1</em>", text)
    while "\0" in text:
        text = re.sub(r"\0(\d+)\0", lambda m: keep[int(m[1])], text)
    return text


def plain(text):
    return html.unescape(re.sub(r"<[^>]+>", "", inline(text)))


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def render(md, page, index):
    md = re.sub(r"<!--.*?-->\n?", "", md, flags=re.S)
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
        elif s.startswith("|"):
            j = i
            while j < len(lines) and lines[j].startswith("|"):
                j += 1
            head = cells(s)
            out.append("<div class='table'><table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>")
            for row in lines[i + 2:j]:
                cs = cells(row)
                out.append("<tr>" + "".join(f'<td data-label="{html.escape(plain(h))}">{inline(c)}</td>' for h, c in zip(head, cs)) + "</tr>")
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
            out.append(f"<p>{inline(para)}</p>")
            if not para.startswith("!"):
                index.append([page, here[1], here[0], plain(para)])
            i = j
        else:
            i += 1
    return "\n".join(out)


def frame(page, title, desc, body, extra=""):
    names = {p: n for _, p, n, _ in PAGES} | {"charts": "Charts"}
    menu = "".join(f'<a href="{p}.html"{" aria-current=page" if p == page else ""}>{names[p]}</a>' for p in MENU)
    foot = "".join(f'<a href="{p}.html">{n}</a>' for _, p, n, _ in PAGES if p not in MENU)
    url = SITE + ("" if page == "index" else page + ".html")
    t = (ROOT / "site" / "frame.html").read_text("utf-8")
    for k, v in dict(TITLE=html.escape(title), DESC=html.escape(desc), URL=url, SITE=SITE, MENU=menu, FOOT=foot, REPO=REPO, PAGE=page, EXTRA=extra, BODY=body).items():
        t = t.replace("{{" + k + "}}", v)
    (OUT / f"{page}.html").write_text(t, "utf-8", newline="\n")


def main():
    index = []
    OUT.mkdir(exist_ok=True)
    for d in ("assets", "images"):
        (OUT / d).mkdir(exist_ok=True)
    for f in (ROOT / "site" / "assets").iterdir():
        shutil.copy2(f, OUT / "assets" / f.name)
    for f in (ROOT / "images").iterdir():
        shutil.copy2(f, OUT / "images" / f.name)
    for md, page, name, desc in PAGES:
        body = render((ROOT / md).read_text("utf-8"), page, index)
        edit = f'<p class="edit"><a href="{REPO}/blob/main/{md}">See this page on GitHub</a></p>'
        frame(page, name + " · Fellowship of the Slop", desc, f'<article class="doc">{body}{edit}</article>')
    for f in sorted((ROOT / "site").glob("page-*.html"), key=lambda f: f.name):
        page = f.stem[5:]
        first, body = f.read_text("utf-8").split("\n", 1)
        title, desc = first.strip("<!-> ").split(" | ")
        body = body.replace("{{VAULT}}", (ROOT / "site" / "vault.json").read_text("utf-8").strip()).replace("{{PLAYLIST}}", PLAYLIST)
        if page not in ("vault", "404"):
            index.append([page, "", title.split(" · ")[0], desc])
        frame(page, title, desc, body)
    for f in sorted((ROOT / "tools").glob("*.html"), key=lambda f: f.name):
        shutil.copy2(f, OUT / f.name)
        index.append([f.stem, "", re.search(r"<title>(.*?)</title>", f.read_text("utf-8"))[1], "Free tool that runs in your browser."])
    (OUT / "assets" / "search.js").write_text("window.INDEX=" + json.dumps(index, ensure_ascii=False, separators=(",", ":")), "utf-8", newline="\n")
    makers = json.loads((ROOT / "charts" / "makers.json").read_text("utf-8"))
    (OUT / "assets" / "makers.js").write_text("window.MAKERS=" + json.dumps(makers, ensure_ascii=False, separators=(",", ":")), "utf-8", newline="\n")
    (OUT / ".nojekyll").write_text("")
    urls = sorted(p.name for p in OUT.glob("*.html") if p.name not in ("404.html", "vault.html", "fellowship-offline.html"))
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{SITE}{'' if u == 'index.html' else u}</loc></url>" for u in urls) + "</urlset>\n", "utf-8", newline="\n")
    print(len(urls), "pages,", len(index), "search entries")


if __name__ == "__main__":
    main()
