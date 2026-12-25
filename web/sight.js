// The card of a sight: a tap on it on the map opens a small card with its pictures and a sentence or two.
// On a wide screen it hangs over the place, on a phone it slides up from the bottom. Uses the globals of app.js.
const SIGHT_T = {
  en: { sightMore: "More pictures", sightMaps: "Google Maps", sightDay: n => `In your plan: day ${n}`, sightPic: (i, n) => `Picture ${i} of ${n}` },
  hu: { sightMore: "További képek", sightMaps: "Google Térkép", sightDay: n => `A tervedben: ${n}. nap`, sightPic: (i, n) => `${i}. kép a ${n} közül` },
};
const Sight = { pop: null, seq: 0, back: null };
const TAP_FROM = 14;   // from this zoom a tap on the map itself finds the sight under it
const TAP_PX = 24;

// ---------- what we know about a place ----------
const NOTES = {};      // city -> { name in data/starts: [English, Hungarian] }, from Wikidata (pipeline/notes.py)
const loadNotes = async key => { NOTES[key] ??= await getJSON(`data/notes/${key}.json`, 1).catch(() => ({})); };
const noteOf = (key, name) => NOTES[key]?.[name]?.[S.lang === "hu" ? 1 : 0] || "";
const closest = (list, at, o, km) => list.map(x => [kmBetween(at(x), o), x]).filter(([d]) => d <= km).sort((a, b) => a[0] - b[0])[0]?.[1];
const STREET_ART = { bar: "bar", coffee: "cafe", food: "food", bag: "shop", art: "alt" };
// The two lists may put the middle of one big place at different points, so the name counts too.
const sameSight = (key, row) => {
  const names = row.slice(0, 3).filter(Boolean).map(n => n.toLowerCase());
  return closest((GUIDE[key]?.sights || []).filter(s => Object.values(s.name).some(n => names.includes(n.toLowerCase()))), s => s, { lat: row[3], lon: row[4] }, 1.5);
};
// o: { lat, lon, label?, why?, info?, photo? }, from a stop, a drawing or a tap.
function sightFacts(key, o) {
  const street = !!STREET_ART[o.e];  // a street full of cafés may run right past a sight
  const row = street ? null : closest(STARTS[key]?.sights || [], s => ({ lat: s[3], lon: s[4] }), o, 0.03);
  const info = street ? null : o.info || closest(GUIDE[key]?.sights || [], s => s, o, 0.03) || (row && sameSight(key, row));
  const kind = info?.kind || row?.[5], L = S.lang === "hu" ? 2 : 1, note = row && noteOf(key, row[0]);
  const first = (info && photoOf(key, `#${info.id}`)) || (row && photoOf(key, row[0])) || o.photo;
  return {
    lat: o.lat, lon: o.lon, info, art: kind || STREET_ART[o.e],
    label: o.label || (info ? info.name[S.lang] || info.name.local : sightLabel(row, S.meta.cities[key].cc)),
    text: info ? inLang(info.short) : note || upper(o.why || (SIGHT[kind] ? SIGHT[kind][L] : "")),
    photos: [first, ...((info && PHOTOS[key]?.more?.[`#${info.id}`]) || [])].filter(Boolean),
  };
}
// The sight under a tap on the map: its drawing, or the known sight closest to the finger.
function sightAt(key, latlng) {
  const z = map.getZoom(), q = map.project(latlng, z), drawn = S.mode !== "plan" && placeAt(latlng);
  if (drawn) return SIGHT[drawn.art] && drawn.name ? { lat: drawn.lat, lon: drawn.lon } : null;
  if (z < TAP_FROM) return null;
  return [...(GUIDE[key]?.sights || []), ...(STARTS[key]?.sights || []).map(s => ({ lat: s[3], lon: s[4] }))]
    .map(s => [q.distanceTo(map.project([s.lat, s.lon], z)), s]).filter(([d]) => d <= TAP_PX).sort((a, b) => a[0] - b[0])
    .map(([, s]) => ({ lat: s.lat, lon: s.lon }))[0] || null;
}

