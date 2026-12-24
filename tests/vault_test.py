"""The first one into the vault: same proof in Python and in the browser, and the news lands in every place. Uses made-up words."""
import json, pathlib, re, shutil, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import vault_winner as v

app = (ROOT / "site/assets/app.js").read_text("utf-8")
bad = []


def check(name, ok):
    print(("PASS " if ok else "FAIL ") + name)
    if not ok:
        bad.append(name)


js = re.search(r"const proofOf = async.*?\n};\n", app, re.S)[0] + "proofOf('these are not the words', ' Ducky Zoë ').then(console.log)"
r = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8")
check("browser and Python make the same proof", r.stdout.strip() == v.proof("these are not the words", "ducky zoë"))
check("another name gives another proof", v.proof("these are not the words", "ducky") != r.stdout.strip())

with tempfile.TemporaryDirectory() as d:
    d = pathlib.Path(d)
    (d / "site").mkdir()
    for f in ("LORE.md", "HISTORY.md", "CHANGELOG.md"):
        shutil.copy(ROOT / f, d / f)
    (d / "site/winner.json").write_text("{}", "utf-8")
    v.announce(d, "Test Duck", "2027-01-05", "https://example.com/claim")
    texts = [(d / f).read_text("utf-8") for f in ("LORE.md", "HISTORY.md", "CHANGELOG.md")]
    check("Lore, History and Updates name the winner", all(t.count("Test Duck") for t in texts))
    check("the news file is filled", json.loads((d / "site/winner.json").read_text("utf-8"))["date"] == "5 January 2027")
    try:
        v.announce(d, "Second Duck", "2027-01-06", "https://example.com/claim"); check("only the first counts", False)
    except SystemExit:
        check("only the first counts", True)

# every borrowed idea in the slop machine has a maker, and every maker a place that exists
machine = app[app.index("const MAKER = {"):app.index("const pick = (a, not)")]
makers = {a.strip("'"): u for a, u in re.findall(r"('[^']+'|\b[A-Za-z]\w*): '([\w-]+\.html[^']*)'", machine)}
used = set(re.findall(r"\['[^']+', '([^']+)'\]", machine))
check("every borrowed idea has a link to its maker", used == set(makers))
for name, url in makers.items():
    page, _, anchor = url.partition("#")
    check(f"{name}: {url}", not anchor or f'id="{anchor}"' in (ROOT / "docs" / page).read_text("utf-8"))
raise SystemExit(1 if bad else 0)
