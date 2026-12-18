"""Round-trip check, no hand labels needed.

For each starting spot in the home city: match it into city X (top 1), then match
that result back into the home city (top 3). If one of those lands within 1.5 km of
where we started, the mapping is consistent. A low score flags a city whose data
looks off (too sparse, wrong box, odd tags). Usage: python roundtrip.py [home]
"""
import json
import sys
from pathlib import Path

import numpy as np

from eval import nearest_cell
from similarity import DEFAULT_WEIGHTS, distances, km, load, top_diverse

ROOT = Path(__file__).resolve().parent.parent


def best(v, d, n):
    return top_diverse(np.argsort(distances(v, d["M"], d["cols"], DEFAULT_WEIGHTS)), d["latlon"], n=n)


def roundtrip(home, other, spots):
    ok = 0
    for s in spots:
        v = home["M"][nearest_cell(home, s["lat"], s["lon"])]
        there = best(v, other, 1)[0]
        back = best(other["M"][there], home, 3)
        ok += any(km(*home["latlon"][k], s["lat"], s["lon"]) <= 1.5 for k in back)
    return ok / len(spots)


if __name__ == "__main__":
    hk = sys.argv[1] if len(sys.argv) > 1 else "budapest"
    home = load(hk)
    spots = json.load(open(ROOT / "web/data/meta.json"))["cities"][hk].get("spots") or \
        json.load(open(ROOT / f"data/out/{hk}.spots.json"))
    keys = sorted(json.load(open(ROOT / "web/data/meta.json"))["cities"])
    rows = []
    for k in keys:
        if k == hk:
            continue
        try:
            rows.append((roundtrip(home, load(k), spots), k))
        except Exception as e:  # missing local files etc.
            print(f"{k}: skipped ({e})")
    for r, k in sorted(rows):
        print(f"{k:12s} {r:.2f} {'⚠️' if r < 0.5 else ''}")
    print(f"mean {np.mean([r for r, _ in rows]):.2f} over {len(rows)} cities, {len(spots)} start spots")
