# Technical and security audit, 29 December 2026

This is an unofficial audit of `main` at `d21bd43`, the live site at https://pacslim.github.io/fellowship-of-the-slop-toolkit/, and the files in this repository. An AI agent helped. PR #11 was left alone.

The site stays free, client-side, without accounts, without ads, and SFW. No puzzle answers are written here.

CodeQL on `main` ran on 29 December 2026 for JavaScript, Python and GitHub Actions, and uploaded its results. The jobs succeeded. This audit could not open the CodeQL alerts list: GitHub answered 403. The owner should look at [the security tab](https://github.com/pacslim/fellowship-of-the-slop-toolkit/security/code-scanning).

| area | issue | severity | fixed yes/no | suggestion |
|---|---|---|---|---|
| Security | No third-party script tags, and no ad or analytics trackers, on the built pages. Scripts are our own files. | low | no | Keep it that way. A new outside script needs a CSP hash or host. |
| Security | No YouTube key, GitHub token or other secret is in the repository. The charts key belongs in the `YOUTUBE_API_KEY` Actions secret. | low | no | Never paste a key into a file, issue or pull request. |
| Security | Markdown is escaped. `javascript:` and `data:` links become `#`. JSON inside a script tag cannot close the tag. Tha SlopPad writes names and messages as text. The platform converter puts card text in a textarea, not in HTML. | low | no | Keep using `textContent` for words from visitors or from GitHub. |
| Security | Some UI still uses `innerHTML` for fixed templates. The vault then writes the opened text with `innerHTML`. That text is our own locked page, not a visitor's words. The claim name is put in with `textContent`. | medium | no | If the vault text ever comes from outside, write it as text or as a small set of allowed tags. |
| Security | Pages send a Content Security Policy in a meta tag. Scripts need `'self'` or a hash. `style-src` still allows `'unsafe-inline'`. `img-src` allows any `https:` picture. GitHub Pages does not send a CSP header, `Referrer-Policy` or `X-Frame-Options`. | medium | no | GitHub Pages cannot set those headers. Keep the meta CSP. Tighten `img-src` only if every picture host is known. |
| Security | Links that open a new tab already used `rel="noopener"`. They now also use `noreferrer`. Markdown links to other sites stay in the same tab. | low | yes | Keep `noopener noreferrer` on every `target="_blank"` link. |
| Security | The lost page used relative CSS and scripts. A missing address such as `/foo/bar` made the browser look for `/foo/assets/style.css`, which is not there. The page then showed without its style, and its picture already used a full live address. | high | yes | The lost page now sets a `<base>` for this site, on GitHub Pages and on a local copy. |
| Security | The talking Site and the picture makers send a prompt to AI Horde. Without a visitor's own key, AI Horde may share that prompt and picture with LAION. The page says so. The visitor counter asks a Cloudflare worker for two numbers and keeps nothing else. YouTube and X load only after a press, from youtube-nocookie and X. | medium | no | Leave the warning on the picture makers. Do not add an account or a tracker. |
| Security | `site.yml` may write `main` and Pages. `charts.yml` may write, and it force-pushes the `data` branch to one commit. Both name those permissions. There was no workflow that ran the full tests on a pull request. | medium | yes | `tests.yml` now runs `python3 tests/run.py` on pull requests and on `main`, with read-only contents. `site.yml` also runs the new security check before it saves the site. |
| Security | CodeQL is on. The three analyses of `main` succeeded. The alerts list was not readable from this audit. | medium | no | The owner should open the security tab and say if any alert is still open. |
| Performance | The home page is about 44 KB of HTML, 54 KB of CSS, and about 200 KB of scripts. The big search list loads only when Search opens. Pictures use lazy loading and smaller WebP copies. | low | no | Keep lazy loading and the WebP copies. |
| Performance | `docs/fellowship-offline.html` is about 12.8 MB. `images/milscap-card.gif` is about 1.5 MB and is used on GitHub, not as the moving card on the site. Several JPEG files are still over 350 KB, with WebP copies for the pages. | medium | no | A smaller offline file, or a lighter membership GIF, needs an owner's yes: it changes what people download. |
| Performance | On a Slow 3G profile in Chrome, the home page, the fellowz page and History each took about 11 to 15 seconds to finish. That is the pictures and the fonts on a slow phone, not a missing file. | medium | no | Leave the first picture eager, and keep the rest lazy. A later pass can shrink the heaviest JPEGs. |
| Offline kit | With the network blocked, every packed page opened, and every packed tool showed its own controls. Pictures in the file are inside the file. | low | no | Keep packing pictures into the one file. |
| Offline kit | The charts and Tha SlopPad still ask the internet for live numbers and messages. Making a picture still needs AI Horde. The home page already says that pictures need a connection. The charts and the guestbook do not work offline. | medium | no | Say on the download line that the charts and Tha SlopPad need the internet too. That is a wording change for the owner. |
| Tests and CI | `python3 tests/run.py` builds the site twice, checks links, Markdown escaping, the vault proof, the memory, the free kit, contrast, and several browser tours. Browser checks skip when Chrome is missing. `access_test.mjs` in `run.py` only looks at one page of each kind. | medium | no | Run the full access test now and then. Do not treat a skip as a pass on a machine that should have Chrome. |
| Tests and CI | Before this change, a pull request did not have to pass `tests/run.py`. `site.yml` only checked links and the memory. | high | yes | Keep `tests.yml`. If a check is SKIP on GitHub, install Chrome on that runner. |
| Tests and CI | New checks: CSP, no outside scripts, new-tab links, no trackers, no keys in built pages, the lost-page base, a desktop width pass, and every offline tool. | low | yes | Run `python3 tests/run.py` before a push. |
| Browser | 42 pages were opened at 1280×900 and at 390×844. No page was wider than the window. No script threw. The first image check flagged lazy pictures and closed dialogs; those pictures were on the page. | low | no | Keep the phone and desktop width checks. |
| Browser | The lost page on a local copy, with the internet blocked, showed a broken picture. Nested live addresses would also lose the stylesheet. | high | yes | Same fix as the lost-page base above. After this lands, open a made-up address with a slash in it and check the style. |

## What needs the owner

- Open the CodeQL alerts. This audit could not read them.
- Decide whether the offline download line should mention the charts and Tha SlopPad.
- Decide whether to shrink the 12.8 MB offline file or the 1.5 MB membership GIF.
- `charts.yml` force-pushes `data`. That matches the note that the branch keeps one commit. Change it only if you want the old numbers kept.
