"""A few words about the best known sights of every city, from English Wikidata descriptions (CC0).

Usage: python notes.py [city ...]      (run starts.py first; resumable, answers are cached; all cities without arguments)

The Hungarian words are ours: pipeline/notes_hu.json translates the English description without its place ("Art museum
in Madrid, Spain" -> "Művészeti múzeum"), because few items have a Hungarian description and those are uneven.
Descriptions that say nothing to a visitor ("Building") are left out. Untranslated ones are listed at the end.

A name in web/data/starts -> the Wikipedia article of that title -> its Wikidata item, accepted only if it lies where
the sight lies. Writes web/data/notes/<city>.json: {name in data/starts: [English, Hungarian]}; an empty text means: show the kind of place.
The card on the map shows them for sights that nobody has written about by hand (web/sight.js).
"""
import json
import re
import sys
from pathlib import Path

import photos as P
from similarity import km

OUT = P.WEB / "notes"
TOP = 60         # sights per city, best known first
MAX_LEN = 90     # longer ones are lists of facts, not a caption
HU = json.loads((Path(__file__).parent / "notes_hu.json").read_text())
DULL = re.compile(r"^(building|buildings.*|architectural structure|(protected )?cultural (property|monuments?|heritage monument)|house|landmark|place|venue|"
                  r"residence|organisation|opened|gymnasium|open space|museum (building|collection)|residential building|orchestra)$", re.I)
SPLIT = re.compile(r",? (?:located |situated |based )?(?:in|near|on|at|from|within|outside) (?=(?:the |central |northern |southern |eastern |western |"
                   r"downtown )*(?:city|town|municipality|centre|center|heart|capital|old|[A-ZÀ-Ž]))")
LAND = re.compile(r", .*(Italy|Spain|France|Germany|UK|England|Scotland|Poland|Netherlands|Belgium|Austria|Greece|Croatia|Hungary|Portugal|Turkey|"
                  r"Ukraine|Denmark|Norway|Sweden|Finland|Switzerland)\b.*$")


def caption(e):
    s = e.get("descriptions", {}).get("en", {}).get("value", "").replace("\xa0", " ").strip()
    return s[:1].upper() + s[1:] if 3 < len(s) <= MAX_LEN else ""


def short(s):
    """The description without its place: "Art museum in Madrid, Spain" -> "Art museum"."""
    return LAND.sub("", SPLIT.split(s, maxsplit=1)[0]).strip(" .,;")


def main(*keys):
    P.CACHE.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(exist_ok=True)
    names = {k: v["name"] for k, v in json.loads((P.WEB / "meta.json").read_text())["cities"].items()}
    keys = keys or sorted(names)
    sights = {k: sorted(json.loads((P.WEB / "starts" / f"{k}.json").read_text())["sights"], key=lambda s: -s[6])[:TOP] for k in keys}
    found, new = {k: {} for k in keys}, set()
    # The plain title first, then the ways Wikipedia tells apart two places of one name.
    for wiki, col, form in (("en", 1, "{}"), ("en", 1, "{}, {c}"), ("hu", 2, "{}")):
        wanted = {}
        for k in keys:
            for s in sights[k]:
                if s[col] and s[0] not in found[k]:
                    wanted.setdefault(form.format(s[col], c=names[k]).replace("|", " "), []).append((k, s))
        for ts in P.batches(sorted(wanted)):
            d = P.api("www.wikidata.org", action="wbgetentities", sites=wiki + "wiki", titles="|".join(ts), languages="en|hu",
                      props="claims|descriptions|sitelinks", sitefilter=wiki + "wiki")
            for e in d.get("entities", {}).values():
                title = e.get("sitelinks", {}).get(wiki + "wiki", {}).get("title")
                try:
                    at = e["claims"]["P625"][0]["mainsnak"]["datavalue"]["value"]
                except (KeyError, IndexError):
                    continue
                for k, s in wanted.get(title, []):
                    if km(s[3], s[4], at["latitude"], at["longitude"]) <= (1.5 if s[5] == "green" else 0.4):
                        text = caption(e)
                        if text and not DULL.match(short(text)):
                            found[k][s[0]] = [short(text), HU.get(short(text), "")]
                            if short(text) not in HU:
                                new.add(short(text))
        print(wiki, form, sum(map(len, found.values())), "of", sum(map(len, sights.values())), flush=True)
    for k in keys:
        (OUT / f"{k}.json").write_text(json.dumps(found[k], separators=(",", ":"), ensure_ascii=False))
    print("not in notes_hu.json:", *sorted(new), sep="\n  ")


if __name__ == "__main__":
    main(*sys.argv[1:])
