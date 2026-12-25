// The guided answer: one clear recommendation with its reasons, two other directions, an honest
// difference and a few places to start. Used for the cities in CONFIG.guided (they have web/data/starts/).
// Every sentence is built from the cell scores or from counted places; nothing here rates quality.

// ---------- what a neighbourhood is like ----------
const busy = c => (c.i + c.ci) / 2;
const touristy = c => (c.f.tourism + c.f.hotel + c.f.landmark + c.c.tourism + c.c.hotel + c.c.landmark) / 6;
const both = k => c => (c.f[k] + c.c[k]) / 2;

// Things two places can share. `v` 0..1, `min` = from where we dare to say it. "Plenty of" needs a busy
// place too: scores are shares, so one café among three shops also scores high.
const TRAITS = [
  { k: "bar", v: c => c.f.bar, dense: 1, en: "plenty of bars", hu: "sok a bár" },
  { k: "cafe", v: c => c.f.cafe, dense: 1, en: "plenty of cafés", hu: "sok a kávézó" },
  { k: "restaurant", v: c => c.f.restaurant, dense: 1, en: "lots of restaurants", hu: "sok az étterem" },
  { k: "streetfood", v: c => c.f.streetfood, dense: 1, en: "lots of quick bites", hu: "sok a gyorsétkezde" },
  { k: "alternative", v: c => c.f.alternative, dense: 1, en: "art and second-hand shops", hu: "sok az alternatív bolt" },
  { k: "fashion", v: c => c.f.fashion, dense: 1, en: "plenty of fashion shops", hu: "sok a divatüzlet" },
  { k: "culture", v: c => c.f.culture, dense: 1, en: "plenty of culture", hu: "sok a kulturális hely" },
  { k: "history", v: c => c.f.history, en: "lots of history", hu: "sok a történelmi emlék" },
  { k: "landmark", v: c => c.f.landmark, en: "well-known sights", hu: "sok a nevezetes hely" },
  { k: "green", v: c => greenOf(c), min: 0.4, en: "lots of green", hu: "sok a zöld" },
  { k: "water", v: c => c.c.water, min: 0.25, en: "water close by", hu: "közel a víz" },
  { k: "buzz", v: busy, min: 0.85, en: "a real buzz", hu: "nagy a nyüzsgés" },
  { k: "calm", v: c => 1 - busy(c), min: 0.6, en: "a calm pace", hu: "nyugodt a tempó" },
];
const hasTrait = (tr, c) => tr.v(c) >= (tr.min ?? 0.62) && (!tr.dense || busy(c) >= 0.5);
const VIBE_TRAIT = { cafe: "cafe", party: "bar", hist: "history", green: "green", food: "streetfood", alt: "alternative", shop: "fashion", water: "water" };

// Up to three things to name. With a home cell: what both have. In mood mode: the chosen moods that hold here.
function sharedTraits(home, c, dir) {
  if (!home) return TRAITS.filter(tr => hasTrait(tr, c) && [...S.vibes].some(v => VIBE_TRAIT[v] === tr.k)).slice(0, 3);
  const strength = tr => Math.min(tr.v(home), tr.v(c)) - (tr.min ?? 0.62);
  return TRAITS.filter(tr => hasTrait(tr, home) && hasTrait(tr, c) && !(dir === "quieter" && tr.k === "buzz")).sort((a, b) => strength(b) - strength(a)).slice(0, 3);
}

