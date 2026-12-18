"""Turn raw OSM data into a per-hexagon "fingerprint" for a city.

Usage: python compute.py <city_key>
Writes data/out/<city_key>.json
"""
import json
import sys
from collections import defaultdict
from pathlib import Path

import h3
import numpy as np

from cities import CITIES

import os

RES = int(os.environ.get("RES", 9))        # 9: ~0.1 km² hexagons (~175 m edge)
FINE = RES + 2                             # fine grid for parks / water (49 per cell)
LOCAL_K = int(os.environ.get("LOCAL_K", 1))
LOCAL_DECAY = float(os.environ.get("LOCAL_DECAY", 0.5))
CTX_K = int(os.environ.get("CTX_K", 4))
CTX_DECAY = float(os.environ.get("CTX_DECAY", 0.8))
MIN_POIS = float(os.environ.get("MIN_POIS", 1.0))
PRIOR = float(os.environ.get("PRIOR", 6.0))
# Small towns: blend the within-city rank with an absolute density scale, so a
# quiet Venice alley is not ranked "as empty as" a Budapest suburb. 0 = pure rank.
ABS_MIX = float(os.environ.get("ABS_MIX", 0.5))
ABS_REF = float(os.environ.get("ABS_REF", 40.0))  # smoothed POIs per cell that counts as "full"
RARE_MIN = float(os.environ.get("RARE_MIN", 0))  # >0 treats a category this rare city-wide as absent; tried 3 and 8, both worse
# Category mix: blend the within-city rank with the location quotient itself on a
# fixed scale (LQ 1/LQ_SPAN -> 0, 1 -> 0.5, LQ_SPAN -> 1). Ranks stretch noise to the
# full 0..1 range in a 150-cell town; the fixed scale does not. 0 = pure rank.
CAT_MIX = float(os.environ.get("CAT_MIX", 0.7))
LQ_SPAN = float(os.environ.get("LQ_SPAN", 4.0))
TIES = os.environ.get("TIES", "avg")  # "avg": tied scores share one rank; "order": old behaviour
ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data" / "out"

FASHION = {"clothes", "shoes", "boutique", "jewelry", "cosmetics", "perfumery",
           "bag", "watches", "fashion_accessories", "department_store"}
ALT_SHOPS = {"second_hand", "music", "tattoo", "art", "books", "musical_instrument",
             "frame", "antiques", "vintage", "records", "comic"}
DAILY = {"supermarket", "convenience", "bakery", "butcher", "greengrocer",
         "chemist", "hairdresser", "laundry", "dry_cleaning", "kiosk"}
HISTORIC_MAJOR = {"castle", "monument", "palace", "city_gate", "ruins", "fort",
                  "church", "building", "citywalls", "manor", "archaeological_site",
                  "tower", "bridge"}

# Feature name -> human label (used in the UI)
FEATURES = ["cafe", "bar", "club", "restaurant", "streetfood", "culture",
            "history", "tourism", "landmark", "hotel", "alternative", "fashion",
            "daily", "family", "green", "water"]


def historic_weight(h: str, memorial: str | None) -> float:
    """Big historic sights count fully; plaques, stolpersteine, tombs barely."""
    if h in HISTORIC_MAJOR:
        return 1.0
    if h == "memorial":
        return 0.5 if memorial in ("statue", "bust", "war_memorial", "sculpture", None) else 0.1
    if h in ("boundary_stone", "tomb", "wayside_cross", "wayside_shrine", "milestone"):
        return 0.05
    return 0.4


def classify(tags: dict) -> list[tuple[str, float]]:
    """Map one OSM element's tags to weighted feature hits."""
    hits = []
    a = tags.get("amenity")
    t = tags.get("tourism")
    s = tags.get("shop")
    h = tags.get("historic")
    if a in ("cafe", "ice_cream"):
        hits.append(("cafe", 1))
    if a in ("bar", "pub", "biergarten"):
        hits.append(("bar", 1))
    if a == "nightclub":
        hits.append(("club", 1))
    if a == "restaurant":
        hits.append(("restaurant", 1))
    if a in ("fast_food", "food_court", "marketplace"):
        hits.append(("streetfood", 1))
    if a in ("theatre", "cinema", "arts_centre") or t in ("museum", "gallery"):
        hits.append(("culture", 1))
    if h:
        hits.append(("history", historic_weight(h, tags.get("memorial"))))
    if t in ("museum",):
        hits.append(("history", 0.5))
    if t in ("attraction", "viewpoint"):
        hits.append(("tourism", 1))
    if t in ("hotel", "hostel"):
        hits.append(("hotel", 1))
    # Notable places: has a Wikipedia/Wikidata link and is not a shop or hotel.
    if (tags.get("wikidata") or tags.get("wikipedia")) and not s and t not in ("hotel", "hostel"):
        hits.append(("landmark", 1))
    if t == "artwork" or s in ALT_SHOPS:
        hits.append(("alternative", 1))
    if s in FASHION:
        hits.append(("fashion", 1))
    if s in DAILY:
        hits.append(("daily", 1))
    if tags.get("leisure") == "playground":
        hits.append(("family", 1))
    return hits


