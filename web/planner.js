// The trip plan in the panel and on the map: how many days, what you like, and a day-by-day answer. The maths is in plan.js.
// Uses the globals of app.js (S, t, map, ...), which exist by the time anything here is called.
const PLAN_T = {
  en: {
    modePlan: "Plan", planTitle: (n, c) => `${n} ${n === 1 ? "day" : "days"} in ${c}`, planDays: "How many days?", planLikes: "What do you like most?", planWhen: "When do you arrive?", planWhenWhy: "With a date we keep closed sights off your days.",
    planEdit: "Change", planDone: "Done", planDay: n => `Day ${n}`, planN: n => `${n} ${n === 1 ? "day" : "days"}`, planFrom: d => `from ${d}`, planAll: "a bit of everything",
    planTime: "with visits", planWalk: "on foot", planHop: "One leg is too long to walk: take public transport.", planMap: "Open this day in Google Maps", planPrint: "Print or save as PDF", planShare: "Share this plan",
    planShow: "Show on the map", planSwap: "Swap for another sight", planDrop: "Leave out", planUndo: "Undo my changes", planMore: "Good to know", planLunch: "Food on the way", planEvening: "In the evening", planPlaces: (n, w) => `${n} ${w} within about 400 m`,
    planMin: m => `about ${m} min`, planFree: "free", planPaid: "ticket needed", planPart: "partly free", planMust: "Must-see", planClosed: d => `closed on ${d}`, planBookReq: "Book ahead", planBookAdv: "Better to book",
    planBook: "Sort these out before you go", planBookWhy: "Tickets or time slots can run out.", planOfficial: "Official site", planGone: l => `Closed that day, so we left it out: ${l}.`, planChecked: d => `Checked: ${d}`, planSource: "source",
    planStay: "Where to stay", planStayWhy: (n, km) => `${n} is central for this plan: the middle of your days is about ${km} away on average, and it has many places to stay.`, planStayGo: "See stays here", planTours: "Guided tours",
    planTwin: "Your kind of place", planTwinWhy: (h, n, c) => `If you like ${h} at home, ${n} is the area in ${c} most like it.`, planTwinGo: "See why, or pick another place", planPrep: "Practical tips",
    planFew: "We know fewer sights here than your days could hold. Think of a day trip, or a slower pace.", planNone: "We don't have enough sights here for a plan yet.", planOsm: "The sights come from OpenStreetMap, ranked by how widely they are known. Visit times are estimates; check opening hours before you go.",
    planHand: "Sights with a description were checked by hand against their sources. Visit times are estimates; check opening hours before you go.", planAdvice: "Check your government's travel advice before planning this trip.",
    likes: { history: "History", culture: "Museums", green: "Parks", market: "Markets", night: "Nightlife" }, kinds: { culture: "arts and culture", history: "historic sight", sight: "sight", market: "market", green: "green space", saved: "from your saved places" },
    week: { mon: "Mondays", tue: "Tuesdays", wed: "Wednesdays", thu: "Thursdays", fri: "Fridays", sat: "Saturdays", sun: "Sundays" },
    startTitle: "Your city break, planned in a minute", startText: "Tell us where you're going. You get a plan for each day, on a map, with what to book ahead.", startTo: "Where are you going?", startHome: "Where do you live?", startGo: "Make my plan", startNote: "Free, no sign-up.",
  },
  hu: {
    modePlan: "Útiterv", planTitle: (n, c) => `${n} nap ${inessive(c)}`, planDays: "Hány napra mész?", planLikes: "Mi érdekel a legjobban?", planWhen: "Mikor érkezel?", planWhenWhy: "Dátummal úgy osztjuk be a napokat, hogy ne menj zárt ajtókhoz.",
    planEdit: "Módosítom", planDone: "Kész", planDay: n => `${n}. nap`, planN: n => `${n} nap`, planFrom: d => `érkezés: ${d}`, planAll: "mindenből egy kicsi",
    planTime: "nézelődéssel", planWalk: "gyalog", planHop: "Az egyik szakasz gyalog túl hosszú, oda tömegközlekedéssel menj.", planMap: "A nap megnyitása a Google Térképen", planPrint: "Nyomtatás vagy mentés PDF-be", planShare: "Terv megosztása",
    planShow: "Mutasd a térképen", planSwap: "Cseréld másik látnivalóra", planDrop: "Kihagyom", planUndo: "Módosításaim visszavonása", planMore: "Jó tudni", planLunch: "Étkezés útközben", planEvening: "Estére", planPlaces: (n, w) => `${n} ${w} nagyjából 400 méteren`,
    planMin: m => `kb. ${m} perc`, planFree: "ingyenes", planPaid: "jegyes", planPart: "részben ingyenes", planMust: "Ezt ne hagyd ki", planClosed: d => `${d} zárva`, planBookReq: "Foglald le előre", planBookAdv: "Érdemes foglalni",
    planBook: "Ezeket intézd el indulás előtt", planBookWhy: "A jegyek és az időpontok elfogyhatnak.", planOfficial: "Hivatalos oldal", planGone: l => `Aznap zárva van, ezért kihagytuk: ${l}.`, planChecked: d => `Ellenőrizve: ${d}`, planSource: "forrás",
    planStay: "Itt érdemes megszállni", planStayWhy: (n, km) => `${n} jó kiindulópont ehhez a tervhez: a napjaid közepe átlagosan kb. ${km} távolságra van, és sok a szállás.`, planStayGo: "Szállások itt", planTours: "Vezetett programok",
    planTwin: "A te környéked", planTwinWhy: (h, n, c) => `Kiindulás: ${h}. ${upper(inessive(c))} ${n} hasonlít rá a legjobban.`, planTwinGo: "Megnézem, vagy másik helyet választok", planPrep: "Gyakorlati tudnivalók",
    planFew: "Itt kevesebb látnivalót ismerünk, mint amennyi a napjaidba férne. Jól jöhet egy kirándulás vagy a lassabb tempó.", planNone: "Ehhez a városhoz még nincs elég látnivalónk egy tervhez.", planOsm: "A látnivalók az OpenStreetMapből jönnek, ismertség szerint rangsorolva. A látogatási idő becslés, a nyitvatartást indulás előtt nézd meg.",
    planHand: "A leírással ellátott látnivalókat kézzel, források alapján ellenőriztük. A látogatási idő becslés, a nyitvatartást indulás előtt nézd meg.", planAdvice: "Mielőtt ide tervezel, nézd meg a külügyminisztérium utazási tanácsát.",
    likes: { history: "Történelem", culture: "Múzeumok", green: "Parkok", market: "Piacok", night: "Esti élet" }, kinds: { culture: "kulturális hely", history: "történelmi hely", sight: "látnivaló", market: "piac", green: "zöldterület", saved: "a mentett helyeid közül" },
    week: { mon: "hétfőn", tue: "kedden", wed: "szerdán", thu: "csütörtökön", fri: "pénteken", sat: "szombaton", sun: "vasárnap" },
    startTitle: "Városnézés, percek alatt megtervezve", startText: "Mondd meg, hova mész. Minden napra kapsz egy tervet térképpel, és azt is megírjuk, mit foglalj le előre.", startTo: "Hova utazol?", startHome: "Hol laksz?", startGo: "Kérem a tervet", startNote: "Ingyenes, regisztráció nélkül.",
  },
};
const LIKES = { history: "history", culture: "culture", green: "tree", market: "basket", night: "bar" };
const MAX_DAYS = 5;
const ADVICE = ["kyiv", "lviv"];  // cities many governments advise against; we say so instead of leaving them out
const P = { days: 2, likes: new Set(), date: null, edits: [], day: 0, editing: false, plan: [], seq: 0, routes: new Map(), layer: null, city: null };

