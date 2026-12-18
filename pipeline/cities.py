"""City definitions: bounding box (south, west, north, east) and map center.

Budapest, London and Berlin have hand-drawn boxes (used for tuning); every other city
in city_profiles.py gets a square box around its centre, sized by how big the city feels.
"""
import math
import unicodedata

from city_profiles import CITIES as PROFILES, FEATURES

CITIES = {
    "budapest": {"name": "Budapest", "cc": "HU", "bbox": (47.40, 18.93, 47.60, 19.20), "center": (47.500, 19.050)},
    "london": {"name": "London", "cc": "GB", "bbox": (51.43, -0.28, 51.58, 0.06), "center": (51.510, -0.110)},
    "berlin": {"name": "Berlin", "cc": "DE", "bbox": (52.45, 13.27, 52.57, 13.51), "center": (52.515, 13.400)},
}

# Half-width of the box in km, by the profile's "size" score (0 = tiny town, 5 = megacity).
RADIUS_KM = {0: 2.0, 1: 3.0, 2: 4.0, 3: 5.5, 4: 7.0, 5: 8.5}


def slug(name: str) -> str:
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    return "".join(ch if ch.isalnum() else "-" for ch in s).strip("-")


def _box(lat, lon, r):
    dlat = r / 111.0
    dlon = r / (111.0 * math.cos(math.radians(lat)))
    return (round(lat - dlat, 4), round(lon - dlon, 4), round(lat + dlat, 4), round(lon + dlon, 4))


_SIZE = FEATURES.index("size")
for _p in PROFILES:
    _k = slug(_p[0])
    if _k in CITIES:
        continue
    CITIES[_k] = {"name": _p[0], "cc": _p[1], "center": (_p[2], _p[3]),
                  "bbox": _box(_p[2], _p[3], RADIUS_KM[_p[4 + _SIZE]])}

# Boxes that came out too small or half water (found with roundtrip.py, Dec 18).
# Only the box changes; "center" (map view, historic core for spots) stays.
BOX_FIX = {
    "lisbon": ((38.745, -9.150), 7.0),   # centre sits on the river: shift inland, widen
    "zagreb": ((45.808, 15.975), 7.0),
    "florence": ((43.775, 11.250), 5.5),
}
for _k, ((_la, _lo), _r) in BOX_FIX.items():
    if _k in CITIES:
        CITIES[_k]["bbox"] = _box(_la, _lo, _r)
