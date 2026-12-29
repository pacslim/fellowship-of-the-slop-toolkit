"""Tests the external link checker without calling the internet. From the main folder: python tests/extlink_test.py"""
import pathlib, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tests"))
import extlinkcheck

bad = 0


def check(name, wrong):
    global bad
    bad += bool(wrong)
    print(("FAIL " if wrong else "PASS ") + name + (f": {wrong}" if wrong else ""))


check("a normal answer is fine", extlinkcheck.classify(200, "") != "ok")
check("a missing page is broken", extlinkcheck.classify(404, "") != "dead")
check("a gone page is broken", extlinkcheck.classify(410, "") != "dead")
check("no answer is broken", extlinkcheck.classify(0, "URLError") != "dead")
check("a site that refuses robots is not called broken", extlinkcheck.classify(403, "") != "blocked")

with tempfile.TemporaryDirectory() as folder:
    root = pathlib.Path(folder)
    (root / "page.html").write_text('<a href="https://example.com/alive">ok</a><a href="https://example.com/missing">gone</a>', "utf-8")
    (root / "note.md").write_text("See [the tool](https://example.com/tool).\n", "utf-8")
    (root / "fellowship-offline.html").write_text('<a href="https://example.com/only-offline">skip</a>', "utf-8")
    (root / "audits").mkdir()
    (root / "audits" / "old.md").write_text("An old address: https://example.com/gone-later\n", "utf-8")
    found = extlinkcheck.collect(root)
    check("collects page and markdown links", sorted(found) != ["https://example.com/alive", "https://example.com/missing", "https://example.com/tool"])
    check("does not count the offline copy twice", "https://example.com/only-offline" in found)
    check("does not treat an audit report as a live link", "https://example.com/gone-later" in found)

    def fake(url):
        return (404, "") if url.endswith("missing") else (200, "")

    rows = extlinkcheck.check(sorted(found), asker=fake)
    dead = [url for url, status, error, kind in rows if kind == "dead"]
    check("reports the missing page", dead != ["https://example.com/missing"])

raise SystemExit(1 if bad else 0)
