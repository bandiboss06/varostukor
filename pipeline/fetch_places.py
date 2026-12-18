"""Download neighbourhood names (OSM place nodes) for a city.

Usage: python fetch_places.py <city_key>
Writes data/raw/<city_key>_places.json
"""
import json
import sys

from cities import CITIES
from fetch import RAW, overpass

QUERY = """
[out:json][timeout:120];
node["place"~"^(suburb|quarter|neighbourhood)$"]["name"]({bbox});
out;
"""

# Some cities (Venice!) tag no suburbs/quarters; fall back to islands, localities and villages.
FALLBACK = """
[out:json][timeout:120];
(
  node["place"~"^(suburb|quarter|neighbourhood|island|islet|locality|village|hamlet)$"]["name"]({bbox});
  way["place"~"^(island|islet|quarter|neighbourhood)$"]["name"]({bbox});
  relation["boundary"="administrative"]["admin_level"~"^(9|10)$"]["name"]({bbox});
);
out center;
"""

if __name__ == "__main__":
    key = sys.argv[1]
    s, w, n, e = CITIES[key]["bbox"]
    out = RAW / f"{key}_places.json"
    if out.exists():
        print("cached")
    else:
        data = overpass(QUERY.format(bbox=f"{s},{w},{n},{e}"))
        if len(data["elements"]) < 15:
            more = overpass(FALLBACK.format(bbox=f"{s},{w},{n},{e}"))
            for el in more["elements"]:
                if "center" in el:  # ways/relations: use their centre point
                    el["lat"], el["lon"] = el["center"]["lat"], el["center"]["lon"]
                    el.setdefault("tags", {}).setdefault("place", "suburb")
            data["elements"] = [el for el in more["elements"] if "lat" in el]
        out.write_text(json.dumps(data))
        print(key, len(data["elements"]), "places")
