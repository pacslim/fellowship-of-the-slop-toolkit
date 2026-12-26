# Runs the build a second time and compares every file in docs and dataset. Waits for files that are briefly locked. Run from the main folder.
import hashlib, pathlib, subprocess, sys, time
def read(p):
    for _ in range(60):
        try: return p.read_bytes()
        except PermissionError: waits.append(p); time.sleep(1)
    raise SystemExit(f"FAIL: {p} stayed locked")
def snap(): return {str(p): hashlib.sha256(read(p)).hexdigest() for d in ("docs", "dataset") for p in sorted(pathlib.Path(d).rglob("*")) if p.is_file()}
waits = []
a = snap()
for s in ("build_site.py", "build_ai.py", "build_offline.py"):
    r = subprocess.run([sys.executable, s], capture_output=True, text=True)
    if r.returncode: raise SystemExit(f"FAIL: {s}\n{r.stdout}\n{r.stderr}")
b = snap()
diff = [k for k in a.keys() | b.keys() if a.get(k) != b.get(k)]
print(f"files compared: {len(a)} before, {len(b)} after; waited for a lock {len(waits)} times")
print("second build identical: pass" if a and not diff else f"FAIL, different: {diff}")
raise SystemExit(0 if a and not diff else 1)
