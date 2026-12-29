# Content and compliance audit, 29 December 2026

Audit of `main` after pull requests #9 and #10. Pull request #11, the Slop Lab arcade GIF maker, was left alone during the audit. After #11 was merged, this branch took that work in and kept the audit fixes.

Checked: the Markdown pages, the README, the AI Markdown under `docs/ai/`, `docs/llms.txt`, `docs/llms-full.txt`, and the offline kit `docs/fellowship-offline.html`.

Internal links: `python3 tests/linkcheck.py` checked 5149 links and found 0 broken. External links: `python3 tests/extlinkcheck.py` collected 1745 addresses and asked each one. 1714 answered. 29 sites refused an automated visit (403 or 429). Two addresses failed from this checker and were opened another way: `https://www.anim8or.com` and `https://www.brailleinstitute.org/freefont/` both loaded. The unofficial AIwood address `https://voidai.studio/aiwood/@fellowshipoftheslop` returned 404. `https://voidai.studio/aiwood` and the Slopcore Academy page still load. The old school join address `https://voidai.studio/aiwood/@slopcoreacademy/join` now opens AIwood's general casting page.

Main menu, footer menu and the offline kit use the same links. Contestz is in the footer on both. Contrast test passed for every slop theme. `python3 tests/run.py` passed, including the browser check that opens every page on a phone width.

