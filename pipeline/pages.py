"""Builds the searchable "famous twins" pages from the exported site data (web/data).

One page per well-known neighbourhood, in English (web/twins/) and Hungarian (web/ikrek/),
plus their index pages and web/sitemap.xml. The matching is the same as in app.js.

Each twin below was picked by hand from the top 5 the matcher gives for that city, keeping
only areas a visitor would recognise. The script stops if a pick is no longer in the top 5,
so rerun it after changing the data or the weights and fix PAGES where needed.

Usage: python pipeline/pages.py
"""
import html
import json
import math
from pathlib import Path

import h3
import numpy as np

from similarity import distances, km

WEB = Path(__file__).resolve().parent.parent / "web"
SITE = "https://bandiboss06.github.io/varostukor/"  # change together with og:url in index.html
META = json.loads((WEB / "data/meta.json").read_text())

# slug: (city, English name, Hungarian name, lat, lon, English line, Hungarian line, {trip city: place name in the data})
PAGES = {
    "shoreditch": ("london", "Shoreditch", "Shoreditch", 51.5265, -0.0780,
                   "Street art, late bars and coffee on every corner.", "Utcai művészet, késő esti bárok és kávézó minden sarkon.",
                   {"paris": "11e Arrondissement", "berlin": "Boxhagener Kiez", "copenhagen": "Vesterbro",
                    "budapest": "Terézváros", "rome": "Pigneto", "barcelona": "la Vila de Gràcia"}),
    "soho": ("london", "Soho", "Soho", 51.5136, -0.1340,
             "Theatres, restaurants and crowds until late in the very centre.", "Színházak, éttermek és késő estig tartó nyüzsgés a belváros közepén.",
             {"berlin": "Spandauer Vorstadt", "paris": "Les Halles", "madrid": "Universidad",
              "barcelona": "Sant Antoni", "budapest": "Terézváros"}),
    "montmartre": ("paris", "Montmartre", "Montmartre", 48.8844, 2.3383,
                   "Small streets on a hill, full of cafés and restaurants.", "Kis utcák a domboldalon, tele kávézóval és étteremmel.",
                   {"madrid": "Lavapiés", "berlin": "Rosenthaler Vorstadt", "london": "Angel",
                    "copenhagen": "Vesterbro", "amsterdam": "Jordaan"}),
    "kreuzberg": ("berlin", "Kreuzberg", "Kreuzberg", 52.5000, 13.4220,
                  "Alternative shops, cheap eats and a long night.", "Alternatív boltok, olcsó kaják és hosszú éjszakák.",
                  {"paris": "Faubourg Saint-Antoine", "copenhagen": "Vesterbro", "budapest": "Palotanegyed",
                   "barcelona": "el Poblenou", "rome": "Pigneto", "amsterdam": "Oude Pijp"}),
    "prenzlauer-berg": ("berlin", "Prenzlauer Berg", "Prenzlauer Berg", 52.5365, 13.4180,
                        "Leafy, residential, with a café and a playground around every corner.", "Zöld lakónegyed, minden sarkon kávézóval és játszótérrel.",
                        {"prague": "Vinohrady", "budapest": "Újlipótváros", "vienna": "Währing",
                         "amsterdam": "Oude Pijp", "copenhagen": "Indre Østerbro", "london": "Angel"}),
    "gracia": ("barcelona", "Gràcia", "Gràcia", 41.4030, 2.1570,
               "A village inside the city, with small squares and independent shops.", "Falu a városban, kis terekkel és független boltokkal.",
               {"prague": "Vinohrady", "berlin": "Boxhagener Kiez", "paris": "Batignolles",
                "copenhagen": "Nørrebro", "london": "Brixton", "rome": "San Lorenzo", "amsterdam": "Oude Pijp"}),
    "el-born": ("barcelona", "El Born", "El Born", 41.3850, 2.1820,
                "Medieval lanes with museums, wine bars and boutiques.", "Középkori sikátorok múzeumokkal, borbárokkal és kis üzletekkel.",
                {"madrid": "Embajadores", "paris": "Le Village Saint-Paul", "lisbon": "Mouraria",
                 "berlin": "Spandauer Vorstadt", "prague": "Malá Strana", "rome": "Trastevere"}),
    "gozsdu-udvar": ("budapest", "Gozsdu Udvar", "a Gozsdu-udvar", 47.4980, 19.0602,
                     "The middle of Budapest's party district, with ruin bars and street food.", "A pesti bulinegyed közepe, romkocsmákkal és street fooddal.",
                     {"london": "Shoreditch", "barcelona": "Sant Antoni", "paris": "République",
                      "copenhagen": "Kødbyen", "madrid": "Chueca", "rome": "Pigneto"}),
    "buda-castle": ("budapest", "Buda Castle", "a budai Várnegyed", 47.5020, 19.0344,
                    "Palaces, old streets and a view over the river.", "Paloták, régi utcák és kilátás a folyóra.",
                    {"paris": "Invalides", "prague": "Malá Strana", "copenhagen": "Frederiksstaden",
                     "madrid": "Jerónimos", "berlin": "Friedrichswerder", "london": "Westminster"}),
    "malasana": ("madrid", "Malasaña", "Malasaña", 40.4265, -3.7045,
                 "Vintage shops by day, packed bars by night.", "Nappal használtruha-boltok, este zsúfolt bárok.",
                 {"london": "Angel", "barcelona": "Sant Antoni", "paris": "Faubourg Saint-Antoine",
                  "berlin": "Rosenthaler Vorstadt", "rome": "Pigneto"}),
    "bairro-alto": ("lisbon", "Bairro Alto", "Bairro Alto", 38.7135, -9.1445,
                    "Narrow hillside streets that wake up after dark.", "Szűk utcák a domboldalon, amelyek sötétedés után kelnek életre.",
                    {"paris": "Quartier Saint-Georges", "madrid": "Barrio de la Latina", "london": "Borough Market",
                     "amsterdam": "Jordaan", "barcelona": "el Raval", "rome": "Trastevere"}),
    "jordaan": ("amsterdam", "Jordaan", "Jordaan", 52.3745, 4.8815,
                "Canals, galleries and brown cafés in the old town.", "Csatornák, galériák és régi kocsmák az óvárosban.",
                {"copenhagen": "Gammelholm", "lisbon": "Sé", "berlin": "Graefekiez",
                 "madrid": "Barrio de los Austrias", "rome": "Trastevere"}),
}
CITY_HU = {"paris": "Párizs", "copenhagen": "Koppenhága", "rome": "Róma", "prague": "Prága", "vienna": "Bécs",
           "lisbon": "Lisszabon", "amsterdam": "Amszterdam"}
