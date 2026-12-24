// The day walk: the visitor's saved places as one walk, in the panel and on the map. The maths is in walk.js.
// Uses the globals of app.js (S, t, map, ...), which exist by the time anything here is called.
const Day = { open: false, city: null, shared: null, off: [], want: [], turn: {}, first: null, start: null, loop: false, picking: false, seq: 0, layer: null, routes: new Map() };
const LONG_KM = 8;

const dayOpts = () => ({ start: Day.start, loop: Day.loop, first: Day.first, want: Day.want, off: Day.off });
const allStops = () => (Day.shared ? { stops: Day.shared, without: [] } : Walk.stopsFrom(S.saved[S.target] || [], STARTS[S.target]?.sights || [], Day.turn));
// Choices belong to one city and one visit; nothing of them is stored.
function resetDay() { Object.assign(Day, { open: false, city: null, shared: null, off: [], want: [], turn: {}, first: null, start: null, loop: false, picking: false }); }

// Cities with a list of sights (data/starts/), so a new city needs data only.
let sightCities = null;
async function loadSights(key) {
  try { sightCities ??= await getJSON("data/starts/index.json"); } catch (e) { return; }
  if (sightCities.includes(key)) await loadStarts(key);
}

async function updateDayBtn() {
  const key = S.target, btn = $("day-btn");
  if (["next", "plan"].includes(S.mode) || !(S.saved[key] || []).length) { btn.hidden = true; return; }
  await loadSights(key);
  if (key !== S.target || ["next", "plan"].includes(S.mode)) return;
  const n = Walk.stopsFrom(S.saved[key] || [], STARTS[key]?.sights || []).stops.length;
  btn.hidden = !n;
  btn.disabled = n < 2;
  btn.innerHTML = `${ico("route")}<span>${n < 2 ? t("dayMore") : t("dayBtn")(Math.min(n, Walk.maxStops()))}</span>`;
}

function openDay() {
  Day.open = true; Day.city = S.target;
  if (isMobile()) setSheet(false);
  $("panel").scrollTop = 0;
  track(`day/${S.target}`);
  renderDay();
}
function closeDay() {
  resetDay();
  Day.seq++;
  document.body.classList.remove("day-open", "day-picking");
  $("day").hidden = true;
  Day.layer?.remove();
  [matchLayer, pinLayer, startLayer, savedLayer].forEach(l => l.addTo(map));
  setAttribution(false);
  $("panel").scrollTop = 0;
}
function setAttribution(on) {
  const credit = `<a href="https://www.geoapify.com/">Powered by Geoapify</a>`;
  map.attributionControl.removeAttribution(credit);
  if (on) map.attributionControl.addAttribution(credit);
}

const kmText = v => v.toFixed(1).replace(".", S.lang === "hu" ? "," : ".") + " km";
const round5 = m => Math.max(5, Math.round(m / 5) * 5);
function timeText(m) {
  const h = Math.floor(m / 60), r = m % 60, [H, M] = t("dayUnits");
  return [h && `${h} ${H}`, (r || !h) && `${r} ${M}`].filter(Boolean).join(" ");
}

// What the visitor sees of a stop. A stop of a saved area is called after its sight, the area comes below.
function stopView(s) {
  const own = (S.saved[S.target] || []).find(x => x.k === s.key);
  const raw = s.sight ? s.sight[0] : own?.o;
  return { ...s, label: s.sight ? sightLabel(s.sight, S.meta.cities[S.target].cc) : s.n, e: s.sight ? SIGHT[s.sight[5]][0] : own?.e || "pin",
    photo: raw ? photoOf(S.target, raw) : null };
}

function renderDay() {
  const seq = ++Day.seq, opts = dayOpts(), { stops, without } = allStops();
  const chosen = Day.shared ? stops : Walk.order(Walk.choose(stops, opts), opts);
  const extra = stops.filter(s => !chosen.some(c => c.key === s.key)).map(stopView), view = chosen.map(stopView);
  document.body.classList.add("day-open");
  document.body.classList.toggle("day-picking", Day.picking);
  [matchLayer, pinLayer, startLayer, savedLayer, trendLayer].forEach(l => l.remove());
  $("day").hidden = false;
  const pts = Walk.points(chosen, opts), known = Day.routes.get(routeKey(pts));
  drawDay({ view, extra, without, pts, ...(known ? { route: known } : {}) });
  if (!known && CONFIG.routing.key && pts.length > 1) {
    drawDayHead({ view, pts, waiting: true });
    // A short pause: several quick taps make one request.
    setTimeout(async () => {
      if (seq !== Day.seq) return;
      const route = await fetchRoute(pts);
      if (seq !== Day.seq) return;
      if (route) Day.routes.set(routeKey(pts), route);
      drawDayHead({ view, pts, route }); drawDayMap(view, pts, route);
    }, 350);
  }
}
const routeKey = pts => pts.map(p => `${p.lat.toFixed(5)},${p.lon.toFixed(5)}`).join("|");
async function fetchRoute(pts) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 8000);
  try {
    const r = await fetch(Walk.routeUrl(CONFIG.routing.url, CONFIG.routing.key, pts), { signal: stop.signal, referrerPolicy: "strict-origin-when-cross-origin" });
    return r.ok ? Walk.readRoute(await r.json()) : null;
  } catch (e) { return null; } finally { clearTimeout(timer); }
}

