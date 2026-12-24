// The map of the trip city: small drawings stand on a sunny patch where it feels like the visitor's place.
// Seen from afar, a drawing shows what its quarter is strong in (a cup for cafés, a boat for the waterside, houses where
// it is just lively). Down among the streets the drawings move to real streets and sights from data/starts.
// The scores belong to small cells (H3); the cells themselves are never drawn.

// ---------- the sunny patch: a smooth surface over the scores, cut at one level ----------
const SUN_LEVEL = 0.13;

// cells: [{lat, lon, x}] with x 0..1. spacing: km between neighbouring cells. Returns closed rings of [lat, lon].
function patchRings(cells, spacing) {
  if (!cells.length) return [];
  const step = spacing / 4, sigma = spacing * 0.8, reach = Math.ceil(sigma * 2.6 / step);
  const lat0 = Math.min(...cells.map(c => c.lat)), lon0 = Math.min(...cells.map(c => c.lon));
  const kLat = 111.2, kLon = 111.2 * Math.cos(cells[0].lat * Math.PI / 180), pad = reach + 1;
  const pts = cells.map(c => [(c.lon - lon0) * kLon / step + pad, (c.lat - lat0) * kLat / step + pad, 0.35 + 0.65 * c.x]);
  const w = Math.ceil(Math.max(...pts.map(p => p[0]))) + pad + 1, h = Math.ceil(Math.max(...pts.map(p => p[1]))) + pad + 1;
  const f = new Float32Array(w * h);
  // Scaled so that a wide area of full scores gives 1.
  const unit = spacing ** 2 * Math.sqrt(3) / 2 / (2 * Math.PI * sigma ** 2), fall = step ** 2 / (2 * sigma ** 2);
  for (const [px, py, v] of pts)
    for (let y = Math.ceil(py - reach); y <= py + reach; y++)
      for (let x = Math.ceil(px - reach); x <= px + reach; x++)
        f[y * w + x] += v * unit * Math.exp(-((x - px) ** 2 + (y - py) ** 2) * fall);
  return contour(f, w, h, SUN_LEVEL).map(r => r.map(([x, y]) => [lat0 + (y - pad) * step / kLat, lon0 + (x - pad) * step / kLon]));
}

// Marching squares: closed rings where the grid crosses a level. The edge of the grid must lie below the level.
function contour(f, w, h, level) {
  const next = new Map(), at = new Map();
  // Crossing on the edge between two neighbouring grid points; the key is the same from both sides.
  const cross = (x1, y1, x2, y2) => {
    const a = y1 * w + x1, b = y2 * w + x2, key = Math.min(a, b) * 2 + (y1 === y2 ? 0 : 1);
    if (!at.has(key)) { const t = (level - f[a]) / (f[b] - f[a]); at.set(key, [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); }
    return key;
  };
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], up = c.map(([i, j]) => f[j * w + i] > level);
    // Walk round the square: each way in is joined to the next way out, so the high side is always on the same hand.
    for (let i = 0; i < 4; i++) {
      if (up[i] || !up[(i + 1) % 4]) continue;
      let j = (i + 1) % 4;
      while (up[(j + 1) % 4]) j = (j + 1) % 4;
      next.set(cross(...c[j], ...c[(j + 1) % 4]), cross(...c[i], ...c[(i + 1) % 4]));
    }
  }
  const rings = [];
  for (const start of next.keys()) {
    const ring = [];
    for (let k = start; next.has(k);) { ring.push(at.get(k)); const n = next.get(k); next.delete(k); k = n; }
    if (ring.length > 2) rings.push(ring);
  }
  return rings;
}

// ---------- drawing ----------
const matchLayer = L.layerGroup(), houseLayer = L.layerGroup();
let shown = null;  // { key, city, cells }: the last answer, so a zoom can redraw the drawings

// Show only the best ~8% of the city (a little more of a small town), so the map stays calm. scores: Map cell id -> 0..1.
function bestCells(city, scores) {
  const vals = [...scores.values()].sort((a, b) => b - a), cut = vals[Math.floor(Math.max(vals.length * 0.08, Math.min(30, vals.length * 0.2)))] ?? 0, top = vals[0] || 1;
  return city.cells.filter(c => scores.get(c.id) > cut)
    .map(c => ({ lat: c.lat, lon: c.lon, id: c.id, x: (scores.get(c.id) - cut) / (top - cut || 1) })).sort((a, b) => b.x - a.x);
}

