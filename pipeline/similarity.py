"""Shared matching logic (mirrored in the web app's JavaScript)."""
import json
import math
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent / "data" / "out"

# Hand-set starting weights (kept for comparison).
BASELINE_WEIGHTS = {"intensity": 1.5, "green": 2.5, "water": 0.7, "daily": 0.5, "family": 0.5, "_ctx": 1.0}
# Tuned jointly on the London + Berlin cases (see eval.py). Several random seeds gave
# different optima, so this picks a balanced one close to the hand-set baseline.
DEFAULT_WEIGHTS = {"intensity": 4.5,  # was 1.5; Dec 18: x3 raised mrr .683->.706, hit@3 .835->.872, round-trip .51->.57
                   "green": 2.5, "water": 1, "daily": 1, "family": 0.5,
                   "history": 2, "landmark": 0.5, "fashion": 0.5, "hotel": 0.25,
                   "_ctx": 1.0}  # multiplier for the wider-quarter ("context") features


def load(city: str) -> dict:
    d = json.loads((OUT / f"{city}.json").read_text())
    feats = d["features"]
    d["cols"] = feats + ["intensity"] + ["ctx_" + f for f in feats] + ["ctx_intensity"]
    d["M"] = np.array([[c["f"][f] for f in feats] + [c["intensity"]] +
                       [c["c"][f] for f in feats] + [c["ci"]] for c in d["cells"]])
    d["latlon"] = np.array([[c["lat"], c["lon"]] for c in d["cells"]])
    d["by_id"] = {c["id"]: i for i, c in enumerate(d["cells"])}
    return d


def km(a_lat, a_lon, b_lat, b_lon):
    return math.hypot(a_lat - b_lat, (a_lon - b_lon) * math.cos(math.radians(a_lat))) * 111.2


def distances(v: np.ndarray, M: np.ndarray, cols: list, weights: dict) -> np.ndarray:
    w = np.array([weights.get(c.removeprefix("ctx_"), 1.0) * (weights.get("_ctx", 1.0) if c.startswith("ctx_") else 1.0)
                  for c in cols])
    return np.sqrt((((M - v) ** 2) * w).sum(1))


def top_diverse(order, latlon, n=5, min_km=1.2):
    """Pick the n best cells, skipping ones within min_km of an already-picked cell."""
    out = []
    for k in order:
        la, lo = latlon[k]
        if any(km(la, lo, *latlon[j]) < min_km for j in out):
            continue
        out.append(k)
        if len(out) == n:
            break
    return out