function drawDayHead({ view, pts, route, waiting }) {
  const d = route || Walk.estimate(pts), about = t("about5");
  $("day").querySelector(".dsum").innerHTML = view.length < 2 && pts.length < 2 ? t("dayFew")
    : `<span class="dcount">${t("dayStops")(view.length)}</span><span class="dstats">${
      [[(route ? "" : about + " ") + kmText(d.km), "dayKm"], [timeText(round5(d.min)), "dayWalk"], [timeText(Walk.withVisits(d.min, view.length)), "dayTotal"]]
        .map(([v, k]) => `<span><b>${v}</b><small>${t(k)}</small></span>`).join("")}</span>`;
  $("day").querySelector(".dnote").textContent = pts.length < 2 ? "" : waiting ? t("dayWait") : route ? t("dayVisits") : `${t(CONFIG.routing.key ? "dayDown" : "dayEst")} ${t("dayVisits")}`;
  $("day").querySelector(".dcredit").innerHTML = route ? `<a href="https://www.geoapify.com/" target="_blank" rel="noopener">Powered by Geoapify</a>` : "";
  const long = $("day").querySelector(".dlong");
  long.hidden = !(d.km > LONG_KM && view.length > 2 && !Day.shared);
  if (!long.hidden) {
    const far = Walk.farthest(view, dayOpts());
    long.innerHTML = `<span>${t("dayLong")}</span><button data-act="drop" data-k="${far.key}">${t("dayLeave")(esc(far.label))}</button>`;
  }
  setAttribution(!!route);
}

function drawDay({ view, extra, without, pts, route }) {
  const box = $("day"), was = document.activeElement?.closest?.("#day [data-act]")?.dataset, shared = !!Day.shared;
  const act = (name, label, more = "") => `<button data-act="${name}" ${more}>${label}</button>`;
  const tool = (name, word, s, icon = name) => act(name, ico(icon), `data-k="${s.key}" title="${t(word)}" aria-label="${esc(`${t(word)}: ${s.label}`)}"`);
  const shot = view.filter(s => s.photo);
  box.innerHTML = `
    <div class="dtop">${act("close", ico("back") + t("dayBack"))}${act("share", ico("share"), `class="share" title="${t("dayShare")}" aria-label="${t("dayShare")}"`)}</div>
    <h2>${t(shared ? "daySharedTitle" : "dayTitle")}</h2>
    <p class="dsum" aria-live="polite"></p><p class="dlong" hidden></p>
    ${shared ? act("take", `${ico("heart")}${t("dayTake")}`, `class="dmain"`) : `<div class="dopts">
      ${act("loop", ico("loop") + t("dayLoop"), `class="chip" aria-pressed="${Day.loop}"`)}
      ${Day.start ? act("nostart", ico("start") + t("dayOwn") + ico("x"), `class="chip" aria-pressed="true" aria-label="${t("dayNoStart")}"`)
        : act("start", ico("start") + t(Day.picking ? "dayTap" : "dayStart"), `class="chip" aria-pressed="${Day.picking}"`)}</div>`}
    <ol class="dlist">${view.map((s, i) => `<li class="dstop">
      <button class="dgo" data-act="show" data-k="${i}"><span class="thumb"><i aria-hidden="true">${ico(iconOf(s.e))}</i>${s.photo ? `<img src="${esc(photoUrl(s.photo))}" alt="" loading="lazy">` : ""}<em>${i + 1}</em></span>
        <span><b>${esc(s.label)}</b>${s.from ? `<small>${esc(t("dayFrom")(s.from))}</small>` : ""}</span></button>
      ${shared ? "" : `<span class="dacts">${s.more ? tool("other", "dayOther", s) : ""}${i && !Day.start ? tool("first", "dayFirst", s) : ""}${tool("drop", "dayDrop", s, "x")}</span>`}</li>`).join("")}</ol>
    ${view.length ? `<a class="walk" href="${esc(pts.length > 1 ? Walk.googleUrl(pts) : gmaps(pts[0]))}" target="_blank" rel="noopener">${ico("route")}${t("openWalk")}</a>` : ""}
    <p class="dnote"></p>
    ${extra.length ? `<h3>${t("dayExtra")}</h3><div class="dextras">${extra.map(s => act("add", ico("plus") + esc(s.label), `class="chip dextra" data-k="${s.key}"`)).join("")}</div>` : ""}
    ${without.length ? `<p class="dwithout">${t("dayWithout")(esc(without.join(", ")))}</p>` : ""}
    <small class="credits">${shot.length ? `${t("photos")}: ${shot.map(s => creditOf(s.photo)).join("; ")}. ` : ""}<span class="dcredit"></span></small>`;
  box.querySelectorAll(".walk").forEach(a => a.onclick = () => track(`day-map/${S.target}`));
  box.onclick = e => { const b = e.target.closest("[data-act]"); if (b) dayAct(b.dataset.act, b.dataset.k, view); };
  drawDayHead({ view, pts, route });
  drawDayMap(view, pts, route);
  // The list was rebuilt: keep the keyboard where it was.
  if (was) ([...box.querySelectorAll(`[data-act="${was.act}"]`)].find(b => b.dataset.k === was.k) || box.querySelector("[data-act=close]")).focus({ preventScroll: true });
}