function showMatch(key, city, scores) {
  shown = { key, city, cells: bestCells(city, scores), picks: [] };
  drawMatch(true);
}
// The picks (with their shown match) arrive a moment after the scores.
function showPicks(picks) {
  if (!shown) return;
  shown.picks = picks;
  drawPlaces();
}

function drawMatch(fresh = false) {
  matchLayer.clearLayers();
  standing = [];
  if (!shown) return;
  document.body.classList.toggle("fresh-match", fresh);
  drawSun(shown);
  houseLayer.addTo(matchLayer);
  drawPlaces();
  fadeMatch();
}
// The sun gets softer as you zoom in, so streets and stops stay readable.
function fadeMatch() {
  map.getPane("match").style.setProperty("--sun", Math.max(0.3, Math.min(1, 1 - (map.getZoom() - 12.5) * 0.28)));
}

function drawSun({ key, cells }) {
  const spacing = Math.sqrt(h3.getHexagonAreaAvg(S.meta.cities[key].res, "km2") * 2 / Math.sqrt(3)), rings = patchRings(cells, spacing);
  if (rings.length) L.polygon(rings, { renderer: matchRenderer, pane: "match", className: "sun", smoothFactor: 0.5, interactive: false }).addTo(matchLayer);
}

// ---------- the drawings: [width, drawing], built from the strokes of scene.js, y up from the ground ----------
const stall = (a, b) => box("b", 2, 0, 30, 12) + box("d", 1, 11, 32, 2.4) + box("d", 4, 13, 2, 12) + box("d", 28, 13, 2, 12) +
  rep(5, i => box(i % 2 ? b : a, 1 + i * 6.4, 25, 6.5, 8) + disc(i % 2 ? b : a, 4.2 + i * 6.4, 25, 3.2)) + disc("g", 10, 16, 3) + disc("c", 17, 16, 3) + disc("g", 24, 16, 3);
const PLACE_ART = {
  cafe: [36, box("d", 2, 0, 28, 3, 1.5) + wire("b", "M25 17Q34 18 32 12Q30 7 24 8", 3) + shape("b", "M8 3H24Q29 9 29 20H3Q3 9 8 3z") + `<ellipse cx="16" cy="20" rx="13" ry="3" fill="{l}"/><ellipse cx="16" cy="19.6" rx="10.5" ry="2" fill="{d}"/>` + rep(3, i => wire("d", `M${10 + i * 6} 26q-3 3 0 6t0 6`, 2))],
  bar: [32, box("d", 8, 0, 16, 2.6, 1.3) + box("d", 14.9, 2, 2.2, 15) + wire("d", "M18 22L25 42", 2) + poly("f", 1, 35, 31, 35, 16, 15) + poly("b", 5, 30, 27, 30, 16, 15.4) + disc("c", 20, 31, 3.4) + disc("l", 20, 31, 1.2)],
  club: [34, disc("b", 8, 6, 6) + disc("b", 25, 9, 6) + box("b", 11, 6, 3, 26) + box("b", 28, 9, 3, 26) + poly("d", 11, 27, 11, 35, 31, 39, 31, 31)],
  food: [42, disc("d", 21, 15, 14.5) + disc("l", 21, 15, 13) + disc("b", 21, 15, 8.5) + disc("g", 18, 17, 3) + disc("c", 24, 13, 2.6) + wire("d", "M3 1V18M0.5 29V22Q0.5 18 3 18T5.5 22V29M3 29V19", 1.8) + wire("d", "M39 1V29Q35.5 26 36 15H39", 2)],
  snack: [34, stall("d", "l")],
  market: [34, stall("c", "l")],
  culture: [38, box("d", 0, 0, 38, 3) + box("f", 3, 3, 32, 17) + rep(4, i => box("b", 4 + i * 8.6, 3, 4.2, 17)) + box("d", 1, 20, 36, 3) + poly("b", 0, 23, 19, 36, 38, 23) + disc("l", 19, 27.5, 2.8)],
  history: [32, box("b", 5, 0, 22, 26) + box("m", 3, 24, 26, 6) + merlons("m", 3, 30, 26, 4) + arch("d", 12, 0, 8, 13) + box("l", 8.5, 16, 3, 5) + box("l", 20.5, 16, 3, 5) + box("d", 15.3, 30, 1.4, 15) + poly("g", 16.7, 45, 26, 41.5, 16.7, 38)],
  sight: [36, box("d", 10, 20, 14, 7, 2) + box("b", 1, 2, 34, 21, 4) + box("d", 1, 6, 34, 11) + disc("l", 18, 12, 8.5) + disc("w", 18, 12, 5.8) + disc("l", 20, 14, 1.6) + disc("g", 30, 20, 1.8)],
  alt: [38, shape("m", "M2 14C2 5 10 0 19 1C26 2 22 8 26 9C30 10 36 8 36 16C36 26 27 31 18 31C9 31 2 23 2 14z") + disc("w", 9, 14, 3.2) + disc("c", 13, 23, 3.2) + disc("g", 22, 25, 3.2) + disc("d", 29.5, 19, 3.2) + wire("d", "M17 9L34 36", 2.6)],
  shop: [32, wire("d", "M10 20V27Q10 34 16 34T22 27V20", 2.4) + poly("b", 4, 0, 1, 25, 31, 25, 28, 0) + box("d", 1.4, 21.5, 29.2, 3.5) + disc("l", 16, 11, 4)],
  green: [36, at(12, 0, 1.5, MARKS.tree[1]) + at(0, 0, 1, MARKS.pine[1])],
  water: [34, at(2, 2, 1, MARKS.boat[1]) + wire("w", "M0 2q4 4 8 0t8 0t8 0t8 0", 2.6)],
};
const MAP_PAL = { ...HOME_PAL, w: "#2a8bd6" };
// What a cell can be strong in, and the visitor's moods, in terms of the drawings.
const CELL_ART = { cafe: "cafe", bar: "bar", club: "club", restaurant: "food", streetfood: "snack", culture: "culture", history: "history", landmark: "sight", alternative: "alt", fashion: "shop", green: "green", water: "water", intensity: "house" };
const VIBE_ART = { cafe: ["cafe"], party: ["bar", "club"], hist: ["history", "sight"], green: ["green"], food: ["snack", "food"], alt: ["alt", "culture"], shop: ["shop"], water: ["water"] };
const STREETS_FROM = 14;  // the zoom where real places take over