| file | issue | severity | fixed yes/no | suggestion |
|---|---|---|---|---|
| `site/page-index.html`, `docs/index.html` | The home page called the site a home of the Fellowship and did not say the toolkit is unofficial. | high | yes | Keep the line that this toolkit is unofficial and does not speak for the Fellowship. |
| `site/frame.html` | The footer credit said the site was made by the Fellowship, with no unofficial note. | high | yes | Keep "This toolkit is unofficial" beside the existing credit. |
| `README.md` | The README and the join note said the toolkit is made by the Fellowship, without saying it is unofficial. | high | yes | Keep the unofficial wording. |
| `MEDIA_KIT.md`, `build_kit.py` | The long text called it "the group's toolkit". The fact table, the copy-ready credit and the downloadable zip still named the website without saying it is unofficial. | high | yes | Keep the credit, and say beside it that the toolkit is unofficial and does not speak for the Fellowship. |
| `build_ai.py`, `docs/llms.txt`, `docs/llms-full.txt` | The guide for AI agents did not say the toolkit is unofficial. | high | yes | Keep the unofficial sentence in the opening. |
| `WHO.md` | The Who page explained the Fellowship and did not say this website is unofficial. | medium | yes | Keep the unofficial sentence. |
| `dataset/memory.md` | The Site's answer about this website did not say it is unofficial. | medium | yes | Keep "An unofficial toolkit". |
| `PROJECTS.md` | AIwood was listed on the projects page, and Slopcore Academy was described with an AIwood film link. | high | yes | Remove the AIwood row. Keep Slopcore Academy, and point joining at the school on X. |
| `HISTORY.md`, `CHANGELOG.md` | History named the unofficial AIwood page and the people involved. | medium | yes | Keep one neutral line: an unofficial FOTS page on AIwood was taken down at the founder's request in Dec 2026. |
| `LORE.md`, `PROJECTS.md` | Slopcore Academy pages linked AIwood and named Void AI Studios. | high | yes | Leave the school. Remove the AIwood and Void wording. |
| `dataset/memory.md` | The Site described AIwood and Void AI Studios. | medium | yes | Say the toolkit does not list AIwood. Keep Nisha as a film maker, without the studio. |
| `FELLOWZ.md`, `COLLABS.md`, `QUOTES.md`, `SHAMELESS.md` | Void AI Studios was on the fellowz, collab and quote lists. | high | yes | Remove the commercial account from those lists. Keep Nisha, Pixie and the other makers. |
| `WHO.md`, `SHAMELESS.md` | Affiliate and referral links can give Milscap a reward: SpicyChat and Tipsy. | medium | no | Owner decision: keep, move, or remove these commercial links. The founder does not want the Fellowship tied to commercial parties. |
| `SHAMELESS.md` | The same two links are marked 18+. | medium | no | Owner decision: an SFW site may need those links removed or kept only with the age mark. |
| `LORE.md` | The page names Kevin Barton and says he is a real person, beside the cartoon Kevin. | medium | no | Owner decision: keep the public X credit, or drop the real name and keep only the cartoon. |
| many pages | The word Kevin is the name of the STV cartoon horse and the worker in Legs. | low | no | Leave the cartoon. Removing it would rewrite lore, quotes and films. |
| `ACCESS.md`, `CONTRIBUTING.md`, `MEDIA_KIT.md`, `WHO.md` | The public contact address `pacslim@hotmail.com` is already on the site. | low | no | Leave it unless the owner wants contact only through X or GitHub. |
| whole site | No match for `NateHaselton83`. No match for Deremar. | low | no | Nothing to change. |
| `LORE.md`, `PROJECTS.md`, `SURF.md` and others | "Slop TV" names Noah W Godsey's TV page. The site's own cartoons are called STV, and the pages say so. | low | no | Keep the distinction. |
| `CODE_OF_CONDUCT.md` | Rule 10 reads "Have fun. Stay sloppy." The picture says "HAVE FUN". | low | no | Owner decision if the rule text must be exactly `HAVE FUN!`. |
| `CONTESTS.md` | The page title is "Official FOTS contests". The first sentence says the page is an unofficial summary. | low | no | The title names the contests. The page says the toolkit does not speak for FOTS. |
| `ACCESS.md` | The contests link used the page title "Official FOTS contests". | low | yes | The link now says "the unofficial contest summary". |
| `build_site.py`, `docs/games.html` | Game pictures had an empty alt text. | medium | yes | Each picture now says "Screenshot of" and the game name. |
| `site/assets/games.js` | The arcade preview image had an empty alt text, and the game name beside it was hidden from screen readers. | medium | yes | The preview now uses the same "Screenshot of" description, and updates it when the picture changes. |
| `site/assets/style.css` | The tour heading removed the keyboard focus outline. | medium | yes | The heading now shows the same focus outline as other controls. |
| `tests/contrast_test.py` | Text contrast passed for 12 looks and 228 colour pairs. | low | no | No contrast fix needed. |
| `tests/browser_test.mjs` | The browser check opened every page on a phone width, and no page was wider than the phone. | low | no | No mobile layout fix was needed. |
| `docs/*.html`, `docs/fellowship-offline.html` | Main menu, More pages and Elsewhere match between the website and the offline kit. | low | no | No nav fix needed. |
| `tests/linkcheck.py` | Internal links and anchors: 0 broken. | low | no | Keep the check. |
| `tests/extlinkcheck.py` | New external link checker. Some hosts block robots, so a 403 is listed and not treated as a dead page. | low | yes | Run `python3 tests/extlinkcheck.py` when links change. `tests/extlink_test.py` tests the checker without the internet. |
| `https://www.anim8or.com`, `https://www.brailleinstitute.org/freefont/` | The Python checker could not finish the visit. A separate fetch loaded both pages. | low | no | Leave the links. They are not dead. |
| 29 external sites | The checker got 403 or 429, including X help pages, YouTube after many requests, and some tool sites. | low | no | Open any of these by hand if a reader reports a dead link. A refused robot visit is not proof the page is gone. |
| `site/frame.html` | Skip link, visible focus style, and picture descriptions are present on the built pages. | low | no | No further change from this audit. |
| `docs/audits/AUDIT_2026-12-29_content_compliance.md` | This report is a hand-written file under `docs/`, which the build does not rewrite. | low | no | Keep it here, as asked. A later site build leaves extra files in place. |
