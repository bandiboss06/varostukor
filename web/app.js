// CityMirror — find the vibe you love at home in another city.
// Data: web/data/<city>.json (see pipeline/export.py). Matching mirrors pipeline/similarity.py.

const T = {
  en: {
    brand: "CityMirror", from: "Home", to: "Trip",
    modeSpot: "My spot", modeVibe: "Mood", modeNext: "City match",
    loved: "Cities I loved", notForMe: "Not my thing", optional: "optional", addCity: "Add a city",
    popular: "Been to any of these?", resNext: "Your city matches",
    emptyTitle: "Which cities stole your heart?", emptyText: "Add at least one and we'll find its match.",
    likeX: c => `Feels like ${c}`, trending: "Trending", watchTT: "Watch on TikTok", source: "Source",
    trendNote: d => `Spotted in articles & TikTok lists · ${d}`, explore: "Explore", nextTag: "Which city is your <em>match</em>?",
    tapHint: "Tap your favourite spot", resSpot: "Your twins", resVibe: "Go here",
    pickVibe: "Pick a mood or two!", note: "Made with OpenStreetMap data", smallTown: "Small town: fewer distinct neighbourhoods, so matches are looser.",
    tagline: (h, t) => `Find your <em>${h}</em> in <em>${t}</em>`, pickCity: "Search a city…", noCity: "No such city yet", navigate: "Directions", surprise: "Surprise me", nextCap: "Your match", swapCities: "Swap cities", help: "How it works", save: "Save", saved: "Saved", unsave: "Remove", savedToast: "Saved for this trip", loadErr: "Oops, couldn't load that. Check your connection and try again.", share: "Share this view", copied: "Link copied!",
    moreSoon: n => `${n} more cities on the way…`, soon: "soon",
    quiet: "quiet area", near: "near",
    stays: "Stays here", tours: "Things to do", ad: "ad", card: "Picture",
    voteQ: "Good match?", voteUp: "Good match", voteDown: "Not a good match", voteThanks: "Thanks!",
    cardTitle: "Your twin card", cardSave: "Download", cardShare: "Share", close: "Close", cardErr: "Couldn't make the picture",
    capSpot: "My favourite place", capTwin: "Its twin", capMood: "I'm in the mood for", capGo: "Where I'd go", cardCredit: "Data © OpenStreetMap contributors",
    resGuide: "Our pick", kickMain: "Start here", kickClosest: "The closest match", steerLabel: "Not quite it? Make it…",
    whySpot: l => `Like your place, it has ${l}.`, whyOverall: "Overall, this is the area most like your place.",
    whyMood: l => `Here you get ${l}.`, whyMoodOverall: "Overall, this fits your mood best in the city.",
    unlike: l => `Unlike home: ${l}.`, noDiff: "We see no big difference in the data.", weakMood: l => `Weaker here: ${l}.`,
    expectTourists: "Expect a touristy area with many hotels and sights.", expectQuiet: "A quiet area, with places further apart.",
    walk: (n, m) => n > 1 ? `A walk with ${n} stops, about ${m} min` : "Start here", openWalk: "Open the walk in Google Maps", among: l => `Among them: ${l}`, photo: "Photo", photos: "Photos", enlarge: n => `Larger photo: ${n}`, onStreet: (n, w) => `${n} ${w} within about 400 m`, showMore: "Show more like this", showLess: "Show fewer",
    dayBtn: n => `Day walk (${n} stops)`, dayMore: "Save one more place for a day walk", dayTitle: "Day walk", daySharedTitle: "Shared walk", dayBack: "Back", dayShare: "Share this walk",
    dayStops: n => `${n} ${n === 1 ? "stop" : "stops"}`, about5: "about", dayKm: "distance", dayWalk: "walking", dayTotal: "with visits", dayUnits: ["h", "min"],
    dayVisits: "Times are approximate, with half an hour for each stop.", dayEst: "The distance is an estimate; the line only shows the order.", dayDown: "The route planner can't be reached right now, so the distance is an estimate and the line only shows the order.", dayWait: "Finding the way along the streets…",
    dayFew: "Put back at least two stops.", dayLong: "That's a long walk.", dayLeave: n => `Leave out ${n}`, dayLoop: "Round trip", dayStart: "My own start", dayTap: "Tap the map…", dayTapToast: "Tap the map where you start", dayOwn: "My own start", dayNoStart: "Remove my own start",
    dayFrom: n => `From your saved area: ${n}`, dayOther: "Another sight", dayFirst: "Make it first", dayDrop: "Leave out", dayExtra: "More from your saved places", dayWithout: l => `No well-known sight nearby, so left out: ${l}.`, dayTake: "Add to my saved places",
    sameCity: "Pick two different cities.", about: "About", aboutUrl: "about.html", twins: "Famous twins", twinsUrl: "twins/", plans: "City plans", plansUrl: "plans/",
  },
  hu: {
    brand: "CityMirror", from: "Itthon", to: "Úti cél", pickCity: "Keress várost…", noCity: "Ilyen várost még nem ismerünk", navigate: "Útvonal", surprise: "Lepj meg!", nextCap: "Hozzád illik", swapCities: "Városok cseréje", help: "Hogyan működik?", save: "Mentés", saved: "Elmentve", unsave: "Törlés", savedToast: "Elmentve erre az útra", loadErr: "Hoppá, ez most nem töltött be. Nézd meg a netet, és próbáld újra.", share: "Nézet megosztása", copied: "Link kimásolva!",
    moreSoon: n => `Még ${n} város úton van…`, soon: "hamarosan",
    modeSpot: "Helyem", modeVibe: "Hangulat", modeNext: "Városmatch",
    loved: "Ezeket imádtam", notForMe: "Nem az én világom", optional: "nem kötelező", addCity: "Város hozzáadása",
    popular: "Jártál már valamelyikben?", resNext: "Ezek a városok illenek hozzád",
    emptyTitle: "Melyik városba szerettél bele?", emptyText: "Adj hozzá legalább egyet, és megkeressük a párját.",
    likeX: c => `Olyan, mint ${c}`, trending: "Felkapott", watchTT: "Nézd meg TikTokon", source: "Forrás",
    trendNote: d => `Cikkekből és TikTok-listákból · ${d}`, explore: "Felfedezem", nextTag: "Melyik város <em>illik</em> hozzád?",
    tapHint: "Koppints a kedvenc helyedre", resSpot: "Az ikerhelyeid", resVibe: "Ide menj",
    pickVibe: "Válassz egy-két hangulatot!", note: "OpenStreetMap-adatokból, szeretettel", smallTown: "Kis város: kevesebb a különböző környék, így a találatok lazábbak lehetnek.",
    tagline: (h, t) => `${/^[aáeéiíoóöőuúüű]/i.test(adjHu(h)) ? "Az" : "A"} <em>${adjHu(h)}</em> kedvenceid <em>${inessive(t)}</em>`,
    quiet: "csendes környék", near: "",
    stays: "Szállások itt", tours: "Programok", ad: "hirdetés", card: "Kép",
    voteQ: "Jó találat?", voteUp: "Jó találat", voteDown: "Nem jó találat", voteThanks: "Köszi!",
    cardTitle: "Az ikerkártyád", cardSave: "Letöltés", cardShare: "Megosztás", close: "Bezárás", cardErr: "Nem sikerült elkészíteni a képet",
    capSpot: "A kedvenc helyem", capTwin: "Az ikerhelye", capMood: "Ehhez van kedvem", capGo: "Ide mennék", cardCredit: "Adatok: © OpenStreetMap közreműködői",
    resGuide: "Az ajánlásunk", kickMain: "Ezt nézd meg először", kickClosest: "A legközelebbi párja", steerLabel: "Mást keresel? Legyen inkább…",
    whySpot: l => `Itt is ${l}.`, whyOverall: "Összességében ez a környék hasonlít a helyedre a legjobban.",
    whyMood: l => `Itt ${l}.`, whyMoodOverall: "Összességében ez illik a legjobban a hangulatodhoz a városban.",
    unlike: l => `Más, mint otthon: ${l}.`, noDiff: "Nagy különbséget nem látunk az adatokban.", weakMood: l => `Ebben gyengébb: ${l}.`,
    expectTourists: "Turistás környék, sok szállodával és látnivalóval.", expectQuiet: "Csendes környék, a helyek távolabb vannak egymástól.",
    walk: (n, m) => n > 1 ? `Séta ${n} megállóval, kb. ${m} perc` : "Innen indulj", openWalk: "Séta megnyitása a Google Térképen", among: l => `Köztük: ${l}`, photo: "Fotó", photos: "Fotók", enlarge: n => `Nagyobb kép: ${n}`, onStreet: (n, w) => `${n} ${w} nagyjából 400 méteren`, showMore: "Mutass még hasonlókat", showLess: "Mutass kevesebbet",
    dayBtn: n => `Napi séta (${n} megálló)`, dayMore: "Ments még egy helyet a Napi sétához", dayTitle: "Napi séta", daySharedTitle: "Megosztott séta", dayBack: "Vissza", dayShare: "Séta megosztása",
    dayStops: n => `${n} megálló`, about5: "kb.", dayKm: "táv", dayWalk: "gyaloglás", dayTotal: "nézelődéssel", dayUnits: ["óra", "perc"],
    dayVisits: "Az idők közelítő értékek, megállónként fél óra nézelődéssel.", dayEst: "A távolság becslés, a vonal csak a sorrendet mutatja.", dayDown: "Az útvonaltervező most nem érhető el, ezért a távolság becslés, a vonal csak a sorrendet mutatja.", dayWait: "Keressük az utat az utcákon…",
    dayFew: "Tegyél vissza legalább két megállót.", dayLong: "Ez hosszú séta.", dayLeave: n => `Hagyjuk ki: ${n}`, dayLoop: "Körséta", dayStart: "Saját kiindulópont", dayTap: "Koppints a térképre…", dayTapToast: "Koppints a térképen oda, ahonnan indulsz", dayOwn: "Saját kiindulópont", dayNoStart: "Saját kiindulópont törlése",
    dayFrom: n => `A mentett környéked: ${n}`, dayOther: "Másik látnivaló", dayFirst: "Legyen az első", dayDrop: "Kihagyom", dayExtra: "Még a mentéseidből", dayWithout: l => `Nincs ismert látnivaló a közelében, ezért kimaradt: ${l}.`, dayTake: "Átveszem a mentéseim közé",
    sameCity: "Két különböző várost válassz.", about: "Rólunk", aboutUrl: "rolunk.html", twins: "Híres ikrek", twinsUrl: "ikrek/", plans: "Útitervek", plansUrl: "utitervek/",
  },
};

