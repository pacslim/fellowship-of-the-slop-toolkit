"""Can everybody read it? Checks the text colours of every slop theme, dark, light and with strong contrast.
Normal text needs 4.5 to 1 (WCAG AA). Also: every option in the Easy access box is known to the script that restores it."""
import itertools, pathlib, re

SITE = pathlib.Path(__file__).resolve().parent.parent / "site"
css, frame = (SITE / "assets/looks.css").read_text("utf-8"), (SITE / "frame.html").read_text("utf-8")
rules = [(set(re.findall(r"\[data-([\w-]+(?:=\w+)?)\]", s)), dict(re.findall(r"--([\w-]+):(#\w+)", v))) for s, v in re.findall(r"^:root([^{]*)\{(.*?)\}", css, re.M)]
# an empty or cut off stylesheet breaks every page without an error
style = (SITE / "assets/style.css").read_text("utf-8")
assert len(style) > 20000 and style.count("{") == style.count("}"), "style.css is empty or broken"
themes = ["", *sorted(set(re.findall(r"data-color=(\w+)", css)))]


def light(colour):
    h = colour[1:] if len(colour) > 4 else "".join(c * 2 for c in colour[1:])
    r, g, b = (c / 12.92 if c <= .03928 else ((c + .055) / 1.055) ** 2.4 for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)))
    return .2126 * r + .7152 * g + .0722 * b


def ratio(a, b):
    a, b = sorted((light(a), light(b)), reverse=True)
    return (a + .05) / (b + .05)


PAIRS = [(t, b) for t in ("ink", "soft", "slime", "link") for b in ("bg", "panel", "code")] + [("on-slime", "slime"), ("goo", "night"), ("chalk", "night"), ("ok", "panel"), ("warn", "panel"), ("ink", "mark"), ("link", "mark")]
bad, seen = [], 0
for color, day, strong in itertools.product(themes, ("", "light"), ("", "strong")):
    on, look = {f"color={color}", f"theme={day}", strong}, {}
    # the same order as the browser: more attributes win, then the later rule
    for need, values in sorted((r for r in rules if r[0] <= on), key=lambda r: len(r[0])):
        look |= values
    for text, back in PAIRS:
        seen += 1
        if (r := ratio(look[text], look[back])) < (7 if strong and text == "ink" else 4.5):
            bad.append(f"{color or 'green'} {day or 'dark'} {strong}: --{text} {look[text]} on --{back} {look[back]} is {r:.2f}")
kept, asked = set(re.search(r"for\(const k of\[(.*?)\]", frame)[1].replace("'", "").split(",")), set(re.findall(r'data-easy="(\w+)"', frame))
if missing := asked - kept:
    bad.append(f"not restored on the next page: {missing}")
print(f"{len(themes) * 4} looks, {seen} colour pairs, {len(asked)} options")
if bad:
    raise SystemExit("\n".join(bad))
