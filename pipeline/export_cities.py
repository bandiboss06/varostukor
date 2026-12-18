"""Build web/data/cities.json for the "Where next?" recommender.

Starts from the hand-estimated profiles (city_profiles.py) and, for cities whose
centre has been counted in OSM (fetch_city_stats.py), blends measured densities into
the features OSM can measure. Re-run any time more stats have arrived.

Usage: python export_cities.py
"""
import json
import math
from pathlib import Path

import numpy as np

from city_profiles import CITIES, FEATURES
from fetch_city_stats import OUT as STATS, RADIUS_KM

WEB = Path(__file__).resolve().parent.parent / "web" / "data"
BLEND = 0.5  # share of the measured value where OSM data exists

# feature -> how to measure it from the counts
MEASURED = {
    "night": lambda s: s["bar"] + 3 * s["club"],
    "food": lambda s: s["restaurant"],
    "hist": lambda s: s["historic"],
    "culture": lambda s: s["culture"],
    "nature": lambda s: s["park"],
    "cafe": lambda s: s["cafe"],  # OSM-only feature
}


def main():
    stats = json.loads(STATS.read_text()) if STATS.exists() else {}
    area = math.pi * RADIUS_KM ** 2
    feats = FEATURES + ["cafe"]
    rows = {name: dict(zip(FEATURES, vals)) for name, _c, _la, _lo, *vals in CITIES}
    for r in rows.values():
        r["cafe"] = 2.5  # neutral until measured

    measured = [n for n in rows if n in stats]
    for f, fn in MEASURED.items():
        if len(measured) < 8:
            break  # too few cities to rank against
        dens = np.array([math.log1p(fn(stats[n]) / area) for n in measured])
        ranks = dens.argsort().argsort() / max(1, len(dens) - 1) * 5
        for n, v in zip(measured, ranks):
            rows[n][f] = round((1 - BLEND) * rows[n][f] + BLEND * float(v), 2) if f != "cafe" else round(float(v), 2)

    out = [{
        "name": name, "cc": cc, "lat": lat, "lon": lon,
        "osm": name in stats,
        "f": [rows[name][f] for f in feats],
    } for name, cc, lat, lon, *_ in CITIES]
    WEB.mkdir(parents=True, exist_ok=True)
    (WEB / "cities.json").write_text(json.dumps({"features": feats, "cities": out}, ensure_ascii=False))
    print(f"{len(out)} cities, {len(measured)} with OSM data")


if __name__ == "__main__":
    main()