# Labels and threshold as in app.js: tags().
TAGS = {"cafe": ("cafés", "kávézók"), "bar": ("bars", "bárok"), "club": ("clubs", "klubok"),
        "restaurant": ("restaurants", "éttermek"), "streetfood": ("street food", "street food"),
        "culture": ("culture", "kultúra"), "history": ("history", "történelem"),
        "landmark": ("sights", "látnivalók"), "alternative": ("indie", "alternatív"),
        "fashion": ("shopping", "shopping"), "green": ("green", "zöld"), "water": ("waterside", "vízpart"),
        "intensity": ("buzzing", "nyüzsgés")}
UI = {
    "en": dict(dir="twins", brand="CityMirror", other="Magyarul", q="Where is the {n} of other cities?",
               lead="These are the areas that feel most like {n} in {k} other European cities.",
               how="The percentage shows how similar the mix of places is, based on OpenStreetMap data. We picked each area by hand from the five closest matches in its city.",
               common="In common", cta="Try it with your own favourite place", more="More famous twins",
               index="Famous neighbourhoods and their twins", indexlead="Love one of these places? See where to find the same feeling in other European cities.",
               about="About and how we earn", abouturl="about.html", desc="{n} lookalikes: {l}. Compare them on the map."),
    "hu": dict(dir="ikrek", brand="CityMirror", other="English", q="Hol van {n} párja más városokban?",
               lead="Itt vannak a hozzá leginkább hasonló környékek {k} másik európai városban.",
               how="A százalék azt mutatja, mennyire hasonló a helyek összetétele az OpenStreetMap adatai alapján. A környékeket kézzel választottuk ki a városonkénti öt legközelebbi találatból.",
               common="Közös bennük", cta="Próbáld ki a saját kedvenc helyeddel", more="További híres ikrek",
               index="Híres városnegyedek és ikreik", indexlead="Szereted valamelyiket? Nézd meg, hol találod meg ugyanezt a hangulatot más európai városokban.",
               about="Rólunk, és hogy miből élünk", abouturl="rolunk.html", desc="{n} párjai: {l}. Hasonlítsd össze őket a térképen."),
}
_cities = {}


