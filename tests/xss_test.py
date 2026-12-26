"""Checks the Markdown escaping, the link rules, the JSON embedding and the CSP helper in build_site.py."""
import base64, hashlib, importlib.util, pathlib, sys
from html.parser import HTMLParser

path = pathlib.Path(__file__).resolve().parent.parent / "build_site.py"
sys.path.insert(0, str(path.parent))
spec = importlib.util.spec_from_file_location("build_site", path)
bs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bs)


class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.found = []

    def handle_starttag(self, tag, attrs):
        self.found.append((tag, dict(attrs)))


def tags(fragment):
    parser = Tags()
    parser.feed(fragment)
    return parser.found


results = []


def check(name, ok, detail=""):
    results.append(ok)
    print(("PASS " if ok else "FAIL ") + name + ("" if ok else " :: " + detail))


# 1. A picture address cannot add its own attributes (the quote is escaped).
found = tags(bs.inline('![x](a" onerror="location=\'//evil.test\')'))
img = [attrs for t, attrs in found if t == "img"]
check("picture: no onerror attribute", len(img) == 1 and set(img[0]) <= {"src", "alt", "loading"}, str(found))

# A quote gets its own look, and nothing else inside it becomes code.
found = bs.inline('***"a <b>c</b>"*** <sub>Ann <img src=x></sub>')
check("quote: slanted words, small name, no code", [t for t, _ in tags(found)] == ["q", "cite"], found)

found = bs.box({"id": "x", "kind": "fellow", "name": '"><img src=x onerror=1>', "what": "<b>", "tag": "<script>", "to": '" onclick="1', "face": "", "lines": [["<i>", "<u>", "<svg>", '"><a onclick=1>']]})
check("talk box: names and words never become code", [t for t, a in tags(found) if any(k.startswith("on") for k in a) or t in ("b", "i", "u", "svg", "script", "img")] == [], found)

# 2. A link with javascript: is replaced by #.
found = tags(bs.inline("[click](javascript:alert(1))"))
check("javascript link becomes #", any(t == "a" and a.get("href") == "#" for t, a in found), str(found))

# 3. Other schemes are refused too, including with case and control characters.
for md in ["[x](JAVASCRIPT:alert(1))", "[x](java\tscript:alert(1))", "[x](data:text/html;base64,PHNjcmlwdD4=)", "[x](vbscript:msgbox)"]:
    found = tags(bs.inline(md))
    check("refused scheme: " + md.replace("\t", "\\t"), any(t == "a" and a.get("href") == "#" for t, a in found), str(found))

# 4. An autolink cannot add an attribute either.
found = tags(bs.inline("see https://a.test/\"/onmouseover=\"location='//evil.test'"))
check("autolink: no event attribute", all(not k.startswith("on") for t, a in found for k in a), str(found))

# 5. Normal links with & keep their address exactly.
found = tags(bs.inline("[q](https://a.test/?a=1&b=2)"))
check("link with & keeps its address", any(t == "a" and a.get("href") == "https://a.test/?a=1&b=2" for t, a in found), str(found))

# 6. Normal pictures keep their address and alt text.
found = tags(bs.inline('![Alt "q"](images/x.jpg)'))
check("normal picture", any(t == "img" and a.get("src") == "images/x.jpg" and a.get("alt") == 'Alt "q"' for t, a in found), str(found))

# 7. Raw HTML in Markdown stays text.
found = tags(bs.inline("<script>alert(1)</script> and <img src=x onerror=alert(1)>"))
check("raw HTML is text", not any(t in ("script", "img") for t, a in found), str(found))

# 8. JSON for a script tag cannot close the tag.
blob = bs.js_json({"name": "</script><script>alert(1)</script>", "amp": "a&b"})
check("js_json: no tag characters", "<" not in blob and ">" not in blob and "&" not in blob, blob)

# 9. The CSP lists the hash of each inline script and nothing else inline.
page = "<html><head><title>t</title><script>1</script></head><body></body></html>"
out = bs.with_csp(page)
expected = "'sha256-" + base64.b64encode(hashlib.sha256(b"1").digest()).decode() + "'"
check("csp lists the inline script hash", expected in out and "<meta http-equiv=\"Content-Security-Policy\"" in out, out[:300])
check("csp has no unsafe-inline for scripts", "script-src 'self' " in out and "'unsafe-inline'" not in out.split("style-src")[0], out[:400])

print("ALL PASS" if all(results) else "SOME CHECKS FAILED")
raise SystemExit(0 if all(results) else 1)