// Differences worth a word: [trait it is about, value, smallest gap worth mentioning, less (en, hu), more (en, hu)].
const about = (en, hu) => [[`less about ${en}`, `kevésbé szól ${hu}`], [`more about ${en}`, `jobban szól ${hu}`]];
const CONTRASTS = [
  ["buzz", busy, 0.15, ["calmer", "nyugodtabb"], ["livelier", "pezsgőbb"]],
  ["-", touristy, 0.18, ["less touristy", "kevésbé turistás"], ["more touristy", "turistásabb"]],
  ["green", c => greenOf(c), 0.2, ["less green", "kevesebb a zöld"], ["greener", "zöldebb"]],
  ["water", c => c.c.water, 0.25, ["further from the water", "messzebb a víz"], ["closer to the water", "közelebb a víz"]],
  ["bar", both("bar"), 0.2, ...about("bars", "a bárokról")],
  ["cafe", both("cafe"), 0.2, ...about("cafés", "a kávézókról")],
  ["restaurant", both("restaurant"), 0.2, ...about("eating out", "az éttermekről")],
  ["history", both("history"), 0.2, ...about("history", "a történelemről")],
  ["culture", both("culture"), 0.2, ...about("culture", "a kultúráról")],
  ["fashion", both("fashion"), 0.2, ...about("shopping", "a vásárlásról")],
];
function contrasts(home, c, named) {
  const L = S.lang === "hu" ? 1 : 0;
  // Never "plenty of bars" and "less about bars" on the same card.
  return CONTRASTS.filter(([k]) => !named.some(tr => tr.k === k))
    .map(([, v, min, less, more]) => { const d = v(c) - v(home); return [Math.abs(d) / min, (d < 0 ? less : more)[L]]; })
    .filter(([x]) => x >= 1).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, s]) => s);
}

// ---------- other directions ----------
// `gain`: how much further the place goes that way than the closest match does.
const DIRS = {
  quieter: { gain: (m, c) => busy(m) - busy(c), en: ["Calmer", "If you want it calmer"], hu: ["Nyugisabb", "Ha nyugisabbat szeretnél"] },
  // A dead suburb has few tourists too, so it has to stay about as lively.
  local: { gain: (m, c) => (busy(m) - busy(c) < 0.25 ? touristy(m) - touristy(c) : 0), en: ["Less touristy", "If you want it less touristy"], hu: ["Kevésbé turistás", "Ha kevésbé turistásat szeretnél"] },
  greener: { gain: (m, c) => greenOf(c) - greenOf(m), en: ["Greener", "If you want it greener"], hu: ["Zöldebb", "Ha zöldebbet szeretnél"] },
  livelier: { gain: (m, c) => busy(c) - busy(m), en: ["Livelier", "If you want it livelier"], hu: ["Pezsgőbb", "Ha pezsgőbbet szeretnél"] },
};
const MIN_GAIN = 0.12, FLOOR = 58, MAX_DROP = 28;  // never steer to a place that no longer matches

// ranked: cells, best first. pct: cell -> shown match. Returns the best cell in that direction, or null.
function steer(dir, ranked, pct, avoid) {
  const m = ranked[0], top = pct(m), floor = Math.max(Math.min(FLOOR, top - 10), top - MAX_DROP);
  let best = null, bs = -Infinity;
  for (const c of ranked) {
    const p = pct(c);
    if (p < floor) break;
    if (avoid.some(o => kmBetween(o, c) < 1 || (c.p >= 0 && o.p === c.p))) continue;
    const gain = DIRS[dir].gain(m, c);
    if (gain < MIN_GAIN) continue;
    const s = Math.min(gain, 0.35) - 1.2 * (top - p) / 100;
    if (s > bs) { bs = s; best = c; }
  }
  return best;
}

// The whole answer: [{c, dir}] with the main one first. dir null = the closest match itself.
function guidedAnswer(ranked, pct, want) {
  const m = ranked[0], can = Object.keys(DIRS).filter(d => steer(d, ranked, pct, [m]));
  const out = want && can.includes(want) ? [{ c: steer(want, ranked, pct, [m]), dir: want }, { c: m, dir: null }] : [{ c: m, dir: null }];
  for (const d of can) {
    if (out.length === 3) break;
    if (d === want) continue;
    const c = steer(d, ranked, pct, out.map(o => o.c));
    if (c) out.push({ c, dir: d });
  }
  return { list: out, can };
}

