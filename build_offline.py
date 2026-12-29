"""Puts the whole website in one file: docs/fellowship-offline.html. Run build_site.py first, then: python build_offline.py"""
import base64, collections, hashlib, json, pathlib, re
from build_site import save, scripts_in, with_csp

DOCS = pathlib.Path(__file__).parent / "docs"
SITE = "https://pacslim.github.io/fellowship-of-the-slop-toolkit/"
NAME = "fellowship-offline.html"
b64 = lambda f: base64.b64encode((DOCS / f).read_bytes()).decode()
text = lambda f: (DOCS / f).read_text("utf-8")
mime = lambda f: "video/mp4" if f.endswith(".mp4") else "image/gif" if f.endswith(".gif") else "image/webp" if f.endswith(".webp") else "image/png" if f.endswith(".png") else "image/jpeg"
pack = lambda t: re.sub(r'(src|poster)="(images/[^"]+)"', lambda m: f'{m[1]}="data:{mime(light(m[2]))};base64,{b64(light(m[2]))}"', t)
safe = lambda js: re.sub(r"</(script)", r"<\\/\1", js, flags=re.I).replace("<!--", "<\\!--")

def light(f):
    """The lightest copy from make_web_images.py, so the file stays small. No copy? Then the picture itself."""
    code = hashlib.sha256((DOCS / f).read_bytes()).hexdigest()[:8]
    copies = (DOCS / "images" / "web").glob(f"{pathlib.Path(f).stem}-{code}-*.webp")
    return min([DOCS / f, *copies], key=lambda c: (c.stat().st_size, c.name)).relative_to(DOCS).as_posix()


ROUTER = r"""
const pages = [...document.querySelectorAll('template[data-page]')].map(t => t.dataset.page), apps = JSON.parse(document.getElementById('apps').textContent), pics = JSON.parse(document.getElementById('pics').textContent);
let current;
function go() {
  let [page, ...rest] = decodeURIComponent(location.hash.slice(1) || 'index').split('/'), spot = rest.join('/');
  if (page === 'main') return;
  if (!pages.includes(page) && !apps[page]) page = '404';
  if (page !== current) {
    const main = $('#main'); current = page; document.body.dataset.page = page;
    if (apps[page]) { const f = document.createElement('iframe'); f.className = 'app'; f.title = page.replace(/_/g, ' '); f.srcdoc = apps[page]; f.addEventListener('load', () => f.contentDocument?.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || a.hasAttribute('download')) return; const m = a.getAttribute('href').match(/^([\w-]+)\.html(\?[^#]*)?(?:#(.*))?$/); if (!m || m[1] === 'fellowship-offline') return; e.preventDefault(); window.QUERY = m[2] || ''; if (m[2]) current = ''; const to = '#' + m[1] + (m[3] ? '/' + m[3] : ''); location.hash === to ? go() : location.hash = to })); main.replaceChildren(f) }
    else { const t = document.querySelector(`template[data-page="${page}"]`); main.replaceChildren(t.content.cloneNode(true)); $$('[data-pic]', main).forEach(i => i.src = pics[i.dataset.pic]); document.title = t.dataset.title; initPage() }
    $$('#menu a').forEach(a => a.getAttribute('href') === page + '.html' ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    menu.classList.remove('open'); burger.setAttribute('aria-expanded', false);
  }
  const to = spot ? document.getElementById(spot) : null; to?.closest('details')?.setAttribute('open', ''); to ? to.scrollIntoView() : scrollTo(0, 0);
}
addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  const h = a.getAttribute('href'), m = h.match(/^([\w-]+)\.html(\?[^#]*)?(?:#(.*))?$/);
  if (h.startsWith('#') && h !== '#main') { e.preventDefault(); const to = '#' + current + '/' + h.slice(1); location.hash === to ? go() : location.hash = to }
  else if (m && m[1] !== 'fellowship-offline') { e.preventDefault(); window.QUERY = m[2] || ''; if (m[2]) current = ''; const to = '#' + m[1] + (m[3] ? '/' + m[3] : ''); location.hash === to ? go() : location.hash = to }
});
$$('[data-pic]').forEach(i => i.src = pics[i.dataset.pic]); // what stands on every page
addEventListener('hashchange', go); go();
addEventListener('load', () => { if (!location.hash.includes('/')) setTimeout(() => scrollTo(0, 0), 60) });
"""