def load(key):
    if key not in _cities:
        d = json.loads((WEB / f"data/{key}.json").read_text())
        n = len(d["features"])
        d["cols"] = d["features"] + ["intensity"] + ["ctx_" + f for f in d["features"]] + ["ctx_intensity"]
        d["M"] = np.array([r[6:6 + n] + [r[4]] + r[6 + n:6 + 2 * n] + [r[5]] for r in d["cells"]]) / 100
        _cities[key] = d
    return _cities[key]


def top5(home, vec, trip):
    """Same picks as app.js topDiverse(): spaced out, one per named neighbourhood."""
    d = distances(vec, trip["M"], trip["cols"], META["weights"])
    min_km = 1.2 * min(1, max(0.5, math.sqrt(len(d) / 600)))
    out = []
    for i in np.argsort(d, kind="stable"):
        c = trip["cells"][i]
        if any(km(c[1], c[2], o[1], o[2]) < min_km or (c[3] >= 0 and c[3] == o[3]) for o, _, _ in out):
            continue
        out.append((c, trip["M"][i], round(100 * math.exp(-0.18 * d[i] ** 2))))
        if len(out) == 5:
            return out
    return out


def strengths(v, cols):
    x = dict(zip(cols, v))
    x["green"] = max(x["green"], x["ctx_green"]) * 1.6
    x["water"] = x["ctx_water"] * 1.8
    return {k: x[k] for k in TAGS if x[k] >= 0.72}


def label(key, lang):
    return CITY_HU.get(key, META["cities"][key]["name"]) if lang == "hu" else META["cities"][key]["name"]


def page_html(lang, title, desc, path, alt, body, pair=("budapest", "london")):
    u, other = UI[lang], "hu" if lang == "en" else "en"
    e = html.escape
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · {u['brand']}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}{path}">
<link rel="alternate" hreflang="{lang}" href="{SITE}{path}">
<link rel="alternate" hreflang="{other}" href="{SITE}{alt}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{SITE}og.png">
<meta property="og:url" content="{SITE}{path}">
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../style.css?v=50">
<link rel="stylesheet" href="../pages.css?v=7">
</head>
<body>
<main class="page">
  <nav class="top"><a class="home" href="../"><img src="../icon.svg" alt="">{u['brand']}</a><a class="other" href="../{alt.removesuffix('index.html')}" lang="{other}">{u['other']}</a></nav>
  <div class="banner" data-home="{pair[0]}" data-trip="{pair[1]}" aria-hidden="true"></div>
{body}
  <p class="soft"><a href="../{u['abouturl']}">{u['about']}</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></p>
