"""Somebody says they broke the vault first. Check it, then tell the world.

python vault_winner.py check "NAME" PROOF        asks for the five words, and says whether the proof is real
python vault_winner.py announce "NAME" DATE LINK  DATE like 2027-01-05, LINK is their claim or post

announce writes the breaking news for every page, a Lore story, a History row and an update. Then build, test and push.
Only announce a name when its owner said yes. This file does not hold the words, and never will.
"""
import datetime, getpass, hashlib, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).parent


def proof(words, name):
    """The same code as proofOf in site/assets/app.js."""
    x = hashlib.pbkdf2_hmac("sha256", words.encode(), ("first in the vault|" + name.strip().lower()).encode(), 200000, 6).hex().upper()
    return "-".join(re.findall("....", x))


def announce(root, name, date, link):
    news = root / "site" / "winner.json"
    if json.loads(news.read_text("utf-8")):
        raise SystemExit("There is a winner already. Only the first one counts.")
    if re.search(r"[\[\]()|<>*_`\\\n]", name) or not re.fullmatch(r"https://[^\s()<>|\"]+", link):
        raise SystemExit("Use a plain name and a https link.")
    day = datetime.date.fromisoformat(date)
    nice = f"{day.day} {day:%B %Y}"

    def put(file, old, new):
        text = (root / file).read_text("utf-8")
        if old not in text:
            raise SystemExit(f"Can't find the right place in {file}")
        return root / file, text.replace(old, new, 1)

    lore = (root / "LORE.md").read_text("utf-8").rstrip()
    history = (root / "HISTORY.md").read_text("utf-8").rstrip()
    todo = [
        (root / "LORE.md", lore + f"\n\n## The vault has been broken\n\nFor a long time nobody confirmed that there was a vault. Now somebody has been inside. On {nice} **{name}** solved the whole puzzle, [before anybody else]({link}). The duck on guard says it saw nothing. The Site says it let {name} win.\n\nHow it was done stays a secret, so you can still try it yourself.\n"),
        (root / "HISTORY.md", history + f"\n\n## The vault\n\n| When | What happened | Source |\n|---|---|---|\n| {day.day} {day:%b %Y} | **{name}** is the first to break the vault | [the claim]({link}) |\n"),
        put("CHANGELOG.md", "\n## ", f"\n## Breaking news, {nice}\n\n- **The vault has been broken!** {name} got in first. [The story](LORE.md#the-vault-has-been-broken).\n\n## "),
        (news, json.dumps({"name": name, "date": nice, "link": link}, ensure_ascii=False) + "\n"),
    ]
    for path, text in todo:
        path.write_text(text, "utf-8", newline="\n")
    print(f"Breaking news is ready: {name}, {nice}. Now run python tests/run.py and push.")


if __name__ == "__main__":
    if len(sys.argv) == 4 and sys.argv[1] == "check":
        words = " ".join(re.findall("[a-z]+", getpass.getpass("The five words: ").lower()))
        print("REAL. This person opened the vault." if proof(words, sys.argv[2]) == sys.argv[3].strip().upper() else "NOT REAL. Check the spelling of the name first.")
    elif len(sys.argv) == 5 and sys.argv[1] == "announce":
        announce(ROOT, *sys.argv[2:])
    else:
        print(__doc__)