// Hungarian "in <city>": Londonban / Berlinben (vowel harmony by the last vowel).
// Hungarian endings: lengthen a final a/e/o (Róma -> Rómában, Monaco -> Monacóban),
// then pick -ban/-ben by the last vowel.
const lengthen = w => w.replace(/a$/, "á").replace(/e$/, "é").replace(/o$/, "ó");
// Hungarian towns take -n/-on/-en ("Budapesten"), foreign ones -ban/-ben.
// Names ending in a silent letter take a hyphen; a few follow custom, not the rules.
const LOCATIVE_HU = { Budapest: "Budapesten", Athén: "Athénban", Szaloniki: "Szalonikiben",
  Marseille: "Marseille-ben", Bordeaux: "Bordeaux-ban", Edinburgh: "Edinburgh-ban" };
const ADJ_HU = { Marseille: "marseille-i", Bordeaux: "bordeaux-i", Edinburgh: "edinburgh-i" };
// Vowel harmony: the last vowel decides, except that a neutral i/í after a back
// vowel still takes the back suffix (Madridban, Párizsban, Dublinban).
function backVowel(w) {
  const vs = w.toLowerCase().match(/[aáeéiíoóöőuúüű]/g) || [];
  const last = vs[vs.length - 1] || "e";
  if (/[aáoóuú]/.test(last)) return true;
  if (/[ií]/.test(last)) return vs.some(v => /[aáoóuú]/.test(v));
  return false;
}
const inessive = w => LOCATIVE_HU[w] || lengthen(w) + (backVowel(w) ? "ban" : "ben");
const adjHu = w => {
  if (ADJ_HU[w]) return ADJ_HU[w];
  if (/\s/.test(w)) return (/o$/.test(w) ? lengthen(w) : w) + "-i";   // San Marinó-i, Las Palmas-i
  const a = /i$/.test(w) ? w : /o$/.test(w) ? lengthen(w) + "i" : w + "i";   // velencei, portói
  return a.replace(/^./, ch => ch.toLowerCase());
};

// One colour per meaning: warm = home (what you love), blue = the trip (its twin).
const HOME_C = "#e4570a", TRIP_C = "#0a5fb4";

const ICON = {
  cafe: "coffee", bar: "bar", club: "club", restaurant: "food", streetfood: "snack", culture: "culture",
  history: "history", tourism: "camera", landmark: "star", hotel: "bed", alternative: "art", fashion: "bag",
  green: "tree", water: "waves", intensity: "zap",
};
const SKIP_ICON = new Set(["daily", "family", "hotel", "tourism"]);
const ICON_LABEL = {
  cafe: ["cafés", "kávézók"], bar: ["bars", "bárok"], club: ["clubs", "klubok"], restaurant: ["restaurants", "éttermek"],
  streetfood: ["street food", "street food"], culture: ["culture", "kultúra"], history: ["history", "történelem"],
  landmark: ["sights", "látnivalók"], alternative: ["indie", "alternatív"], fashion: ["shopping", "shopping"],
  green: ["green", "zöld"], water: ["waterside", "vízpart"], intensity: ["buzzing", "nyüzsgés"],
};

// How much is going on around a cell (0..1). Point-based vibes are scaled by it,
// so one lonely café in a forest doesn't beat a lively café street.
// How lively a cell is: quiet edge-of-town cells (one café in a forest) get pushed down hard.
const life = c => 0.12 + 0.88 * ((c.i + c.ci) / 2) ** 0.9;
const greenOf = c => Math.min(1, (c.f.green * 2 + c.c.green) / 2.2);

const VIBES = [
  { k: "cafe", ico: "coffee", en: "Coffee",      hu: "Kávé",        f: c => (c.f.cafe * 2 + c.c.cafe) / 3 * life(c) },
  { k: "party", ico: "bar", en: "Night out",   hu: "Buli",        f: c => (c.f.bar + c.f.club) / 2 * life(c) ** 1.5 },
  { k: "hist", ico: "history", en: "History",     hu: "Történelem",  f: c => (c.f.history + c.f.landmark + c.c.history + c.c.landmark) / 4 * life(c) },
  { k: "green", ico: "tree", en: "Green",       hu: "Zöld",        f: greenOf },
  { k: "food", ico: "snack", en: "Street food", hu: "Street food", f: c => (c.f.streetfood * 2 + c.f.restaurant) / 3 * life(c) },
  { k: "alt", ico: "art", en: "Alternative", hu: "Alternatív",  f: c => (c.f.alternative * 2 + c.c.alternative + c.f.culture) / 4 * life(c) },
  { k: "shop", ico: "bag", en: "Shopping",    hu: "Shopping",    f: c => c.f.fashion * life(c) ** 1.5 },
  { k: "water", ico: "waves", en: "Waterside",   hu: "Vízpart",     f: c => Math.min(1, c.c.water * 1.5) },
];

// ---------- state ----------
const S = {
  lang: (navigator.language || "").startsWith("hu") ? "hu" : "en",
  mode: "plan",
  home: "budapest", target: "london",
  spot: null,            // {lat, lon, name}
  vibes: new Set(["cafe", "green"]),
  visited: new Map(),     // city name -> 1 (loved) | -1 (not for me)
  query: "",
  meta: null, cities: {},
  active: -1,
  pick: { key: "", dir: null, more: false },  // how the visitor shaped the answer to the current question
};
try { S.lang = localStorage.getItem("cm-lang") || S.lang; } catch (e) {}
const t = k => T[S.lang][k] ?? PLAN_T[S.lang][k] ?? SIGHT_T[S.lang][k];
const $ = id => document.getElementById(id);

// ---------- data ----------
// Fetch JSON with a couple of quiet retries (flaky mobile networks).
async function getJSON(url, tries = 3) {
  for (let a = 1; ; a++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (a >= tries) throw e;
      await new Promise(ok => setTimeout(ok, 600 * a));
    }
  }
}
async function loadCity(key) {
  if (S.cities[key]) return S.cities[key];
  const d = await getJSON(`data/${key}.json`);
  const F = d.features, n = F.length;
  d.cells = d.cells.map(r => {
    const c = { id: r[0], lat: r[1], lon: r[2], p: r[3], i: r[4] / 100, ci: r[5] / 100, f: {}, c: {} };
    F.forEach((k, j) => { c.f[k] = r[6 + j] / 100; c.c[k] = r[6 + n + j] / 100; });
    c.v = [...F.map(k => c.f[k]), c.i, ...F.map(k => c.c[k]), c.ci];
    return c;
  });
  d.byId = new Map(d.cells.map(c => [c.id, c]));
  const W = S.meta.weights, ctx = W._ctx ?? 1;
  d.cols = [...F, "intensity", ...F.map(k => "ctx_" + k), "ctx_intensity"];
  d.w = d.cols.map(k => k.startsWith("ctx_") ? (W[k.slice(4)] ?? 1) * ctx : (W[k] ?? 1));
  d.key = key;
  S.cities[key] = d;
  return d;
}

function placeName(city, c) {
  const p = city.places[c.p];
  if (!p) return "";
  return (S.lang === "hu" ? p.hu : p.en) || latin(p.n, S.meta.cities[city.key]?.cc);
}

// Greek and Cyrillic names with no English tag (most of Athens, Ohrid, parts of Kyiv)
// are unreadable for most visitors: write them in Latin letters. Serbian/Macedonian
// get their own Latin alphabet; Ukrainian, Bulgarian and Russian a simple English one.
const GREEK = [["ου", "ou"], ["αυ", "av"], ["ευ", "ev"], ["γγ", "ng"], ["γκ", "gk"], ["μπ", "b"], ["ντ", "nt"], ["τσ", "ts"],
  ...[..."αβγδεζηθικλμνξοπρσςτυφχψω"].map((ch, i) => [ch, ["a", "v", "g", "d", "e", "z", "i", "th", "i", "k", "l", "m", "n", "x", "o", "p", "r", "s", "s", "t", "y", "f", "ch", "ps", "o"][i]])];
const CYR_BASE = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", ы: "y", э: "e", ь: "", ъ: "", і: "i", ї: "yi", є: "ye", ґ: "g", ё: "yo" };
const CYR_EN = { ...CYR_BASE, ж: "zh", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ю: "yu", я: "ya" };
const CYR_SR = { ...CYR_BASE, ж: "ž", х: "h", ц: "c", ч: "č", ш: "š", ђ: "đ", ј: "j", љ: "lj", њ: "nj", ћ: "ć", џ: "dž", ѓ: "gj", ќ: "kj", ѕ: "dz" };
const CYR_CC = { UA: { г: "h", и: "y" }, BG: { щ: "sht", ъ: "a" } };
function latin(name, cc) {
  if (!/[\u0370-\u03ff\u1f00-\u1fff\u0400-\u04ff]/.test(name)) return name;
  const table = ["RS", "MK", "ME", "BA"].includes(cc) || /[ђјљњћџѓќѕЂЈЉЊЋЏЃЌЅ]/.test(name) ? CYR_SR : { ...CYR_EN, ...CYR_CC[cc] };
  return name.split(/(\s+|-)/).map(w => {
    if (!w) return "";  // "A - B" splits into empty pieces too
    const low = w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    let out = "";
    for (let i = 0; i < low.length;) {
      const g = GREEK.find(([k]) => low.startsWith(k, i));
      if (g) { out += i === 0 && g[0] === "ντ" ? "d" : i === 0 && g[0] === "γκ" ? "g" : g[1]; i += g[0].length; continue; }
      const ch = low[i++];
      out += table[ch] ?? ch;
    }
    return w[0] !== w[0].toLowerCase() ? out.charAt(0).toUpperCase() + out.slice(1) : out;
  }).join("");
}

function kmBetween(a, b) {
  return Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(a.lat * Math.PI / 180)) * 111.2;
}

function cellAt(city, lat, lon) {
  const res = S.meta.cities[S.home].res;
  const hit = city.byId.get(h3.latLngToCell(lat, lon, res));
  if (hit) return hit;
  let best = null, bd = Infinity;
  for (const c of city.cells) { const d = kmBetween(c, { lat, lon }); if (d < bd) { bd = d; best = c; } }
  return best;
}

function dist(a, b, w) { let s = 0; for (let i = 0; i < a.length; i++) s += w[i] * (a[i] - b[i]) ** 2; return Math.sqrt(s); }

// Distance -> shown "match" (calibrated so a typical best match lands ~85-90%).
const matchPct = d => Math.round(100 * Math.exp(-0.18 * d * d));

