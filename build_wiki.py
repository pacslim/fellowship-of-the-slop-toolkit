"""Copies the Markdown files into a checkout of the wiki. Run: python build_wiki.py ../wiki"""
import pathlib, re, sys
from build_site import PAGES, REPO, SITE, number_notes

ROOT, OUT = pathlib.Path(__file__).parent, pathlib.Path(sys.argv[1])
TITLES = {"JOIN.md": "Join-in", "FELLOWZ.md": "The-fellowz", "TOOLS.md": "Tools", "WHICH_TOOL.md": "Which-tool", "PROMPTS.md": "Prompts", "GUIDES.md": "Guides", "LOCAL.md": "Local-models", "PROJECTS.md": "Projects", "COLLABS.md": "Collabs", "SURF.md": "Kewl-linkz", "LORE.md": "Lore",
          "CHARACTERS.md": "Characters", "HISTORY.md": "History", "RESEARCH.md": "Research", "QUOTES.md": "Quotes", "WHO.md": "Who-the-F-made-this", "CHANGELOG.md": "Updates", "IDEAS.md": "Ideas", "CREDITS.md": "Credits", "STV.md": "STV-in-wordz", "ACCESS.md": "Easy-access", "CONTRIBUTING.md": "Add-or-fix", "VOLUNTEER.md": "How-to-help", "MAINTAINING.md": "Keep-it-running", "SHAMELESS.md": "Shameless-self-promotion", "CODE_OF_CONDUCT.md": "House-rules", "README.md": "Home"}
for md, *_ in PAGES:  # a new page needs no line here
    TITLES.setdefault(md, md[:-3].capitalize().replace("_", "-"))
MOVED = {"Cool-links": "Kewl-linkz"}  # old name: new name, so that old links still lead somewhere


def convert(text):
    text, notes = number_notes(text)  # a wiki has no footnotes of its own
    text = re.sub(r"\[\^(\*|\d+)\]", lambda m: "<sup>" + m[1].replace("*", "\\*") + "</sup>", text)
    if notes:
        text = text.rstrip() + "\n\n---\n\n" + "\n\n".join("<sup>" + mark.replace("*", "\\*") + "</sup> " + words for mark, words in notes) + "\n"
    text = re.sub(r"\]\(([A-Z_]+\.md)", lambda m: "](" + (REPO + "/wiki/" + TITLES[m[1]] if m[1] in TITLES else REPO + "/blob/main/" + m[1]), text)
    text = re.sub(r"\]\(images\)", f"]({REPO}/tree/main/images)", text)
    return re.sub(r'(\]\(|src=")images/', r"\1https://raw.githubusercontent.com/pacslim/fellowship-of-the-slop-toolkit/main/images/", text)


def write(name, text):
    (OUT / f"{name}.md").write_text(text, "utf-8", newline="\n")


for md, name in TITLES.items():
    text = convert((ROOT / md).read_text("utf-8"))
    write(name, re.sub(r"\A# .*\n+", "", text))
write("_Sidebar", f"**[Home]({REPO}/wiki)**\n\n" + "\n".join(f"- [{TITLES[md].replace('-', ' ')}]({REPO}/wiki/{TITLES[md]})" for md, *_ in PAGES) + f"\n\n**[Website]({SITE})**\n\n[Submit something]({REPO}/issues/new/choose)\n")
write("_Footer", f"These pages are made from the files in [the repository]({REPO}). Change something there and the wiki follows.\n")
for old, new in MOVED.items():
    write(old, f"This page has a new name: [{new.replace('-', ' ')}]({REPO}/wiki/{new}).\n")
print(len(TITLES) + 2 + len(MOVED), "wiki files")
