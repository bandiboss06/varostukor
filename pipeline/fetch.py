"""Download OSM points of interest for a city bounding box via the Overpass API.

Usage: python fetch.py <city_key>
Writes data/raw/<city_key>_pois.json and data/raw/<city_key>_areas.json
"""
import json
import sys
import time
from pathlib import Path

import requests

from cities import CITIES

ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]
HEADERS = {"User-Agent": "city-twin-prototype/0.1"}
RAW = Path(__file__).resolve().parent.parent / "data" / "raw"

# Point-like features: nodes + way/relation centers.
POI_QUERY = """
[out:json][timeout:300];
(
  nwr["amenity"~"^(cafe|bar|pub|nightclub|restaurant|fast_food|food_court|marketplace|ice_cream|biergarten|theatre|cinema|arts_centre|place_of_worship)$"]({bbox});
  nwr["tourism"~"^(museum|gallery|attraction|viewpoint|artwork|hotel|hostel)$"]({bbox});
  nwr["historic"]({bbox});
  nwr["shop"]({bbox});
  nwr["leisure"="playground"]({bbox});
);
out center tags;
"""

# Area-like features with geometry, rasterised later onto the hex grid.
AREA_QUERY = """
[out:json][timeout:300];
(
  nwr["leisure"~"^(park|garden|nature_reserve)$"]({bbox});
  nwr["landuse"~"^(forest|grass|recreation_ground|meadow)$"]({bbox});
  nwr["natural"~"^(wood|water)$"]({bbox});
  way["waterway"~"^(river|canal|riverbank)$"]({bbox});
  relation["waterway"="river"]({bbox});
);
out geom;
"""


def overpass(query: str) -> dict:
    last = None
    for attempt in range(3):
        for url in ENDPOINTS:
            try:
                r = requests.post(url, data={"data": query}, headers=HEADERS, timeout=400)
                if r.status_code == 200:
                    return r.json()
                last = f"{url}: HTTP {r.status_code}"
            except requests.RequestException as e:
                last = f"{url}: {e}"
            print("  retry:", last, file=sys.stderr)
            time.sleep(5)
    raise RuntimeError(last)


def main(key: str) -> None:
    city = CITIES[key]
    s, w, n, e = city["bbox"]
    bbox = f"{s},{w},{n},{e}"
    RAW.mkdir(parents=True, exist_ok=True)
    for name, q in (("pois", POI_QUERY), ("areas", AREA_QUERY)):
        out = RAW / f"{key}_{name}.json"
        if out.exists():
            print(f"{out.name} cached")
            continue
        print(f"fetching {key} {name} ...")
        data = overpass(q.format(bbox=bbox))
        out.write_text(json.dumps(data))
        print(f"  {len(data['elements'])} elements")


if __name__ == "__main__":
    main(sys.argv[1])
