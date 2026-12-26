"""Checks what we give away: the free kit on the home page, and docs/creators.json, the open list with all fellowz that other sites show too. Run build_site.py first. From the main folder: python tests/feed_test.py"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import build_site

bad = 0


def check(name, wrong):
    global bad
    bad += bool(wrong)
    print(("FAIL " if wrong else "PASS ") + name + (f": {wrong}" if wrong else ""))


home = (ROOT / "docs/index.html").read_text("utf-8")
kit = re.search(r'<section class="hero">(?:(?!<section).)*</section>\s*<section class="wide kit"(.*?)</section>', home, re.S)
check("the free kit comes first on the home page, right under the opening", not kit)
check("the kit has everything in it", kit and [p for p in ("tools", "prompts", "guides", "characters", "fellowship-offline") if f'href="{p}.html"' not in kit[1]])
check("the menu starts with free stuff too", build_site.MENU[:3] != ["tools", "prompts", "guides"])
text = (ROOT / "docs/creators.json").read_text("utf-8")
feed, wall = json.loads(text), (ROOT / "docs/fellowz.html").read_text("utf-8")
everybody = feed["creators"]
check("everybody from the fellowz page is in the list", len(build_site.rows("FELLOWZ.md")) - len(everybody))
check("nobody is in it twice", [m["handle"] for m in everybody if [o["handle"].lower() for o in everybody].count(m["handle"].lower()) > 1])
check("every line is complete", [m for m in everybody if not all(m.get(k) for k in ("name", "handle", "url", "lane", "pitch", "page"))])
check("every link goes to the maker on X", [m["url"] for m in everybody if m["url"] != "https://x.com/" + m["handle"][1:]])
check("everybody has a place on our wall", [m["page"] for m in everybody if f'id="{m["page"].split("#")[1]}"' not in wall])
check("every kind of slop has a button", sorted({lane for m in everybody for lane in m["lane"]} ^ set(feed["lanes"])))
check("the words are plain text", [m["pitch"] for m in everybody if re.search(r"[<>]|\]\(|https?:|&amp;", m["pitch"])])
check("and there is no mail address in it", re.findall(r"[\w.]+@[\w-]+\.\w+", text))
raise SystemExit(1 if bad else 0)
