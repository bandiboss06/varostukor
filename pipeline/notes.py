"""A few words about the best known sights of every city, from Wikidata descriptions (CC0).

Usage: python notes.py [city ...]      (run starts.py first; resumable, answers are cached; all cities without arguments)

A name in web/data/starts -> the Wikipedia article of that title -> its Wikidata item, accepted only if it lies where
the sight lies. Writes web/data/notes/<city>.json: {name in data/starts: [English, Hungarian]}, "" where there is none.
The card on the map shows them for sights that nobody has written about by hand (web/sight.js).
"""
import json
import sys

import photos as P
from similarity import km

OUT = P.WEB / "notes"
TOP = 60         # sights per city, best known first
MAX_LEN = 90     # longer ones are lists of facts, not a caption


def caption(e, lang):
    s = e.get("descriptions", {}).get(lang, {})
    s = s.get("value", "").strip() if s.get("language") == lang else ""
    return s[:1].upper() + s[1:] if 4 < len(s) <= MAX_LEN else ""


def main(*keys):
    P.CACHE.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(exist_ok=True)
    names = {k: v["name"] for k, v in json.loads((P.WEB / "meta.json").read_text())["cities"].items()}
    keys = keys or sorted(names)
    sights = {k: sorted(json.loads((P.WEB / "starts" / f"{k}.json").read_text())["sights"], key=lambda s: -s[6])[:TOP] for k in keys}
    found = {k: {} for k in keys}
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
                        text = [caption(e, "en"), caption(e, "hu")]
                        if any(text):
                            found[k][s[0]] = text
        print(wiki, form, sum(map(len, found.values())), "of", sum(map(len, sights.values())), flush=True)
    for k in keys:
        (OUT / f"{k}.json").write_text(json.dumps(found[k], separators=(",", ":"), ensure_ascii=False))


if __name__ == "__main__":
    main(*sys.argv[1:])
