"""Checks external links. Collects http(s) addresses from the built site and, unless told otherwise, asks each one.
A link is broken when the host does not answer, or answers 404 or 410. A site that refuses an automated visit (401, 403, 429) is listed, not failed.
Run from the main folder: python tests/extlinkcheck.py
Use --offline to only collect links, and --root DIR to read another folder."""
import argparse, html, pathlib, re, ssl, sys, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP_HOSTS = set()
UA = "Mozilla/5.0 (compatible; FOTS-toolkit-linkcheck/1.0)"
URL = re.compile(r"""(?:href|src)=["'](https?://[^"'>\s]+)["']|\]\((https?://[^)\s]+)\)|(?<![\w/"'=])(https?://[^\s<>"')\]]+)""")


def collect(root):
    found = {}
    for path in sorted(root.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in {".html", ".md", ".txt", ".json"}:
            continue
        if path.name == "fellowship-offline.html":
            # the one-file kit repeats the same addresses; the pages already cover them
            continue
        if "audits" in path.relative_to(root).parts:
            # audit reports record old addresses, including ones that later went away
            continue
        text = path.read_text("utf-8", errors="replace")
        text = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', "", text)
        for match in URL.finditer(text):
            raw = html.unescape(next(g for g in match.groups() if g)).rstrip(".,;:\"'`")
            if any(ch in raw for ch in " \n\t<>|`${\\") or "NUMBER" in raw or "link-to-" in raw:
                continue
            host = urlsplit(raw).hostname or ""
            if not host or "." not in host:
                continue
            if host in SKIP_HOSTS:
                continue
            found.setdefault(raw, path.relative_to(root).as_posix())
    return found


def ask(url, timeout=12):
    req = urllib.request.Request(url, method="GET", headers={"User-Agent": UA, "Accept": "*/*"})
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=ctx) as res:
            return res.status, ""
    except urllib.error.HTTPError as err:
        return err.code, ""
    except Exception as err:
        return 0, type(err).__name__


def classify(status, error):
    if error:
        return "dead"
    if status in (404, 410) or status == 0:
        return "dead"
    if status in (401, 403, 429) or status >= 500:
        return "blocked"
    if 200 <= status < 400:
        return "ok"
    return "blocked"


def check(urls, asker=ask):
    rows = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        answers = list(pool.map(lambda url: (url, *asker(url)), urls))
    for url, status, error in answers:
        rows.append((url, status, error, classify(status, error)))
    return rows


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--offline", action="store_true")
    parser.add_argument("--root", default=str(ROOT / "docs"))
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args(argv)
    found = collect(pathlib.Path(args.root))
    urls = sorted(found)
    if args.limit:
        urls = urls[: args.limit]
    print(f"external links found: {len(found)}")
    if args.offline:
        return 0
    rows = check(urls)
    dead = [row for row in rows if row[3] == "dead"]
    blocked = [row for row in rows if row[3] == "blocked"]
    print(f"ok: {sum(row[3] == 'ok' for row in rows)}")
    print(f"blocked or unsure: {len(blocked)}")
    for url, status, error, _ in blocked[:40]:
        print(f"blocked | {status or error} | {url} | {found.get(url, '')}")
    print(f"broken: {len(dead)}")
    for url, status, error, _ in dead:
        print(f"broken | {status or error} | {url} | {found.get(url, '')}")
    return 1 if dead else 0


if __name__ == "__main__":
    raise SystemExit(main())
