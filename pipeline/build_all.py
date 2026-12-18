"""Download and compute every city in cities.py, one after another, politely.

Usage: python -u build_all.py            (resumable: cities already exported are skipped)
Each city: fetch.py -> fetch_places.py -> compute.py -> export.py <city>. meta.json is
rewritten after every city, so the website picks up new cities as they become ready.
Raw Overpass files are gzipped afterwards to save disk space.
"""
import gzip
import subprocess
import sys
import time
from pathlib import Path

from cities import CITIES

HERE = Path(__file__).resolve().parent
RAW = HERE.parent / "data" / "raw"
WEB = HERE.parent / "web" / "data"
PY = sys.executable

# Most visited first, so the useful ones arrive early.
FIRST = ["paris", "rome", "barcelona", "amsterdam", "prague", "vienna", "lisbon", "madrid", "istanbul",
         "athens", "dublin", "copenhagen", "milan", "florence", "venice", "munich", "valletta", "krakow",
         "porto", "edinburgh", "brussels", "stockholm", "warsaw", "zagreb", "dubrovnik", "split", "seville",
         "nice", "naples", "oslo", "helsinki", "reykjavik", "ljubljana", "bratislava", "tallinn", "riga",
         "vilnius", "bucharest", "sofia", "belgrade"]
ORDER = [k for k in FIRST if k in CITIES] + [k for k in CITIES if k not in FIRST]


def step(args, timeout):
    r = subprocess.run([PY, "-u", *args], cwd=HERE, timeout=timeout, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError((r.stderr or r.stdout).strip().splitlines()[-1][:200])
    return r.stdout.strip().splitlines()[-1] if r.stdout.strip() else ""


def build(k):
    step(["fetch.py", k], 2400)
    step(["fetch_places.py", k], 600)
    step(["compute.py", k], 1200)
    out = step(["export.py", k], 600)
    for part in ("pois", "areas"):
        p = RAW / f"{k}_{part}.json"
        if p.exists():
            (RAW / f"{k}_{part}.json.gz").write_bytes(gzip.compress(p.read_bytes()))
            p.unlink()
    return out


def main():
    todo = [k for k in ORDER if not (WEB / f"{k}.json").exists()]
    print(f"{len(todo)} cities to build", flush=True)
    failed = []
    for rnd in (1, 2):
        for k in todo:
            t = time.time()
            try:
                print(f"[{time.strftime('%H:%M')}] {k}: {build(k)} ({time.time() - t:.0f}s)", flush=True)
            except Exception as e:  # keep going; retried in round 2
                print(f"[{time.strftime('%H:%M')}] {k}: FAILED {e}", flush=True)
                failed.append(k)
            time.sleep(5)
        if not failed:
            break
        todo, failed = failed, []
        print(f"round 2: retrying {len(todo)}", flush=True)
        time.sleep(120)
    print("done; still missing:", failed or "none", flush=True)


if __name__ == "__main__":
    main()
