// The maths of the day walk: which saved places become stops, in what order, how far, and the links.
// No page and no map in here, so it runs in Node too: node --test tests/*.test.js
const Walk = (() => {
  const MAX_POINTS = 5;      // Google Maps links take 3 points between start and end in a mobile browser
  const REACH_KM = 0.8;      // a saved area becomes a sight at most this far from its middle
  const DETOUR = 1.3, KMH = 4.5;  // the estimate, for when the route service does not answer
  const VISIT_MIN = 30;      // a guess for looking around at one stop

  const km = (a, b) => Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(a.lat * Math.PI / 180)) * 111.2;
  const pathKm = p => p.slice(1).reduce((s, q, i) => s + km(p[i], q), 0);

  // saved: [{k, n, lat, lon, p}]; p marks a concrete place, without it the point is the middle of an area.
  // sights: rows of data/starts/<city>.json. turn: {saved key: how many times another sight was asked for}
  // -> {stops: [{key, lat, lon, n, from, sight, more}], without: names of areas with nothing near}
  function stopsFrom(saved, sights, turn = {}) {
    const stops = saved.filter(s => s.p).map(s => ({ key: s.k, lat: s.lat, lon: s.lon, n: s.n, from: null })), without = [];
    for (const s of saved.filter(x => !x.p)) {
      const near = sights.map(r => ({ r, lat: r[3], lon: r[4] })).map(o => ({ ...o, d: km(s, o) }))
        .filter(o => o.d <= REACH_KM && !stops.some(q => q.n === o.r[0] || km(q, o) < 0.05))
        .sort((a, b) => Math.log(b.r[6]) * Math.exp(-b.d / 0.4) - Math.log(a.r[6]) * Math.exp(-a.d / 0.4)).slice(0, 5);
      if (!near.length) { without.push(s.n); continue; }
      const o = near[(turn[s.k] || 0) % near.length];
      stops.push({ key: s.k, lat: o.lat, lon: o.lon, n: o.r[0], from: s.n, sight: o.r, more: near.length > 1 });
    }
    return { stops, without };
  }

  const maxStops = ({ start, loop } = {}) => MAX_POINTS - (start ? 1 : 0) - (loop ? 1 : 0);

  // Everything the walk passes, start and way back included.
  function points(stops, { start, loop } = {}) {
    const p = start ? [start, ...stops] : [...stops];
    return loop && p.length > 1 ? [...p, p[0]] : p;
  }

  const orders = l => (l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(o => [x, ...o])));
  function order(stops, opts = {}) {
    let all = orders(stops);
    if (!opts.start && stops.some(s => s.key === opts.first)) all = all.filter(o => o[0].key === opts.first);
    return all.map(o => [pathKm(points(o, opts)), o]).reduce((a, b) => (b[0] < a[0] - 1e-9 ? b : a))[1];
  }

  // At most as many stops as fit: the ones the visitor asked for, then those closest to them.
  function choose(stops, opts = {}) {
    const max = maxStops(opts), pool = stops.filter(s => !(opts.off || []).includes(s.key));
    if (pool.length <= max) return pool;
    const asked = (opts.want || []).map(k => pool.find(s => s.key === k)).filter(Boolean).slice(-max);
    const grow = seed => {
      const got = [...seed], left = pool.filter(s => !got.includes(s));
      while (got.length < max) {
        const best = left.reduce((a, b) => (Math.min(...got.map(g => km(g, b))) < Math.min(...got.map(g => km(g, a))) ? b : a));
        got.push(best); left.splice(left.indexOf(best), 1);
      }
      return got;
    };
    const near = opts.start ? [pool.reduce((a, b) => (km(opts.start, b) < km(opts.start, a) ? b : a))] : null;
    const seeds = asked.length ? [asked] : near ? [near] : pool.map(s => [s]);
    return seeds.map(grow).map(g => [pathKm(points(order(g, opts), opts)), g]).reduce((a, b) => (b[0] < a[0] ? b : a))[1];
  }

  // The stop whose absence saves most.
  const farthest = (stops, opts = {}) => stops.map(s => [pathKm(points(order(stops.filter(x => x !== s), opts), opts)), s])
    .reduce((a, b) => (b[0] < a[0] ? b : a))[1];

  function estimate(pts) { const d = pathKm(pts) * DETOUR; return { km: d, min: d / KMH * 60 }; }
  const withVisits = (min, n) => Math.round((min + n * VISIT_MIN) / 10) * 10;

  const pair = p => `${p.lat.toFixed(5)},${p.lon.toFixed(5)}`;
  function googleUrl(pts) {
    const q = new URLSearchParams({ api: 1, travelmode: "walking", origin: pair(pts[0]), destination: pair(pts[pts.length - 1]) });
    if (pts.length > 2) q.set("waypoints", pts.slice(1, -1).map(pair).join("|"));
    return `https://www.google.com/maps/dir/?${q}`;
  }

  // Geoapify Routing API, GeoJSON answer: metres, seconds, one line per leg as [lon, lat].
  const routeUrl = (base, key, pts) => `${base}?${new URLSearchParams({ waypoints: pts.map(pair).join("|"), mode: "walk", apiKey: key })}`;
  function readRoute(d) {
    const f = d.features[0], g = f.geometry;
    const lines = (g.type === "LineString" ? [g.coordinates] : g.coordinates).map(l => l.map(([lon, lat]) => [lat, lon]));
    return { km: f.properties.distance / 1000, min: f.properties.time / 60, lines };
  }

  // A walk in a link: lat,lon,name|lat,lon,name in walking order.
  const encode = stops => stops.map(s => `${s.lat.toFixed(5)},${s.lon.toFixed(5)},${s.n.replace(/\|/g, "/")}`).join("|");
  function decode(text) {
    return text.split("|").map(item => {
      const [la, lo, ...rest] = item.split(","), lat = parseFloat(la), lon = parseFloat(lo);
      return { key: `${lat.toFixed(4)},${lon.toFixed(4)}`, lat, lon, n: rest.join(",").slice(0, 80), from: null };
    }).filter(s => Math.abs(s.lat) <= 85 && Math.abs(s.lon) <= 180).slice(0, MAX_POINTS);
  }

  return { stopsFrom, maxStops, points, order, choose, farthest, estimate, withVisits, googleUrl, routeUrl, readRoute, encode, decode };
})();
if (typeof module !== "undefined") module.exports = Walk;
