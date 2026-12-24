# CityMirror (repository name: varostukor)

**Live:** https://bandiboss06.github.io/varostukor/ (deployed from `web/` by `.github/workflows/pages.yml` on every push to main)

A free city trip planner: pick a city and the number of days, get a walkable plan for each day, and find the
neighbourhood that feels like your favourite spot at home.

## How it works
1. `pipeline/fetch.py <city>` – downloads places, parks and water from OpenStreetMap (Overpass API).
   `pipeline/fetch_places.py <city>` – neighbourhood names.
2. `pipeline/compute.py <city>` – splits the city into ~0.1 km² hexagons (H3 res 9) and gives each a
   fingerprint at two scales (the street ≈350 m, and the wider quarter ≈1 km): the *mix* of cafés, bars,
   clubs, restaurants, street food, culture, history, landmarks, hotels, alternative shops, fashion,
   everyday shops, playgrounds, plus park and water coverage and overall busyness.
   Point categories are ranked within the city, so "Budapest's busiest nightlife" meets "London's".
3. `pipeline/export.py budapest london berlin` – writes `web/data/*.json`.
4. `web/` – static site (Leaflet + h3-js). Serve the folder, e.g. `python3 -m http.server -d web`.

To add a city: put its bounding box in `pipeline/cities.py`, then run steps 1–3.

## Accuracy
`pipeline/eval.py london berlin -v` checks 16 Budapest places against London/Berlin areas a local would
name (hand-written judgement). `pipeline/tune.py` tunes a few weights on London only; Berlin is the
held-out check.

`web/v1/` is the first prototype, kept for comparison.

## Where next? (city recommender)
`pipeline/city_profiles.py` – 60 European cities, hand-estimated 0–5 scores (nightlife, history, food, beach, …).
`pipeline/fetch_city_stats.py` – counts cafés, bars, restaurants, museums, sights and parks in each centre from OSM
(re-runnable; skips cities already done). `pipeline/export_cities.py` blends those counts 50/50 into the profiles
(once at least 8 cities are counted) and writes `web/data/cities.json`.

## Trip plan (Dec 24)
`web/plan.js` (maths) and `web/planner.js` (screen) turn a city, a number of days and optional dates into a plan:
stops within walking distance, streets to eat on the way, days that avoid closing days, what to book ahead, and an
area to stay in. Every stop can be swapped or removed, and the plan can be shared as a link or printed.
20 cities use hand-checked sights with sources (`web/data/guide/`), the others OpenStreetMap sights (`web/data/starts/`).
`node pipeline/guides.js` writes the readable three-day plans (`web/plans/`, `web/utitervek/`); run `pipeline/pages.py` after it.

## Trending
`web/data/trending.json` – places that articles and TikTok discovery pages call viral, each with its source link.
Collected by web search; refresh by hand (or ask Claude) every week or two.

## All cities
`pipeline/cities.py` builds a box for every city in `city_profiles.py` (90: capitals + tourist magnets).
`python -u pipeline/build_all.py` downloads and computes them one by one (resumable, log in `data/build_all.log`);
the site shows each city as soon as it is ready. Starting spots for each home city are picked automatically
(historic centre, nightlife, cafés, food, green, culture, shopping) in `export.py`.

## Sharing
The address hash always holds the current view (`#h=<home>&t=<trip>&m=spot|vibe|next&s=lat,lon&v=…&love=…&meh=…`);
the 🔗 button copies it (or opens the phone's share sheet).

## Accuracy on more cities (Dec 18)
`pipeline/eval_more.py` adds hand-written answers for Paris, Rome and Barcelona (never used for tuning).
At that time (before the later changes below): Paris hit@3 0.81 / MRR 0.63, Rome 0.69 / 0.68, Barcelona 0.94 / 0.81.
`pipeline/tune_multi.py` (tune on London+Paris+Rome, test on Berlin+Barcelona, 3 seeds) raised training
scores but not held-out ones (test 1.110 → 1.115 / 1.002 / 1.084), so the weights were kept as they are.

## Business features (Dec 22)
- Result cards link to places to stay and things to do nearby (`web/config.js`). They are ordinary links until a partner agreement exists.
- Thumbs up/down on results is stored in `localStorage["cm-votes"]`; with a GoatCounter code set, votes and other button presses are also counted, without cookies or coordinates.
- "Picture" turns a match into a 1080×1350 PNG to share (`web/card.js`).
- `python pipeline/pages.py` builds 12 searchable "famous twins" pages per language from the site data, plus the sitemap.

## Small touches (Dec 18)
- First visit opens the trip form (skipped for people arriving from a shared link); stored in `localStorage["cm-seen"]`.
- Result cards and map tooltips show labelled tags (bars, buzzing) with line icons.
- The selected card has a Directions link (Google Maps, coordinates only).
- City picker: arrow keys + Enter, a "no such city" message, and Surprise me for the trip city.
- Auto-picked starting spots (`export.py: auto_spots`) now look for the historic core by sight density and scale the distance penalty by city size, so they land on names visitors know.

## Round-trip check
`python pipeline/roundtrip.py [home]` maps each starting spot of the home city into every ready city (top 1) and back (top 3), and counts how often it returns within 1.5 km. No hand labels needed, so it covers every city. Dec 18, home = Budapest, 25 cities: mean 0.73; weakest Dubrovnik/Venice 0.12 (small), Zagreb 0.25, Lisbon 0.38 (box half river), Florence 0.44.
- ♡ Save: the selected card can be saved for the current trip city; saved places stay on the map as heart markers (localStorage `cm-saved`) and travel in share links as `sv=lat,lon,name|…`.
- A "?" button reopens the intro with a one-line note on the method and the OpenStreetMap data.
- City loads retry 3× and fail with a friendly toast (the previous city is kept); a gradient bar shows while loading.
- Share previews: `web/og.png` (source `pipeline/og/og.html`, rendered with headless Chrome), Open Graph tags and `web/icon.svg` favicon. `og:image` is an absolute URL, so change it if the site moves.

## Intensity weight (Dec 18)
Raising `intensity` in `DEFAULT_WEIGHTS` from 1.5 to 4.5: labelled cities (London, Berlin, Paris, Rome, Barcelona) mean MRR@5 0.683 → 0.706, hit@3 0.835 → 0.872, no city worse; round-trip on 10 unlabelled cities 0.51 → 0.57. 6.0 raised MRR a bit more but lowered hit@3, so 4.5 it is.

## Fixed-scale features (Dec 18, evening)
Pure within-city ranks stretched noise to the full 0–1 range in small towns. `compute.py` now blends busyness 50/50
with an absolute density scale (`ABS_MIX`) and categories 70% with a fixed location-quotient scale (`CAT_MIX`),
picked from 12 variants over all 90 cities. Labelled hit@3 0.872 → 0.910, MRR 0.706 → 0.753; round-trip mean
0.70 → 0.73 over 89 cities, cities below 0.5: 16 → 7.

## Third-party files in the site
Icons: [Lucide](https://lucide.dev) (ISC). Flags: [circle-flags](https://github.com/HatScripts/circle-flags) (MIT). Fonts: Bricolage Grotesque and Instrument Sans (SIL OFL). The licences are next to the files in `web/icons`, `web/flags` and `web/fonts`.
