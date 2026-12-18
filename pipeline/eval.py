"""Accuracy check: does the matcher find the London areas a local would name?

The ground truth below is a hand-written judgement, not hard fact: for each
Budapest place it lists London areas that would be a reasonable answer.
A result counts as a hit if it lies within HIT_KM of one of those areas.

Usage: python eval.py [-v]
"""
import sys

import h3
import numpy as np

from similarity import DEFAULT_WEIGHTS, distances, km, load, top_diverse

HIT_KM = 1.0

L = {  # London reference points
    "Shoreditch": (51.5265, -0.0780), "Soho": (51.5136, -0.1340), "Camden": (51.5390, -0.1426),
    "Dalston": (51.5460, -0.0750), "Brick Lane": (51.5215, -0.0717), "London Fields": (51.5410, -0.0600),
    "Peckham": (51.4700, -0.0690), "Brixton": (51.4620, -0.1150),
    "Westminster": (51.5007, -0.1246), "Tower": (51.5081, -0.0759), "St Paul's": (51.5138, -0.0984),
    "Greenwich": (51.4826, -0.0077),
    "Marylebone": (51.5200, -0.1510), "Islington": (51.5390, -0.1030), "Notting Hill": (51.5150, -0.2050),
    "Clapham": (51.4620, -0.1380), "Hampstead": (51.5560, -0.1780), "Stoke Newington": (51.5620, -0.0790),
    "Highbury": (51.5480, -0.1000), "Primrose Hill village": (51.5420, -0.1580),
    "Kensington High St": (51.5010, -0.1930), "King's Road": (51.4870, -0.1690),
    "Bermondsey St": (51.4990, -0.0810), "Clerkenwell": (51.5240, -0.1040), "Crouch End": (51.5790, -0.1230),
    "East Dulwich": (51.4610, -0.0750),
    "Covent Garden": (51.5117, -0.1240), "Oxford Circus": (51.5152, -0.1419), "Leicester Sq": (51.5103, -0.1301),
    "Mayfair": (51.5120, -0.1470), "Knightsbridge": (51.5010, -0.1610), "Regent St": (51.5100, -0.1370),
    "South Kensington": (51.4950, -0.1740),
    "Hyde Park": (51.5073, -0.1657), "Regent's Park": (51.5313, -0.1570), "Battersea Park": (51.4790, -0.1560),
    "Victoria Park": (51.5360, -0.0390), "Greenwich Park": (51.4769, -0.0005), "Hampstead Heath": (51.5600, -0.1650),
    "Clapham Common": (51.4590, -0.1490), "Kensington Gardens": (51.5070, -0.1790), "Holland Park": (51.5030, -0.2040),
    "St James's Park": (51.5025, -0.1340), "Primrose Hill": (51.5394, -0.1609),
    "Borough Market": (51.5055, -0.0910), "Spitalfields": (51.5196, -0.0750), "Camden Market": (51.5415, -0.1460),
    "Broadway Market": (51.5370, -0.0620),
    "Pimlico": (51.4870, -0.1370), "Battersea riverside": (51.4810, -0.1700),
}

NIGHTLIFE = ["Shoreditch", "Soho", "Camden", "Dalston", "Brick Lane", "London Fields"]
PARKS = ["Hyde Park", "Regent's Park", "Battersea Park", "Victoria Park", "Greenwich Park",
         "Hampstead Heath", "Clapham Common", "Kensington Gardens", "Holland Park", "St James's Park", "Primrose Hill"]
LOCAL = ["Marylebone", "Islington", "Notting Hill", "Clapham", "Hampstead", "Stoke Newington", "Highbury",
         "Primrose Hill village", "Kensington High St", "King's Road", "Crouch End", "East Dulwich",
         "Clerkenwell", "Bermondsey St"]

