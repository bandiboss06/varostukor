"""Rebuild the cities in cities.BOX_FIX with their new boxes, after build_all.py is done.

Old raw files go to data/raw/_old/ first; if a rebuild fails they are put back, and the
site keeps serving the old export meanwhile, rebuilt from the old raw data with the current
compute.py. Usage: python -u rebuild_boxes.py [wait_pid] (env KEYS=a,b limits the cities)
"""
import os
import shutil
import sys
import time

from build_all import RAW, build, step
from cities import BOX_FIX


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


if __name__ == "__main__":
    if len(sys.argv) > 1:
        pid = int(sys.argv[1])
        while alive(pid):
            time.sleep(60)
    old = RAW / "_old"
    old.mkdir(exist_ok=True)
    keys = os.environ.get("KEYS", "").split(",") if os.environ.get("KEYS") else list(BOX_FIX)
    for k in keys:
        moved = []
        for f in RAW.glob(f"{k}_*"):
            shutil.move(str(f), old / f.name)
            moved.append(f.name)
        t = time.time()
        try:
            print(f"[{time.strftime('%H:%M')}] {k}: {build(k)} ({time.time() - t:.0f}s)", flush=True)
        except Exception as e:
            print(f"[{time.strftime('%H:%M')}] {k}: FAILED {e} -> restoring old data", flush=True)
            for f in RAW.glob(f"{k}_*"):
                f.unlink()
            for name in moved:
                shutil.move(str(old / name), RAW / name)
            try:  # keep the old box, but with today's feature maths
                step(["compute.py", k], 1200)
                step(["export.py", k], 600)
            except Exception as e2:
                print(f"  re-export from old data failed too: {e2}", flush=True)
        time.sleep(5)
    print("rebuild done", flush=True)
