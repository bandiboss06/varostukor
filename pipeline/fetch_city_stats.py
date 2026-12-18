"""Count a few kinds of places in each city's centre (OSM, Overpass "out count").

Cheap per city, so it can run in the background and be re-run: cities already
saved are skipped. Results go to data/raw/city_stats.json.

Usage: python fetch_city_stats.py
"""
import json
import math
import time

import requests

from city_profiles import CITIES
from fetch import ENDPOINTS, HEADERS, RAW

RADIUS_KM = 3.5
OUT = RAW / "city_stats.json"

QUERIES = {
    "cafe": 'nwr["amenity"="cafe"]',
    "bar": 'nwr["amenity"~"^(bar|pub|biergarten)$"]',
    "club": 'nwr["amenity"="nightclub"]',
    "restaurant": 'nwr["amenity"~"^(restaurant|fast_food)$"]',
    "culture": 'nwr["tourism"~"^(museum|gallery)$"]',
    "historic": 'nwr["historic"~"^(castle|monument|palace|city_gate|ruins|fort|church|building|citywalls|manor|archaeological_site|tower)$"]',
    "park": 'way["leisure"~"^(park|garden|nature_reserve)$"]',
}


def bbox(lat, lon, r_km):
    dlat = r_km / 111.2
    dlon = r_km / (111.2 * math.cos(math.radians(lat)))
    return f"{lat - dlat},{lon - dlon},{lat + dlat},{lon + dlon}"


def count_query(b):
    parts = [f"({q}({b}););out count;" for q in QUERIES.values()]
    return "[out:json][timeout:180];" + "".join(parts)


def run(query):
    for url in ENDPOINTS:
        try:
            r = requests.post(url, data={"data": query}, headers=HEADERS, timeout=(20, 200))
            if r.status_code == 200:
                return r.json()
        except (requests.RequestException, ValueError):
            pass
        time.sleep(3)
    return None


def main():
    stats = json.loads(OUT.read_text()) if OUT.exists() else {}
    for name, _cc, lat, lon, *_ in CITIES:
        if name in stats:
            continue
        data = run(count_query(bbox(lat, lon, RADIUS_KM)))
        if not data:
            print(f"{name}: failed, will retry on next run", flush=True)
            continue
        counts = [int(e["tags"]["total"]) for e in data["elements"] if e.get("type") == "count"]
        if len(counts) != len(QUERIES):
            print(f"{name}: unexpected answer, skipped", flush=True)
            continue
        stats[name] = dict(zip(QUERIES, counts))
        OUT.write_text(json.dumps(stats, ensure_ascii=False, indent=1))
        print(f"{name}: {stats[name]}", flush=True)
        time.sleep(2)  # be gentle with the public Overpass servers
    print(f"done: {len(stats)}/{len(CITIES)} cities")


if __name__ == "__main__":
    main()