// ---------- the card ----------
function sightHtml(x) {
  const n = x.photos.length, art = PLACE_ART[x.art], i = x.info, warn = i && alertOf({ info: i });
  const facts = !i ? "" : [t("planMin")(i.min), i.price && t({ free: "planFree", paid: "planPaid", part: "planPart" }[i.price]), i.closed && t("planClosed")(t("week")[i.closed])].filter(Boolean).join(" · ");
  const day = P.city === S.target && S.mode === "plan" ? P.plan.findIndex(d => d.stops.some(s => kmBetween(s, x) < 0.03)) : -1;
  return `<div class="sshots${n ? "" : " none"}">${n
    ? `<div class="srail" tabindex="${n > 1 ? 0 : -1}">${x.photos.map((ph, j) => `<img src="${esc(photoUrl(ph))}" alt="${esc(x.label)}${n > 1 ? `, ${esc(t("sightPic")(j + 1, n))}` : ""}">`).join("")}</div>`
    : art ? `<svg viewBox="-8 -56 ${art[0] + 16} 64" aria-hidden="true"><g transform="scale(1 -1)">${art[1].replace(/\{(\w+)\}/g, (_, c) => MAP_PAL[c])}</g></svg>` : ico("camera")}
    ${n > 1 ? `<button class="snext" aria-label="${t("sightMore")}" title="${t("sightMore")}">${ico("next")}</button><span class="sdots" aria-hidden="true">${x.photos.map((_, j) => `<i${j ? "" : ` class="on"`}></i>`).join("")}</span>` : ""}
    <button class="sclose" aria-label="${t("close")}" title="${t("close")}">${ico("x")}</button></div>
    <div class="sbody"><h4>${esc(x.label)}</h4>${i?.must ? `<span class="pmust">${t("planMust")}</span>` : ""}
      ${x.text ? `<p>${esc(x.text)}</p>` : ""}${facts ? `<small class="sfacts">${esc(facts)}</small>` : ""}
      ${["required", "advised"].includes(i?.booking) ? `<small class="pbook">${ico("ticket")}${t(i.booking === "required" ? "planBookReq" : "planBookAdv")}</small>` : ""}
      ${warn ? `<p class="palert">${ico("info")}<span>${esc(warn)}</span></p>` : ""}
      ${day >= 0 && day !== P.day ? `<button class="sday">${t("sightDay")(day + 1)}${ico("next")}</button>` : ""}
      <div class="sacts"><button class="ssave" aria-pressed="${isSaved(x)}">${ico("heart")}<span>${t(isSaved(x) ? "saved" : "save")}</span></button>
        <a href="${gmaps(x)}" target="_blank" rel="noopener">${ico("go")}${t("sightMaps")}</a></div>
      ${n ? `<small class="credits">${t(n > 1 ? "photos" : "photo")}: ${x.photos.map(creditOf).join("; ")}</small>` : ""}</div>`;
}
function sightNode(x) {
  const box = document.createElement("div"), key = S.target, $1 = q => box.querySelector(q);
  box.className = "sight";
  box.setAttribute("role", "dialog"); box.setAttribute("aria-label", x.label); box.tabIndex = -1;
  box.innerHTML = sightHtml(x);
  $1(".sclose").onclick = closeSight;
  $1(".ssave").onclick = () => {
    toggleSave(x, x.label, { p: 1, e: SIGHT[x.art]?.[0] || "camera" });
    const on = isSaved(x);
    $1(".ssave").setAttribute("aria-pressed", on); $1(".ssave span").textContent = t(on ? "saved" : "save");
    $("results").querySelectorAll(".keep").forEach(b => { const s = S.notes?.[+b.closest("li").dataset.i]?.starts[+b.dataset.s]; if (s) b.setAttribute("aria-pressed", isSaved(s)); });
    if (on) { toast(t("savedToast")); track(`save-stop/${key}`); }
  };
  if ($1(".sday")) $1(".sday").onclick = () => { const d = P.plan.findIndex(d => d.stops.some(s => kmBetween(s, x) < 0.03)); closeSight(); planAct("day", d); };
  const rail = $1(".srail"), dots = [...box.querySelectorAll(".sdots i")];
  if (dots.length) {
    const at = () => Math.round(rail.scrollLeft / rail.clientWidth);
    rail.onscroll = () => dots.forEach((d, j) => d.classList.toggle("on", j === at()));
    $1(".snext").onclick = () => rail.scrollTo({ left: (at() + 1) % dots.length * rail.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  // A picture that does not load leaves its place to the others, and its credit does no harm.
  box.querySelectorAll(".srail img").forEach(m => m.addEventListener("error", () => { if (box.querySelectorAll(".srail img").length < 2) $1(".sshots").classList.add("none"); }));
  return box;
}
async function openSight(o) {
  const key = S.target, seq = ++Sight.seq;
  await Promise.all([loadStarts(key), loadGuide(key), loadNotes(key)]);
  if (seq !== Sight.seq || key !== S.target) return;
  const x = sightFacts(key, o), from = document.activeElement;
  closeSight();
  hideTip();
  const box = sightNode(x);
  if (isMobile()) {
    document.body.append(box);
    box.classList.add("sheet");
    // The place stays in sight above the card.
    const p = map.latLngToContainerPoint([x.lat, x.lon]);
    map.panBy([p.x - innerWidth / 2, p.y - Math.max(120, (innerHeight - box.offsetHeight) / 2 + 30)], { duration: 0.35 });
  } else {
    Sight.pop = L.popup({ className: "sight-pop", minWidth: 300, maxWidth: 300, closeButton: false, offset: [0, -20],
      autoPanPaddingTopLeft: [panelWidth() + 20, 76], autoPanPaddingBottomRight: [70, 24] }).setLatLng([x.lat, x.lon]).setContent(box).openOn(map);
  }
  Sight.back = from && from !== document.body ? from : null;
  box.focus({ preventScroll: true });
  track(`sight/${key}`);
}
function closeSight() {
  const had = document.querySelector(".sight")?.contains(document.activeElement);
  document.querySelector(".sight.sheet")?.remove();
  Sight.pop?.remove(); Sight.pop = null;
  if (had && Sight.back?.isConnected) Sight.back.focus({ preventScroll: true });
}
// Fly there first (from the list in the panel), then open the card.
function showSight(o) {
  if (isMobile()) setSheet(false);
  closeSight();
  const seq = ++Sight.seq;
  map.once("moveend", () => { if (seq === Sight.seq) openSight(o); });
  map.flyTo(visibleCenter(o.lat, o.lon, 16), 16, { duration: 0.6 });
}
function sightTap(e) {
  if (S.mode === "next" || Day.picking || e.originalEvent.target.closest?.(".leaflet-marker-icon, .leaflet-popup, .leaflet-control")) return;
  const hit = sightAt(S.target, e.latlng);
  if (hit) openSight(hit); else closeSight();
}
addEventListener("keydown", e => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) closeSight(); });
