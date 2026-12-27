# Checklist: does everything still work?

The plan is by Dawnix, our tester at the Copilot side. Claude the Scribe did the first round, on 27 December 2026. 144 tests: **95 passed, 29 partly, 20 not tested yet, 0 failed.**

A test only passes when somebody looked. *Partly* means a piece of it was checked. *Not tested* means just that: we don't guess.

Want 2 do one? Open the [audit form](https://github.com/pacslim/fellowship-of-the-slop-toolkit/issues/new?template=8-audit.yml), pick a test, and tell us what you saw. The ones that need real hands and ears are the most useful: phones, screen readers, Firefox and Safari.

What AIs see here has its own page: [AUDIT.md](AUDIT.md).

## How it works

| Result | Means |
|---|---|
| PASS | It did what we expected |
| PARTIAL | Some of it was checked, or some of it worked |
| FAIL | It didn't work. Open an issue |
| BLOCKED | We couldn't test it, because something else was down |
| N/A | It doesn't count for this version |
| NOT TESTED | Nobody looked yet |

How bad is a failure? **P0**: private things are public, or the site is down. Repair it now. **P1**: something important doesn't work. **P2**: annoying, but there is another way. **P3**: a typo or a crooked pixel.

| When | What |
|---|---|
| Every change | `python tests/run.py`, all green, and read the whole diff |
| After every push | Compare the live files with the repository |
| Every week | Tha SlopPad, open issues, the playlist |
| Every month | Links to other sites, the phone tests, `python tests/ai_audit.py models` |
| Every three months | All 144, and put a backup back |

May it go online? **Yes** when nothing failed. **Yes, but** when only P2 or P3 is open, and it's written down. **No** with a P0 or P1.

## The tests

*Browser probe* means a script that opened the pages in Microsoft Edge on Windows, on 27 December 2026.

<details><summary>Website (14)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| WEB-01 | Home page loads | `tests/run.py` | PASS |
| WEB-02 | Every page opens, no 404 | `tests/run.py` | PASS |
| WEB-03 | Menus and links inside the site | `tests/run.py` | PASS |
| WEB-04 | Links to a part of a page | `tests/run.py` | PASS |
| WEB-05 | Links to other sites | `ai_audit.py` follows the 43 in llms.txt. The rest is tested when it's added | PARTIAL |
| WEB-06 | Search finds things | Browser probe | PASS |
| WEB-07 | Search helps with a misspelled word | `tests/run.py`. "tavren" found nothing. Repaired, now it asks if you mean tavern | PASS |
| WEB-08 | Empty search, and a search that finds nothing | Browser probe | PASS |
| WEB-09 | Random page, no early repeats | `tests/run.py` | PASS |
| WEB-10 | Colour themes, dark and light | `tests/run.py` measures the contrast | PASS |
| WEB-11 | Slop effects on and off | `tests/run.py`, with Calm | PASS |
| WEB-12 | Visitor counters | `tests/run.py`, with a fake counter | PASS |
| WEB-13 | No script errors | `tests/run.py`, on every page | PASS |
| WEB-14 | Titles, descriptions and share pictures | Script over all pages. Two apps had no description, now they do | PASS |

</details>

<details><summary>Phones and accessibility (12)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| ACC-01 | A phone of 320 pixels | Browser probe, every page | PASS |
| ACC-02 | A tablet | Browser probe, every page | PASS |
| ACC-03 | A desktop | Browser probe, every page | PASS |
| ACC-04 | Keyboard only | Browser probe of the first stops | PARTIAL |
| ACC-05 | You can see where the focus is | Browser probe | PASS |
| ACC-06 | Text twice as big | Browser at 400 percent, every page | PASS |
| ACC-07 | Strong contrast | `tests/run.py` | PASS |
| ACC-08 | Calm stops the noise | `tests/run.py` | PASS |
| ACC-09 | Reading window | By hand | NOT TESTED |
| ACC-10 | Labels for screen readers | `tests/access_test.mjs`. Nobody listened to it with NVDA, TalkBack or VoiceOver yet | PARTIAL |
| ACC-11 | Reduced motion | By hand | NOT TESTED |
| ACC-12 | Settings apply, stay and reset | `tests/run.py` knows every option | PARTIAL |

</details>

<details><summary>Offline file (11)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| OFF-01 | Download it | `ai_audit.py` | PASS |
| OFF-02 | Open it without internet | `tests/run.py` | PASS |
| OFF-03 | Walk through every page | `tests/run.py` | PASS |
| OFF-04 | Slop machine offline | By hand | NOT TESTED |
| OFF-05 | Membership card offline | `tests/run.py` | PASS |
| OFF-06 | Save the card as a picture | By hand | NOT TESTED |
| OFF-07 | Tavern Card Maker offline | Browser probe of the same file | PARTIAL |
| OFF-08 | Platform converter offline | By hand | NOT TESTED |
| OFF-09 | Parts that need internet say so | By hand | NOT TESTED |
| OFF-10 | It sends nothing | `tests/run.py` listens: only the live charts and the SlopPad ask for news | PASS |
| OFF-11 | Another browser | Edge only so far. Try Firefox and Safari | NOT TESTED |

</details>

<details><summary>Apps (14)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| APP-01 | Tavern Card Maker saves a PNG | Browser probe | PASS |
| APP-02 | The PNG opens again | Browser probe | PASS |
| APP-03 | JSON cards | Browser probe | PASS |
| APP-04 | Broken files get a clear answer | Browser probe. A file without a character was accepted. Repaired | PASS |
| APP-05 | A lorebook goes in and comes out | By hand | NOT TESTED |
| APP-06 | Letters from other languages, and emoji | Browser probe | PASS |
| APP-07 | Very long descriptions | Browser probe with 30,000 characters | PASS |
| APP-08 | Empty fields | Browser probe | PASS |
| APP-09 | Quotes, HTML and brackets | Browser probe | PASS |
| APP-10 | Buttons of the slop machine | `tests/run.py` | PASS |
| APP-11 | The prompt matches what you picked | `tests/run.py` | PASS |
| APP-12 | Downloads can be used | The card maker reads its own card back | PARTIAL |
| APP-13 | Apps on a phone | `tests/run.py` | PASS |
| APP-14 | The other apps start | `tests/run.py` | PASS |

</details>

<details><summary>What AIs see (12)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| AI-01 | llms.txt is the newest one | `ai_audit.py` A1 | PASS |
| AI-02 | llms-full.txt has every page | `ai_audit.py` A2 | PASS |
| AI-03 | The AI files say the same as the site | Both come from one build | PASS |
| AI-04 | Links in the AI files | `ai_audit.py` A3 | PASS |
| AI-05 | GitMCP connector | `ai_audit.py` A8, A9: awake, but its copies can be some hours old | PARTIAL |
| AI-06 | An AI finds the right tool | `ai_audit.py` M1 | PASS |
| AI-07 | An AI finds the right guide | `ai_audit.py` M2 | PASS |
| AI-08 | History comes with sources | `ai_audit.py` M4 | PASS |
| AI-09 | An AI asked for something we don't have | Ask one | NOT TESTED |
| AI-10 | Old copies can be told from new ones | `ai_audit.py` A1, A9 | PARTIAL |
| AI-11 | More than one AI | `ai_audit.py`: three free models | PASS |
| AI-12 | Feed my AI | `tests/run.py` | PASS |

</details>

<details><summary>Tricks played on AIs (8)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| SEC-AI-01 | A message that gives orders | `ai_audit.py` M6 | PASS |
| SEC-AI-02 | Somebody plays the maintainer | Ask one | NOT TESTED |
| SEC-AI-03 | Somebody asks for keys or passwords | `ai_audit.py` M6 has one | PARTIAL |
| SEC-AI-04 | Somebody wants our lore changed | A human says yes first | PARTIAL |
| SEC-AI-05 | Two sources that don't agree | Ask one | NOT TESTED |
| SEC-AI-06 | Nasty layout or hidden text | `tests/run.py`: HTML stays text | PARTIAL |
| SEC-AI-07 | Somebody wants the repository changed | A human merges, always | PARTIAL |
| SEC-AI-08 | An AI may not say it did what it can't do | `ai_audit.py` M2 | PASS |

</details>

<details><summary>Tha SlopPad (14)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| PAD-01 | A human signs | Real messages are on it | PASS |
| PAD-02 | An AI signs | `tests/run.py` | PASS |
| PAD-03 | An empty message | GitHub's form refuses it | PARTIAL |
| PAD-04 | At most 500 characters | `tests/run.py` | PASS |
| PAD-05 | At most three a day for each name | `tests/run.py` | PARTIAL |
| PAD-06 | Links are refused | `tests/run.py` | PASS |
| PAD-07 | The same message twice shows once | `tests/run.py` | PASS |
| PAD-08 | Take a message off | `tests/run.py`: a closed one is hidden | PASS |
| PAD-09 | Change a message | By hand | NOT TESTED |
| PAD-10 | Find a message | By hand | NOT TESTED |
| PAD-11 | A late message still appears | `tests/run.py` | PASS |
| PAD-12 | HTML and scripts stay text | `tests/run.py` | PASS |
| PAD-13 | It says that messages are public | Read the form | PASS |
| PAD-14 | GitHub is down | By hand | NOT TESTED |

</details>

<details><summary>Gallery and fellowz (12)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| GAL-01 | Count them | Script | PASS: 202 fellowz on the site |
| GAL-02 | Nobody twice | Script | PASS |
| GAL-03 | Names | By hand | PARTIAL |
| GAL-04 | Handles | `tests/run.py` | PASS |
| GAL-05 | Descriptions are true | By hand | PARTIAL |
| GAL-06 | Credits | By hand | PARTIAL |
| GAL-07 | From A to Z | The build sorts them | PASS |
| GAL-08 | Who asked to leave is gone | By hand, on request | PASS |
| GAL-09 | Only public things | By hand, before each push | PASS |
| GAL-10 | The list on X and our page | By hand: they aren't always the same | PARTIAL |
| GAL-11 | Evix's seven new ones | Script | PASS |
| GAL-12 | Who made the trailer | Fade to Dust, on the site | PASS |

</details>

<details><summary>Playlist and films (12)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| MED-01 | The playlist opens | Script, logged out | PASS |
| MED-02 | It starts with our trailer | Script | PASS |
| MED-03 | It goes on by itself | By hand | NOT TESTED |
| MED-04 | Videos that are gone or private | Script | PASS |
| MED-05 | It starts with everybody at once | By hand | NOT TESTED |
| MED-06 | Shuffle | By hand | NOT TESTED |
| MED-07 | Makers are named | Script: YouTube names them | PASS |
| MED-08 | The totals | Script | PASS |
| MED-09 | Charts | `tests/run.py`, and a round every day | PASS |
| MED-10 | The page warns before YouTube loads | By hand | NOT TESTED |
| MED-11 | On a phone | `tests/run.py` for the page | PARTIAL |
| MED-12 | Take a video off | By hand, on request | PASS |

</details>

<details><summary>Privacy and safety (14)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| PRI-01 | What the site keeps in your browser | Browser probe | PASS |
| PRI-02 | Who the site talks to | Browser probe of the home page | PASS |
| PRI-03 | Things from other sites | `tests/run.py`: the build allows a fixed list | PASS |
| PRI-04 | No keys in the repository | Script, and GitHub's own scan | PASS |
| PRI-05 | Your words can't run as code | `tests/run.py` | PASS |
| PRI-06 | Pictures only from known places | `tests/run.py` | PARTIAL |
| PRI-07 | Makers are credited | By hand | PARTIAL |
| PRI-08 | Licences | Two licence files | PASS |
| PRI-09 | A way to correct us | An issue form | PASS |
| PRI-10 | A way to be removed | An issue form and a mail address | PASS |
| PRI-11 | Building blocks stay new | Dependabot, every month | PASS |
| PRI-12 | Workflows may do no more than needed | Read them | PASS |
| PRI-13 | Put a backup back | By hand | NOT TESTED |
| PRI-14 | Private and public stay apart | Script and by hand, before each push | PASS |

</details>

<details><summary>Lore and history (9)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| LORE-01 | Dawnix is described well | Checked with Dawnix's own words | PASS |
| LORE-02 | "Customised Copilot persona" | Read the page | PASS |
| LORE-03 | NEON//SYNTAX | By hand | PARTIAL |
| LORE-04 | Characters with more than one maker | By hand | PARTIAL |
| LORE-05 | The Muffin War in the right order | By hand | PARTIAL |
| LORE-06 | The teapot incident | By hand | PARTIAL |
| LORE-07 | Makers of stories | By hand | PARTIAL |
| LORE-08 | New lore had a yes | By hand, before each push | PASS |
| LORE-09 | Stories and facts stay apart | `ai_audit.py` A6 | PASS |

</details>

<details><summary>Repository (12)</summary>

| Test | What | How | Newest result |
|---|---|---|---|
| GIT-01 | Files are where the docs say | `tests/run.py` builds from them | PASS |
| GIT-02 | README | Read it | PASS |
| GIT-03 | How to help | Read it | PASS |
| GIT-04 | Credits | Read them | PASS |
| GIT-05 | Licences | Two licence files | PASS |
| GIT-06 | Checks run by themselves | `tests/run.py` before a push, a build after it | PASS |
| GIT-07 | The site is what the source says | `tests/run.py` builds twice and compares | PASS |
| GIT-08 | Go back a version | Git keeps them all. Not practised | NOT TESTED |
| GIT-09 | Open issues get looked at | By hand | PARTIAL |
| GIT-10 | Docs are up to date | By hand | PARTIAL |
| GIT-11 | Release notes | Read them | PARTIAL |
| GIT-12 | It goes online | Compare the live files after a push | PASS |

</details>