function topDiverse(sorted, n = 5, minKm) {
  // Spacing shrinks for small cities (Dubrovnik ~170 cells → ~0.65 km) so results stay in town.
  minKm = minKm ?? 1.2 * Math.min(1, Math.max(0.5, Math.sqrt(sorted.length / 600)));
  const out = [];
  for (const c of sorted) {
    // Skip near neighbours, and a second hit in the same named neighbourhood.
    if (out.some(o => kmBetween(o, c) < minKm || (c.p >= 0 && o.p === c.p))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

// What a cell is strongest in, best first.
function strengths(c, n = 3) {
  // Point features are within-city ranks (0..1); green/water are area shares,
  // so they get their own thresholds and a boost to sort alongside the ranks.
  const val = k => k === "intensity" ? c.i
    : k === "green" ? Math.max(c.f.green, c.c.green) * 1.6
    : k === "water" ? c.c.water * 1.8
    : c.f[k];
  return Object.keys(ICON)
    .map(k => [k, val(k)])
    .filter(([k, v]) => !SKIP_ICON.has(k) && v >= 0.72)
    .sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
}
const strengthName = k => ICON_LABEL[k][S.lang === "hu" ? 1 : 0];
const traitTag = k => `<i>${ico(ICON[k])}${strengthName(k)}</i>`;
const tags = (c, n) => strengths(c, n).map(traitTag).join("");

// Anything else that fails to load: say so kindly instead of failing silently.
window.addEventListener("unhandledrejection", () => {
  document.body.classList.remove("loading");
  toast(t("loadErr"), 4000);
});

// Keyboard: Enter/Space on a focused result card behaves like a click.
document.addEventListener("keydown", e => {
  const li = e.target.closest?.("#results li[role=button]");
  if (li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); li.click(); }
});

// ---------- maps ----------
const map = L.map("map", { zoomControl: false, preferCanvas: true, zoomSnap: 0.5, zoomDelta: 1 }).setView([51.51, -0.11], 12);
L.control.zoom({ position: "bottomright" }).addTo(map);
addBaseMap(map);
const mini = L.map("mini", { zoomControl: false, attributionControl: false, preferCanvas: true }).setView([47.5, 19.05], 12);
addBaseMap(mini, { interactiveLabels: false });

// Under the pins and the walk: where the city feels like the visitor's place (drawn in match.js).
map.createPane("match").style.zIndex = 350;
const matchRenderer = L.svg({ pane: "match", padding: 0.5 });
matchLayer.addTo(map);
let pinLayer = L.layerGroup().addTo(map);
const savedLayer = L.layerGroup().addTo(map);
const startLayer = L.layerGroup().addTo(map);
let miniLayer = L.layerGroup().addTo(mini);

// The name and character of the quarter under the mouse (or a tap).
const hoverTip = L.tooltip({ className: "tip", direction: "top", offset: [0, -6], opacity: 1 });
let hoverId = null;
// lead: the trait its drawing on the map stands for, named first.
const tipHtml = (city, c, lead) => {
  const ks = [...new Set([lead, ...strengths(c, 3)].filter(Boolean))].slice(0, 3);
  return `<b>${placeName(city, c) || ""}</b><span class="tags">${ks.map(traitTag).join("") || t("quiet")}</span>`;
};
function hideTip() { hoverId = null; hoverTip.remove(); }
function hoverCell(e) {
  const city = S.cities[S.target];
  const busy = S.mode === "next" || S.mode === "plan" || Day.open || !city || e.originalEvent.target.closest?.(".leaflet-marker-icon, .leaflet-control, .leaflet-popup");
  const c = busy ? null : city.byId.get(h3.latLngToCell(e.latlng.lat, e.latlng.lng, S.meta.cities[S.target].res));
  if (!c) return hideTip();
  const place = placeAt(e.latlng), id = place ? `${place.lat},${place.lon}` : c.id;
  if (id !== hoverId) hoverTip.setContent(place ? place.tip() : tipHtml(city, c));
  hoverId = id;
  hoverTip.options.offset = L.point(0, place ? -40 : -6);  // above the drawing, not over it
  hoverTip.setLatLng(place || e.latlng).addTo(map);
}
map.on("mousemove click", hoverCell).on("mouseout movestart", hideTip);
map.on("zoomend", () => {
  fadeMatch();
  document.body.classList.remove("fresh-match");
  drawPlaces();
});
map.on("moveend", () => shown && renderPlaces());

function pins(list, { maxZoom = 14, names = [], fit = list, letters = false } = {}) {
  pinLayer.clearLayers();
  list.forEach((c, i) => {
    L.marker([c.lat, c.lon], { icon: L.divIcon({ className: `pin${i ? "" : " first"}`, html: `<b style="--i:${i}"><span>${letters ? "ABCDEFGH"[i] : i + 1}</span></b>` }), riseOnHover: true,
      title: letters ? names[i] || "" : `${i + 1}. ${names[i] || ""}`.trim() })
      .on("click", () => focus(i)).addTo(pinLayer);
  });
  const b = L.latLngBounds(fit.map(c => [c.lat, c.lon]));
  if (fit.length) map.flyToBounds(b.pad(isMobile() ? 0.12 : 0.35), { duration: 0.7, ...fitPad(), maxZoom });
}
const isMobile = () => innerWidth <= 720;
const panelWidth = () => (isMobile() ? 0 : $("panel").offsetWidth + 16);
// Space the panel covers: on desktop a column on the left, on mobile a sheet at the bottom.
const sheetH = () => (isMobile()
  ? Math.min($("panel").scrollHeight, innerHeight * (document.body.classList.contains("sheet-full") ? 0.86 : S.mode === "plan" ? 0.64 : 0.52)) + 8 : 0);
// names = room at the sides for the names beside the stops of a walk.
const fitPad = (names = 0) => ({ paddingTopLeft: [panelWidth() + names, isMobile() ? 72 : 60], paddingBottomRight: [names, sheetH() + 10] });
// Map centre that puts a point in the middle of the visible (uncovered) part of the map.
const visibleCenter = (lat, lon, z) => map.unproject(map.project([lat, lon], z).subtract([panelWidth() / 2, -sheetH() / 2]), z);

function focus(i) {
  if (S.mode === "next") return focusCity(i);
  S.active = i;
  const c = S.results[i];
  document.querySelectorAll(".results li[data-i]").forEach((li, j) => li.classList.toggle("on", j === i));
  // Bring the whole card (with its action row) into view once it has expanded.
  setTimeout(() => document.querySelectorAll(".results li[data-i]")[i]?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 350);
  pinLayer.getLayers().forEach((m, j) => m.getElement()?.classList.toggle("on", j === i));
  // Centre the spot in the part of the map not covered by the panel.
  if (isMobile()) setSheet(false);
  if (!S.notes?.[i]?.starts.length) map.flyTo(visibleCenter(c.lat, c.lon, 15), 15, { duration: 0.6 });
  drawStarts(i);
  if (S.notes?.[i]?.starts.length) { fitWalk(i); return; }
  map.once("moveend", () => { if (S.active === i && S.results[i] === c) { hoverTip.options.offset = L.point(0, -44); hoverTip.setContent(tipHtml(S.cities[S.target], c)).setLatLng([c.lat, c.lon]).addTo(map); } });
}

// ---------- modes ----------
let runSeq = 0;
// The guided answer needs the city's streets and sights (data/starts/); if they fail to load, the plain list stands.
const guided = () => !!STARTS[S.target];
const prepareGuide = () => Promise.all([loadStarts(S.target), loadTrending().catch(() => {})]);
// The visitor's choice of direction belongs to one question; a new question starts from our own answer.
const questionKey = () => [S.mode, S.home, S.target, S.mode === "vibe" ? [...S.vibes].sort() : S.spot && [S.spot.lat.toFixed(4), S.spot.lon.toFixed(4)]].join();
function currentPick() {
  const key = questionKey();
  if (S.pick.key !== key) S.pick = { key, dir: null, more: false };
  return S.pick;
}

async function runSpot() {
  const seq = ++runSeq;
  const [home, target] = await Promise.all([loadCity(S.home), loadCity(S.target), prepareGuide()]);
  if (seq !== runSeq) return;  // another question was asked meanwhile
  if (!S.spot) { const s = S.meta.spots[S.home][0]; S.spot = { ...s }; renderStatic(); }
  const h = cellAt(home, S.spot.lat, S.spot.lon);
  S.spot.name = S.spot.name || placeName(home, h);
  miniLayer.clearLayers();
  L.circle([h.lat, h.lon], { radius: 280, color: HOME_C, stroke: false, fillOpacity: 0.22, interactive: false }).addTo(miniLayer);
  L.marker([S.spot.lat, S.spot.lon], { icon: L.divIcon({ className: "home-pin" }), interactive: false, keyboard: false }).addTo(miniLayer);

  const scored = target.cells.map(c => [c, dist(h.v, c.v, target.w)]);
  scored.sort((a, b) => a[1] - b[1]);
  const dmin = scored[0][1], dmax = scored[scored.length - 1][1];
  showMatch(S.target, target, new Map(scored.map(([c, d]) => [c.id, 1 - (d - dmin) / (dmax - dmin)])));
  const dOf = new Map(scored.map(([c, d]) => [c.id, d]));
  renderResults(target, scored.map(([c]) => c), c => matchPct(dOf.get(c.id)), h);
  $("sel-name").textContent = S.spot.name ? S.spot.name : "";
  trackOnce(`match/${S.home}/${S.target}`);
}

// A mood alone would send people to suburbs: scores are ranks within the city, so a quiet quarter with one
// old wall is as "historic" as the old town. draw (0.35..1) = how much a visitor finds in walking distance.
const DRAWS = {};
function drawOf(key, city) {
  if (DRAWS[key]) return DRAWS[key];
  const { sights = [], streets = [] } = STARTS[key] || {};
  if (!sights.length) return new Map(city.cells.map(c => [c.id, 1]));
  const pts = [...sights.map(s => [s[3], s[4], Math.log(s[6]) ** 2]), ...streets.map(s => [s[1], s[2], Math.sqrt(s[4])])];
  const raw = city.cells.map(c => pts.reduce((sum, [lat, lon, w]) => { const d = kmBetween(c, { lat, lon }); return d < 1.2 ? sum + w * Math.exp(-d / 0.45) : sum; }, 0));
  const high = [...raw].sort((a, b) => b - a)[Math.floor(raw.length * 0.03)] || 1;
  return (DRAWS[key] = new Map(city.cells.map((c, i) => [c.id, 0.35 + 0.65 * Math.min(1, raw[i] / high) ** 0.6])));
}

async function runVibe() {
  const seq = ++runSeq;
  const [target] = await Promise.all([loadCity(S.target), prepareGuide()]);
  if (seq !== runSeq) return;
  const fs = VIBES.filter(v => S.vibes.has(v.k));
  if (!fs.length) {
    showMatch(S.target, target, new Map()); pinLayer.clearLayers(); drawStarts(-1); $("more").hidden = true; $("results").innerHTML = `<li class="empty">${t("pickVibe")}</li>`;
    return;
  }
  // Geometric mean: a cell has to fit *every* chosen vibe, not just one of them.
  const draw = drawOf(S.target, target);
  const sc = new Map(target.cells.map(c => [c.id, Math.exp(fs.reduce((s, v) => s + Math.log(0.02 + v.f(c)), 0) / fs.length) * draw.get(c.id)]));
  showMatch(S.target, target, sc);
  renderResults(target, [...target.cells].sort((a, b) => sc.get(b.id) - sc.get(a.id)), c => Math.min(99, Math.round(100 * sc.get(c.id))), null);
  $("sel-name").textContent = "";
}

const SMALL_TOWN = 200;
// ranked: every cell, best first. home: the cell it is compared with, or null in mood mode.
function renderResults(city, ranked, pct, home) {
  let top = topDiverse(ranked), notes = [];
  const pick = currentPick(), guide = guided() ? guidedAnswer(ranked, pct, pick.dir) : null;
  if (guide) {
    const mine = guide.list.map(o => o.c);
    const rest = top.filter(c => !mine.some(o => o.id === c.id || (c.p >= 0 && o.p === c.p)));
    notes = guide.list.map(({ c, dir }, i) => {
      const traits = sharedTraits(home, c, dir);
      return { kick: dir ? DIRS[dir][S.lang][1] : t(i ? "kickClosest" : "kickMain"), why: whyText(home, traits), but: catchText(home, c, traits), starts: startsNear(city, c, traits) };
    });
    top = pick.more ? [...mine, ...rest] : mine;
    $("more").hidden = !rest.length;
    $("more").textContent = t(pick.more ? "showLess" : "showMore");
    $("more").onclick = () => { pick.more = !pick.more; renderResults(city, ranked, pct, home); };
  } else $("more").hidden = true;
  S.notes = notes;
  S.results = top; S.active = -1;
  showPicks(top.map(c => ({ lat: c.lat, lon: c.lon, pct: pct(c) })));
  $("res-title").textContent = t(guide ? "resGuide" : S.mode === "spot" ? "resSpot" : "resVibe");
  // Under ~200 hexes (Andorra, Ohrid, Kotor…) a town has too few distinct quarters to
  // mirror a big city closely (round-trip check, Dec 18): say so instead of overselling.
  $("small-note").hidden = city.cells.length >= SMALL_TOWN;
  $("small-note").textContent = t("smallTown");
  $("results").innerHTML = top.map((c, i) => {
    const p = pct(c), g = notes[i];
    return `<li data-i="${i}" class="${g ? (i ? "guide" : "guide lead") : ""}" tabindex="0" role="button" aria-label="${i + 1}. ${esc(placeName(city, c) || "")} – ${p}%" style="--i:${i}">
      ${g ? `<span class="kick">${g.kick}</span>` : ""}
      <span class="num">${guide ? "ABCDEFGH"[i] : i + 1}</span>
      <span class="rname">${placeName(city, c) || "—"}</span>
      <span class="pct">${p}%</span>
      ${g ? guideBody(g) : `<span class="tags">${tags(c) || ""}</span>`}
      <span class="acts">
        ${partnerLink("stays", city, c)}${partnerLink("tours", city, c)}
        <a class="nav" data-ev="directions" href="${gmaps(c)}" target="_blank" rel="noopener">${ico("go")}${t("navigate")}</a>
        <button class="save" data-i="${i}" aria-pressed="${isSaved(c)}">${ico("heart")}<span>${isSaved(c) ? t("saved") : t("save")}</span></button>
        <button class="mkcard" data-i="${i}">${ico("image")}${t("card")}</button>
        <span class="vote">${t("voteQ")}
          <button data-i="${i}" data-v="1" aria-label="${t("voteUp")}" aria-pressed="${voteOf(c) === 1}">${ico("up")}</button>
          <button data-i="${i}" data-v="-1" aria-label="${t("voteDown")}" aria-pressed="${voteOf(c) === -1}">${ico("down")}</button>
        </span>
      </span>
    </li>${g && !i ? steerRow(guide, pick) : ""}`;
  }).join("");
  if (guide) wireSteer(pick, () => renderResults(city, ranked, pct, home));
  $("results").querySelectorAll("li[data-i]").forEach(li => li.onclick = e => { if (!e.target.closest(".acts, .starts, .hero")) focus(+li.dataset.i); });
  $("results").querySelectorAll(".stop").forEach(b => b.onclick = () => showStop(+b.closest("li").dataset.i, +b.dataset.s));
  $("results").querySelectorAll(".keep").forEach(b => b.onclick = () => {
    const s = notes[+b.closest("li").dataset.i].starts[+b.dataset.s];
    toggleSave(s, s.label, { p: 1, e: s.e, o: s.n });
    b.setAttribute("aria-pressed", isSaved(s));
    if (isSaved(s)) { toast(t("savedToast")); track(`save-stop/${S.target}`); }
  });
  $("results").querySelectorAll(".hero").forEach(b => b.onclick = () => openPhoto(notes[+b.closest("li").dataset.i].starts[+b.dataset.s]));
  $("results").querySelectorAll(".walk").forEach(a => a.onclick = () => track(`walk/${S.target}`));
  $("results").querySelectorAll(".acts a[data-ev]").forEach(a => a.onclick = () => track(`${a.dataset.ev}/${S.target}`));
  $("results").querySelectorAll(".mkcard").forEach(b => b.onclick = () => openCard(city, S.results[+b.dataset.i], pct(S.results[+b.dataset.i])));
  $("results").querySelectorAll(".vote button").forEach(b => b.onclick = () => {
    const c = S.results[+b.dataset.i], v = castVote(c, +b.dataset.v, placeName(city, c));
    b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", +x.dataset.v === v));
    if (v) toast(t("voteThanks"));
  });
  $("results").querySelectorAll(".save").forEach(b => b.onclick = () => {
    const c = S.results[+b.dataset.i];
    toggleSave(c, placeName(city, c));
    const on = isSaved(c);
    b.querySelector("span").textContent = on ? t("saved") : t("save"); b.setAttribute("aria-pressed", on);
    if (on) { toast(t("savedToast")); track(`save/${S.target}`); }
  });
  // The answer is a walk, so the map opens on it; the other picks are a tap away.
  pins(top, { names: top.map(c => placeName(city, c)), letters: !!guide, fit: guide ? [] : top });
  reflect();
  // Desktop has room to show the best twin's actions straight away; the map stays on the overview.
  if (!isMobile()) { $("results").firstElementChild?.classList.add("on"); pinLayer.getLayers()[0]?.getElement()?.classList.add("on"); }
  drawStarts(0);
  if (guide) { pinLayer.getLayers()[0]?.getElement()?.classList.add("on"); fitWalk(0); }
}

// Reasons, the honest difference and the walk, inside a result card.
function guideBody(g) {
  const st = g.starts, lead = st.find(s => s.photo), shot = st.filter(s => s.photo);
  return `${lead ? `<button class="hero" data-s="${st.indexOf(lead)}" aria-label="${esc(t("enlarge")(lead.label))}"><img src="${esc(photoUrl(lead.photo))}" alt="" loading="lazy"><b>${st.indexOf(lead) + 1}. ${esc(lead.label)}</b></button>` : ""}
    <span class="gwhy">${g.why}</span>${g.but ? `<span class="gbut">${g.but}</span>` : ""}
    ${st.length ? `<span class="starts"><b>${t("walk")(st.length, walkMin(st))}</b>${st.map((s, j) =>
      `<span class="stoprow"><button class="stop" data-s="${j}"><span class="thumb"><i aria-hidden="true">${ico(iconOf(s.e))}</i>${s.photo ? `<img src="${esc(photoUrl(s.photo))}" alt="" loading="lazy">` : ""}<em>${j + 1}</em></span>
        <span>${esc(s.label)}<small>${esc(s.why)}</small>${s.among ? `<small>${esc(s.among)}</small>` : ""}</span></button>
        <button class="keep" data-s="${j}" aria-pressed="${isSaved(s)}" title="${t("save")}" aria-label="${esc(`${t("save")}: ${s.label}`)}">${ico("heart")}</button></span>`).join("")}
      <a class="walk" href="${esc(st.length > 1 ? walkUrl(st) : gmaps(st[0]))}" target="_blank" rel="noopener">${ico("route")}${t("openWalk")}</a>
      ${shot.length ? `<small class="credits">${t("photos")}: ${shot.map(s => creditOf(s.photo)).join("; ")}</small>` : ""}</span>` : ""}`;
}
const creditOf = ph => `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(ph[1])}" target="_blank" rel="noopener">${esc(ph[2] || "Wikimedia Commons")}</a> (${
  /^https?:/.test(ph[4]) ? `<a href="${esc(ph[4])}" target="_blank" rel="noopener">${esc(ph[3])}</a>` : esc(ph[3])})`;
function openPhoto(s) {
  $("photo-img").src = photoUrl(s.photo);
  $("photo-img").alt = s.label;
  $("photo-title").textContent = s.label;
  $("photo-text").textContent = s.text || "";
  $("photo-credit").innerHTML = `${t("photo")}: ${creditOf(s.photo)}, Wikimedia Commons`;
  $("photo-dlg").showModal();
}
$("photo-dlg").onclick = e => { if (!e.target.closest("a, p")) $("photo-dlg").close(); };
// A photo that fails to load leaves its icon (or nothing) behind, never a broken picture.
document.addEventListener("error", e => { if (e.target.tagName === "IMG") (e.target.closest(".hero") || e.target).remove(); }, true);

// The walk of the open card on the map: numbered stops with their names, the streets worth walking down
// in full, and a dotted line for the order (not the exact way: that is what the Google Maps link is for).
function drawStarts(i) {
  closeSight();
  startLayer.clearLayers();
  const st = S.notes?.[i]?.starts || [];
  document.body.classList.toggle("walking", st.length > 0);
  if (!st.length) return drawPlaces();
  L.polyline(st.map(s => [s.lat, s.lon]), { renderer: walkRenderer, color: TRIP_C, weight: 3, opacity: .8, dashArray: "1 9", lineCap: "round", interactive: false }).addTo(startLayer);
  for (const s of st) {
    const lines = (s.line || []).map(l => l.reduce((o, v, k) => (k % 2 ? o[o.length - 1].push(v) : o.push([v]), o), []));
    for (const [weight, color] of [[9, "#fff"], [5, TRIP_C]])
      if (lines.length) L.polyline(lines, { renderer: walkRenderer, color, weight, opacity: 1, lineCap: "round", interactive: false }).addTo(startLayer);
  }
  const mid = st.reduce((s, p) => s + p.lon, 0) / st.length;
  st.forEach((s, j) => {
    // Names point away from the middle of the walk, so they rarely cover each other.
    L.marker([s.lat, s.lon], { icon: stopIcon(s, j, s.lon < mid), title: `${j + 1}. ${s.label}`, zIndexOffset: 400, riseOnHover: true })
      .on("click", () => { openSight(s); markStop(i, j); }).addTo(startLayer);
  });
  drawPlaces();  // the drawings make room for the stops
}
const stopIcon = (s, j, left) => L.divIcon({ className: `stop-pin${left ? " left" : ""}`, iconSize: [44, 44],
  html: `<span class="thumb"><i>${ico(iconOf(s.e))}</i>${s.photo ? `<img src="${esc(photoUrl(s.photo))}" alt="">` : ""}<em>${j + 1}</em></span><b>${esc(s.label)}</b>` });
const nameRoom = () => (isMobile() ? 84 : 130);
const walkRenderer = L.svg({ padding: 0.5 });
const fitWalk = i => {
  const st = S.notes[i].starts, c = S.results[i];
  map.flyToBounds(L.latLngBounds((st.length > 1 ? st : [c, ...st]).map(p => [p.lat, p.lon])).pad(0.16), { duration: 0.7, ...fitPad(nameRoom()), maxZoom: 16 });
};
function showStop(i, j) {
  const s = S.notes[i].starts[j];
  showSight(s);
  markStop(i, j);
}
function markStop(i, j) {
  document.querySelectorAll(".stop").forEach(b => b.classList.toggle("on", +b.dataset.s === j && +b.closest("li").dataset.i === i));
}
// "Make it calmer / greener…": the visitor shapes the answer; tapping again returns to ours.
// Only directions with a good enough match are offered.
function steerRow(guide, pick) {
  return guide.can.length ? `<li class="steer"><span id="steer-label">${t("steerLabel")}</span><span class="steer-chips" role="group" aria-labelledby="steer-label">${guide.can.map(d =>
    `<button class="chip" data-d="${d}" aria-pressed="${pick.dir === d}">${DIRS[d][S.lang][0]}</button>`).join("")}</span></li>` : "";
}
function wireSteer(pick, redraw) {
  $("results").querySelectorAll(".steer button").forEach(b => b.onclick = () => {
    const d = b.dataset.d;
    pick.dir = pick.dir === d ? null : d;
    if (pick.dir) track(`steer/${d}/${S.target}`);
    redraw(); writeHash();
    $("results").querySelector(`[data-d="${d}"]`)?.focus({ preventScroll: true });
    $("results").firstElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
}

// ---------- the scene: home on the shore, the trip in the water (drawn in scene.js) ----------
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let sceneKey = "";
// A city that changed rises out of the waterline; the other one stays put.
function renderScene(home = S.home, trip = S.target) {
  const key = `${home}>${trip || ""}`;
  if (key === sceneKey) return;
  const [oldHome, oldTrip] = sceneKey.split(">");
  sceneKey = key;
  $("scene").innerHTML = sceneArt("sc", home, trip);
  $("scene").classList.toggle("new-home", home !== oldHome);
  $("scene").classList.toggle("new-trip", trip !== oldTrip);
}
// Rings on the water: new twins have arrived.
function reflect(x = 196, y = 232) {
  if (calm.matches) return;
  $("scene").querySelectorAll(".rings ellipse").forEach((el, i) => {
    const at = s => `translate(${x}px, ${y}px) scale(${s})`;
    el.animate([{ transform: at(.2), opacity: .9 }, { transform: at(2.6), opacity: 0 }], { duration: 1100, delay: i * 180, easing: "cubic-bezier(.2,.7,.3,1)" });
  });
}
// "Surprise me": a pebble flies into the water and another city shows up in it.
let tossing = false;
$("lucky").onclick = async () => {
  if (tossing) return;
  const pool = Object.keys(S.meta.cities).filter(k => k !== S.home && k !== S.target);
  const key = pool[Math.floor(Math.random() * pool.length)];
  track("surprise");
  if (!calm.matches) {
    tossing = true;
    const at = (x, y, s = 1) => ({ transform: `translate(${x}px, ${y}px) scale(${s})`, opacity: 1 });
    try { await $("scene").querySelector(".pebble").animate([{ ...at(330, 246), easing: "ease-out" }, { ...at(262, 96, 1.3), offset: .5, easing: "ease-in" }, at(196, 232, .7)], { duration: 520 }).finished; } catch (e) {}
    tossing = false;
  }
  setTarget(key);
  reflect();
};

// ---------- where to stay, what to do ----------
function partnerLink(kind, city, c) {
  const p = city.places[c.p], cityName = S.meta.cities[city.key].name;
  const name = p && (p.en || latin(p.n, S.meta.cities[city.key].cc));
  return `<a class="nav ${kind}" data-ev="${kind}" href="${esc(partnerUrl(kind, name ? `${name}, ${cityName}` : cityName))}" target="_blank" rel="${partnerRel(kind)}">${ico(kind === "stays" ? "bed" : "ticket")}${t(kind)}${
    CONFIG.partners[kind].paid ? ` <small>(${t("ad")})</small>` : ""}</a>`;
}

// ---------- thumbs up / down on a result (kept in localStorage, counted by name when counting is on) ----------
let VOTES = {};
try { VOTES = JSON.parse(localStorage.getItem("cm-votes") || "{}"); } catch (e) {}
// A vote belongs to the question asked (this spot, or these moods) and the answer given.
const voteKey = c => (S.mode === "vibe" ? [...S.vibes].sort().join(",")
  : `${S.home}@${h3.latLngToCell(S.spot.lat, S.spot.lon, S.meta.cities[S.home].res)}`) + `>${S.target}@${c.id}`;
const voteOf = c => VOTES[voteKey(c)] || 0;
function castVote(c, v, name) {
  const k = voteKey(c);
  if (VOTES[k] === v) { delete VOTES[k]; v = 0; } else VOTES[k] = v;
  try { localStorage.setItem("cm-votes", JSON.stringify(VOTES)); } catch (e) {}
  if (v) {
    // Only preset spots are named; a place the visitor tapped on the map stays private.
    const preset = (S.meta.spots[S.home] || []).find(s => S.spot && s.name === S.spot.name);
    const asked = S.mode === "vibe" ? [...S.vibes].sort().join("+") : preset ? preset.name : "custom spot";
    track(`vote-${v > 0 ? "up" : "down"}/${S.mode === "vibe" ? "mood" : S.home}/${S.target}`, `${asked} > ${name}`);
  }
  return v;
}

// ---------- twin card (picture to share; drawn in card.js) ----------
let cardUrl = null;
async function openCard(city, c, pct) {
  const vibe = S.mode === "vibe";
  let blob;
  try {
    blob = await drawCard({
      brand: t("brand"), pct, tags: strengths(c).map(strengthName), credit: t("cardCredit"),
      topCap: t(vibe ? "capMood" : "capSpot"), botCap: t(vibe ? "capGo" : "capTwin"),
      topName: vibe ? VIBES.filter(v => S.vibes.has(v.k)).map(v => v[S.lang]).join(" + ") : S.spot.name || keyLabel(S.home),
      topSub: vibe ? "" : keyLabel(S.home),
      botName: placeName(city, c) || keyLabel(S.target), botSub: keyLabel(S.target), home: S.home, trip: S.target,
      url: (location.host + location.pathname).replace(/(index\.html)?$/, "").replace(/\/$/, ""),
    });
  } catch (e) { toast(t("cardErr")); return; }
  if (cardUrl) URL.revokeObjectURL(cardUrl);
  cardUrl = URL.createObjectURL(blob);
  const file = new File([blob], `citymirror-${S.target}.png`, { type: "image/png" });
  $("card-img").src = cardUrl;
  $("card-img").alt = `${S.spot && !vibe ? S.spot.name + " → " : ""}${placeName(city, c)}, ${keyLabel(S.target)}: ${pct}%`;
  $("card-save").href = cardUrl;
  $("card-save").download = file.name;
  $("card-save").onclick = () => track(`card-download/${S.target}`);
  $("card-share").hidden = !navigator.canShare?.({ files: [file] });
  $("card-share").onclick = async () => {
    writeHash();
    try { await navigator.share({ files: [file], text: location.href }); track(`card-share/${S.target}`); } catch (e) {}
  };
  $("card-dlg").showModal();
}
$("card-close").onclick = () => $("card-dlg").close();
$("card-dlg").onclick = e => { if (e.target.id === "card-dlg") $("card-dlg").close(); };

// ---------- where next? (city recommender) ----------
const NAME_HU = {
  Lisbon: "Lisszabon", Rome: "Róma", Munich: "München", Vienna: "Bécs", Prague: "Prága", Warsaw: "Varsó",
  "Kraków": "Krakkó", Paris: "Párizs", Venice: "Velence", Naples: "Nápoly", Brussels: "Brüsszel",
  Copenhagen: "Koppenhága", Athens: "Athén", Istanbul: "Isztambul", Zagreb: "Zágráb", Belgrade: "Belgrád",
  Sofia: "Szófia", Bucharest: "Bukarest", Bratislava: "Pozsony", Geneva: "Genf", Milan: "Milánó",
  Seville: "Sevilla", Cologne: "Köln", Florence: "Firenze", Thessaloniki: "Szaloniki", Antwerp: "Antwerpen",
  Bruges: "Brugge", Stockholm: "Stockholm", Vilnius: "Vilnius", Marseille: "Marseille", London: "London",
  Luxembourg: "Luxembourg", Zurich: "Zürich", Sarajevo: "Szarajevó", Skopje: "Szkopje", Kyiv: "Kijev", Nice: "Nizza",
  Rhodes: "Rodosz", Heraklion: "Hérakleió", Nuremberg: "Nürnberg", Reykjavik: "Reykjavík", Chișinău: "Chișinău",
  Hamburg: "Hamburg", Edinburgh: "Edinburgh", Dublin: "Dublin", Valletta: "Valletta",
};
const cityLabel = n => (S.lang === "hu" && NAME_HU[n]) || n;
const keyLabel = k => cityLabel(S.meta.cities[k].name);
const REASON = {
  size: ["city", "big city", "nagyváros"], night: ["bar", "nightlife", "buli"], hist: ["history", "history", "történelem"],
  food: ["food", "food", "gasztró"], beach: ["beach", "beach", "tengerpart"], nature: ["mountain", "nature", "természet"],
  culture: ["culture", "culture", "kultúra"], walk: ["route", "walkable", "sétálós"], warm: ["sun", "sunshine", "napsütés"],
  alt: ["art", "indie vibe", "alternatív"], charm: ["castle", "old town", "óváros"], chill: ["smile", "laid-back", "laza tempó"],
  cafe: ["coffee", "cafés", "kávézók"], cheap: ["coins", "budget-friendly", "pénztárcabarát"],
};
const reasonTag = k => { const r = REASON[k]; return `${ico(r[0])}${S.lang === "hu" ? r[2] : r[1]}`; };
const POPULAR = ["Lisbon", "Rome", "Barcelona", "Paris", "Prague", "Vienna", "Amsterdam", "Berlin",
                 "Athens", "Copenhagen", "Kraków", "Porto", "London", "Florence", "Split", "Munich"];

let CITYDB = null;
async function loadCityDB() {
  if (CITYDB) return CITYDB;
  const d = await (await fetch("data/cities.json", { cache: "no-cache" })).json();
  const n = d.features.length, X = d.cities.map(c => c.f);
  const mean = [...Array(n)].map((_, j) => X.reduce((s, r) => s + r[j], 0) / X.length);
  const sd = [...Array(n)].map((_, j) => Math.sqrt(X.reduce((s, r) => s + (r[j] - mean[j]) ** 2, 0) / X.length) || 1);
  d.cities.forEach(c => c.z = c.f.map((v, j) => (v - mean[j]) / sd[j]));
  d.byName = new Map(d.cities.map(c => [c.name, c]));
  return (CITYDB = d);
}

const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cos = (a, b) => dot(a, b) / (Math.hypot(...a) * Math.hypot(...b) || 1);
const avg = vs => vs[0].map((_, j) => vs.reduce((s, v) => s + v[j], 0) / vs.length);

function recommend(db) {
  const liked = [...S.visited].filter(([, v]) => v > 0).map(([k]) => db.byName.get(k));
  const disliked = [...S.visited].filter(([, v]) => v < 0).map(([k]) => db.byName.get(k));
  if (!liked.length) return [];
  // Taste = what your favourites share, pushed away from what you didn't enjoy.
  let taste = avg(liked.map(c => c.z));
  if (disliked.length) { const d = avg(disliked.map(c => c.z)); taste = taste.map((v, j) => v - 0.6 * d[j]); }
  const homeName = S.meta.cities[S.home].name;
  return db.cities
    .filter(c => !S.visited.has(c.name) && c.name !== homeName)
    .map(c => {
      const sims = liked.map(l => cos(l.z, c.z));
      const best = sims.indexOf(Math.max(...sims));
      const bad = disliked.length ? Math.max(...disliked.map(d => cos(d.z, c.z))) : 0;
      const score = 0.55 * cos(taste, c.z) + 0.45 * sims[best] - 0.35 * Math.max(0, bad);
      // Reasons: features where the city is strong in the direction of your taste.
      const reasons = db.features.map((f, j) => [f, taste[j] * c.z[j], c.z[j]])
        .filter(([f, v, z]) => REASON[f] && v > 0.15 && z > 0).sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([f]) => f);
      const cheap = taste[db.features.indexOf("price")] < -0.2 && c.z[db.features.indexOf("price")] < -0.3;
      return { c, score, like: liked[best].name, reasons: cheap ? [...reasons.slice(0, 2), "cheap"] : reasons };
    })
    .sort((a, b) => b.score - a.score).slice(0, 5);
}

const keyOf = name => Object.keys(S.meta.cities).find(k => S.meta.cities[k].name === name) || name;
// In City match the shore is a city you loved, and the water shows its best match.
function renderNextScene() {
  const loved = [...S.visited].find(([, v]) => v > 0), first = S.mode === "next" && loved && S.results?.[0]?.name;
  renderScene(loved ? keyOf(loved[0]) : S.home, first ? keyOf(first) : null);
  $("target").querySelector(".cname").innerHTML = first ? `<b>${cityLabel(first)}</b>` : "";
  $("target").hidden = !first;
}
let cityPinLayer = L.layerGroup();
async function runNext() {
  runSeq++;
  $("more").hidden = true; S.notes = []; drawStarts(-1);
  const db = await loadCityDB();
  renderBuckets(db);
  const recs = recommend(db);
  S.results = recs.map(r => r.c);
  renderNextScene();
  $("res-title").textContent = recs.length ? t("resNext") : "";
  $("sel-name").textContent = "";
  cityPinLayer.clearLayers();
  // Your cities as small hearts / no-signs on the map.
  for (const [name, v] of S.visited) {
    const c = db.byName.get(name);
    if (!c) continue;
    L.marker([c.lat, c.lon], { icon: L.divIcon({ className: `city-pin${v > 0 ? "" : " no"}`, html: ico(v > 0 ? "heart" : "ban"), iconSize: [28, 28] }), interactive: false, keyboard: false })
      .addTo(cityPinLayer);
  }
  pinLayer.clearLayers();
  if (!recs.length) {
    const quick = POPULAR.filter(n => !S.visited.has(n) && db.byName.has(n)).slice(0, 10);
    $("results").innerHTML = `<li class="empty next-empty">
      <span class="suitcase">${ico("luggage")}</span><b>${t("emptyTitle")}</b><span>${t("emptyText")}</span>
      <div class="quick-label">${t("popular")}</div>
      <div class="chips wrap quick">${quick.map(n =>
        `<button class="chip" data-n="${n}">${flag(db.byName.get(n).cc)}${cityLabel(n)}</button>`).join("")}</div>
    </li>`;
    $("results").querySelectorAll(".quick .chip").forEach(b => b.onclick = () => setVisited(b.dataset.n, 1));
    map.flyTo([49, 11], 4.4, { duration: 0.7 });
    return;
  }
  $("results").innerHTML = recs.map((r, i) => {
    const pct = Math.max(1, Math.min(99, Math.round(50 + 50 * r.score)));
    const key = Object.keys(S.meta.cities).find(k => S.meta.cities[k].name === r.c.name && k !== S.home);
    return `<li class="rec" data-i="${i}" tabindex="0" role="button" style="--i:${i}">
      ${cityThumb(keyOf(r.c.name))}
      <span class="num">${i + 1}</span>
      <span class="rname">${flag(r.c.cc)}${cityLabel(r.c.name)}</span>
      <span class="pct">${pct}%</span>
      <span class="tags">${r.reasons.map(k => `<i>${reasonTag(k)}</i>`).join("")}</span>
      <span class="why">${ico("heart")}${t("likeX")(cityLabel(r.like))}</span>
      ${key ? `<button class="go" data-key="${key}">${t("explore")}${ico("next")}</button>` : ""}
    </li>`;
  }).join("");
  $("results").querySelectorAll("li").forEach(li => li.onclick = e => {
    const go = e.target.closest(".go");
    if (go) { S.mode = "spot"; enterMode(); setTarget(go.dataset.key); return; }
    focusCity(+li.dataset.i);
  });
  pins(S.results, { maxZoom: 6 });
  reflect();
}

function focusCity(i) {
  S.active = i;
  const c = S.results[i];
  document.querySelectorAll(".results li[data-i]").forEach((li, j) => li.classList.toggle("on", j === i));
  // Bring the whole card (with its action row) into view once it has expanded.
  setTimeout(() => document.querySelectorAll(".results li[data-i]")[i]?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 350);
  pinLayer.getLayers().forEach((m, j) => m.getElement()?.classList.toggle("on", j === i));
  if (isMobile()) setSheet(false);
  map.flyTo(visibleCenter(c.lat, c.lon, 7), 7, { duration: 0.8 });
}

function setVisited(name, v) {
  if (v) S.visited.set(name, v); else S.visited.delete(name);
  try { localStorage.setItem("cm-visited", JSON.stringify([...S.visited])); } catch (e) {}
  runNext();
}

// Two simple lists: "loved" and "not my thing", each with removable pills and an add box.
function renderBuckets(db) {
  document.querySelectorAll(".bucket-body").forEach(body => {
    const kind = +body.dataset.kind;
    const mine = [...S.visited].filter(([, v]) => v === kind).map(([n]) => db.byName.get(n)).filter(Boolean);
    const keepQuery = body.querySelector("input")?.value || "";
    const hadFocus = document.activeElement === body.querySelector("input");
    body.innerHTML = mine.map(c =>
      `<span class="pill">${flag(c.cc)}${cityLabel(c.name)}<button aria-label="${t("unsave")}: ${cityLabel(c.name)}" data-n="${c.name}">${ico("x")}</button></span>`).join("") +
      `<span class="adder"><input type="text" placeholder="${t("addCity")}" autocomplete="off" value="${esc(keepQuery)}"><span class="sugg"></span></span>`;
    body.querySelectorAll(".pill button").forEach(b => b.onclick = () => setVisited(b.dataset.n, 0));
    const input = body.querySelector("input"), sugg = body.querySelector(".sugg");
    const show = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { sugg.innerHTML = ""; return; }
      const hits = db.cities.filter(c => !S.visited.has(c.name) &&
        (c.name.toLowerCase().includes(q) || cityLabel(c.name).toLowerCase().includes(q))).slice(0, 6);
      sugg.innerHTML = hits.map(c => `<button data-n="${c.name}">${flag(c.cc)}${cityLabel(c.name)}</button>`).join("");
      sugg.querySelectorAll("button").forEach(b => b.onmousedown = e => { e.preventDefault(); input.value = ""; setVisited(b.dataset.n, kind); });
    };
    input.oninput = show;
    input.onkeydown = e => {
      if (e.key === "Enter") { const first = sugg.querySelector("button"); if (first) { input.value = ""; setVisited(first.dataset.n, kind); } }
      if (e.key === "Escape") { input.value = ""; show(); }
    };
    input.onblur = () => setTimeout(() => (sugg.innerHTML = ""), 150);
    if (hadFocus) { input.focus(); show(); }
  });
}

// ---------- trending now ----------
let TREND = null, trendOn = false;
const trendLayer = L.layerGroup();
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

async function loadTrending() {
  return (TREND ??= await (await fetch("data/trending.json", { cache: "no-cache" })).json());
}
async function renderTrending(fly = false) {
  trendLayer.clearLayers();
  await loadTrending();
  const list = TREND.cities[S.target] || [];
  $("trend-btn").setAttribute("aria-pressed", trendOn);
  // Only offer the button where we actually have a trending list.
  $("trend-btn").hidden = S.mode === "next" || !list.length;
  if (!trendOn || S.mode === "next" || !list.length) { map.removeLayer(trendLayer); return; }
  list.forEach((p, i) => {
    const tt = `https://www.tiktok.com/search?q=${encodeURIComponent(p.name + " " + S.meta.cities[S.target].name)}`;
    L.marker([p.lat, p.lon], {
      icon: L.divIcon({ className: "trend-pin", html: `<div style="--i:${i}">${ico(iconOf(p.e))}</div>` }), riseOnHover: true, zIndexOffset: 500, title: p.name,
    }).bindPopup(`<h4>${esc(p.name)}</h4><p>${esc(p[S.lang])}</p>
      <div class="links"><a href="${tt}" target="_blank" rel="noopener">${ico("play")}${t("watchTT")}</a>
      <a class="src" href="${esc(p.src)}" target="_blank" rel="noopener">${t("source")}: ${esc(p.srcName)}</a></div>
      <small>${t("trendNote")(TREND.updated)}</small>`, { className: "trend", maxWidth: 260 })
      .addTo(trendLayer);
  });
  trendLayer.addTo(map);
  if (fly && list.length) {
    const b = L.latLngBounds(list.map(p => [p.lat, p.lon]));
    map.flyToBounds(b.pad(0.25), { duration: 0.7, ...fitPad(), maxZoom: 14 });
  }
}
$("trend-btn").onclick = () => { trendOn = !trendOn; renderTrending(true); };

// ---------- saved places (per trip city, kept in localStorage) ----------
const gmaps = c => `https://www.google.com/maps/search/?api=1&query=${c.lat.toFixed(5)},${c.lon.toFixed(5)}`;
S.saved = {};
try { S.saved = JSON.parse(localStorage.getItem("cm-saved") || "{}"); } catch (e) {}
const savedKey = c => `${c.lat.toFixed(4)},${c.lon.toFixed(4)}`;
const isSaved = c => (S.saved[S.target] || []).some(x => x.k === savedKey(c));
const storeSaved = () => { try { localStorage.setItem("cm-saved", JSON.stringify(S.saved)); } catch (e) {} };
// extra: {p: 1, e: icon, o: name in the data} for a concrete place; an area is saved without it.
function toggleSave(c, name, extra = {}) {
  const list = S.saved[S.target] = S.saved[S.target] || [];
  const k = savedKey(c), j = list.findIndex(x => x.k === k);
  if (j >= 0) list.splice(j, 1); else list.push({ k, n: name || "", lat: c.lat, lon: c.lon, ...extra });
  storeSaved();
  renderSaved();
  writeHash();
}
function renderSaved() {
  updateDayBtn();
  savedLayer.clearLayers();
  (S.saved[S.target] || []).forEach(x => {
    const m = L.marker([x.lat, x.lon], { icon: L.divIcon({ className: "saved-pin", html: ico("heart"), iconSize: [28, 28] }), title: x.n, zIndexOffset: 300 }).addTo(savedLayer);
    if (x.p) { m.on("click", () => openSight({ lat: x.lat, lon: x.lon, label: x.n, e: x.e })); return; }
    m.bindPopup(() => {
        const d = document.createElement("div");
        d.innerHTML = `<h4>${esc(x.n)}</h4><div class="links"><a href="${gmaps(x)}" target="_blank" rel="noopener">${t("navigate")}</a>
          <button class="unsave">${t("unsave")}</button></div>`;
        d.querySelector(".unsave").onclick = () => {
          map.closePopup(); toggleSave(x, x.n);
          $("results").querySelectorAll(".keep").forEach(b => b.setAttribute("aria-pressed", isSaved(S.notes[+b.closest("li").dataset.i].starts[+b.dataset.s])));
          $("results").querySelectorAll("li[data-i]").forEach(li => {
            const c = S.results[+li.dataset.i];
            if (c && savedKey(c) === x.k) { const b = li.querySelector(".save"); b.querySelector("span").textContent = t("save"); b.setAttribute("aria-pressed", false); li.querySelector(".rname").textContent = x.n || "—"; }
          });
        };
        return d;
      }, { className: "trend-pop" });
  });
}

// ---------- shareable links ----------
const ARRIVED_WITH_LINK = location.hash.includes("m=");  // read before writeHash() changes it
// The address always describes the current view, e.g.
// #h=budapest&t=paris&m=spot&s=47.4980,19.0602  /  #m=vibe&v=cafe,green  /  #m=next&love=Lisbon,Rome&meh=Munich
function writeHash() {
  if (!S.meta) return;
  const q = new URLSearchParams();
  q.set("h", S.home); q.set("t", S.target); q.set("m", S.mode);
  if (S.mode === "plan") {
    q.set("n", P.days);
    if (P.likes.size) q.set("l", [...P.likes].join(","));
    if (P.date) q.set("on", P.date);
    if (P.edits.length) q.set("e", Plan.encodeEdits(P.edits));
  }
  if (["spot", "plan"].includes(S.mode) && S.spot) q.set("s", `${S.spot.lat.toFixed(4)},${S.spot.lon.toFixed(4)}`);
  if (S.mode === "vibe") q.set("v", [...S.vibes].join(","));
  if (S.mode === "next") {
    const pick = v => [...S.visited].filter(([, x]) => x === v).map(([n]) => n).join(",");
    if (pick(1)) q.set("love", pick(1));
    if (pick(-1)) q.set("meh", pick(-1));
  }
  if (["spot", "vibe"].includes(S.mode) && guided() && currentPick().dir) q.set("d", S.pick.dir);
  if (trendOn) q.set("hot", "1");
  const sv = S.saved[S.target] || [];
  if (Day.shared) { q.set("walk", Walk.encode(Day.shared)); if (Day.loop) q.set("loop", "1"); }  // a shared walk stays apart from the own places
  else if (sv.length) q.set("sv", sv.map(x => `${x.lat.toFixed(4)},${x.lon.toFixed(4)},${x.p ? "~" : ""}${x.n}`).join("|"));  // ~ marks a place, not an area
  // an embedded copy (about:srcdoc) may not change its address; the page works without it
  try { history.replaceState(null, "", "#" + q.toString().replace(/%2C/g, ",")); } catch (e) {}
}
function readHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  if (!q.has("m")) return;
  if (S.meta.cities[q.get("h")]) S.home = q.get("h");
  if (S.meta.cities[q.get("t")] && q.get("t") !== S.home) S.target = q.get("t");
  if (["plan", "spot", "vibe", "next"].includes(q.get("m"))) S.mode = q.get("m");
  if (S.mode === "plan") {
    P.likes = new Set(); P.date = null;
    setPlan({ days: +q.get("n"), likes: (q.get("l") || "").split(","), date: q.get("on") });
    P.edits = Plan.decodeEdits(q.get("e"));
  }
  const sp = (q.get("s") || "").split(",").map(Number);
  if (sp.length === 2 && sp.every(Number.isFinite)) {
    const known = (S.meta.spots[S.home] || []).find(x => Math.abs(x.lat - sp[0]) < 2e-4 && Math.abs(x.lon - sp[1]) < 2e-4);
    S.spot = known ? { ...known } : { lat: sp[0], lon: sp[1], name: null };
  }
  if (q.get("v")) S.vibes = new Set(q.get("v").split(",").filter(k => VIBES.some(v => v.k === k)));
  if (q.has("love") || q.has("meh")) {
    S.visited = new Map();
    for (const [key, v] of [["love", 1], ["meh", -1]])
      for (const n of (q.get(key) || "").split(",").filter(Boolean)) S.visited.set(n, v);
  }
  if (DIRS[q.get("d")]) S.pick = { key: questionKey(), dir: q.get("d"), more: false };
  if (q.get("hot") === "1") trendOn = true;
  if (q.get("walk")) {
    const stops = Walk.decode(q.get("walk"));
    if (stops.length > 1) Object.assign(Day, { shared: stops, loop: q.get("loop") === "1", open: true, city: S.target });
  }
  // Saved places travel with the link: merge them into this trip's list.
  if (q.get("sv")) {
    const list = S.saved[S.target] = S.saved[S.target] || [];
    for (const item of q.get("sv").split("|")) {
      const [la, lo, ...rest] = item.split(",");
      const lat = +la, lon = +lo;
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const k = `${lat.toFixed(4)},${lon.toFixed(4)}`;
      if (!list.some(x => x.k === k)) {
        const n = rest.join(",");
        list.push({ k, n: n.replace(/^~/, "").slice(0, 80), lat, lon, ...(n.startsWith("~") ? { p: 1 } : {}) });
      }
    }
    try { localStorage.setItem("cm-saved", JSON.stringify(S.saved)); } catch (e) {}
  }
}
function toast(msg, ms = 1800) {
  $("toast").textContent = msg;
  $("toast").classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $("toast").classList.remove("on"), ms);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  // Older browsers / embedded views: copy through a hidden text box.
  const ta = Object.assign(document.createElement("textarea"), { value: text });
  ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
  document.body.appendChild(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) {}
  ta.remove();
  return ok;
}
$("share").onclick = async () => {
  writeHash();
  track(`share/${S.mode}`);
  shareUrl(location.href);
};
async function shareUrl(url) {
  if (navigator.share && isMobile()) {
    try { await navigator.share({ title: t("brand"), url }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  if (await copyText(url)) toast(t("copied"));
  else toast(url);
}

$("day-btn").onclick = openDay;
map.on("click", sightTap).on("click", dayMapClick);  // in this order: the tap that picks a start opens no card
function run() {
  if (Day.open) { setTimeout(writeHash, 0); return loadSights(S.target).then(() => { if (Day.open) renderDay(); }); }
  renderTrending(); updateDayBtn();
  setTimeout(writeHash, 0);
  return { plan: runPlan, spot: runSpot, vibe: runVibe, next: runNext }[S.mode]();
}

// ---------- UI ----------
function renderStatic() {
  document.documentElement.lang = S.lang;
  document.title = t("brand");
  document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = el.ariaLabel = t(el.dataset.i18nTitle); });
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === S.lang));
  $("seg").dataset.mode = S.mode;
  document.body.classList.toggle("planning", S.mode === "plan");
  if (S.meta) $("tagline").innerHTML = S.mode === "next" ? t("nextTag")
    : T[S.lang].tagline(keyLabel(S.home), keyLabel(S.target));
  for (const k of ["about", "twins", "plans"]) { $("l-" + k).textContent = t(k); $("l-" + k).href = t(k + "Url"); }
  renderRoute();
  $("m-next").setAttribute("aria-selected", S.mode === "next");
  $("next-ui").hidden = S.mode !== "next";
  $("route").classList.toggle("next", S.mode === "next");
  $("m-plan").setAttribute("aria-selected", S.mode === "plan");
  $("plan-ui").hidden = $("plan").hidden = S.mode !== "plan";
  if (S.mode === "plan") renderPlanForm();
  $("m-spot").setAttribute("aria-selected", S.mode === "spot");
  $("m-vibe").setAttribute("aria-selected", S.mode === "vibe");
  $("spot-ui").hidden = S.mode !== "spot";
  $("vibe-ui").hidden = S.mode !== "vibe";

  $("spots").innerHTML = (S.meta.spots[S.home] || []).map((s, i) =>
    `<button class="chip" data-i="${i}" aria-pressed="${S.spot && S.spot.name === s.name}">${s.e ? ico(iconOf(s.e)) : ""}${(s[S.lang]) || s.name}</button>`).join("");
  $("spots").querySelectorAll(".chip").forEach(b => b.onclick = () => {
    const s = S.meta.spots[S.home][+b.dataset.i];
    S.spot = { ...s };
    mini.flyTo([s.lat, s.lon], 14, { duration: 0.5 });
    renderStatic(); runSpot();
  });

  $("vibes").innerHTML = VIBES.map(v =>
    `<button class="chip" data-k="${v.k}" aria-pressed="${S.vibes.has(v.k)}">${ico(v.ico)}${v[S.lang]}</button>`).join("");
  $("vibes").querySelectorAll(".chip").forEach(b => b.onclick = () => {
    S.vibes.has(b.dataset.k) ? S.vibes.delete(b.dataset.k) : S.vibes.add(b.dataset.k);
    renderStatic(); runVibe();
  });
}