def main():
    css = re.sub(r"url\(([\w-]+\.woff2)\)", lambda m: f"url(data:font/woff2;base64,{b64('assets/' + m[1])})", text("assets/style.css"))
    css += ".app{border:0;width:100%;height:calc(100vh - 6rem);display:block;background:#fff;border-radius:12px;margin-top:1rem}\n"
    store, apps, frame = [], {}, text("index.html")
    for f in sorted(DOCS.glob("*.html"), key=lambda f: f.name):
        t = f.read_text("utf-8")
        if f.name == NAME:
            continue
        if '<main id="main">' not in t:
            packed = pack(re.sub(r'"(images/face-[^"]+)"', lambda m: f'"data:image/png;base64,{b64(m[1])}"', t))
            packed = re.sub(r'href="(arcade-gif/[^"]+)"', lambda m: f'href="data:application/octet-stream;base64,{b64(m[1])}" download="{pathlib.Path(m[1]).name}"', packed)
            apps[f.stem] = with_csp(packed)
            continue
        body = re.search(r'<main id="main">\n(.*?)\n</main>', t, re.S)[1].replace(SITE + '"', 'index.html"').replace(SITE + "images/", "images/").replace('href="images/', f'href="{SITE}images/')
        body = pack(re.sub(r' (?:srcset|sizes|fetchpriority)="[^"]*"', "", body))
        if f.stem == "index":
            body = re.sub(r'<a href="fellowship-offline\.html" download>.*?</a>\. ', "You are using it now. ", body).replace("Open it in any browser: the", "The")
        store.append(f'<template data-page="{f.stem}" data-title="{re.search(r"<title>(.*?)</title>", t)[1]}">{body}</template>')
    count, store = len(store), "\n".join(store)
    out = re.sub(r'(?s)(<main id="main">).*?(</main>)', r"\1\2", frame)
    out = re.sub(r'<link rel="(?:preload|stylesheet|canonical)"[^>]*>\n', "", out)
    out = re.sub(r'<meta (?:property="og:|name="twitter:)[^>]*>\n', "", out)
    out = out.replace('href="assets/icon.svg"', f'href="data:image/svg+xml;base64,{b64("assets/icon.svg")}"')
    out = re.sub(r'<script src="assets/[^>]*></script>\n', "", out)
    out = pack(out)
    # a picture or film that stands in two places goes into the file once
    pics = [u for u, n in collections.Counter(re.findall(r'src="(data:[^"]{9999,})"', store + out)).items() if n > 1]
    for i, u in enumerate(pics):
        store, out = (s.replace(f'src="{u}"', f'data-pic="{i}"') for s in (store, out))
    data = json.dumps(apps, ensure_ascii=False).replace("<", "\\u003c")
    scripts = "".join(f"<script>{safe(s)}</script>\n" for s in ("window.OFFLINE=true;" + text("assets/search.js"), text("assets/makers.js"), re.sub(r'"(images/face-[^"]+)"', lambda m: f'"data:image/png;base64,{b64(m[1])}"', text("assets/quotes.js")), text("assets/share.js"), text("assets/horde.js"), text("assets/punkz.js"), text("assets/memory.js"), text("assets/voice.js"), text("assets/talk.js"), text("assets/slop.js"), text("assets/card.js"), text("assets/doom.js"), text("assets/app.js") + ROUTER, text("assets/fun.js"), text("assets/easy.js"), pack(text("assets/retro.js")), text("assets/play.js"), text("assets/tour.js"), text("assets/tips.js")))
    out = out.replace("</head>", f"<style>{css}</style>\n</head>").replace("</body>", store + f'\n<script type="application/json" id="apps">{data}</script>\n<script type="application/json" id="pics">{json.dumps(pics)}</script>\n{scripts}</body>')
    left = set(re.findall(r'(?:src|href|poster)="((?:assets|images)/[^"]+)"', out))
    assert not left, f"not packed: {left}"
    out = with_csp(out, [s for app in apps.values() for s in scripts_in(app)])
    save(DOCS / NAME, out)
    print(count, "pages and", len(apps), "apps in one file,", round(len(out.encode()) / 1e6, 1), "MB")


if __name__ == "__main__":
    main()