// ---------- data ----------
const GUIDE = {};
let guideCities = null;
async function loadGuide(key) {
  try {
    guideCities ??= await getJSON("data/guide/index.json");
    if (guideCities.includes(key)) GUIDE[key] ??= await getJSON(`data/guide/${key}.json`);
  } catch (e) {}  // the plan still works from the OpenStreetMap list
}

// ---------- words ----------
const inLang = o => o?.[S.lang] || o?.en || "";
function stopName(s) {
  if (s.info) return s.name[S.lang] || s.name.local;
  return upper((s.name[S.lang] || "").replace(/^(az?|the) /i, "") || latin(s.name.local, S.meta.cities[S.target].cc));
}
const dayDate = (d, long) => new Intl.DateTimeFormat(S.lang, { weekday: long ? "long" : "short", month: long ? "long" : "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const alertOf = s => (s.info?.alert && (!s.info.alert.until || s.info.alert.until >= (P.date || today())) ? inLang(s.info.alert) : "");
const outLink = (url, text, cls = "") => (/^https:\/\//.test(url || "") ? `<a ${cls ? `class="${cls}" ` : ""}href="${esc(url)}" target="_blank" rel="noopener">${text}</a>` : "");

// ---------- the settings ----------
function renderPlanForm() {
  const likes = [...P.likes].map(k => t("likes")[k].toLowerCase()).join(", ") || t("planAll");
  $("plan-sum").textContent = [t("planN")(P.days), likes, P.date && t("planFrom")(dayDate(P.date))].filter(Boolean).join(" · ");
  $("plan-edit").setAttribute("aria-expanded", P.editing);
  $("plan-edit").querySelector("b").textContent = t(P.editing ? "planDone" : "planEdit");
  $("plan-form").hidden = !P.editing;
  drawDayChips($("plan-days"), changePlan);
  drawLikeChips($("plan-likes"), changePlan);
  $("plan-date").min = today();
  $("plan-date").value = P.date || "";
}
function drawDayChips(box, done) {
  box.innerHTML = [...Array(MAX_DAYS)].map((_, i) => `<button type="button" class="chip" data-n="${i + 1}" aria-pressed="${P.days === i + 1}">${i + 1}</button>`).join("");
  box.querySelectorAll("button").forEach(b => b.onclick = () => { P.days = +b.dataset.n; done(); });
}
function drawLikeChips(box, done) {
  box.innerHTML = Object.entries(LIKES).map(([k, i]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${P.likes.has(k)}">${ico(i)}${t("likes")[k]}</button>`).join("");
  box.querySelectorAll("button").forEach(b => b.onclick = () => { P.likes.has(b.dataset.k) ? P.likes.delete(b.dataset.k) : P.likes.add(b.dataset.k); done(); });
}
// A new question gets a fresh plan: earlier swaps belonged to the old one.
function changePlan() {
  const at = document.activeElement?.closest?.("#plan-form button")?.dataset;
  Object.assign(P, { edits: [], day: 0 });
  storePlan(); renderPlanForm(); runPlan();
  if (at) $("plan-form").querySelector(at.n ? `[data-n="${at.n}"]` : `[data-k="${at.k}"]`)?.focus();
}
const storePlan = () => { try { localStorage.setItem("cm-plan", JSON.stringify({ days: P.days, likes: [...P.likes], date: P.date })); } catch (e) {} };
function setPlan({ days, likes, date }) {
  if (days >= 1 && days <= MAX_DAYS) P.days = Math.round(days);
  if (Array.isArray(likes)) P.likes = new Set(likes.filter(k => LIKES[k]));
  if (date && /^\d{4}-\d\d-\d\d$/.test(date) && !isNaN(new Date(date)) && date >= today()) P.date = date;
}
function wirePlan() {
  $("plan-edit").onclick = () => { P.editing = !P.editing; if (P.editing && isMobile()) setSheet(true); renderPlanForm(); };
  $("plan-date").onchange = e => { const v = e.target.value; P.date = v && v >= today() ? v : null; changePlan(); };
}

// ---------- the answer ----------
async function runPlan() {
  const seq = ++runSeq, key = S.target;
  const [home, target] = await Promise.all([loadCity(S.home), loadCity(key), loadStarts(key), loadGuide(key), loadNotes(key)]);
  if (seq !== runSeq) return;
  if (P.city !== key) Object.assign(P, { city: key, day: 0 });
  if (!S.spot) S.spot = { ...S.meta.spots[S.home][0] };
  const likes = [...P.likes].filter(k => k !== "night");
  const all = Plan.pool(GUIDE[key], STARTS[key], { likes, saved: S.saved[key] || [] });
  P.plan = Plan.build(all, { days: P.days, edits: P.edits, start: P.date });
  P.day = Math.min(P.day, Math.max(0, P.plan.length - 1));
  for (const d of P.plan) {
    const mid = d.stops[Math.floor((d.stops.length - 1) / 2)], end = d.stops[d.stops.length - 1];
    d.lunch = Plan.street(STARTS[key], mid, ["food"]);
    d.evening = Plan.street(STARTS[key], end, P.likes.has("night") ? ["bar"] : ["food", "bar"], { reach: 1, not: d.lunch ? [d.lunch.name] : [] });
  }
  P.stay = P.plan.length ? stayArea(target, P.plan) : null;
  P.twin = twinOf(home, target);
  drawPlan();
  trackOnce(`plan/${key}/${P.days}`);
}
// A quarter with many hotels, as close to all the days as possible.
function stayArea(city, plan) {
  const mids = plan.map(d => Plan.middle(d.stops)), far = c => mids.reduce((s, m) => s + kmBetween(c, m), 0) / mids.length;
  const best = city.cells.filter(c => c.p >= 0 && c.f.hotel >= 0.6 && c.f.club < 0.9).map(c => [far(c) - 0.8 * c.f.hotel, c]).sort((a, b) => a[0] - b[0])[0]?.[1];
  return best ? { c: best, km: far(best) } : null;
}
function twinOf(home, target) {
  const h = cellAt(home, S.spot.lat, S.spot.lon);
  S.spot.name = S.spot.name || placeName(home, h);
  let best = null, bd = Infinity;
  for (const c of target.cells) { const d = dist(h.v, c.v, target.w); if (d < bd) { bd = d; best = c; } }
  return { c: best, pct: matchPct(bd) };
}

function drawPlan() {
  const box = $("plan"), key = S.target, city = S.cities[key], many = P.plan.length > 1;
  if (!P.plan.length) { box.innerHTML = `<p class="pnote">${t("planNone")}</p>`; Day.layer?.remove(); P.layer?.clearLayers(); return; }
  const stops = P.plan.flatMap(d => d.stops), book = stops.filter(s => ["required", "advised"].includes(s.info?.booking));
  const guide = GUIDE[key]?.guide || [], stayName = P.stay && placeName(city, P.stay.c), twinName = P.twin.c && placeName(city, P.twin.c);
  const stayUrl = P.stay && partnerUrl("stays", `${stayName}, ${S.meta.cities[key].name}`) + (P.date ? CONFIG.partners.stays.dates.replace("{in}", P.date).replace("{out}", Plan.dateAt(P.date, P.days)) : "");
  const ad = kind => (CONFIG.partners[kind].paid ? ` <small>(${t("ad")})</small>` : "");
  box.innerHTML = `
    <div class="phead"><h2>${t("planTitle")(P.days, keyLabel(key))}</h2>
      <button class="share" data-act="print" title="${t("planPrint")}" aria-label="${t("planPrint")}">${ico("print")}</button>
      <button class="share" data-act="share" title="${t("planShare")}" aria-label="${t("planShare")}">${ico("share")}</button></div>
    ${ADVICE.includes(key) ? `<p class="palert">${ico("info")}<span>${t("planAdvice")}</span></p>` : ""}
    ${many ? `<div class="ptabs" role="group">${P.plan.map((d, i) => `<button data-act="day" data-k="${i}" aria-pressed="${i === P.day}"><b>${t("planDay")(i + 1)}</b>${d.date ? `<small>${dayDate(d.date)}</small>` : ""}</button>`).join("")}</div>` : ""}
    ${P.plan.map(dayHtml).join("")}
    ${P.edits.length ? `<button class="more" data-act="undo">${t("planUndo")}</button>` : ""}
    ${P.plan.length < P.days ? `<p class="pnote">${t("planFew")}</p>` : ""}
    ${book.length ? `<section class="pcard"><h3>${ico("ticket")}${t("planBook")}</h3><p>${t("planBookWhy")}</p><ul>${book.map(s =>
      `<li><span><b>${esc(stopName(s))}</b><small>${t(s.info.booking === "required" ? "planBookReq" : "planBookAdv")}</small></span>${outLink(s.info.official, t("planOfficial"))}</li>`).join("")}</ul></section>` : ""}
    ${stayName ? `<section class="pcard"><h3>${ico("bed")}${t("planStay")}</h3><p>${esc(t("planStayWhy")(stayName, kmText(P.stay.km)))}</p>
      <div class="pacts"><a class="pmain" data-ev="stays" href="${esc(stayUrl)}" target="_blank" rel="${partnerRel("stays")}">${t("planStayGo")}${ad("stays")}</a>
      <a data-ev="tours" href="${esc(partnerUrl("tours", S.meta.cities[key].name))}" target="_blank" rel="${partnerRel("tours")}">${t("planTours")}${ad("tours")}</a></div></section>` : ""}
    ${twinName ? `<section class="pcard ptwin"><h3>${ico("heart")}${t("planTwin")}</h3><p>${esc(t("planTwinWhy")(S.spot.name, twinName, keyLabel(key)))}</p>
      <div class="pacts"><button data-act="twin">${t("planTwinGo")}</button></div></section>` : ""}
    ${guide.length ? `<section class="pcard"><h3>${ico("info")}${t("planPrep")}</h3>${guide.map(g => `<details><summary>${esc(inLang(g.title))}</summary><ul class="ptips">${g.items.map(i =>
      `<li>${esc(inLang(i))} ${outLink(i.source, `(${t("planSource")})`)}</li>`).join("")}</ul></details>`).join("")}</section>` : ""}
    <p class="pnote">${t(GUIDE[key] ? "planHand" : "planOsm")}</p>`;
  box.onclick = e => { const b = e.target.closest("[data-act]"); if (b) planAct(b.dataset.act, b.dataset.k); };
  box.querySelectorAll("a[data-ev]").forEach(a => a.addEventListener("click", () => track(`${a.dataset.ev}/${key}`)));
  drawPlanMap();
}
const stopPhoto = s => photoOf(S.target, s.info ? `#${s.info.id}` : s.name.local);
// The day in pictures: the sight to see first in large, up to two more beside it.
function shotsHtml(d) {
  const all = d.stops.map((s, j) => ({ s, j, ph: stopPhoto(s) })).filter(x => x.ph), first = all.find(x => x.s.info?.must) || all[0];
  if (!first) return "";
  return `<div class="pshots n${Math.min(3, all.length)}">${[first, ...all.filter(x => x !== first).sort((a, b) => !!b.s.info?.must - !!a.s.info?.must).slice(0, 2)].map(({ s, j, ph }) =>
    `<button data-act="photo" data-k="${s.id}" aria-label="${esc(t("enlarge")(stopName(s)))}"><img src="${esc(photoUrl(ph))}" alt="" loading="lazy"><b>${j + 1}. ${esc(stopName(s))}</b></button>`).join("")}</div>`;
}
function dayHtml(d, i) {
  const key = S.target, meal = (m, word) => {
    if (!m) return "";
    const L = S.lang === "hu" ? 2 : 1, cc = S.meta.cities[key].cc;
    return `<li class="pmeal"><span class="thumb">${ico(m.kind === "bar" ? "bar" : "food")}</span><span><small>${t(word)}</small><a href="${gmaps(m)}" target="_blank" rel="noopener">${esc(latin(m.name, cc))}</a><small>${t("planPlaces")(m.count, COUNTED[m.kind][L])}</small></span></li>`;
  };
  const shots = d.stops.map(stopPhoto).filter(Boolean);
  const mid = Math.floor((d.stops.length - 1) / 2);
  return `<article class="pday${i === P.day ? " on" : ""}">
    <h3 class="pdate">${t("planDay")(i + 1)}${d.date ? `, ${dayDate(d.date, true)}` : ""}</h3>
    ${shotsHtml(d)}
    <p class="pstat"><span>${t("about5")} <b>${timeText(Math.max(30, Math.round(d.min / 30) * 30))}</b> ${t("planTime")}</span>${d.km ? `<span><b>${kmText(d.km)}</b> ${t("planWalk")}</span>` : ""}</p>
    <ol class="plist">${d.stops.map((s, j) => stopHtml(s, j) + (j === mid ? meal(d.lunch, "planLunch") : "")).join("")}${meal(d.evening, "planEvening")}</ol>
    ${d.hop ? `<p class="pnote">${t("planHop")}</p>` : ""}
    ${d.closed ? `<p class="pnote">${esc(t("planGone")(d.closed.map(stopName).join(", ")))}</p>` : ""}
    <a class="pgo" href="${esc(Plan.mapUrl(d))}" target="_blank" rel="noopener">${ico("route")}${t("planMap")}</a>
    ${shots.length ? `<small class="credits">${t("photos")}: ${shots.map(creditOf).join("; ")}</small>` : ""}
  </article>`;
}
function stopHtml(s, j) {
  const x = s.info, ph = stopPhoto(s), name = stopName(s), warn = alertOf(s), home = inLang(x?.home?.[S.home]);
  const facts = [t("planMin")(s.min), x?.price && t({ free: "planFree", paid: "planPaid", part: "planPart" }[x.price]), x?.closed && t("planClosed")(t("week")[x.closed])].filter(Boolean).join(" · ");
  const more = x ? [inLang(x.more), inLang(x.fact), inLang(x.tip), home].filter(Boolean) : [];
  return `<li class="pstop"><button class="thumb" data-act="${ph ? "photo" : "show"}" data-k="${s.id}" aria-label="${j + 1}. ${esc(ph ? t("enlarge")(name) : name)}">${ico(PLAN_ICON[s.kind])}${ph ? `<img src="${esc(photoUrl(ph))}" alt="" loading="lazy">` : ""}<em>${j + 1}</em></button>
    <div><span class="phd"><button class="pname" data-act="show" data-k="${s.id}" title="${t("planShow")}">${esc(name)}</button>${x?.must ? `<span class="pmust">${t("planMust")}</span>` : ""}</span>
      <p>${x ? esc(inLang(x.short)) : esc(noteOf(S.target, s.name.local) || t("kinds")[s.kind])}</p><small>${facts}</small>
      ${["required", "advised"].includes(x?.booking) ? `<small class="pbook">${ico("ticket")}${t(x.booking === "required" ? "planBookReq" : "planBookAdv")}</small>` : ""}
      ${warn ? `<p class="palert">${ico("info")}<span>${esc(warn)}</span></p>` : ""}
      ${more.length ? `<details><summary>${t("planMore")}</summary>${more.map(m => `<p>${esc(m)}</p>`).join("")}<small>${[outLink(x.official, t("planOfficial")), ...x.sources.filter(u => u !== x.official).slice(0, 2).map(u => outLink(u, t("planSource"))), t("planChecked")(x.checked)].filter(Boolean).join(" · ")}</small></details>` : ""}
    </div>
    <span class="dacts"><button data-act="swap" data-k="${s.id}" title="${t("planSwap")}" aria-label="${esc(`${t("planSwap")}: ${name}`)}">${ico("other")}</button><button data-act="drop" data-k="${s.id}" title="${t("planDrop")}" aria-label="${esc(`${t("planDrop")}: ${name}`)}">${ico("x")}</button></span></li>`;
}
const planSight = s => ({ lat: s.lat, lon: s.lon, label: stopName(s), info: s.info, photo: stopPhoto(s), why: t("kinds")[s.kind] });
const PLAN_ICON = { culture: "culture", history: "history", sight: "camera", market: "basket", green: "tree", saved: "heart" };

function planAct(act, k) {
  if (act === "print") { track(`plan-print/${S.target}`); window.print(); return; }
  if (act === "share") { writeHash(); track(`plan-share/${S.target}`); shareUrl(location.href); return; }
  if (act === "twin") { S.mode = "spot"; enterMode(); run(); $("panel").scrollTop = 0; return; }
  if (act === "day") { P.day = +k; drawPlan(); $("plan").querySelector(`.ptabs [data-k="${k}"]`)?.focus({ preventScroll: true }); return; }
  if (act === "photo") { const s = P.plan.flatMap(d => d.stops).find(x => x.id === k); openPhoto({ photo: stopPhoto(s), label: stopName(s), text: s.info ? inLang(s.info.short) : "" }); return; }
  if (act === "show") { const s = P.plan.flatMap(d => d.stops).find(x => x.id === k); showSight(planSight(s)); return; }
  if (act === "undo") P.edits = [];
  if (act === "swap" || act === "drop") P.edits.push({ id: k, how: act });
  runPlan().then(writeHash);
}

// ---------- on the map: the open day in full, the other days as dots ----------
function drawPlanMap(route) {
  const g = (P.layer ??= L.layerGroup()), d = P.plan[P.day], seq = ++P.seq;
  g.addTo(map).clearLayers();
  document.body.classList.add("walking");
  P.plan.forEach((o, i) => i !== P.day && o.stops.forEach(s => L.circleMarker([s.lat, s.lon], { radius: 5, color: "#fff", weight: 2, fillColor: TRIP_C, fillOpacity: .55 })
    .bindTooltip(`${esc(stopName(s))} (${t("planDay")(i + 1)})`, { className: "tip", direction: "top" }).on("click", () => openSight(planSight(s))).addTo(g)));
  const line = (p, o) => L.polyline(p, { renderer: walkRenderer, lineCap: "round", lineJoin: "round", interactive: false, ...o }).addTo(g);
  if (route) { line(route.lines, { color: "#fff", weight: 8 }); line(route.lines, { color: TRIP_C, weight: 4 }); }
  else if (d.stops.length > 1) line(d.stops.map(s => [s.lat, s.lon]), { color: TRIP_C, weight: 3, opacity: .8, dashArray: "1 9" });
  // A name points away from the closest other stop, so two neighbours do not cover each other.
  const next = s => d.stops.filter(o => o !== s).sort((a, b) => Plan.km(s, a) - Plan.km(s, b))[0];
  d.stops.forEach((s, j) => L.marker([s.lat, s.lon], { icon: stopIcon({ e: PLAN_ICON[s.kind], label: stopName(s), photo: stopPhoto(s) }, j, d.stops.length > 1 && s.lon < next(s).lon), title: `${j + 1}. ${stopName(s)}`, zIndexOffset: 400, riseOnHover: true })
    .on("click", () => openSight(planSight(s))).addTo(g));
  setAttribution(!!route);
  if (route) return;
  closeSight();
  map.flyToBounds(L.latLngBounds(d.stops.map(s => [s.lat, s.lon])).pad(0.06), { duration: 0.6, ...fitPad(nameRoom()), maxZoom: 16 });
  if (CONFIG.routing.key && d.stops.length > 1 && !d.hop) {
    const id = routeKey(d.stops), known = P.routes.get(id);
    (known ? Promise.resolve(known) : fetchRoute(d.stops)).then(r => { if (r) P.routes.set(id, r); if (r && seq === P.seq && S.mode === "plan") drawPlanMap(r); });
  }
}
function leavePlan() { P.seq++; closeSight(); P.layer?.remove(); setAttribution(false); }

// ---------- the first question ----------
// A first guess of home from the clock's time zone; nothing is sent anywhere.
function guessHome() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone, name = zone.split("/").pop().replace(/_/g, " ");
    return Object.keys(S.meta.cities).find(k => zone.startsWith("Europe/") && S.meta.cities[k].name === name) || null;
  } catch (e) { return null; }
}
function openStart() {
  const list = Object.keys(S.meta.cities).sort((a, b) => keyLabel(a).localeCompare(keyLabel(b), S.lang));
  const options = pick => list.map(k => `<option value="${k}"${k === pick ? " selected" : ""}>${keyLabel(k)}</option>`).join("");
  $("st-to").innerHTML = options(S.target); $("st-home").innerHTML = options(S.home);
  const chips = () => { drawDayChips($("st-days"), chips); drawLikeChips($("st-likes"), chips); };
  chips();
  const scene = () => { $("demo-scene").innerHTML = sceneArt("dm", $("st-home").value, $("st-to").value); };
  scene(); $("st-to").onchange = $("st-home").onchange = scene;
  $("intro").hidden = false;
  $("intro-title").focus({ preventScroll: true });
}
async function submitStart(e) {
  e.preventDefault();
  let to = $("st-to").value, home = $("st-home").value;
  if (to === home) { toast(t("sameCity"), 3000); return; }
  closeStart();
  if (home !== S.home) { S.home = home; S.spot = null; mini.setView(S.meta.cities[home].center, 12); }
  Object.assign(P, { edits: [], day: 0, editing: false });
  storePlan();
  S.mode = "plan"; enterMode();
  track("start");
  await setTarget(to);
}
function closeStart() { $("intro").hidden = true; try { localStorage.setItem("cm-seen", "1"); } catch (e) {} }

// On paper nothing can be opened, so every tip is printed; afterwards the page is as it was.
let unfolded = [];
addEventListener("beforeprint", () => { unfolded = [...document.querySelectorAll("#plan details:not([open])")]; unfolded.forEach(d => { d.open = true; }); });
addEventListener("afterprint", () => { unfolded.forEach(d => { d.open = false; }); unfolded = []; });
