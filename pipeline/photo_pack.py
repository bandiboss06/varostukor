"""Packs looked-at photos for the site: python photo_pack.py <folder of pictures> <list.json>

list.json: {city: {"#<guide sight id>" or "<name in data/starts>": [picture file, Commons file name, author, licence, licence url]}}
"#<id>~2", "#<id>~3" are further pictures of the same sight; they go under "more" and show on its card (web/sight.js).
Every picture in the list must have been looked at by a person or by Claude, and must show the place it is listed for.
Writes web/photos/<city>/*.webp, web/photos/<city>.json and web/photos/index.json. The site serves its own copies, so
nothing about the visitor goes to Wikimedia; the licences allow this as long as author and licence are shown.
A checked sight's photo is also listed under the name of the same place in data/starts, for the guided answer and the day walk.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageOps

from similarity import km

WEB = Path(__file__).resolve().parent.parent / "web"
OK_LICENCE = re.compile(r"^(cc0|cc[ -]by([ -]sa)?[ -]\d|public domain|pd\b)", re.I)


def slug(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:60] or "photo"


def main(folder, listing):
    index = []
    for city, rows in sorted(json.loads(Path(listing).read_text()).items()):
        out = {}
        (WEB / "photos" / city).mkdir(parents=True, exist_ok=True)
        guide = WEB / "data" / "guide" / f"{city}.json"
        at = {s["id"]: (s["lat"], s["lon"]) for s in json.loads(guide.read_text())["sights"]} if guide.exists() else {}
        starts = json.loads((WEB / "data" / "starts" / f"{city}.json").read_text())["sights"]
        for key, (file, title, author, licence, url) in rows.items():
            assert OK_LICENCE.match(licence), (city, key, licence)
            name = f"{city}/{slug(key)}.webp"
            im = ImageOps.exif_transpose(Image.open(Path(folder) / file)).convert("RGB")
            im = im if im.width <= 2 * im.height else ImageOps.fit(im, (2 * im.height, im.height))  # a wide panorama would be a thin strip
            im.thumbnail((500, 700))
            im.save(WEB / "photos" / name, quality=72, method=6)
            if "~" in key:  # a second picture of a sight, for its card on the map
                out.setdefault("more", {}).setdefault(key.split("~")[0], []).append([name, title, author, licence, url])
                continue
            out[key] = [name, title, author, licence, url]
            if key.startswith("#"):
                near = sorted((km(*at[key[1:]], s[3], s[4]), s[0]) for s in starts)
                if near and near[0][0] < 0.03 and near[0][1] not in rows:
                    out.setdefault(near[0][1], out[key])
        (WEB / "photos" / f"{city}.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        index.append(city)
        print(city, len(rows), flush=True)
    (WEB / "photos" / "index.json").write_text(json.dumps(index))


if __name__ == "__main__":
    main(*sys.argv[1:])
