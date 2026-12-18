"""Find the closest-vibe hexagons in a target city for anchor places in a home city.

Usage: python match.py budapest london
"""
import json
import sys
from pathlib import Path

import h3
import numpy as np

OUT = Path(__file__).resolve().parent.parent / "data" / "out"

WEIGHTS = {"intensity": 1.5, "green": 2.5, "water": 0.7, "daily": 0.5, "family": 0.5}

ANCHORS = {
    "budapest": [
        ("VII. ker. bulinegyed (Gozsdu)", 47.4980, 19.0602),
        ("Várnegyed", 47.5020, 19.0344),
        ("Lövőház utca", 47.5095, 19.0262),
        ("Váci utca / Deák tér", 47.4940, 19.0530),
        ("Andrássy út (Opera)", 47.5030, 19.0590),
        ("Margitsziget", 47.5265, 19.0470),
        ("Városliget", 47.5150, 19.0800),
        ("Ráday utca", 47.4860, 19.0630),
        ("Újlipótváros", 47.5170, 19.0530),
    ],
}

# Rough labels for London cells so the printout is readable.
LANDMARKS = {
    "london": [
        ("Shoreditch", 51.5265, -0.0780), ("Soho", 51.5136, -0.1340),
        ("Covent Garden", 51.5117, -0.1240), ("Westminster", 51.5007, -0.1246),
        ("Tower / City", 51.5081, -0.0759), ("St Paul's / City", 51.5138, -0.0984),
        ("Camden", 51.5390, -0.1426), ("Hyde Park", 51.5073, -0.1657),
        ("Regent's Park", 51.5313, -0.1570), ("Mayfair / Bond St", 51.5120, -0.1470),
        ("Marylebone", 51.5200, -0.1530), ("Notting Hill", 51.5150, -0.2050),
        ("Islington / Angel", 51.5360, -0.1040), ("Dalston", 51.5460, -0.0750),
        ("Hackney / London Fields", 51.5410, -0.0600), ("Brixton", 51.4620, -0.1150),
        ("Peckham", 51.4700, -0.0690), ("South Bank", 51.5050, -0.1150),
        ("Borough / London Bridge", 51.5050, -0.0900), ("Greenwich", 51.4810, -0.0090),
        ("Kensington", 51.4990, -0.1930), ("Chelsea", 51.4870, -0.1690),
        ("Clapham", 51.4620, -0.1380), ("Bermondsey", 51.4980, -0.0800),
        ("King's Cross", 51.5320, -0.1240), ("Bloomsbury", 51.5220, -0.1270),
        ("Victoria Park", 51.5360, -0.0390), ("Canary Wharf", 51.5050, -0.0190),
        ("Battersea Park", 51.4790, -0.1560), ("Hampstead Heath", 51.5600, -0.1650),
        ("Stoke Newington", 51.5620, -0.0750), ("Fitzrovia", 51.5190, -0.1380),
        ("Primrose Hill", 51.5390, -0.1610), ("Whitechapel / Brick Lane", 51.5190, -0.0700),
    ],
}


def load(city):
    d = json.loads((OUT / f"{city}.json").read_text())
    feats = d["features"]
    cols = feats + ["intensity"]
    w = np.array([WEIGHTS.get(c, 1.0) for c in cols])
    M = np.array([[c["f"][f] for f in feats] + [c["intensity"]] for c in d["cells"]])
    return d, cols, w, M


def nearest_label(lat, lon, city):
    best = min(LANDMARKS.get(city, []), key=lambda l: (l[1] - lat) ** 2 + ((l[2] - lon) * 0.62) ** 2, default=None)
    if not best:
        return ""
    dist = (((best[1] - lat) ** 2 + ((best[2] - lon) * 0.62) ** 2) ** 0.5) * 111
    return f"{best[0]} ({dist:.1f} km)"


def main(home, target):
    hd, cols, w, HM = load(home)
    td, _, _, TM = load(target)
    hid = {c["id"]: i for i, c in enumerate(hd["cells"])}
    for name, lat, lon in ANCHORS[home]:
        cell = h3.latlng_to_cell(lat, lon, hd["res"])
        if cell not in hid:
            print(f"\n{name}: not an active cell"); continue
        v = HM[hid[cell]]
        top = ", ".join(f"{cols[j]}={v[j]:.2f}" for j in np.argsort(-v)[:5])
        print(f"\n== {name}   [{top}]")
        d = np.sqrt((((TM - v) ** 2) * w).sum(1))
        for k in np.argsort(d)[:5]:
            c = td["cells"][k]
            print(f"   {d[k]:.2f}  {nearest_label(c['lat'], c['lon'], target):34s} {c['lat']:.4f},{c['lon']:.4f}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
