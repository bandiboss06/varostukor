# CityMirror (repository: varostukor)

Pick a home city and a trip city; the site shows which neighbourhoods of the trip city feel like
your favourite places at home. Static site, no backend. Live: https://bandiboss06.github.io/varostukor/

Talk to the owner in Hungarian. Code, comments, README and commits are in English; `WORKLOG.md` is in Hungarian.

## Product decisions (ask before changing)
- The name is CityMirror in both languages (owner, Dec 22, 2026; it used to be Várostükör in Hungarian).
- Income: commission on stays and activities first, ads only as an extra.
- For anyone; hobby project that may grow. Desktop first, mobile is a bottom sheet.
- Europe only: 90 cities (capitals + tourist magnets). Any of them can be home. Moscow, Minsk and Ankara are left out on purpose.
- Three modes: 📍 Helyem (`spot`), ✨ Hangulat (`vibe`), 💘 Városmatch (`next`, city recommender). Plus 🔥 Felkapott (trending).
- Every UI string exists in English and Hungarian, in natural Hungarian (vowel harmony helpers are in `app.js`).
- Look (owner, Dec 23, 2026: "premium, aesthetic, easy to use, modern"; Dec 24, 2026: the quiet white version was "not playful, not attractive enough", it needs its own theme). The theme is **two cities on one waterline**: home stands on the shore in the evening sun, the trip city shows in the water. The picture carries the colour; around it the page stays light and calm. The logo is a pin and its reflection.
- Colours (owner, Dec 24, 2026: replace coral and violet with what works best on a travel site): deep blue carries trust and is the main action colour, sunset orange is its opposite and stays warm, yellow is for one button only. One meaning each: orange = home / what the visitor chooses (a chosen chip, a saved heart, the drawings on the map), blue = the trip / what we find, yellow = the surprise button, amber = trending. No rank rainbow.
- No hexagons on the map (owner, Dec 24, 2026). `web/match.js` draws the match as small drawings on a sunny patch. A drawing fits its place (owner, Dec 24, 2026): a cup for cafés, a glass for bars, houses only where a quarter is just lively. From zoom 14 the drawings move to real streets and sights from `data/starts`; they never disappear when zooming in. A new kind in the data needs a drawing in `PLACE_ART` (`tests/match.test.js` checks it).
- Motion answers an action and stops; no endless animations, and everything works with reduced motion. No emoji anywhere on the page: icons come from the sprite in `index.html` (Lucide), flags from `web/flags`. Text contrast is at least 4.5:1; keep names off the buildings.
- Be honest about limits: towns under 200 cells show a "small town" note.

## Layout
- `web/` is the site: `index.html`, `app.js`, `style.css`, `data/<city>.json`, `data/meta.json`, `data/cities.json`, `data/trending.json`. `web/v1/` is the old prototype.
- `web/config.js` holds the partner links and the GoatCounter code (empty = no counting). `web/card.js` draws the shareable twin card.
- `web/scene.js` draws the theme: 90 skylines from shared building blocks (`MARKS`, `HOUSES`), one line per city in `CITY_ART`. A new city needs a line there (`tests/scene.test.js` checks it). Tall landmarks go on the right, because the city names are on the left. The same picture is used in the welcome card, City match, the share card, the banners of the reading pages and `og.png`.
- `web/icons.js` turns the emoji in the data files into sprite icons (`DATA_ICON`); `tests/icons.test.js` fails if an icon, a flag or a mapping is missing.
- Fonts are self-hosted in `web/fonts` (Bricolage Grotesque for headings, Instrument Sans for text; latin and latin-ext).
- `web/guide.js` is the guided answer (one pick with reasons, two other directions, an honest difference, places to start). On trial for the trip cities in `CONFIG.guided`; the rest keep the list of five.
- `web/data/starts/<city>.json` comes from `pipeline/starts.py` (OpenStreetMap via OpenFreeMap tiles; needs no `data/raw`, about 20 s of work per city). To add a city: run it, then add the key to `CONFIG.guided`.
- Stop photos are switched off (`CONFIG.photos`) until someone has looked through the lists.
- `web/data/photos/<city>.json` comes from `pipeline/photos.py`: Wikimedia Commons photos for the stops, only with licences that allow commercial use, always shown with author and licence. Look at new photos before use; bad ones go in `pipeline/photos_skip.json`. The files stay on Wikimedia (`CONFIG.photoBase`).
- For guided cities the map opens on the walk: numbered stops (max 4) with names, the counted street stretch highlighted, a dotted line for the order. The real route is the Google Maps link; never present the dotted line or the minutes as exact.
- `web/day.js` is the day walk (saved places as one walk), `web/walk.js` its maths, tested by `node --test tests/*.test.js`. It is offered where `data/starts/index.json` lists the city (`starts.py` writes it), so a new city needs data only. A saved area is walked to as its best nearby sight; saved places carry `p: 1` (`~` in links).
- Day walk routes come from Geoapify (`CONFIG.routing`; without a key nothing is sent and a dotted line with an estimate shows). At most 5 points, start and way back included: Google Maps links take no more in a mobile browser. The visitor's own start never goes into a link. "Powered by Geoapify" must stay visible with a route.
- `web/twins/` (English), `web/ikrek/` (Hungarian) and `web/sitemap.xml` are generated by `pipeline/pages.py`; edit the script, not the pages. `web/about.html` and `web/rolunk.html` are written by hand; keep them in step.
- `pipeline/` builds the data: `fetch.py` + `fetch_places.py` → `compute.py` → `export.py`; `build_all.py` runs all of it.
- `data/raw` (258 MB of OSM downloads) and `data/out` are gitignored, so they exist only on the owner's machine. Re-downloading takes hours and Overpass often returns 504. Do not delete them.

## Commands
- Python: `.venv/bin/python` (set up with `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`).
- Dev server: `varostukor` in `.claude/launch.json` (serves `web/` on port 8766).
- Accuracy: `.venv/bin/python pipeline/eval.py london berlin paris rome barcelona` and `.venv/bin/python pipeline/roundtrip.py`.

## Rules that are easy to miss
- **Not to go live yet** (owner, Dec 22, 2026): new `web/` work stays on branches until the owner says the whole site is ready.
- `style.css?v=N` also appears in `pipeline/pages.py`, `about.html` and `rolunk.html`. After changing data or weights, rerun `pipeline/pages.py`; it stops if a hand-picked twin has left the top 5.
- A paid partner link needs `paid: true` in `config.js`: it marks the link as an ad and switches the text on the About pages.
- The guided answer may only say what the scores or counted places show. No "best", no prices (we have no price data), and never the same topic as both a likeness and a difference.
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