// One drawing for a quarter: something it is really strong in, preferably not what its neighbours already show.
function quarterArt(c, near, wanted = []) {
  const all = strengths(c, 99), count = {};
  near.forEach(k => { count[k] = (count[k] || 0) + 1; });
  let best = { art: "house", k: null, v: -1 };
  all.forEach((k, i) => {
    const art = CELL_ART[k];
    if (!art) return;
    const v = 1 - i * .05 - (count[art] || 0) * .22 + (wanted.includes(art) ? .5 : 0);
    if (v > best.v) best = { art, k, v };
  });
  return best;
}

// Everything that can stand on the map at this zoom, best first; `gap` is the room each one needs in pixels.
let standing = [];  // the drawings of the current zoom: { lat, lon, art, tip, x }
function arrange({ key, cells, picks }) {
  const z = map.getZoom(), k = z <= 12 ? .72 : 1, close = z >= STREETS_FROM, px = p => map.project([p.lat, p.lon], z);
  const city = S.cities[key], taken = picks.map(p => ({ p: px(p), w: 30 * k, h: 32 * k })), out = [];
  if (close) startLayer.eachLayer(m => {  // a stop of the walk and the name beside it
    if (!m.getLatLng) return;
    const q = m.getLatLng(), p = map.project(q, z), side = m.options.icon.options.className.includes("left") ? -1 : 1;
    taken.push({ p, w: 48, h: 54 }, { p: p.add([side * 125, 0]), w: 115, h: 44 });
  });
  const put = (o, w, h) => {
    const p = px(o);
    if (taken.some(q => Math.abs(p.x - q.p.x) < Math.max(w, q.w) && Math.abs(p.y - q.p.y) < Math.max(h, q.h))) return false;
    taken.push({ p, w, h }); out.push({ ...o, p });
    return true;
  };
  // Two of a kind keep their distance, or restaurants would fill every street.
  if (close) for (const o of realPlaces(key, cells)) { const p = px(o); if (!out.some(q => q.art === o.art && p.distanceTo(q.p) < 130)) put(o, 46, 50); }
  const wanted = S.mode === "vibe" ? [...S.vibes].flatMap(v => VIBE_ART[v] || []) : [];
  const fill = (w, h) => { for (const cell of cells) {
    if (!close && out.length >= 32) break;
    const c = city.byId.get(cell.id), p = px(cell);
    const near = out.map(o => [p.distanceTo(o.p), o.art]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(o => o[1]);
    const { art, k: trait } = quarterArt(c, near, wanted);
    put({ lat: cell.lat, lon: cell.lon, x: cell.x, art, tip: () => tipHtml(city, c, trait) }, w, h);
  } };
  if (z >= 15) fill(90, 80); else fill(30 * k, 32 * k);
  // A compact town seen from afar: the pins may hide a part of a drawing, but the map is never bare.
  if (out.length < 4) { taken.forEach(q => { q.w *= .55; q.h *= .55; }); fill(17 * k, 18 * k); }
  return out;
}

// Streets full of cafés, bars or shops, and sights, inside the sunny patch. The kinds take turns, the strongest first.
function realPlaces(key, cells) {
  if (!STARTS[key]) return [];
  const { res, cc } = S.meta.cities[key], good = new Map(cells.map(c => [c.id, c.x])), rank = {};
  const L = S.lang === "hu" ? 2 : 1, inside = o => good.has(o.cell = h3.latLngToCell(o.lat, o.lon, res));
  const streets = STARTS[key].streets.map(s => ({ lat: s[1], lon: s[2], art: s[3], s: s[4], name: () => latin(s[0], cc), why: () => t("onStreet")(s[4], COUNTED[s[3]][L]) }));
  const sights = STARTS[key].sights.map(s => ({ lat: s[3], lon: s[4], art: s[5], s: s[6], name: () => sightLabel(s, cc), why: () => SIGHT[s[5]][L] }));
  return [...streets, ...sights].filter(o => PLACE_ART[o.art] && inside(o)).sort((a, b) => b.s - a.s)
    .map(o => ({ ...o, x: good.get(o.cell), turn: (rank[o.art] = (rank[o.art] ?? -1) + 1), tip: () => `<b>${esc(o.name())}</b><span class="tags">${esc(o.why())}</span>` }))
    .sort((a, b) => a.turn - b.turn);
}

function drawPlaces() {
  if (!shown) return;
  if (map.getZoom() >= STREETS_FROM && !STARTS[shown.key]) {
    const { key } = shown;
    loadStarts(key).then(() => { if (STARTS[key] && shown?.key === key) drawPlaces(); }).catch(() => {});
  }
  standing = arrange(shown);
  document.body.classList.toggle("street-level", map.getZoom() >= STREETS_FROM);
  renderPlaces(true);
}
// Only what is in view is in the page; the arrangement itself does not change while the map is moved.
function renderPlaces(all) {
  if (all) { houseLayer.clearLayers(); standing.forEach(o => { o.on = false; }); }
  const view = map.getBounds().pad(.3), k = map.getZoom() <= 12 ? .72 : 1, style = (CITY_ART[shown?.key] || "gable|").split("|")[0];
  standing.forEach((o, i) => {
    if (o.on || !view.contains([o.lat, o.lon])) return;
    o.on = true;
    const [w, art] = o.art === "house" ? HOUSES[style](14 + Math.round(o.x * 2.4) * 9, i % 2 ? "m" : "b") : PLACE_ART[o.art], W = w + 12;
    L.marker([o.lat, o.lon], { pane: "match", interactive: false, keyboard: false, icon: L.divIcon({ className: `house a-${o.art}`, iconSize: [W * k, 60 * k], iconAnchor: [W / 2 * k, 54 * k],
      html: `<svg viewBox="-6 -54 ${W} 60" width="${W * k}" height="${60 * k}" style="--i:${Math.min(i, 40)}"><ellipse cx="${w / 2}" cy="0" rx="${W / 2}" ry="5" fill="#ff8a3d" opacity=".3"/><g transform="scale(1 -1)">${art.replace(/\{(\w+)\}/g, (_, c) => MAP_PAL[c])}</g></svg>` }) }).addTo(houseLayer);
  });
}
// The drawing under the mouse or finger, if any.
function placeAt(latlng) {
  const q = map.latLngToContainerPoint(latlng), k = map.getZoom() <= 12 ? .72 : 1;
  return standing.find(o => { const p = map.latLngToContainerPoint([o.lat, o.lon]); return Math.abs(p.x - q.x) < 20 * k && p.y - q.y > -8 && p.y - q.y < 42 * k; });
}
