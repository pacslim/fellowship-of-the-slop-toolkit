"""Checks the built site for trackers, secrets, CSP, and unsafe new-tab links. Run from the main folder after a build."""
import pathlib, re
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
TRACKERS = re.compile(r"googletagmanager|google-analytics|gtag\(|plausible\.io|hotjar|segment\.com|facebook\.net|doubleclick|scorecardresearch", re.I)
SECRETS = re.compile(r"\b(?:AIza[\w-]{30,}|gh[pousr]_\w{30,}|sk-[\w-]{20,}|xox[bap]-\w+|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY)")
bad = []


def check(name, wrong):
    # print the check name only: a failed secret scan must not echo the match
    print(("FAIL " if wrong else "PASS ") + name)
    if wrong:
        bad.append(name)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.blank = []
        self.csp = ""
        self.base = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script" and a.get("src"):
            self.scripts.append(a["src"])
        if tag == "a" and a.get("target") == "_blank":
            self.blank.append(a)
        if tag == "meta" and a.get("http-equiv", "").lower() == "content-security-policy":
            self.csp = a.get("content", "")
        if tag == "base":
            self.base = a.get("href", "")


pages = sorted(DOCS.glob("*.html"))
missing_csp, third, blank, track, secret = [], [], [], [], []
for path in pages:
    text = path.read_text("utf-8", errors="replace")
    page = Page()
    page.feed(text)
    if "script-src 'self'" not in page.csp or "'unsafe-inline'" in page.csp.split("style-src")[0]:
        missing_csp.append(path.name)
    for src in page.scripts:
        if src.startswith(("http://", "https://", "//")):
            third.append(f"{path.name}: {src}")
    for a in page.blank:
        rel = set((a.get("rel") or "").split())
        if "noopener" not in rel and "noreferrer" not in rel:
            blank.append(f"{path.name}: {a.get('href', '')[:80]}")
    if TRACKERS.search(text):
        track.append(path.name)
    if SECRETS.search(text):
        secret.append(path.name)

lost = DOCS / "404.html"
lost_html = lost.read_text("utf-8")
check("every page has a CSP that does not allow inline scripts", missing_csp)
check("no page loads a script from another site", third)
check("every new-tab link keeps the opener closed", blank)
check("no tracker script is on the site", track)
check("no key or private token is in a built page", secret)
check("the lost page points its files at the site root", not ("fellowship-of-the-slop-toolkit" in lost_html and 'createElement("base")' in lost_html and 'src="images/deck-eaten.jpg"' in lost_html))

# workflows: charts may write the data branch, the site rebuild may write main, nothing else gets a token with write by default
for wf in sorted((ROOT / ".github" / "workflows").glob("*.yml")):
    text = wf.read_text("utf-8")
    check(f"{wf.name} names its permissions", "permissions:" not in text)

print("ALL PASS" if not bad else "SOME CHECKS FAILED")
raise SystemExit(0 if not bad else 1)