def element_point(el: dict):
    if el["type"] == "node":
        return el["lat"], el["lon"]
    c = el.get("center")
    return (c["lat"], c["lon"]) if c else None


def assemble_rings(segments: list[list[tuple]]) -> list[list[tuple]]:
    """Join a multipolygon's outer member ways end-to-end into closed rings."""
    segs = [list(s) for s in segments if len(s) >= 2]
    rings = []
    while segs:
        ring = segs.pop(0)
        changed = True
        while ring[0] != ring[-1] and changed:
            changed = False
            for i, s in enumerate(segs):
                if s[0] == ring[-1]:
                    ring += s[1:]
                elif s[-1] == ring[-1]:
                    ring += s[::-1][1:]
                elif s[-1] == ring[0]:
                    ring = s[:-1] + ring
                elif s[0] == ring[0]:
                    ring = s[::-1][:-1] + ring
                else:
                    continue
                segs.pop(i)
                changed = True
                break
        rings.append(ring)
    return rings


def ring_cells(ring: list) -> set:
    """Fine-grid cells inside a closed ring (empty if the ring is degenerate)."""
    if len(ring) < 4 or ring[0] != ring[-1]:
        return set()
    try:
        return set(h3.polygon_to_cells(h3.LatLngPoly(ring), FINE))
    except Exception:
        return set()


def rasterise_areas(elements: list) -> tuple[dict, dict]:
    """Return {res8_cell: green_fraction}, {res8_cell: water_fraction}."""
    green_fine, water_fine = set(), set()
    for el in elements:
        tags = el.get("tags", {})
        is_water = tags.get("natural") == "water" or "waterway" in tags
        target = water_fine if is_water else green_fine
        lines = []
        if el["type"] == "way" and "geometry" in el:
            lines.append([(p["lat"], p["lon"]) for p in el["geometry"]])
        elif el["type"] == "relation":
            outer = [[(p["lat"], p["lon"]) for p in m["geometry"]]
                     for m in el.get("members", [])
                     if "geometry" in m and m.get("role") in ("outer", "", "main_stream", "side_stream")]
            if tags.get("type") == "multipolygon":
                # Fill outer rings, then cut out inner rings (islands in a river,
                # ponds in a park), otherwise Margitsziget counts as Danube.
                inner = [[(p["lat"], p["lon"]) for p in m["geometry"]]
                         for m in el.get("members", []) if "geometry" in m and m.get("role") == "inner"]
                filled = set()
                for ring in assemble_rings(outer):
                    filled |= ring_cells(ring)
                for ring in assemble_rings(inner):
                    filled -= ring_cells(ring)
                target |= filled
                continue
            else:
                lines.extend(outer)
        for pts in lines:
            closed = len(pts) > 3 and pts[0] == pts[-1]
            if closed and tags.get("waterway") in (None, "riverbank"):
                try:
                    cells = h3.polygon_to_cells(h3.LatLngPoly(pts), FINE)
                except Exception:
                    cells = []
                target.update(cells)
                if not cells:  # tiny polygon: keep its centroid
                    la = sum(p[0] for p in pts) / len(pts)
                    lo = sum(p[1] for p in pts) / len(pts)
                    target.add(h3.latlng_to_cell(la, lo, FINE))
            elif tags.get("waterway"):
                # line (river centerline): mark the fine cells it passes through
                for (a1, o1), (a2, o2) in zip(pts, pts[1:]):
                    for i in range(6):
                        f = i / 5
                        target.add(h3.latlng_to_cell(a1 + (a2 - a1) * f, o1 + (o2 - o1) * f, FINE))
    per = 7 ** (FINE - RES)

    def frac(fine):
        acc = defaultdict(int)
        for c in fine:
            acc[h3.cell_to_parent(c, RES)] += 1
        return {k: min(1.0, v / per) for k, v in acc.items()}

    return frac(green_fine), frac(water_fine)


def load_raw(name):
    """Raw Overpass JSON; build_all.py gzips it once a city is done."""
    import gzip
    p = RAW / name
    if p.exists():
        return json.loads(p.read_text())
    return json.loads(gzip.decompress((RAW / (name + ".gz")).read_bytes()))


