// The maths of the trip plan: which sights are worth the days, grouped into days that can be walked.
// No page and no map in here, so it runs in Node too (tests/plan.test.js, pipeline/guides.js).
//
// Two sources: data/guide/<city>.json (checked by hand, with visit times, closing days and booking) and
// data/starts/<city>.json (OpenStreetMap, ranked by how many languages write about a place).
const Plan = (() => {
  const MAX_STOPS = 5;              // Google Maps links take 5 points in a mobile browser
  const DAY_MIN = 390;              // visits and getting around in one day, meals not included
  const NEAR_KM = 0.9;              // how fast a sight loses appeal with distance from the rest of the day
  const HOP_KM = 2;                 // a longer leg goes by public transport
  const WEEK = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const VISIT = { culture: 75, history: 40, sight: 20, green: 40, market: 45 };
  // Well known, but seldom a reason to stop on a city break.
  const DULL = /\b(library|cemetery|graveyard|institute|academy|office|circus|conference|congress|convention|association|municipality|observatory|stadium|arena hall|prison|ministry|hospital|school|university)\b/i;
  const OUTSIDE = /(theat(re|er)|teatro?\b|théâtre|opera|philharmoni|concert|konzert|musikverein|cabaret|auditorium|presidential|parliament|embassy)/i;  // mostly seen from the street

  const km = (a, b) => Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(a.lat * Math.PI / 180)) * 111.2;
  const idOf = p => `${p.lat.toFixed(4)},${p.lon.toFixed(4)}`;
  const plain = s => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const legMin = d => (d > HOP_KM ? 15 + d * 4 : d * 1.3 / 4.5 * 60);

  // guide: {sights} or null. starts: {sights} or null. saved: places the visitor saved ({n, lat, lon, p}).
  // likes: kinds of sight to prefer. -> [{id, lat, lon, name, kind, min, value, info?}], best first.
  function pool(guide, starts, { likes = [], saved = [] } = {}) {
    const sights = guide?.sights || [], out = [];
    const words = new Map();  // sight -> its names, to spot the same place listed twice
    const add = (o, apart) => {
      const names = Object.values(o.name).map(plain).filter(Boolean);
      if (out.some(q => { const d = km(q, o); return d < apart || (d < 1.5 && names.some(x => words.get(q).some(w =>
        w === x || (!(o.info && q.info) && d < 0.5 && Math.min(w.length, x.length) >= 8 && (w.includes(x) || x.includes(w)))))); })) return;
      const item = { id: idOf(o), ...o };
      words.set(item, names); out.push(item);
    };
    const taste = kind => (!likes.length ? 1 : likes.includes(kind) ? 1.45 : 0.8);
    for (const s of sights) add({ lat: s.lat, lon: s.lon, name: s.name, kind: s.kind, min: s.min, value: (s.must ? 1 : 0.6) * (s.must ? Math.max(0.9, taste(s.kind)) : taste(s.kind)), info: s }, 0);
    const rows = [...(starts?.sights || [])].sort((a, b) => b[6] - a[6]);
    const top = rows.length ? Math.log(1 + rows[Math.min(2, rows.length - 1)][6]) : 1;  // the third best known: one freak does not set the scale
    for (const [n, en, hu, lat, lon, kind, fame] of rows) {
      const word = en || n, use = DULL.test(word) ? 0.35 : OUTSIDE.test(`${word} ${n}`) ? 0.6 : 1, outside = use === 0.6;
      const value = Math.min(1, Math.log(1 + fame) / top) * use * taste(kind) * (sights.length ? 0.4 : 0.9);
      add({ lat, lon, name: { local: n, en, hu }, kind, min: outside ? 15 : VISIT[kind] || 30, value }, sights.length ? 0.12 : 0.06);
    }
    for (const p of saved.filter(x => x.p)) {
      const hit = out.find(o => km(o, p) < 0.06);
      if (hit) hit.value = 3; else out.push({ id: idOf(p), lat: p.lat, lon: p.lon, name: { local: p.n }, kind: "saved", min: 30, value: 3 });
    }
    return out.sort((a, b) => b.value - a.value);
  }

  const orders = l => (l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(o => [x, ...o])));
  const pathKm = p => p.slice(1).reduce((s, q, i) => s + km(p[i], q), 0);
  const pathMin = p => p.slice(1).reduce((s, q, i) => s + legMin(km(p[i], q)), 0);
  const route = stops => orders(stops).map(o => [pathMin(o), o]).reduce((a, b) => (b[0] < a[0] - 1e-9 ? b : a))[1];
  const visits = stops => stops.reduce((s, p) => s + p.min, 0);
  const total = stops => visits(stops) + (stops.length < 2 ? 0 : pathMin(route(stops)));
  const nearest = (stops, o) => Math.min(...stops.map(s => km(s, o)));

  // Adds what fits: first within walking distance, then, if half the day is still empty, one more part of town.
  function fill(stops, left) {
    const fits = o => total([...stops, o]) <= DAY_MIN;
    const take = o => { stops.push(o); left.splice(left.indexOf(o), 1); };
    const best = (reach, floor) => left.map(o => [o.value * Math.exp(-nearest(stops, o) / reach), o]).filter(([s]) => s > floor)
      .sort((a, b) => b[0] - a[0]).find(([, o]) => fits(o))?.[1];
    while (stops.length < MAX_STOPS) {
      let o = best(NEAR_KM, 0.2);
      if (!o && total(stops) < DAY_MIN * 0.6) o = best(4, 0.12);
      if (!o) break;
      take(o);
    }
    return stops;
  }

  // A must-see that found no day takes the place of smaller sights in the day closest to it.
  function squeeze(plan, left) {
    for (const o of left.filter(x => x.value >= 0.9 && (x.info?.must || x.value >= 3))) {
      for (const day of [...plan].sort((a, b) => nearest(a, o) - nearest(b, o))) {
        const out = [], weak = day.filter(s => s.value < o.value && !s.info?.must).sort((a, b) => a.value - b.value);
        const now = () => day.filter(s => !out.includes(s));
        while (weak.length && (now().length >= MAX_STOPS || total([...now(), o]) > DAY_MIN)) out.push(weak.shift());
        const rest = now();
        if (!rest.length || rest.length >= MAX_STOPS || total([...rest, o]) > DAY_MIN || out.reduce((a, s) => a + s.value, 0) > o.value * 1.4) continue;
        day.splice(0, day.length, ...rest, o);
        left.splice(left.indexOf(o), 1, ...out);
        fill(day, left);
        break;
      }
    }
  }

  // edits: [{id, how: "swap" | "drop"}] in the order they were made. They change one stop and leave the rest alone.
  // start: "YYYY-MM-DD" or null. -> [{date, stops, km, min, hop}], fewer days if the city runs out of sights.
  function build(all, { days = 2, edits = [], start = null } = {}) {
    const left = [...all], plan = [];
    for (let i = 0; i < days && left.length; i++) {
      const seed = left.shift();
      plan.push(fill([seed], left));
    }
    squeeze(plan, left);
    for (const { id, how } of edits) {
      const day = plan.find(d => d.some(s => s.id === id));
      if (!day) continue;
      day.splice(day.findIndex(s => s.id === id), 1);
      if (how === "swap") replace(day, left);
    }
    const dated = start ? schedule(plan, start) : plan.map(stops => ({ stops, date: null }));
    // A sight that is closed on its day gives its place to another one.
    if (start) for (const d of dated) for (const s of d.stops.filter(x => closedOn(x, d.date))) {
      d.stops.splice(d.stops.indexOf(s), 1);
      replace(d.stops, left.filter(o => !closedOn(o, d.date)), left);
      (d.closed ??= []).push(s);
    }
    return dated.filter(d => d.stops.length).map(d => {
      const stops = route(d.stops), legs = stops.slice(1).map((s, i) => km(stops[i], s));
      return { ...d, stops, km: legs.filter(x => x <= HOP_KM).reduce((a, b) => a + b, 0) * 1.3, min: total(stops), hop: legs.some(x => x > HOP_KM), legs };
    });
  }
  function replace(day, from, left = from) {
    const o = from.map(x => [x.value * (day.length ? Math.exp(-nearest(day, x) / NEAR_KM) : 1), x]).filter(([, x]) => total([...day, x]) <= DAY_MIN * 1.1)
      .reduce((a, b) => (!a || b[0] > a[0] ? b : a), null)?.[1];
    if (o) { day.push(o); left.splice(left.indexOf(o), 1); }
  }

  const dateAt = (start, i) => { const d = new Date(`${start}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + i); return d.toISOString().slice(0, 10); };
  const weekday = date => WEEK[new Date(`${date}T12:00:00Z`).getUTCDay()];
  const closedOn = (s, date) => !!date && !!s.info?.closed && [].concat(s.info.closed).includes(weekday(date));
  // Puts the days on the dates so that as few sights as possible are closed.
  function schedule(plan, start) {
    const cost = o => o.reduce((n, stops, i) => n + stops.filter(s => closedOn(s, dateAt(start, i))).reduce((a, s) => a + s.value, 0), 0);
    const best = orders(plan).map(o => [cost(o), o]).reduce((a, b) => (b[0] < a[0] - 1e-9 ? b : a))[1];
    return best.map((stops, i) => ({ stops, date: dateAt(start, i) }));
  }

  // The fullest street of these kinds near a point: rows of `streets` in data/starts.
  function street(starts, at, kinds, { reach = 0.6, not = [] } = {}) {
    return (starts?.streets || []).filter(s => kinds.includes(s[3]) && !not.includes(s[0]))
      .map(s => ({ name: s[0], lat: s[1], lon: s[2], kind: s[3], count: s[4], among: s[6], d: km(at, { lat: s[1], lon: s[2] }) }))
      .filter(s => s.d <= reach && s.count >= 4).sort((a, b) => b.count * Math.exp(-b.d / 0.35) - a.count * Math.exp(-a.d / 0.35))[0] || null;
  }

  const middle = stops => ({ lat: stops.reduce((s, p) => s + p.lat, 0) / stops.length, lon: stops.reduce((s, p) => s + p.lon, 0) / stops.length });
  function mapUrl(day) {
    const p = day.stops.map(s => `${s.lat.toFixed(5)},${s.lon.toFixed(5)}`);
    if (p.length < 2) return `https://www.google.com/maps/search/?api=1&query=${p[0]}`;
    const q = new URLSearchParams({ api: 1, origin: p[0], destination: p[p.length - 1] });
    if (!day.hop) q.set("travelmode", "walking");
    if (p.length > 2) q.set("waypoints", p.slice(1, -1).join("|"));
    return `https://www.google.com/maps/dir/?${q}`;
  }
  // In a link: x = dropped, r = swapped.
  const encodeEdits = edits => edits.map(e => (e.how === "drop" ? "x" : "r") + e.id).join("|");
  const decodeEdits = text => (text || "").split("|").map(x => /^([xr])(-?\d+\.\d{4},-?\d+\.\d{4})$/.exec(x)).filter(Boolean).slice(0, 40).map(m => ({ how: m[1] === "x" ? "drop" : "swap", id: m[2] }));

  return { pool, build, street, middle, mapUrl, closedOn, weekday, dateAt, encodeEdits, decodeEdits, km, HOP_KM, DAY_MIN, MAX_STOPS };
})();
if (typeof module !== "undefined") module.exports = Plan;
