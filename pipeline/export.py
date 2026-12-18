"""Bundle computed city fingerprints for the web app.

Usage: python export.py [city ...]
Writes web/data/<city>.json for the cities named, then rebuilds web/data/meta.json from every
city that has computed data (data/out/<city>.json).

Cell rows are compact arrays: [h3_id, lat, lon, place_index, intensity, ctx_intensity,
<local features...>, <context features...>], with scores as integers 0-100.
"""
import json
import sys
from pathlib import Path

from cities import CITIES
from eval import CASES
from similarity import DEFAULT_WEIGHTS, km

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "out"
RAW = ROOT / "data" / "raw"
WEB = ROOT / "web" / "data"

# Popular places offered as one-tap starting points, per home city.
SPOTS = {
    "budapest": [(n, la, lo) for n, la, lo, _ in CASES],
}


def load_places(key):
    """OSM neighbourhood names, if fetched (see fetch_places.py)."""
    p = RAW / f"{key}_places.json"
    if not p.exists():
        return []
    out = []
    for el in json.loads(p.read_text())["elements"]:
        t = el.get("tags", {})
        if "name" not in t:
            continue
        out.append({
            "name": t["name"],
            "en": t.get("name:en"), "hu": t.get("name:hu"),
            "lat": el["lat"], "lon": el["lon"],
            "kind": t.get("place"),
        })
    return out


RANK = {"quarter": 0, "neighbourhood": 0, "suburb": 1, "island": 1, "islet": 1, "locality": 1.5, "village": 1.5, "hamlet": 2}


def name_cells(cells, places):
    """Give each cell the nearest neighbourhood name (prefer small units when close)."""
    if not places:
        return [-1] * len(cells)
    idx = []
    for c in cells:
        best, bd = -1, 1e9
        for i, p in enumerate(places):
            d = km(c["lat"], c["lon"], p["lat"], p["lon"]) + 0.35 * RANK.get(p["kind"], 1)
            if d < bd:
                best, bd = i, d
        idx.append(best if bd < 3.0 else -1)
    return idx


# Auto-picked starting points for cities without hand-written ones: the most typical
# named neighbourhood for each kind of place.
AUTO = [
    ("🍸", ("bar", "club"), 0.7),
    ("☕", ("cafe",), 0.7),
    ("🍜", ("restaurant", "streetfood"), 0.7),
    ("🌳", ("green",), 0.3),
    ("🎨", ("alternative", "culture"), 0.8),
    ("🛍️", ("fashion",), 0.7),
]


def auto_spots(cells, names, places, center, bbox=None):
    """Pick ~7 recognisable starting spots: busy, fairly central, each a different named area."""
    import math
    picked = []

    def take(c, ni, emoji):
        p = places[ni]
        picked.append({"pi": ni, "name": p["name"], "en": p["en"], "hu": p["hu"], "e": emoji,
                       "lat": round(c["lat"], 5), "lon": round(c["lon"], 5)})

    def free(c, ni):
        return not any(q["pi"] == ni or km(c["lat"], c["lon"], q["lat"], q["lon"]) < 0.9 for q in picked)

    named = [(c, ni, km(c["lat"], c["lon"], *center)) for c, ni in zip(cells, names) if ni >= 0]
    # Distance scale follows city size: half the box width (London ~12 km, Valletta ~3 km).
    half = km(bbox[0], bbox[1], bbox[0], bbox[3]) / 2 if bbox else 6.0
    # Historic heart: where sights and history pile up (wider neighbourhood), near the centre.
    core = [(((c["f"]["landmark"] + c["f"]["history"] + c["c"]["landmark"] + c["c"]["history"]) / 4)
             * c["ci"] * math.exp(-d / (0.4 * half)), c, ni)
            for c, ni, d in named if d < 0.6 * half]
    if core:
        _, c, ni = max(core, key=lambda t: t[0])
        take(c, ni, "🏛️")
    for emoji, feats, w_int in AUTO:
        green = "green" in feats
        best, bs = None, -1
        for c, ni, d in named:
            if not free(c, ni) or (c["n"] < 3 and not green):
                continue
            sc = sum(0.4 * c["f"][f] + 0.6 * c["c"][f] for f in feats) / len(feats)
            sc *= (1 - w_int) + w_int * c["intensity"]
            sc *= math.exp(-d / ((1.4 if green else 0.9) * half))  # prefer places a visitor would know
            if sc > bs:
                best, bs = (c, ni), sc
        if best and bs > 0.12:
            take(*best, emoji)
    for q in picked:
        del q["pi"]
    return picked


def main(*keys):
    meta = {"weights": DEFAULT_WEIGHTS, "cities": {}, "spots": {}}
    for k in keys:
        d = json.loads((OUT / f"{k}.json").read_text())
        feats = d["features"]
        places = load_places(k)
        names = name_cells(d["cells"], places)
        used = sorted(set(i for i in names if i >= 0))
        remap = {old: new for new, old in enumerate(used)}
        rows = []
        for c, ni in zip(d["cells"], names):
            rows.append([c["id"], c["lat"], c["lon"], remap.get(ni, -1),
                         round(c["intensity"] * 100), round(c["ci"] * 100)]
                        + [round(c["f"][f] * 100) for f in feats]
                        + [round(c["c"][f] * 100) for f in feats])
        WEB.mkdir(parents=True, exist_ok=True)
        (WEB / f"{k}.json").write_text(json.dumps({
            "features": feats,
            "places": [{"n": places[i]["name"], "en": places[i]["en"], "hu": places[i]["hu"]} for i in used],
            "cells": rows,
        }, separators=(",", ":"), ensure_ascii=False))
        spots = ([{"name": n, "lat": la, "lon": lo} for n, la, lo in SPOTS[k]] if k in SPOTS
                 else auto_spots(d["cells"], names, places, CITIES[k]["center"], CITIES[k]["bbox"]))
        (OUT / f"{k}.spots.json").write_text(json.dumps(spots, ensure_ascii=False))
        print(f"{k}: {len(rows)} cells, {len(used)} place names, "
              f"{(WEB / f'{k}.json').stat().st_size // 1024} KB")
    write_meta()


def write_meta():
    meta = {"weights": DEFAULT_WEIGHTS, "cities": {}, "spots": {}}
    for k, c in CITIES.items():
        if not (WEB / f"{k}.json").exists() or not (OUT / f"{k}.spots.json").exists():
            continue
        res = json.loads((OUT / f"{k}.json").read_text())["res"]
        meta["cities"][k] = {"name": c["name"], "cc": c["cc"], "center": c["center"], "res": res}
        meta["spots"][k] = json.loads((OUT / f"{k}.spots.json").read_text())
    (WEB / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, separators=(",", ":")))
    print(f"meta: {len(meta['cities'])} cities")


if __name__ == "__main__":
    main(*sys.argv[1:])
