# Várostükör / CityMirror

Pick a home city and a trip city; the site shows which neighbourhoods of the trip city feel like
your favourite places at home. Static site, no backend. Live: https://bandiboss06.github.io/varostukor/

Talk to the owner in Hungarian. Code, comments, README and commits are in English; `WORKLOG.md` is in Hungarian.

## Product decisions (ask before changing)
- For anyone; hobby project that may grow. Desktop first, mobile is a bottom sheet.
- Europe only: 90 cities (capitals + tourist magnets). Any of them can be home. Moscow, Minsk and Ankara are left out on purpose.
- Three modes: 📍 Helyem (`spot`), ✨ Hangulat (`vibe`), 💘 Városmatch (`next`, city recommender). Plus 🔥 Felkapott (trending).
- Every UI string exists in English and Hungarian, in natural Hungarian (vowel harmony helpers are in `app.js`).
- Look: modern, clean, friendly, uplifting, playful, on a calm Apple-Maps-like base map. The logo is a pin and its reflection.
- Colour has one meaning each: coral = home / what the visitor chooses, violet = the trip / what we find, yellow = special (trending, saved). No rank rainbow.
- Motion answers an action and stops; no endless animations. Controls use the line icons in `index.html`, emoji stay in the content. Text contrast is at least 4.5:1.
- Be honest about limits: towns under 200 cells show a "small town" note.

## Layout
- `web/` is the site: `index.html`, `app.js`, `style.css`, `data/<city>.json`, `data/meta.json`, `data/cities.json`, `data/trending.json`. `web/v1/` is the old prototype.
- `pipeline/` builds the data: `fetch.py` + `fetch_places.py` → `compute.py` → `export.py`; `build_all.py` runs all of it.
- `data/raw` (258 MB of OSM downloads) and `data/out` are gitignored, so they exist only on the owner's machine. Re-downloading takes hours and Overpass often returns 504. Do not delete them.

## Commands
- Python: `.venv/bin/python` (set up with `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`).
- Dev server: `varostukor` in `.claude/launch.json` (serves `web/` on port 8766).
- Accuracy: `.venv/bin/python pipeline/eval.py london berlin paris rome barcelona` and `.venv/bin/python pipeline/roundtrip.py`.

## Rules that are easy to miss
- **Bump `?v=N`** for `app.js` and `style.css` in `index.html` whenever they change, or visitors keep the cached copy.
- **A push to `main` that touches `web/` goes live** within minutes (`.github/workflows/pages.yml`). Check in the browser first; push when the owner asks for it.
- Matching weights live in `pipeline/similarity.py` and reach the site through `meta.json`; `app.js` mirrors the distance formula, so change both together.
- Changing `compute.py` maths means re-running `compute.py` and `export.py` for all 90 cities, not just one.
- Keep a weight or maths change only if the labelled eval and the round-trip check both hold up over **all** cities. A 21-city sample was misleading once.
- `cities.py: BOX_FIX` overrides city boxes. `KEYS=zagreb python -u rebuild_boxes.py` (from `pipeline/`) rebuilds one and restores the old data on failure.
- Trending places need a real source link and a confirmed location; otherwise leave them out.
- The repo is public: no personal data or machine paths in commits. Commits use the GitHub noreply address set in the local git config.

## Accuracy now (Dec 18, 2026)
Labelled cities: mean hit@3 0.91, MRR@5 0.753. Round-trip from Budapest: mean 0.73 over 89 cities, 7 below 0.5
(Andorra la Vella, Vaduz, Dubrovnik, Mostar, Podgorica, San Marino, Ohrid). Andorra and San Marino top out
near 0.3 because they have too few distinct quarters; that is a limit, not a bug.

## Open threads
- Zagreb still uses its old, smaller box: Overpass returned 504 both times.
- Trending covers 29 of 90 cities. Searched without a well-sourced place: Copenhagen, Stockholm, Warsaw, Krakow (the Colourful Stairs may have faded), Naples, Athens. Les Goudes (Marseille) is well sourced but lies outside the city box.
- Auto-picked starting spots are only hand-checked for the bigger cities.
