"""Checks every internal link and image in docs/*.html. Run from the main folder."""
import html, pathlib, re
from urllib.parse import unquote, urlsplit

ROOT = pathlib.Path("docs")
ids = {}


def ids_of(path):
    if path not in ids:
        text = path.read_text("utf-8", errors="replace")
        ids[path] = set(re.findall(r'\sid="([^"]+)"', text)) | set(re.findall(r'\sname="([^"]+)"', text))
    return ids[path]


bad, absolute, checked = [], [], 0
for page in sorted(ROOT.rglob("*.html")):
    text = page.read_text("utf-8", errors="replace")
    for attr, raw in re.findall(r'\s(href|src)="([^"]*)"', text):
        url = html.unescape(raw).strip()
        if not url or url.startswith(("http://", "https://", "mailto:", "data:", "blob:", "tel:", "javascript:")):
            continue
        if url.startswith("//"):
            bad.append((page.as_posix(), url, "protocol-relative link"))
            continue
        checked += 1
        if url.startswith("#"):
            target, fragment = page, url[1:]
        else:
            parts = urlsplit(url)
            path = unquote(parts.path)
            if path.startswith("/"):
                absolute.append((page.as_posix(), url))
                target = ROOT / path.lstrip("/")
            else:
                target = page.parent / path if path else page
            fragment = parts.fragment
        if target.is_dir():
            target = target / "index.html"
        if not target.exists():
            bad.append((page.as_posix(), url, "missing file"))
            continue
        # the offline page routes by #hash, so its fragments are not element ids
        if fragment and target.suffix == ".html" and target.name != "fellowship-offline.html" and fragment not in ids_of(target):
            bad.append((page.as_posix(), url, "missing anchor"))

print(f"internal links checked: {checked}")
print(f"broken: {len(bad)}")
for item in bad[:80]:
    print(" | ".join(item))
print(f"root-absolute links (break on a project-page host unless the site is at the root): {len(absolute)}")
for item in absolute[:20]:
    print(" | ".join(item))
raise SystemExit(1 if bad else 0)
