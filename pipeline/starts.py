"""Concrete places to start a walk, for the cities with a guided answer.

Usage: python starts.py berlin [city ...]      (needs network, not data/raw)

Reads the same OpenStreetMap data as the map itself, from OpenFreeMap's zoom-14 vector tiles,
and writes web/data/starts/<city>.json:
  streets: [name, lat, lon, kind, count]  the busiest ~400 m stretch of a street and how many
                                          mapped places of that kind stand on it
  sights:  [name, name_en, name_hu, lat, lon, kind, fame]  fame = number of languages the name is
                                          translated to in OpenStreetMap, a rough guide to how known it is
The area looked at is the city's box in web/data/<city>.json. Nothing here says a place is good:
the site may only claim what the counts show.
"""
import collections
import concurrent.futures as cf
import gzip
import json
import math
import sys
import time
import urllib.request
from pathlib import Path

import mapbox_vector_tile

from similarity import km

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web" / "data"
CACHE = ROOT / "data" / "raw" / "tiles14"
Z = 14

STREET_KINDS = {
    "cafe": {"cafe"},
    "bar": {"bar", "pub", "biergarten", "nightclub"},
    "food": {"restaurant", "fast_food"},
    "shop": {"clothes", "shoes", "boutique", "jewelry", "cosmetics", "perfumery", "bag", "watches",
             "fashion_accessories", "department_store"},
    "alt": {"second_hand", "music", "tattoo", "art", "books", "musical_instrument", "frame", "antiques",
            "vintage", "records", "comic", "gallery"},
}
SIGHT_KINDS = {
    "museum": "culture", "gallery": "culture", "theatre": "culture", "arts_centre": "culture",
    "castle": "history", "monument": "history", "ruins": "history", "city_gate": "history", "fort": "history",
    "archaeological_site": "history", "palace": "history",
    "attraction": "sight", "viewpoint": "sight", "marketplace": "market",
    "park": "green", "garden": "green", "nature_reserve": "green", "zoo": "green",
}
MIN_COUNT = 5       # fewer than this is not a "street full of cafés"
STREET_M = 35       # a place belongs to a street this close to it
REACH_KM = 0.2      # half the stretch
MIN_FAME = 4


def get(url):
    for a in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            b = urllib.request.urlopen(req, timeout=40).read()
            return gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b
        except Exception as e:
            err = e
            time.sleep(1 + 2 * a)
    raise err


def tile_xy(lat, lon):
    n = 2 ** Z
    return (int((lon + 180) / 360 * n),
            int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n))


def to_latlon(x, y, px, py, ext):
    n = 2 ** Z
    lon = (x + px / ext) / n * 360 - 180
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y + py / ext) / n))))
    return lat, lon


def seg_dist(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = 0 if dx == dy == 0 else max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)


def read_tile(url, x, y):
    """Places on streets [(street, kind, lat, lon)] and sights of one tile."""
    p = CACHE / f"{x}_{y}.pbf"
    if not p.exists():
        p.write_bytes(get(url.format(z=Z, x=x, y=y)))
    d = mapbox_vector_tile.decode(p.read_bytes(), default_options={"y_coord_down": True})
    if "poi" not in d:
        return [], []
    ext = d["poi"]["extent"]
    metres = 40075016.7 * math.cos(math.radians(to_latlon(x, y, 0, 0, ext)[0])) / 2 ** Z / ext
    lines = []
    for f in d.get("transportation_name", {}).get("features", []):
        name, g = f["properties"].get("name"), f["geometry"]
        if name and f["properties"].get("class") not in ("motorway", "trunk", "rail", "transit", "ferry"):
            for part in ([g["coordinates"]] if g["type"] == "LineString" else
                         g["coordinates"] if g["type"] == "MultiLineString" else []):
                lines.append((name, part))
    on_street, sights = [], []
    for f in d["poi"]["features"]:
        px, py = f["geometry"]["coordinates"] if f["geometry"]["type"] == "Point" else f["geometry"]["coordinates"][0]
        if not (0 <= px < ext and 0 <= py < ext):
            continue  # belongs to the neighbouring tile
        pr = f["properties"]
        sub, name = pr.get("subclass"), pr.get("name")
        lat, lon = to_latlon(x, y, px, py, ext)
        for kind, subs in STREET_KINDS.items():
            if sub in subs:
                best = min(((min(seg_dist((px, py), a, b) for a, b in zip(l, l[1:])), n) for n, l in lines if len(l) > 1),
                           default=(1e9, None))
                if best[0] * metres <= STREET_M:
                    on_street.append((best[1], kind, lat, lon))
        if name and sub in SIGHT_KINDS:
            fame = sum(k.startswith("name:") for k in pr)
            sights.append([name, pr.get("name:en"), pr.get("name:hu"), round(lat, 5), round(lon, 5), SIGHT_KINDS[sub], fame])
    return on_street, sights


def busiest(points):
    """Greedy: the spot with most places within reach, then the next one, while enough are left."""
    out = []
    while len(points) >= MIN_COUNT:
        near = max(([q for q in points if km(*p, *q) <= REACH_KM] for p in points), key=len)
        if len(near) < MIN_COUNT:
            break
        out.append((sum(p[0] for p in near) / len(near), sum(p[1] for p in near) / len(near), len(near)))
        points = [p for p in points if p not in near]
    return out


def main(*keys):
    url = json.loads(get("https://tiles.openfreemap.org/planet"))["tiles"][0]
    CACHE.mkdir(parents=True, exist_ok=True)
    (WEB / "starts").mkdir(exist_ok=True)
    for k in keys:
        cells = json.loads((WEB / f"{k}.json").read_text())["cells"]
        la, lo = [c[1] for c in cells], [c[2] for c in cells]
        (x0, y1), (x1, y0) = tile_xy(min(la), min(lo)), tile_xy(max(la), max(lo))
        tiles = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
        by_street, sights = collections.defaultdict(list), {}
        with cf.ThreadPoolExecutor(8) as ex:
            for on, si in ex.map(lambda q: read_tile(url, *q), tiles):
                for name, kind, lat, lon in on:
                    by_street[name, kind].append((lat, lon))
                for s in si:
                    if s[6] >= MIN_FAME:
                        old = sights.get(s[0])
                        if not old or s[6] > old[6]:
                            sights[s[0]] = s
        streets = [[name, round(a, 5), round(b, 5), kind, n]
                   for (name, kind), pts in by_street.items() for a, b, n in busiest(pts)]
        streets.sort(key=lambda s: (-s[4], s[0]))
        out = WEB / "starts" / f"{k}.json"
        out.write_text(json.dumps({"streets": streets, "sights": sorted(sights.values(), key=lambda s: (-s[6], s[0]))},
                                  separators=(",", ":"), ensure_ascii=False))
        print(f"{k}: {len(tiles)} tiles, {len(streets)} streets, {len(sights)} sights, {out.stat().st_size // 1024} KB", flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
