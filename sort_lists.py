"""Puts the lists in the Markdown pages in order from A to Z, so nobody stands above anybody else.

A, An and The at the start don't count. build_site.py runs this by itself.
History stays in order of time, and the charts follow YouTube's numbers.
"""
import re
from pathlib import Path

ROOT = Path(__file__).parent
# page: the headings whose tables are sorted, or None for every table
TABLES = {"PROJECTS.md": None, "COLLABS.md": None, "TOOLS.md": None, "CHARACTERS.md": None, "IDEAS.md": None, "CREDITS.md": None, "WHO.md": None, "SURF.md": None, "QUOTES.md": None, "FELLOWZ.md": None, "GAMES.md": None,
          "GUIDES.md": ["Our own hashtags", "Wider hashtags", "Local text models", "Local images and video", "Local music", "Free online generation, no local GPU"], "LOCAL.md": ["Pick a runner"], "VOLUNTEER.md": ["Other good causes for a spare computer"], "RESEARCH.md": ["Everything else we found out"]}
BULLETS = {"IDEAS.md": ["Open: who wants to start?"]}
SECTIONS = ["LORE.md"]


def key(text):
    text = re.sub(r"\]\([^)]*\)", "", text.lstrip("|-# ").split("|")[0])
    text = re.sub(r"^[^\w]+", "", text).casefold().replace("*", "").strip()
    return re.sub(r"^(a|an|the) ", "", text)


def order(name, text):
    lines, head, i = text.split("\n"), "", 0
    while i < len(lines):
        if lines[i].startswith("#"):
            head = lines[i].lstrip("# ").strip()
        start = end = i
        if re.match(r"\|[ :|-]+\|\s*$", lines[i]) and name in TABLES and (TABLES[name] is None or head in TABLES[name]):
            start = end = i + 1
            while end < len(lines) and lines[end].startswith("|"):
                end += 1
        elif lines[i].startswith("- ") and head in BULLETS.get(name, []):
            while end < len(lines) and lines[end].startswith("- "):
                end += 1
        lines[start:end] = sorted(lines[start:end], key=key)
        i = max(i + 1, end)
    text = "\n".join(lines)
    if name in SECTIONS:
        # an old address, <a id="..."></a>, belongs to the title below it
        top, *parts = re.split(r'(?m)(?<!</a>\n\n)(?<!</a>\n)^(?=(?:<a id="[^"]+"></a>\n+)*## )', text)
        text = top + "\n\n".join(p.rstrip("\n") for p in sorted(parts, key=lambda p: key(re.search(r"(?m)^## .+", p)[0]))) + "\n"
    return text


def run(save=Path.write_bytes):
    for name in {*TABLES, *BULLETS, *SECTIONS}:
        raw = (ROOT / name).read_bytes().decode("utf-8")
        end = "\r\n" if "\r\n" in raw else "\n"
        new = order(name, raw.replace("\r\n", "\n")).replace("\n", end)
        if new != raw:
            save(ROOT / name, new.encode("utf-8"))
            print("sorted", name)


if __name__ == "__main__":
    run()