CASES = [  # (Budapest place, lat, lon, acceptable London areas)
    ("VII. ker. Gozsdu", 47.4980, 19.0602, NIGHTLIFE),
    ("Kazinczy utca", 47.4970, 19.0630, NIGHTLIFE),
    ("Várnegyed", 47.5020, 19.0344, ["Westminster", "Tower", "St Paul's", "Greenwich"]),
    ("Parlament", 47.5070, 19.0457, ["Westminster"]),
    ("Lövőház utca", 47.5095, 19.0262, LOCAL),
    ("Bartók Béla út", 47.4800, 19.0480, LOCAL + ["Peckham", "Brixton"]),
    ("Váci utca", 47.4930, 19.0530, ["Covent Garden", "Oxford Circus", "Leicester Sq", "Soho", "Regent St"]),
    ("Andrássy út", 47.5030, 19.0590, ["Mayfair", "Knightsbridge", "Regent St", "South Kensington", "Covent Garden"]),
    ("Margitsziget", 47.5265, 19.0470, PARKS),
    ("Városliget", 47.5150, 19.0800, ["Hyde Park", "Regent's Park", "Kensington Gardens", "Greenwich Park",
                                       "Victoria Park", "Battersea Park", "South Kensington"]),
    ("Gellérthegy", 47.4870, 19.0460, ["Primrose Hill", "Greenwich Park", "Hampstead Heath"]),
    ("Normafa", 47.5080, 18.9640, ["Hampstead Heath", "Greenwich Park"]),
    ("Nagycsarnok", 47.4870, 19.0580, ["Borough Market", "Spitalfields", "Camden Market", "Covent Garden"]),
    ("Ráday utca", 47.4860, 19.0630, ["Soho", "Covent Garden", "Islington", "Clerkenwell", "Bermondsey St",
                                       "Shoreditch", "Borough Market", "Camden"]),
    ("Újlipótváros", 47.5170, 19.0530, ["Islington", "Clerkenwell", "Pimlico", "King's Road", "Battersea riverside",
                                         "Marylebone", "Highbury", "Kensington High St", "Notting Hill"]),
    ("Bazilika", 47.5009, 19.0539, ["Covent Garden", "St Paul's", "Westminster", "Leicester Sq"]),
]


# ---- Berlin: held-out check (weights are NOT tuned on this) ----
B = {
    "Oranienstr (SO36)": (52.5000, 13.4220), "Simon-Dach-Str": (52.5105, 13.4580), "Weserstr": (52.4870, 13.4330),
    "RAW-Gelände": (52.5070, 13.4540), "Kottbusser Tor": (52.4990, 13.4180),
    "Museumsinsel": (52.5210, 13.3970), "Brandenburger Tor": (52.5163, 13.3777), "Reichstag": (52.5186, 13.3762),
    "Gendarmenmarkt": (52.5138, 13.3927), "Nikolaiviertel": (52.5168, 13.4072),
    "Kollwitzplatz": (52.5365, 13.4180), "Kastanienallee": (52.5380, 13.4080), "Graefekiez": (52.4930, 13.4180),
    "Bergmannkiez": (52.4895, 13.3920), "Akazienkiez": (52.4880, 13.3530), "Boxhagener Platz": (52.5105, 13.4600),
    "Wrangelkiez": (52.4990, 13.4380), "Savignyplatz": (52.5060, 13.3220), "Reuterkiez": (52.4930, 13.4270),
    "Kurfürstendamm": (52.5030, 13.3300), "Friedrichstr": (52.5100, 13.3890), "Hackescher Markt": (52.5225, 13.4020),
    "Alexanderplatz": (52.5219, 13.4132), "Unter den Linden": (52.5170, 13.3880),
    "Tiergarten": (52.5145, 13.3500), "Volkspark Friedrichshain": (52.5280, 13.4350), "Treptower Park": (52.4880, 13.4700),
    "Tempelhofer Feld": (52.4730, 13.4010), "Görlitzer Park": (52.4960, 13.4370), "Mauerpark": (52.5430, 13.4020),
    "Viktoriapark": (52.4880, 13.3810), "Hasenheide": (52.4840, 13.4150), "Humboldthain": (52.5450, 13.3840),
    "Schlosspark Charlottenburg": (52.5250, 13.2950),
    "Markthalle Neun": (52.5020, 13.4320), "Arminiusmarkthalle": (52.5290, 13.3420),
}
B_NIGHT = ["Oranienstr (SO36)", "Simon-Dach-Str", "Weserstr", "RAW-Gelände", "Kottbusser Tor"]
B_PARKS = ["Tiergarten", "Volkspark Friedrichshain", "Treptower Park", "Tempelhofer Feld", "Görlitzer Park",
           "Mauerpark", "Viktoriapark", "Hasenheide", "Humboldthain", "Schlosspark Charlottenburg"]