</main>
<script src="../scene.js?v=2"></script>
<script src="../config.js?v=9"></script>
</body>
</html>
"""


def main():
    twins = {}
    for slug, (home, en, hu, lat, lon, _, _, picks) in PAGES.items():
        h = load(home)
        cell = h3.latlng_to_cell(lat, lon, META["cities"][home]["res"])
        i = next(j for j, c in enumerate(h["cells"]) if c[0] == cell)
        rows = []
        for trip, want in picks.items():
            t = load(trip)
            found = top5(home, h["M"][i], t)
            names = [t["places"][c[3]]["n"] if c[3] >= 0 else "" for c, _, _ in found]
            if want not in names:
                raise SystemExit(f"{slug}: {want} is no longer in the top 5 of {trip}: {names}")
            c, v, pct = found[names.index(want)]
            a, b = strengths(h["M"][i], h["cols"]), strengths(v, t["cols"])
            shared = sorted(a.keys() & b.keys(), key=lambda k: -(a[k] + b[k]))[:3]
            rows.append((trip, t["places"][c[3]], pct, shared))
        twins[slug] = sorted(rows, key=lambda r: -r[2])

    paths = ["", "about.html", "rolunk.html"]
    e = html.escape
    for li, lang in enumerate(("en", "hu")):
        u, o = UI[lang], UI["hu" if lang == "en" else "en"]
        out = WEB / u["dir"]
        out.mkdir(exist_ok=True)
        cards = {}
        for slug, p in PAGES.items():
            home, name, line, lat, lon = p[0], p[1 + li], p[5 + li], p[3], p[4]
            place = lambda q: q[lang] or q["n"]
            items = "".join(
                f'    <li><a href="../#h={home}&amp;t={trip}&amp;m=spot&amp;s={lat:.4f},{lon:.4f}"><b>{e(place(q))}, {e(label(trip, lang))}</b><span class="n">{pct}%</span>'
                + (f'<small class="soft">{u["common"]}: {" · ".join(TAGS[k][li] for k in shared)}</small>' if shared else "") + "</a></li>\n"
                for trip, q, pct, shared in twins[slug])
            title = u["q"].format(n=name)
            names = ", ".join(f"{place(q)} ({label(trip, lang)})" for trip, q, _, _ in twins[slug][:3])
            others = [s for s in PAGES if s != slug]
            k = list(PAGES).index(slug)
            more = " · ".join(f'<a href="{s}.html">{e(PAGES[s][1 + li].removeprefix("a "))}</a>' for s in (others[k:] + others[:k])[:4])
            body = (f'  <h1>{e(title)}</h1>\n  <p>{e(line)} {e(u["lead"].format(n=name, k=len(twins[slug])))}</p>\n  <ul class="twins">\n{items}  </ul>\n'
                    f'  <p class="soft">{u["how"]}</p>\n  <p><a class="cta" href="../#h={home}&amp;t={twins[slug][0][0]}&amp;m=spot">{u["cta"]}</a></p>\n'
                    f'  <h2>{u["more"]}</h2>\n  <p>{more}</p>')
            path = f"{u['dir']}/{slug}.html"
            (out / f"{slug}.html").write_text(page_html(lang, title, u["desc"].format(n=name[0].upper() + name[1:], l=names), path, f"{o['dir']}/{slug}.html", body, (home, twins[slug][0][0])))
            paths.append(path)
            cards[slug] = (f'    <li><a href="{slug}.html"><b>{e(name.removeprefix("a ")[0].upper() + name.removeprefix("a ")[1:])}, {e(label(home, lang))}</b><span></span>'
                           f'<small class="soft">{e(names)}</small></a></li>\n')
        body = f'  <h1>{u["index"]}</h1>\n  <p>{u["indexlead"]}</p>\n  <ul class="twins">\n{"".join(cards.values())}  </ul>\n  <p><a class="cta" href="../">{u["cta"]}</a></p>'
        (out / "index.html").write_text(page_html(lang, u["index"], u["indexlead"], f"{u['dir']}/", f"{o['dir']}/", body))
        paths.append(f"{u['dir']}/")
    # the city plans come from guides.js; run that first
    paths += [f"{d}/{'' if f.name == 'index.html' else f.name}" for d in ("plans", "utitervek") for f in sorted((WEB / d).glob("*.html"))]
    (WEB / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                     + "".join(f"  <url><loc>{SITE}{p}</loc></url>\n" for p in paths) + "</urlset>\n")
    print(f"{len(PAGES)} twins, {len(paths)} addresses in the sitemap")


if __name__ == "__main__":
    main()
