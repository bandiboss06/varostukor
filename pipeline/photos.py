"""Freely licensed photos for the places in web/data/starts/<city>.json.

Usage: [ONLY=names.json] python photos.py berlin [city ...]      (run starts.py first; resumable, answers are cached)

Place name -> Wikipedia article of that title -> its Wikidata item (accepted only if it lies where the
place lies) -> its picture on Wikimedia Commons -> author and licence. Writes pipeline/photo_candidates/<city>.json:
  {place name: [thumbnail path, file page name, author, licence, licence url]}
Only licences that allow use on a site with income are kept. Wikimedia limits anonymous callers hard, so
requests go one at a time and wait as long as the server asks (5 or so a minute from a shared address).
ONLY = {city: [place names]} looks up just those, for a quick first round.
"""
import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from similarity import km

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web" / "data"
CACHE = ROOT / "data" / "raw" / "photos"
OUT = Path(__file__).resolve().parent / "photo_candidates"  # nobody has looked at these yet; photo_pack.py takes the good ones
WIDTH = 500  # one of Wikimedia's standard thumbnail widths
WIKIS = {"budapest": ["hu", "en"], "london": ["en"], "berlin": ["de", "en"], "paris": ["fr", "en"],
         "rome": ["it", "en"], "barcelona": ["ca", "en"]}
OK_LICENCE = re.compile(r"^(cc0|cc[ -]by([ -]sa)?[ -]\d|public domain|pd\b)", re.I)
# Pictures that turned out wrong or poor when looked at: file names, without "File:".
SKIP = set(json.loads((Path(__file__).parent / "photos_skip.json").read_text()))
MIN_STREET = 5
ONLY = json.loads(Path(os.environ["ONLY"]).read_text()) if os.environ.get("ONLY") else {}


def api(host, **q):
    """One polite request; every answer is kept, so a second run asks only what is new."""
    url = f"https://{host}/w/api.php?" + urllib.parse.urlencode({**q, "format": "json", "formatversion": 2})
    p = CACHE / (hashlib.md5(url.encode()).hexdigest() + ".json")
    if p.exists():
        return json.loads(p.read_text())
    for _ in range(40):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "CityMirrorPhotos/1.0 (https://github.com/bandiboss06/varostukor)"})
            d = json.loads(urllib.request.urlopen(req, timeout=40).read())
            if "error" in d:
                raise RuntimeError(d["error"])
            p.write_text(json.dumps(d))
            time.sleep(1)
            return d
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503):
                raise
            time.sleep(int(e.headers.get("retry-after") or 30) + 1)
    raise RuntimeError("Wikimedia keeps refusing; try again later")


def batches(x, n=50):
    return [x[i:i + n] for i in range(0, len(x), n)]


def find_items(wiki, wanted):
    """wanted: {title: (place name, lat, lon, reach km)} -> {place name: file name}"""
    out = {}
    for ts in batches(sorted(wanted)):
        d = api("www.wikidata.org", action="wbgetentities", sites=wiki + "wiki", titles="|".join(ts), props="claims|sitelinks", sitefilter=wiki + "wiki")
        for e in d.get("entities", {}).values():
            c = e.get("claims", {})
            title = e.get("sitelinks", {}).get(wiki + "wiki", {}).get("title")
            try:
                at = c["P625"][0]["mainsnak"]["datavalue"]["value"]
                pic = c["P18"][0]["mainsnak"]["datavalue"]["value"]
            except (KeyError, IndexError):
                continue
            if title in wanted:
                name, lat, lon, reach = wanted[title]
                if km(lat, lon, at["latitude"], at["longitude"]) <= reach and pic not in SKIP:
                    out[name] = pic
    return out


def plain(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def credits(files):
    """{file name: [thumbnail path, file page name, author, licence, licence url]}"""
    out = {}
    for fs in batches(sorted(files)):
        d = api("commons.wikimedia.org", action="query", titles="|".join("File:" + f for f in fs), prop="imageinfo",
                iiprop="url|size|mime|extmetadata", iiurlwidth=WIDTH, iiextmetadatafilter="Artist|LicenseShortName|LicenseUrl|Attribution|Restrictions")
        names = {n["to"]: n["from"] for n in d["query"].get("normalized", [])}
        for p in d["query"]["pages"]:
            if "imageinfo" not in p:
                continue
            i = p["imageinfo"][0]
            m = {k: plain(str(v["value"])) for k, v in i.get("extmetadata", {}).items()}
            lic = m.get("LicenseShortName", "")
            if i["mime"] != "image/jpeg" or i["width"] < WIDTH or not OK_LICENCE.match(lic):
                continue
            who = m.get("Attribution") or m.get("Artist")
            if not who and not re.match(r"cc0|public|pd", lic, re.I):
                continue  # the licence asks for a name and there is none to give
            out[names.get(p["title"], p["title"])[5:]] = [
                i["thumburl"].split("?")[0].split("/commons/")[1], p["title"][5:], (who or "")[:80], lic, m.get("LicenseUrl", "")]
    return out


def main(*keys):
    CACHE.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(exist_ok=True)
    for k in keys:
        d = json.loads((WEB / "starts" / f"{k}.json").read_text())
        city = {"rome": "Roma", "barcelona": "Barcelona"}.get(k, k.capitalize())
        places = {}  # name -> (lat, lon, reach, other names)
        for s in d["sights"]:
            places[s[0]] = (s[3], s[4], 1.5 if s[5] == "green" else 0.4, s[1])
        for s in d["streets"]:
            if s[4] >= MIN_STREET:
                places.setdefault(s[0], (s[1], s[2], 1.0, None))
        if k in ONLY:
            places = {n: v for n, v in places.items() if n in ONLY[k]}
        found = {}
        for wiki in WIKIS[k]:
            for form in ("{}", "{} (" + city + ")"):
                wanted = {}
                for n, (la, lo, reach, en) in places.items():
                    if n not in found:
                        wanted[form.format((en if wiki == "en" else None) or n).replace("|", " ")] = (n, la, lo, reach)
                found.update(find_items(wiki, wanted))
            print(f"{k} {wiki}: {len(found)} of {len(places)}", flush=True)
        info = credits(set(found.values()))
        out = {n: info[f] for n, f in sorted(found.items()) if f in info}
        (OUT / f"{k}.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(f"{k}: {len(out)} photos", flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
