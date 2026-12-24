// How the map shows where the trip city feels like the visitor's place. CONFIG.mapLook picks one of three:
//   pools   patches of evening sun, the colour of home; the deeper, the closer the match
//   rings   ripples around the picks only, wider for a closer match
//   houses  small houses in the style of the city on a sunny patch, taller for a closer match
// The scores belong to small cells (H3); the cells themselves are never drawn.

// ---------- pools: a smooth surface over the scores, cut at a few depths ----------
const POOL_DEPTHS = [0.13, 0.36, 0.62];

// cells: [{lat, lon, x}] with x 0..1. spacing: km between neighbouring cells. Returns, for each depth, closed rings of [lat, lon].
function poolRings(cells, spacing, depths = POOL_DEPTHS) {
  if (!cells.length) return depths.map(() => []);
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
  return depths.map(d => contour(f, w, h, d).map(r => r.map(([x, y]) => [lat0 + (y - pad) * step / kLat, lon0 + (x - pad) * step / kLon])));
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
let shown = null;  // { key, city, cells }: the last answer, so another look or zoom can redraw it

// Colour only the best ~8% of the city, so the map stays calm. scores: Map cell id -> 0..1.
function bestCells(city, scores) {
  const vals = [...scores.values()].sort((a, b) => b - a), cut = vals[Math.floor(vals.length * 0.08)] ?? 0, top = vals[0] || 1;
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
  if (CONFIG.mapLook !== "pools") drawMatch(true);
}

function drawMatch(fresh = false) {
  matchLayer.clearLayers();
  if (!shown) return;
  document.body.classList.toggle("fresh-match", fresh);
  LOOKS[CONFIG.mapLook](shown);
  fadeMatch();
}
// The sun gets softer as you zoom in and is gone at street level, where the walk needs a calm map.
function fadeMatch() {
  map.getPane("match").style.setProperty("--sun", Math.max(0, Math.min(1, 1 - (map.getZoom() - 12.5) * 0.4)));
}

function sun(key, cells, depths) {
  const spacing = Math.sqrt(h3.getHexagonAreaAvg(S.meta.cities[key].res, "km2") * 2 / Math.sqrt(3));
  poolRings(cells, spacing, depths).forEach((rings, i) => {
    if (rings.length) L.polygon(rings, { renderer: matchRenderer, pane: "match", className: `pool d${i}`, smoothFactor: 0.5, interactive: false }).addTo(matchLayer);
  });
}

const LOOKS = {
  pools({ key, cells }) { sun(key, cells, POOL_DEPTHS); },
  rings({ picks }) {
    picks.forEach(({ lat, lon, pct }, i) => {
      const r = Math.round((map.getZoom() < 12 ? .7 : 1) * (24 + 34 * Math.max(0, Math.min(1, (pct - 40) / 50))));
      L.marker([lat, lon], { pane: "match", interactive: false, keyboard: false, icon: L.divIcon({ className: `rings${i ? "" : " first"}`, iconSize: [2 * r, 2 * r], html: `<i style="--i:${i}"></i>`.repeat(2) }) }).addTo(matchLayer);
    });
  },
  houses({ key, cells }) {
    sun(key, cells, [POOL_DEPTHS[0]]);
    houseLayer.addTo(matchLayer);
    drawHouses(shown);
  },
};
function drawHouses({ key, cells, picks }) {
  houseLayer.clearLayers();
  const z = map.getZoom();
  if (z >= 14) return;  // down among the streets the real buildings show; houses would only cover them
  const k = z <= 12 ? .72 : 1;  // smaller on a map seen from further away
  const spot = c => map.project([c.lat, c.lon], z), taken = picks.map(spot), out = [];
  for (const c of cells) {
    const p = spot(c);
    if (taken.some(q => Math.abs(p.x - q.x) < 30 * k && Math.abs(p.y - q.y) < 32 * k)) continue;
    taken.push(p); out.push(c);
    if (out.length === 32) break;
  }
  const style = (CITY_ART[key] || "gable|").split("|")[0];
  out.forEach((c, i) => {
    const [w0, house] = HOUSES[style](14 + Math.round(c.x * 2.4) * 9, i % 2 ? "m" : "b"), tree = i % 3 === 1;
    const art = house + (tree ? treeAt(w0 - 2) : ""), w = w0 + (tree ? 12 : 0), W = w + 12;
    L.marker([c.lat, c.lon], { pane: "match", interactive: false, keyboard: false, icon: L.divIcon({ className: "house", iconSize: [W * k, 60 * k], iconAnchor: [W / 2 * k, 54 * k],
      html: `<svg viewBox="${-6} -54 ${W} 60" width="${W * k}" height="${60 * k}" style="--i:${i}"><ellipse cx="${w / 2}" cy="0" rx="${W / 2}" ry="5" fill="#ff8a3d" opacity=".3"/><g transform="scale(1 -1)">${art.replace(/\{(\w+)\}/g, (_, c) => MAP_PAL[c])}</g></svg>` }) }).addTo(houseLayer);
  });
}
const MAP_PAL = HOME_PAL;
const treeAt = x => at(x, 0, .8, MARKS.tree[1]);  // a small tree beside every third house