// ---------- places to start ----------
const STARTS = {}, PHOTOS = {};
let photoCities = null;
async function loadStarts(key) {
  // Without the list the answer still stands, so a failed download is not worth an error.
  // The same goes for the photos, which only the cities in photos/index.json have.
  photoCities ??= await getJSON("photos/index.json").catch(() => null);
  await Promise.all([[STARTS, `data/starts/${key}.json`], ...(photoCities?.includes(key) ? [[PHOTOS, `photos/${key}.json`]] : [])].map(async ([store, url]) => {
    try { store[key] ??= await getJSON(url); } catch (e) {}
  }));
}
// [picture in photos/, Commons file name, author, licence, licence url], from pipeline/photo_pack.py; a checked sight is listed as #id
const photoOf = (key, name) => PHOTOS[key]?.[name] || null;
const photoUrl = ph => `photos/${ph[0]}`;
const STREET_OF = { bar: "bar", cafe: "cafe", restaurant: "food", streetfood: "food", alternative: "alt", fashion: "shop" };
const SIGHT_OF = { culture: "culture", history: "history", landmark: "sight", green: "green", streetfood: "market" };
const COUNTED = {
  bar: ["bar", "bars", "bár"], cafe: ["coffee", "cafés", "kávézó"], food: ["food", "places to eat", "étkezőhely"],
  shop: ["bag", "fashion shops", "divatüzlet"], alt: ["art", "art, book and second-hand shops", "művészeti, könyves- és használtcikkbolt"],
};
const SIGHT = {
  culture: ["culture", "arts and culture", "kulturális hely"], history: ["history", "historic sight", "történelmi hely"], sight: ["camera", "sight", "látnivaló"],
  market: ["basket", "market", "piac"], green: ["tree", "green space", "zöldterület"],
};
const upper = s => s.charAt(0).toUpperCase() + s.slice(1);
// The name of a row of `sights` in the visitor's language, in Latin letters.
const sightLabel = (x, cc) => upper((S.lang === "hu" ? x[2] : x[1])?.replace(/^az? /, "") || latin(x[0], cc));

