"""Checks the Site's memory (dataset/memory.md) and everything build_memory.py makes from it. Run build_site.py first. From the main folder: python tests/memory_test.py"""
import collections, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import build_memory, build_site

bad = []


def check(name, wrong):
    print(("FAIL " if wrong else "PASS ") + name + (f": {wrong}" if wrong else ""))
    if wrong:
        bad.append(name)


parts, topics = build_memory.read(build_site.numbers())
talk = [(t, a) for t in topics for a in t["talk"]]
pages = {f.name: f.read_text("utf-8") for f in (ROOT / "docs").glob("*.html") if f.name != "fellowship-offline.html"}
here = lambda to: (ROOT / "docs" / to.split("#")[0]).is_file() and ("#" not in to or f'id="{to.split("#")[1]}"' in pages[to.split("#")[0]])

check("every link goes to a place that exists", sorted({to for t, a in talk for to in (a["link"], t["link"]) if not here(to)}))
check("every topic says whose it is", [t["title"] for t in topics if not t["by"] or not t["link"]])
check("answers are short", [a["answer"][:50] for _, a in talk if len(a["answer"]) > 300])
check("no question is asked twice", [q for q, n in collections.Counter(q.lower().strip("?!. ") for _, a in talk for q in a["ask"]).items() if n > 1])
check("no answer is given twice", [a for a, n in collections.Counter(a["answer"] for _, a in talk).items() if n > 1])
check("every number is filled in", [a["answer"][:50] for _, a in talk if re.search(r"\{\w+\}", a["answer"])])
check("no links or accounts in an answer", [a["answer"][:50] for _, a in talk if re.search(r"https?:|@\w", a["answer"])])

load = lambda f: [json.loads(line) for line in (ROOT / "dataset" / f).read_text("utf-8").splitlines()]
chat, texts, meta = load("slopperbot-chat.jsonl"), load("slopperbot-text.jsonl"), json.loads((ROOT / "dataset/dataset-metadata.json").read_text("utf-8"))
check("a chat is a rule, a question and an answer", [c["id"] for c in chat if [m["role"] for m in c["messages"]] != ["system", "user", "assistant"] or not all(m["content"].strip() for m in c["messages"])])
check("every line says where it comes from and whose it is", [c["topic"] for c in chat + texts if not c["source"].startswith(build_site.SITE) or not c["credit"]])
check("the same id has the same answer", [i for i, n in collections.Counter(i for i, _ in {(c["id"], c["messages"][2]["content"]) for c in chat}).items() if n > 1])
check("every question is in the dataset", len(chat) - sum(len(a["ask"]) for _, a in talk))
# https://github.com/Kaggle/kaggle-api/blob/main/docs/datasets_metadata.md
check("Kaggle takes the title, the subtitle and the licence", not (6 <= len(meta["title"]) <= 50 and 20 <= len(meta["subtitle"]) <= 80 and 3 <= len(meta["id"].split("/")[1]) <= 50 and meta["licenses"] == [{"name": "CC-BY-4.0"}]))
check("and finds the files", [r["path"] for r in meta["resources"] if not (ROOT / "dataset" / r["path"]).is_file()])

card = json.loads((ROOT / "docs/ai/the-site.json").read_text("utf-8"))["data"]
check("the character card has its lorebook", len(card["character_book"]["entries"]) - sum(not t["live"] for t in topics))
check("and knows who it is talking to", [k for k in ("description", "first_mes", "mes_example", "post_history_instructions") if not card[k] or "Visitor" in card[k]])
raise SystemExit(1 if bad else 0)
