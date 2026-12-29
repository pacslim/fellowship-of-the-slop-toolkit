"""Packs the media kit: docs/fots-media-kit.zip, with every logo and picture from MEDIA_KIT.md, its texts and who made what. build_site.py runs it."""
import io, pathlib, re, textwrap, zipfile
from build_site import OUT, ROOT, SITE, cells, link, plain, save, shots

NAME = "fots-media-kit.zip"


def flat(text, ours=False):
    """Markdown as plain words, with the web addresses behind them. ours: addresses on our own site too.
    A number that counts itself is rounded here, or the zip would be a new one after every little change."""
    text = re.sub(r"<!--n:\w+-->([\d,]+)", lambda m: "{}+".format((n := int(m[1].replace(",", ""))) - n % (50 if n > 99 else 10)), text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: f"{m[1]} ({m[2] if ':' in m[2] else SITE + link(m[2])})" if ours or ":" in m[2] else m[1], text)
    return plain(re.sub(r"<sub>(.*?)</sub>", r"Said by \1.", text.replace("***", "")))


def table(md, heading):
    part = re.search(rf"^## {re.escape(heading)}\n(.*?)(?=^## )", md, re.M | re.S)[1]
    return [cells(l) for l in part.split("\n") if l.startswith("|")][2:]


def main():
    md = (ROOT / "MEDIA_KIT.md").read_text("utf-8")
    known = (ROOT / "QUOTES.md").read_text("utf-8")
    for who, words, _ in table(md, "Quotes"):
        assert words in known, f"MEDIA_KIT.md: this quote isn't in QUOTES.md any more, so take it out here too: {words}"
    wrap = lambda text, tab="": "\n".join(textwrap.fill(l, 96, initial_indent=tab, subsequent_indent=tab, break_long_words=False, break_on_hyphens=False) for l in text.split("\n"))
    files, made = {}, []
    for pic, alt, name, words, by in shots(table(md, "Logos & pictures")):
        path = ("logos/" if pic.startswith("images/logo-") else "pictures/") + pathlib.Path(pic).name
        files[path] = (ROOT / pic).read_bytes()
        made.append(f"{path}\n" + wrap(f"{name}: {flat(words)}", "  ") + "\n" + wrap(f"Made by {flat(by)}", "  "))
    files["logos/logo-icon.svg"] = (OUT / "assets" / "icon.svg").read_bytes()
    facts = lambda heading: "\n\n".join(wrap(flat(a)) + "\n" + wrap(flat(b), "  ") + "\n" + wrap("Source: " + flat(c, True), "  ") for a, b, c in table(md, heading))
    texts = re.findall(r"^(One line|Short|Long|Nederlands|Deutsch|Français|Español):\n\n```text\n(.*?)\n```", md, re.M | re.S)
    part = lambda title, body: f"{title.upper()}\n{'=' * len(title)}\n\n{body}\n"
    files["README.txt"] = "\n\n".join([
        "FELLOWSHIP OF THE SLOP: MEDIA KIT\n",
        wrap(f"The newest version, with films, quotes and who to ask: {SITE}media-kit.html\nThe pictures are free to use when you write about the Fellowship, with the maker's name next to them. Our own texts are CC BY 4.0: free to use and to change, with credit to Milscap, WSFM. This website was started by Milscap, and made by the Fellowship of the Slop. This toolkit is unofficial. It does not speak for the Fellowship.\nThere is no official logo of the Fellowship. The letters and the drip belong to its website."),
        part("Texts to copy", "\n\n".join(f"{name}\n\n{wrap(text)}" for name, text in texts)),
        part("The facts, with proof", facts("The facts, with proof")),
        part("Key dates, with proof (UTC)", facts("Key dates, with proof")),
        part("Who made which picture", "\n\n".join(made))]).encode("utf-8")
    pack = io.BytesIO()
    with zipfile.ZipFile(pack, "w", zipfile.ZIP_STORED) as z:  # stored, with one fixed date: the same files always give the same zip, on every computer
        for path in sorted(files, key=lambda p: ("/" in p, p)):
            info = zipfile.ZipInfo("fots-media-kit/" + path, (2026, 12, 15, 22, 43, 0))
            info.create_system, info.external_attr = 3, 0o644 << 16
            z.writestr(info, files[path])
    save(OUT / NAME, pack.getvalue())
    print(NAME, len(files), "files,", round(len(pack.getvalue()) / 1e6, 1), "MB")


if __name__ == "__main__":
    main()
