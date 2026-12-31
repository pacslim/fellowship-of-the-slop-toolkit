"""Builds the site and runs every check. From the main folder: python tests/run.py (needs Python 3 and Node.js)"""
import os, pathlib, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent.parent
PY, APP = sys.executable, "docs/assets/app.js"
STEPS = [[PY, "build_site.py"], [PY, "build_ai.py"], [PY, "build_offline.py"], [PY, "tests/samebuild.py"],
         [PY, "build_wiki.py", tempfile.mkdtemp()], [PY, "tests/linkcheck.py"], [PY, "tests/extlink_test.py"], [PY, "tests/xss_test.py"], [PY, "tests/security_test.py"], [PY, "tests/blocked_test.py"], [PY, "tests/contrast_test.py"], [PY, "tests/vault_test.py"], [PY, "tests/memory_test.py"], [PY, "tests/feed_test.py"],
         ["node", "tests/sitecount_test.mjs", APP], ["node", "tests/pad_test.mjs", APP],
         ["node", "tests/padwait_test.mjs", APP], ["node", "tests/share_test.mjs", "docs/assets/share.js"],
         ["node", "tests/fun_test.mjs", "docs/assets/fun.js"], ["node", "tests/doom_test.mjs", "docs/assets/doom.js"], ["node", "tests/talk_test.mjs", "docs/assets/talk.js"], ["node", "tests/voice_test.mjs", "docs/assets/voice.js"], ["node", "tests/play_test.mjs", "docs/assets"],
         ["node", "tests/punk_test.mjs", "docs/slop_punkz.html"], ["node", "tests/gif_tools_test.mjs"], ["node", "tests/browser_test.mjs"], ["node", "tests/access_test.mjs", "quick"]]


def run(step):
    try:
        r = subprocess.run(step, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace",
                           env={**os.environ, "PYTHONPATH": ".", "PYTHONIOENCODING": "utf-8"})
        ok, out = r.returncode == 0, r.stdout + r.stderr
    except FileNotFoundError:
        ok, out = False, f"{step[0]} is not installed"
    print(("SKIP " if ok and "SKIP" in out else "PASS " if ok else "FAIL ") + step[1] + ("" if ok else "\n" + out[-3000:]), flush=True)
    return ok


# The builds and samebuild change docs, so they go one by one. The rest only reads and runs together.
good = [run(s) for s in STEPS[:4]]
with ThreadPoolExecutor() as pool:
    good += pool.map(run, STEPS[4:-2])
good += [run(s) for s in STEPS[-2:]]
print("ALL PASS" if all(good) else f"{good.count(False)} FAILED")
raise SystemExit(0 if all(good) else 1)