def main(key: str) -> None:
    city = CITIES[key]
    s, w, n, e = city["bbox"]
    pois = load_raw(f"{key}_pois.json")["elements"]
    areas = load_raw(f"{key}_areas.json")["elements"]

    counts = defaultdict(lambda: defaultdict(float))
    total = defaultdict(float)
    for el in pois:
        p = element_point(el)
        if not p or not (s <= p[0] <= n and w <= p[1] <= e):
            continue
        cell = h3.latlng_to_cell(p[0], p[1], RES)
        total[cell] += 1
        for f, wgt in classify(el.get("tags", {})):
            counts[cell][f] += wgt
            counts[cell]["_hits"] += wgt

    green, water = rasterise_areas(areas)

    # All cells in the bbox
    box = h3.LatLngPoly([(s, w), (s, e), (n, e), (n, w)])
    cells = sorted(h3.polygon_to_cells(box, RES))
    idx = {c: i for i, c in enumerate(cells)}

    raw = np.zeros((len(cells), len(FEATURES)))
    for c, i in idx.items():
        for j, f in enumerate(FEATURES):
            if f == "green":
                raw[i, j] = green.get(c, 0.0)
            elif f == "water":
                raw[i, j] = water.get(c, 0.0)
            else:
                raw[i, j] = counts[c][f]
    tot = np.array([total[c] for c in cells])
    hits = np.array([counts[c]["_hits"] for c in cells])

    # Two scales: the street you stand on ("local") and the wider quarter ("context").
    local = smooth(cells, idx, raw, tot, hits, LOCAL_K, LOCAL_DECAY)
    ctx = smooth(cells, idx, raw, tot, hits, CTX_K, CTX_DECAY)

    gi, wi = FEATURES.index("green"), FEATURES.index("water")
    # "Active" cells: something to do there, or a real park. Open water is dropped.
    active = ((local[1] >= MIN_POIS) | (local[0][:, gi] > 0.4)) & (raw[:, wi] < 0.6)
    act_idx = np.where(active)[0]

    f_loc, i_loc = normalise(local, act_idx)
    f_ctx, i_ctx = normalise(ctx, act_idx)

    out = []
    for i in act_idx:
        c = cells[i]
        lat, lon = h3.cell_to_latlng(c)
        out.append({
            "id": c, "lat": round(lat, 5), "lon": round(lon, 5),
            "intensity": round(float(i_loc[i]), 3),
            "f": {f: round(float(f_loc[i, j]), 3) for j, f in enumerate(FEATURES)},
            "ci": round(float(i_ctx[i]), 3),
            "c": {f: round(float(f_ctx[i, j]), 3) for j, f in enumerate(FEATURES)},
            "n": int(round(local[1][i] * 1)),
        })
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{key}.json").write_text(json.dumps({
        "city": city["name"], "center": city["center"], "res": RES,
        "features": FEATURES, "cells": out,
    }))
    print(f"{key}: res {RES}, {len(cells)} cells in bbox, {len(out)} active")


def smooth(cells, idx, raw, tot, hits, k, decay):
    """Distance-weighted average over a k-ring: weight = decay ** ring_distance."""
    S = np.zeros_like(raw)
    T = np.zeros_like(tot)
    Hh = np.zeros_like(hits)
    for c, i in idx.items():
        acc, wsum, tacc, hacc = np.zeros(raw.shape[1]), 0.0, 0.0, 0.0
        for dist, ring in enumerate(h3.grid_ring(c, r) for r in range(k + 1)):
            wgt = decay ** dist
            for nb in ring:
                j = idx.get(nb)
                if j is None:
                    continue
                acc += raw[j] * wgt
                tacc += tot[j] * wgt
                hacc += hits[j] * wgt
                wsum += wgt
        S[i], T[i], Hh[i] = acc / wsum, tacc / wsum, hacc / wsum
    return S, T, Hh


def normalise(scale, act_idx):
    """Within-city normalisation.

    Raw density makes every downtown cell look the same, so point features use
    the *mix*: how over-represented a category is here compared with the whole
    city (a location quotient over all classified hits, so categories compete),
    ranked within the city. Density is returned separately as intensity.
    """
    S, T, Hh = scale
    norm = np.zeros_like(S)
    city_tot = Hh[act_idx].sum()
    for j, f in enumerate(FEATURES):
        col = S[act_idx, j]
        if f in ("green", "water"):
            norm[act_idx, j] = np.clip(col * (2.0 if f == "water" else 1.0), 0, 1)
            continue
        share_city = col.sum() / city_tot
        if col.sum() <= RARE_MIN or share_city == 0:
            # Barely there (Andorra has no clubs): ranking a handful of stray tags
            # would invent a "club quarter", so every cell gets 0 instead.
            norm[act_idx, j] = 0.0
            continue
        lq = (col + PRIOR * share_city) / (Hh[act_idx] + PRIOR) / share_city
        score = np.log(lq)
        fixed = np.clip(0.5 + score / (2 * np.log(LQ_SPAN)), 0, 1)
        norm[act_idx, j] = (1 - CAT_MIX) * rank01(score) + CAT_MIX * fixed
    lt = np.log1p(T[act_idx])
    inten = np.zeros(len(T))
    inten[act_idx] = (1 - ABS_MIX) * rank01(lt) + ABS_MIX * np.clip(lt / np.log1p(ABS_REF), 0, 1)
    return norm, inten


def rank01(x):
    """Rank scaled to 0..1. Ties share their average rank (else order decides them)."""
    r = x.argsort().argsort().astype(float)
    if TIES == "avg":
        _, inv = np.unique(np.round(x, 9), return_inverse=True)
        r = (np.bincount(inv, r) / np.bincount(inv))[inv]
    return r / max(1, len(x) - 1)


if __name__ == "__main__":
    main(sys.argv[1])
