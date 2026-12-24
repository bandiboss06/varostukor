"""Concrete places to start a walk, for the cities with a guided answer.

Usage: python starts.py berlin [city ...]      (needs network, not data/raw)

Reads the same OpenStreetMap data as the map itself, from OpenFreeMap's zoom-14 vector tiles,
and writes web/data/starts/<city>.json:
  streets: [name, lat, lon, kind, count, line, examples]
           the busiest ~400 m stretch of a street, how many mapped places of that kind stand on it,
           its course on the map ([[lat, lon, lat, lon...], ...]) and up to three of the places by name
           (the ones nearest the middle: examples, not a selection)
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
# Kinds that are mostly ordinary places, so only the widely known ones count: subclass -> (kind, least fame).
# In the tiles a church has its religion as subclass, and Casa Batlló is filed as an artwork.
FAMOUS_KINDS = {
    **{k: ("history", 15) for k in ("christian", "jewish", "muslim", "buddhist", "hindu", "sikh")},
    "artwork": ("sight", 30), "townhall": ("history", 20), "cemetery": ("green", 25), "library": ("culture", 36),
    "water_park": ("sight", 20),
}
# Landmarks filed as offices, next to hundreds of real offices: named one by one.
LANDMARKS = {"Országház": "history", "Assemblée nationale": "history"}
# Entries that turned out not to be a sight when looked at (a grave, an embassy, a monument long gone): {city: [names]}.
SKIP = json.loads((Path(__file__).parent / "starts_skip.json").read_text())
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


def inside(p, rings):
    hit = False
    for ring in rings:
        for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
            if (y1 > p[1]) != (y2 > p[1]) and p[0] < (x2 - x1) * (p[1] - y1) / (y2 - y1) + x1:
                hit = not hit
    return hit


def read_tile(url, x, y):
    """Places on streets [(street, kind, lat, lon, place name)], sights and named street lines of one tile."""
    p = CACHE / f"{x}_{y}.pbf"
    if not p.exists():
        p.write_bytes(get(url.format(z=Z, x=x, y=y)))
    d = mapbox_vector_tile.decode(p.read_bytes(), default_options={"y_coord_down": True})
    if "poi" not in d:
        return [], [], []
    ext = d["poi"]["extent"]
    metres = 40075016.7 * math.cos(math.radians(to_latlon(x, y, 0, 0, ext)[0])) / 2 ** Z / ext
    lines = []
    for f in d.get("transportation_name", {}).get("features", []):
        name, g = f["properties"].get("name"), f["geometry"]
        if name and f["properties"].get("class") not in ("motorway", "trunk", "rail", "transit", "ferry"):
            for part in ([g["coordinates"]] if g["type"] == "LineString" else
                         g["coordinates"] if g["type"] == "MultiLineString" else []):
                lines.append((name, part))
    # Every enclosure of a zoo is mapped as an attraction of its own; the zoo itself is enough.
    zoos = [part for f in d.get("landuse", {}).get("features", []) if f["properties"].get("class") == "zoo"
            for part in ([f["geometry"]["coordinates"]] if f["geometry"]["type"] == "Polygon" else f["geometry"]["coordinates"])]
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
                    on_street.append((best[1], kind, lat, lon, name))
        kind, least = FAMOUS_KINDS.get(sub, (SIGHT_KINDS.get(sub) or LANDMARKS.get(name), 0))
        fame = sum(k.startswith("name:") for k in pr)
        if name and kind and fame >= least and not (sub == "attraction" and any(inside((px, py), z) for z in zoos)):
            sights.append([name, pr.get("name:en"), pr.get("name:hu"), round(lat, 5), round(lon, 5), kind, fame])
    return on_street, sights, [(n, [to_latlon(x, y, px, py, ext) for px, py in l]) for n, l in lines]


def busiest(points):
    """Greedy: the spot with most places within reach, then the next one, while enough are left.
    points: (lat, lon, place name) -> (lat, lon, count, example names)"""
    out = []
    while len(points) >= MIN_COUNT:
        near = max(([q for q in points if km(p[0], p[1], q[0], q[1]) <= REACH_KM] for p in points), key=len)
        if len(near) < MIN_COUNT:
            break
        la, lo = sum(p[0] for p in near) / len(near), sum(p[1] for p in near) / len(near)
        names = [p[2] for p in sorted(near, key=lambda p: km(la, lo, p[0], p[1])) if p[2]]
        out.append((la, lo, len(near), list(dict.fromkeys(names))[:3]))
        points = [p for p in points if p not in near]
    return out


def stretch(parts, la, lo):
    """The pieces of a street within reach of its busiest spot, as flat [lat, lon, ...] lists."""
    out = []
    for part in parts:
        run = []
        for a, b in zip(part, part[1:]):
            n = max(1, round(km(*a, *b) / 0.02))
            for i in range(n + 1):
                p = (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
                if km(la, lo, *p) <= REACH_KM + 0.03:
                    if not run or i in (0, n) or len(run) == 1:
                        run.append(p)
                    else:
                        run[-1] = p if km(*run[-2], *p) + 1e-9 >= km(*run[-2], *run[-1]) and i > 1 else run[-1]
                elif len(run) > 1:
                    out.append(run)
                    run = []
                else:
                    run = []
        if len(run) > 1:
            out.append(run)
    flat = []
    for r in out:
        r = [p for i, p in enumerate(r) if not i or km(*p, *r[i - 1]) > 0.004]
        if len(r) > 1:
            flat.append([round(v, 5) for p in r for v in p])
    return flat


def main(*keys):
    url = json.loads(get("https://tiles.openfreemap.org/planet"))["tiles"][0]
    CACHE.mkdir(parents=True, exist_ok=True)
    (WEB / "starts").mkdir(exist_ok=True)
    for k in keys:
        cells = json.loads((WEB / f"{k}.json").read_text())["cells"]
        la, lo = [c[1] for c in cells], [c[2] for c in cells]
        (x0, y1), (x1, y0) = tile_xy(min(la), min(lo)), tile_xy(max(la), max(lo))
        tiles = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
        skip = set(SKIP["*"] + SKIP.get(k, []))
        by_street, sights, lines = collections.defaultdict(list), {}, collections.defaultdict(list)
        with cf.ThreadPoolExecutor(8) as ex:
            for on, si, li in ex.map(lambda q: read_tile(url, *q), tiles):
                for name, kind, lat, lon, place in on:
                    by_street[name, kind].append((lat, lon, place))
                for name, part in li:
                    lines[name].append(part)
                for s in si:
                    if s[6] >= MIN_FAME and s[0] not in skip and s[1] not in skip:
                        old = sights.get(s[0])
                        if not old or s[6] > old[6]:
                            sights[s[0]] = s
        streets = [[name, round(a, 5), round(b, 5), kind, n, stretch(lines[name], a, b), ex]
                   for (name, kind), pts in by_street.items() for a, b, n, ex in busiest(pts)]
        streets.sort(key=lambda s: (-s[4], s[0]))
        out = WEB / "starts" / f"{k}.json"
        out.write_text(json.dumps({"streets": streets, "sights": sorted(sights.values(), key=lambda s: (-s[6], s[0]))},
                                  separators=(",", ":"), ensure_ascii=False))
        print(f"{k}: {len(tiles)} tiles, {len(streets)} streets, {len(sights)} sights, {out.stat().st_size // 1024} KB", flush=True)
    # The site offers the day walk where there is a list.
    done = sorted(p.stem for p in (WEB / "starts").glob("*.json") if p.stem != "index")
    (WEB / "starts" / "index.json").write_text(json.dumps(done))


if __name__ == "__main__":
    main(*sys.argv[1:])