function dayAct(name, k, view) {
  const without = (list, x) => list.filter(y => y !== x);
  if (name === "close") { closeDay(); updateDayBtn(); run(); return; }
  if (name === "share") { shareUrl(dayUrl(view)); track(`day-share/${S.target}`); return; }
  if (name === "show") { const s = view[+k]; if (isMobile()) setSheet(false); map.flyTo(visibleCenter(s.lat, s.lon, 16), 16, { duration: 0.6 }); return; }
  if (name === "take") {
    const list = S.saved[S.target] = S.saved[S.target] || [], shared = Day.shared;
    for (const s of shared) if (!list.some(x => x.k === s.key)) list.push({ k: s.key, n: s.n, lat: s.lat, lon: s.lon, p: 1 });
    Object.assign(Day, { shared: null, want: shared.map(s => s.key) });
    storeSaved(); renderSaved(); writeHash(); toast(t("savedToast"));
  }
  if (name === "loop") Day.loop = !Day.loop;
  if (name === "start") { Day.picking = !Day.picking; if (Day.picking) { if (isMobile()) setSheet(false); toast(t("dayTapToast"), 3000); } }
  if (name === "nostart") Day.start = null;
  if (name === "first") Day.first = k;
  if (name === "other") Day.turn[k] = (Day.turn[k] || 0) + 1;
  if (name === "drop") { Day.off.push(k); Day.want = without(Day.want, k); if (Day.first === k) Day.first = null; }
  if (name === "add") { Day.off = without(Day.off, k); Day.want = [...without(Day.want, k), k]; }
  renderDay();
}
// The visitor's own start stays out of the link: it may show where they are staying.
const dayUrl = view => `${location.href.split("#")[0]}#${new URLSearchParams({ h: S.home, t: S.target, m: "spot", walk: Walk.encode(view.map(s => ({ ...s, n: s.label }))), ...(Day.loop ? { loop: 1 } : {}) })}`;

function drawDayMap(view, pts, route) {
  const g = (Day.layer ??= L.layerGroup()); g.addTo(map).clearLayers();
  const line = (p, o) => L.polyline(p, { renderer: walkRenderer, lineCap: "round", lineJoin: "round", interactive: false, ...o }).addTo(g);
  if (route) { line(route.lines, { color: "#fff", weight: 8 }); line(route.lines, { color: TRIP_C, weight: 4 }); }
  else if (pts.length > 1) line(pts.map(p => [p.lat, p.lon]), { color: TRIP_C, weight: 3, opacity: .8, dashArray: "1 9" });
  const mid = view.reduce((s, p) => s + p.lon, 0) / view.length;
  view.forEach((s, i) => L.marker([s.lat, s.lon], { icon: stopIcon(s, i, s.lon < mid), title: `${i + 1}. ${s.label}`, zIndexOffset: 400, riseOnHover: true })
    .on("click", () => dayAct("show", i, view)).addTo(g));
  if (Day.start) L.marker([Day.start.lat, Day.start.lon], { icon: L.divIcon({ className: "home-pin" }), title: t("dayOwn"), draggable: true, zIndexOffset: 500 })
    .on("dragend", e => { const p = e.target.getLatLng(); Day.start = { lat: p.lat, lon: p.lng }; renderDay(); }).addTo(g);
  const all = [...pts.map(p => [p.lat, p.lon]), ...(route ? route.lines.flat() : [])];
  if (all.length) map.flyToBounds(L.latLngBounds(all).pad(0.04), { duration: 0.6, ...fitPad(nameRoom()), maxZoom: 16 });
}
function dayMapClick(e) {
  if (!Day.picking) return;
  Object.assign(Day, { picking: false, start: { lat: e.latlng.lat, lon: e.latlng.lng } });
  renderDay();
}