// Up to four named places within a short walk: the fullest streets for what the two places share,
// a trending place if one is near, and sights (one we can show a photo of goes first).
const MAX_STOPS = 4;
function startsNear(city, c, traits) {
  const L = S.lang === "hu" ? 2 : 1, { streets, sights } = STARTS[city.key] || { streets: [], sights: [] };
  const cc = S.meta.cities[city.key].cc, out = [];
  const taken = o => out.some(q => q.n === o.n || kmBetween(q, o) < 0.05);
  const near = (list, km, at, score) => list.map(x => { const p = at(x), d = kmBetween(c, p); return { x, p, d, s: score(x) * Math.exp(-d / 0.4) * (photoOf(city.key, x[0]) ? 1.4 : 1) }; })
    .filter(o => o.d <= km && !taken({ n: o.x[0], ...o.p })).sort((a, b) => b.s - a.s)[0];
  const add = o => { if (o && out.length < MAX_STOPS && !taken(o)) out.push({ ...o, photo: photoOf(city.key, o.n) }); };
  const street = kinds => {
    const o = near(streets.filter(s => kinds.includes(s[3])), 0.7, s => ({ lat: s[1], lon: s[2] }), s => s[4]);
    if (!o) return null;
    const [e, ...w] = COUNTED[o.x[3]];
    return { n: o.x[0], label: latin(o.x[0], cc), e, why: t("onStreet")(o.x[4], w[L - 1]),
      among: o.x[6].length > 1 ? t("among")(o.x[6].map(n => latin(n, cc)).join(", ")) : "", line: o.x[5], ...o.p };
  };
  const sight = kinds => {
    const o = near(sights.filter(s => !kinds || kinds.includes(s[5])), 0.8, s => ({ lat: s[3], lon: s[4] }), s => Math.log(s[6]));
    if (!o) return null;
    return { n: o.x[0], label: sightLabel(o.x, cc), e: SIGHT[o.x[5]][0], why: SIGHT[o.x[5]][L], ...o.p };
  };
  const mine = [...new Set(traits.map(tr => STREET_OF[tr.k]).filter(Boolean))], sees = traits.map(tr => SIGHT_OF[tr.k]).filter(Boolean);
  if (mine.length) add(street([mine[0]]));
  const hot = (TREND?.cities[city.key] || []).map(p => ({ n: p.name, label: p.name, e: p.e, why: t("trending").toLowerCase(), lat: p.lat, lon: p.lon }))
    .filter(p => kmBetween(c, p) <= 0.8).sort((a, b) => kmBetween(c, a) - kmBetween(c, b))[0];
  if (hot) add(hot);
  if (sees.length) add(sight(sees));
  if (mine[1]) add(street([mine[1]]));
  add(sight(null));
  if (out.length < 3) add(sight(null));
  if (out.length < 2) add(street(Object.keys(COUNTED)));
  return walkOrder(out);
}
// The order with the shortest way through all stops (at most 24 to try).
function walkOrder(stops) {
  const orders = l => (l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(o => [x, ...o])));
  return orders(stops).map(o => [walkKm(o), o]).sort((a, b) => a[0] - b[0])[0][1];
}
const walkKm = stops => stops.slice(1).reduce((s, p, i) => s + kmBetween(stops[i], p), 0);
// Straight lines, so a rough guess: streets make it about 1.3 times longer, at 4.5 km/h. Rounded to 5 minutes.
const walkMin = stops => Math.max(5, Math.round(walkKm(stops) * 1.3 / 4.5 * 60 / 5) * 5);
// Google Maps finds the real way on foot between the stops.
function walkUrl(stops) {
  const at = p => `${p.lat.toFixed(5)},${p.lon.toFixed(5)}`, q = new URLSearchParams({ api: 1, travelmode: "walking", origin: at(stops[0]), destination: at(stops[stops.length - 1]) });
  if (stops.length > 2) q.set("waypoints", stops.slice(1, -1).map(at).join("|"));
  return `https://www.google.com/maps/dir/?${q}`;
}

// ---------- words ----------
// "sok a bár, sok az étterem és nagy a nyüzsgés" -> "sok a bár és az étterem, és nagy a nyüzsgés":
// phrases with the same opening say it once.
const OPENINGS = ["sok ", "kevésbé szól ", "jobban szól ", "less about ", "more about "];
const joinList = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + (S.lang === "hu" ? " és " : " and ") + l[l.length - 1];
function joinWords(list) {
  const groups = [];
  for (const s of list) {
    const o = OPENINGS.find(x => s.startsWith(x)) || "", g = o && groups.find(q => q.o === o);
    if (g) g.l.push(s.slice(o.length)); else groups.push({ o, l: [s.slice(o.length)] });
  }
  const parts = groups.map(g => g.o + joinList(g.l));
  if (parts.length > 1 && groups.some(g => g.l.length > 1)) return parts.slice(0, -1).join(", ") + (S.lang === "hu" ? ", és " : ", and ") + parts[parts.length - 1];
  return joinList(parts);
}
function whyText(home, traits) {
  const list = joinWords(traits.map(tr => tr[S.lang]));
  if (!list) return t(home ? "whyOverall" : "whyMoodOverall");
  return home ? t("whySpot")(list) : t("whyMood")(list);
}
// The honest part. Spot mode: what is unlike home. Mood mode: which chosen mood is weak here, or what to expect.
function catchText(home, c, named) {
  if (home) { const d = contrasts(home, c, named); return d.length ? t("unlike")(joinWords(d)) : t("noDiff"); }
  const weak = VIBES.filter(v => S.vibes.has(v.k) && !hasTrait(TRAITS.find(tr => tr.k === VIBE_TRAIT[v.k]), c));
  if (weak.length) return t("weakMood")(joinWords(weak.map(v => v[S.lang].toLowerCase())));
  return touristy(c) > 0.62 ? t("expectTourists") : busy(c) < 0.4 ? t("expectQuiet") : "";
}