// ---------- mobile bottom sheet ----------
// Tap or swipe the handle: "full" shows everything, otherwise a short peek leaves the map visible.
function setSheet(full) {
  document.body.classList.toggle("sheet-full", full);
  setTimeout(() => mini.invalidateSize(), 50);
  setTimeout(() => mini.invalidateSize(), 400);
}
(() => {
  const h = $("sheet-handle");
  let y0 = null;
  h.onclick = () => setSheet(!document.body.classList.contains("sheet-full"));
  h.addEventListener("touchstart", e => { y0 = e.touches[0].clientY; }, { passive: true });
  h.addEventListener("touchend", e => {
    if (y0 === null) return;
    const dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (Math.abs(dy) > 25) { setSheet(dy < 0); e.preventDefault(); }
  });
})();

// ---------- city picker ----------
function renderRoute() {
  for (const w of ["home", "target"]) {
    const c = S.meta.cities[S[w]];
    $(w).querySelector(".cname").innerHTML = `<b${keyLabel(S[w]).length > 12 ? ` class="long"` : ""}>${keyLabel(S[w])}</b>`;
  }
  const next = S.mode === "next";
  $("target").querySelector(".cap").textContent = t(next ? "nextCap" : "to");
  $("target").disabled = next;
  $("home").hidden = $("swap").hidden = $("lucky").hidden = next;
  $("target").hidden = false;
  if (next) { S.results = []; renderNextScene(); } else renderScene();
}
let picking = null;
async function openPicker(which) {
  if (picking === which) return closePicker();
  picking = which;
  if (isMobile()) setSheet(true);
  $("home").setAttribute("aria-expanded", which === "home");
  $("target").setAttribute("aria-expanded", which === "target");
  $("picker").hidden = false;
  $("picker").dataset.which = which;
  $("pick-q").value = "";
  $("pick-q").placeholder = t("pickCity");
  renderPickList();
  $("pick-q").focus();
}
function closePicker() {
  picking = null;
  $("picker").hidden = true;
  $("home").setAttribute("aria-expanded", false);
  $("target").setAttribute("aria-expanded", false);
}
let ALL_CITIES = [];  // every city we plan to support (cities.json), ready or not
function renderPickList() {
  const q = $("pick-q").value.trim().toLowerCase();
  const keys = Object.keys(S.meta.cities)
    .filter(k => !q || keyLabel(k).toLowerCase().includes(q) || S.meta.cities[k].name.toLowerCase().includes(q))
    .sort((a, b) => keyLabel(a).localeCompare(keyLabel(b), S.lang));
  const other = picking === "home" ? S.target : S.home;
  const ready = new Set(Object.values(S.meta.cities).map(c => c.name));
  const pending = ALL_CITIES.filter(c => !ready.has(c.name))
    .filter(c => !q || cityLabel(c.name).toLowerCase().includes(q) || c.name.toLowerCase().includes(q))
    .sort((a, b) => cityLabel(a.name).localeCompare(cityLabel(b.name), S.lang));
  const pool = Object.keys(S.meta.cities).filter(k => k !== S.home && k !== S.target);
  const lucky = !q && picking === "target" && pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  $("pick-list").innerHTML = (lucky ? `<button data-k="${lucky}" class="lucky">${ico("dice")}${t("surprise")}</button>` : "") + keys.map((k, i) => {
    const c = S.meta.cities[k];
    return `<button data-k="${k}" class="${i === 0 && q ? "kb" : ""}" aria-selected="${k === S[picking]}">
      ${c.cc ? flag(c.cc) : ico("city")}${keyLabel(k)}${k === other ? `<small>${picking === "home" ? t("to") : t("from")}</small>` : ""}</button>`;
  }).join("") + (pending.length ? `<div class="soon">${t("moreSoon")(pending.length)}</div>` +
    pending.map(c => `<div class="pending">${flag(c.cc)}${cityLabel(c.name)}<small>${t("soon")}</small></div>`).join("") : "")
    + (!keys.length && !pending.length ? `<div class="soon">${t("noCity")}</div>` : "");
  $("pick-list").querySelectorAll("button").forEach(b => b.onclick = () => choose(b.dataset.k));
}
function choose(k) {
  const which = picking;
  closePicker();
  if (k === S[which]) return;
  // Picking the other side's city simply swaps the two.
  if (k === (which === "home" ? S.target : S.home)) return swapCities();
  which === "home" ? setHome(k) : setTarget(k);
}
$("home").onclick = () => openPicker("home");
$("target").onclick = () => openPicker("target");
$("pick-q").oninput = renderPickList;
$("pick-q").onkeydown = e => {
  const btns = [...$("pick-list").querySelectorAll("button")];
  let i = btns.findIndex(b => b.classList.contains("kb"));
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    i = Math.max(0, Math.min(btns.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
    btns.forEach((b, j) => b.classList.toggle("kb", j === i));
    btns[i]?.scrollIntoView({ block: "nearest" });
  }
  if (e.key === "Enter") { const b = btns[Math.max(0, i)]; if (b) choose(b.dataset.k); }
  if (e.key === "Escape") closePicker();
};
document.addEventListener("mousedown", e => { if (picking && !e.target.closest("#route")) closePicker(); });

function saveRoute() { try { localStorage.setItem("cm-route", JSON.stringify([S.home, S.target])); } catch (e) {} }

async function setHome(key) {
  S.home = key;
  S.spot = null;
  saveRoute();
  mini.setView(S.meta.cities[key].center, 12);
  renderStatic();
  await run();
}
async function swapCities() {
  [S.home, S.target] = [S.target, S.home];
  S.spot = null;
  mini.setView(S.meta.cities[S.home].center, 12);
  await setTarget(S.target);
}
$("swap").onclick = swapCities;

async function setTarget(key) {
  const prev = S.target;
  closeSight();
  if (prev !== key) P.edits = [];  // they name sights of the other city
  S.target = key;
  if (Day.open && Day.city !== key) closeDay();
  saveRoute();
  renderStatic();
  document.body.classList.add("loading");
  let city;
  try { city = await loadCity(key); }
  catch (e) {
    document.body.classList.remove("loading");
    toast(t("loadErr"), 4000);
    if (prev && prev !== key && S.cities[prev]) { S.target = prev; saveRoute(); renderStatic(); }
    return;
  }
  shown = null; drawMatch();
  renderSaved();
  map.setView(S.meta.cities[key].center, 12);
  document.body.classList.remove("loading");
  await run();
}

// Show the match map for spot/vibe, the Europe overview for "where next".
function enterMode() {
  closeSight();
  renderStatic();
  if (S.mode !== "plan") leavePlan();
  if (S.mode === "next") { map.removeLayer(matchLayer); cityPinLayer.addTo(map); }
  else if (S.mode === "plan") { [matchLayer, cityPinLayer].forEach(l => map.removeLayer(l)); [pinLayer, startLayer].forEach(l => l.clearLayers()); S.results = []; }
  else {
    map.removeLayer(cityPinLayer);
    if (!map.hasLayer(matchLayer)) { matchLayer.addTo(map); map.setView(S.meta.cities[S.target].center, 12); }
  }
  if (S.mode === "spot") setTimeout(() => mini.invalidateSize(), 0);
}
for (const m of ["plan", "spot", "vibe", "next"]) $("m-" + m).onclick = () => { S.mode = m; enterMode(); run(); };

document.querySelectorAll(".lang button").forEach(b => b.onclick = () => {
  S.lang = b.dataset.lang;
  try { localStorage.setItem("cm-lang", S.lang); } catch (e) {}
  if (S.spot && !(S.meta.spots[S.home] || []).some(s => s.name === S.spot.name)) S.spot.name = null;
  renderStatic(); run();
});
mini.on("click", e => {
  document.querySelector(".mini-hint").hidden = true;
  S.spot = { lat: e.latlng.lat, lon: e.latlng.lng, name: null };
  renderStatic(); runSpot();
});

try { S.visited = new Map(JSON.parse(localStorage.getItem("cm-visited") || "[]")); } catch (e) {}

(async function init() {
  S.meta = await (await fetch("data/meta.json", { cache: "no-cache" })).json();
  S.home = guessHome() || S.home;
  try {
    const [h, tg] = JSON.parse(localStorage.getItem("cm-route") || "[]");
    if (S.meta.cities[h]) S.home = h;
    if (S.meta.cities[tg] && tg !== S.home) S.target = tg;
  } catch (e) {}
  try { setPlan(JSON.parse(localStorage.getItem("cm-plan") || "{}")); } catch (e) {}
  readHash();
  if (!S.meta.cities[S.home]) S.home = Object.keys(S.meta.cities)[0];
  if (!S.meta.cities[S.target] || S.target === S.home) S.target = Object.keys(S.meta.cities).find(k => k !== S.home);
  fetch("data/cities.json", { cache: "no-cache" }).then(r => r.json()).then(d => { ALL_CITIES = d.cities; });
  // New cities keep arriving while the background build runs: pick them up without a reload.
  setInterval(async () => {
    try {
      const m = await (await fetch("data/meta.json", { cache: "no-cache" })).json();
      if (Object.keys(m.cities).length === Object.keys(S.meta.cities).length) return;
      S.meta.cities = m.cities; S.meta.spots = m.spots;
      if (picking) renderPickList();
    } catch (e) {}
  }, 60000);
  mini.setView(S.spot ? [S.spot.lat, S.spot.lon] : S.meta.cities[S.home].center, S.spot ? 14 : 12);
  renderStatic();
  wirePlan();
  enterMode();
  // First visit (and not arriving from a shared link): the one question that leads to a plan.
  let seen = true;
  try { seen = !!localStorage.getItem("cm-seen"); } catch (e) {}
  $("start-form").onsubmit = submitStart;
  $("intro-x").onclick = closeStart;
  $("intro").onclick = e => { if (e.target.id === "intro") closeStart(); };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("intro").hidden) closeStart(); });
  $("help").onclick = openStart;
  if (!seen && !ARRIVED_WITH_LINK) openStart();
  await setTarget(S.target);
})();