B_LOCAL = ["Kollwitzplatz", "Kastanienallee", "Graefekiez", "Bergmannkiez", "Akazienkiez", "Boxhagener Platz",
           "Wrangelkiez", "Savignyplatz", "Reuterkiez"]
B_CASES = {
    "VII. ker. Gozsdu": B_NIGHT, "Kazinczy utca": B_NIGHT,
    "Várnegyed": ["Museumsinsel", "Brandenburger Tor", "Gendarmenmarkt", "Nikolaiviertel", "Unter den Linden"],
    "Parlament": ["Reichstag", "Brandenburger Tor"],
    "Lövőház utca": B_LOCAL, "Bartók Béla út": B_LOCAL + ["Weserstr"],
    "Váci utca": ["Friedrichstr", "Kurfürstendamm", "Hackescher Markt", "Alexanderplatz", "Unter den Linden"],
    "Andrássy út": ["Kurfürstendamm", "Unter den Linden", "Friedrichstr", "Gendarmenmarkt"],
    "Margitsziget": B_PARKS, "Városliget": ["Tiergarten", "Volkspark Friedrichshain", "Treptower Park", "Tempelhofer Feld"],
    "Gellérthegy": ["Viktoriapark", "Volkspark Friedrichshain", "Humboldthain"],
    "Nagycsarnok": ["Markthalle Neun", "Arminiusmarkthalle", "Hackescher Markt"],
    "Ráday utca": B_LOCAL + ["Hackescher Markt", "Oranienstr (SO36)", "Simon-Dach-Str"],
    "Újlipótváros": B_LOCAL + ["Arminiusmarkthalle"],
    "Bazilika": ["Gendarmenmarkt", "Museumsinsel", "Hackescher Markt", "Nikolaiviertel", "Unter den Linden"],
}  # Normafa left out: Berlin's forests are outside the box


def targets():
    """Per target city: (reference points, [(case, lat, lon, accepted)])."""
    from eval_more import MORE
    out = {
        "london": (L, CASES),
        "berlin": (B, [(n, la, lo, B_CASES[n]) for n, la, lo, _ in CASES if n in B_CASES]),
    }
    for city, (ref, cases) in MORE.items():
        out[city] = (ref, [(n, la, lo, cases[n]) for n, la, lo, _ in CASES if n in cases])
    return out


def nearest_cell(d, lat, lon):
    cid = h3.latlng_to_cell(lat, lon, d["res"])
    if cid in d["by_id"]:
        return d["by_id"][cid]
    return int(np.argmin([km(lat, lon, a, b) for a, b in d["latlon"]]))


def evaluate(weights=None, home=None, target=None, verbose=False, n=3, city="london"):
    weights = weights or DEFAULT_WEIGHTS
    home = home or load("budapest")
    target = target or load(city)
    L, CASES = targets()[city]
    hits1 = hits3 = 0
    rr = 0.0
    lines = []
    for name, lat, lon, ok in CASES:
        v = home["M"][nearest_cell(home, lat, lon)]
        d = distances(v, target["M"], target["cols"], weights)
        top = top_diverse(np.argsort(d), target["latlon"], n=5)
        found = []
        first = None
        for rank, k in enumerate(top):
            la, lo = target["latlon"][k]
            near = min(L, key=lambda a: km(la, lo, *L[a]))
            hit = any(km(la, lo, *L[a]) <= HIT_KM for a in ok)
            if hit and first is None:
                first = rank
            found.append(("✓ " if hit else "  ") + f"{near} ({km(la, lo, *L[near]):.1f})")
        hits1 += first == 0
        hits3 += first is not None and first < n
        rr += 1 / (first + 1) if first is not None else 0
        lines.append(f"{'OK ' if first is not None and first < n else '-- '}{name:18s} " + " | ".join(found))
    res = {"hit@1": hits1 / len(CASES), "hit@3": hits3 / len(CASES), "mrr@5": rr / len(CASES)}
    if verbose:
        print("\n".join(lines))
    return res


if __name__ == "__main__":
    for city in [a for a in sys.argv[1:] if not a.startswith("-")] or ["london"]:
        print(f"--- {city}")
        r = evaluate(verbose="-v" in sys.argv, city=city)
        print({k: round(v, 3) for k, v in r.items()})
