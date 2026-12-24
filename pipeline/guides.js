// Builds the searchable city pages: a three-day plan per city, in English (web/plans/) and Hungarian (web/utitervek/).
// Only for cities whose sights were checked by hand (web/data/guide/), so every page says something of its own.
// The plan is the one the site itself gives (web/plan.js). Then run pages.py, which writes the sitemap.
// Usage: node pipeline/guides.js
const fs = require("fs"), path = require("path");
const Plan = require("../web/plan.js");
const WEB = path.join(__dirname, "../web"), SITE = "https://bandiboss06.github.io/varostukor/";  // same address as in pages.py
const read = f => JSON.parse(fs.readFileSync(path.join(WEB, f), "utf8"));
const META = read("data/meta.json"), DAYS = 3;
// [Hungarian name, "in <city>", file name]
const HU = {
  amsterdam: ["Amszterdam", "Amszterdamban"], athens: ["Athén", "Athénban"], barcelona: ["Barcelona", "Barcelonában"], berlin: ["Berlin", "Berlinben"],
  budapest: ["Budapest", "Budapesten"], copenhagen: ["Koppenhága", "Koppenhágában"], edinburgh: ["Edinburgh", "Edinburgh-ban"], florence: ["Firenze", "Firenzében"],
  istanbul: ["Isztambul", "Isztambulban"], krakow: ["Krakkó", "Krakkóban"], lisbon: ["Lisszabon", "Lisszabonban"], london: ["London", "Londonban"],
  madrid: ["Madrid", "Madridban"], milan: ["Milánó", "Milánóban"], munich: ["München", "Münchenben"], paris: ["Párizs", "Párizsban"],
  prague: ["Prága", "Prágában"], rome: ["Róma", "Rómában"], venice: ["Velence", "Velencében"], vienna: ["Bécs", "Bécsben"],
};
const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-");
const UI = {
  en: { dir: "plans", other: "Magyarul", file: k => k, name: k => META.cities[k].name, title: k => `${DAYS} days in ${UI.en.name(k)}: a day-by-day plan`, about: ["about.html", "About and how we earn"],
    lead: k => `A walkable plan for ${DAYS} days in ${UI.en.name(k)}, with visit times, closing days and what to book ahead. Change it to fit your own trip, for free.`,
    desc: (k, l) => `${DAYS} days in ${UI.en.name(k)}, day by day: ${l}. With a map, closing days and what to book ahead.`,
    cta: "Open this plan on the map", day: n => `Day ${n}`, min: m => `about ${m} min`, price: { free: "free", paid: "ticket needed", part: "partly free" },
    closed: { mon: "closed on Mondays", tue: "closed on Tuesdays", wed: "closed on Wednesdays", thu: "closed on Thursdays", fri: "closed on Fridays", sat: "closed on Saturdays", sun: "closed on Sundays" },
    book: "What to book ahead", required: "book ahead", advised: "better to book", site: "official site", more: "Other city plans", all: "All city plans", src: "Sources", pics: "Photos",
    how: "The sights with a description were checked by hand against the sources below. Visit times are estimates. Check opening hours before you go.",
    index: "City break plans", indexlead: `Ready plans for ${DAYS} days in Europe's most visited cities. Open one on the map and change the days, the sights and the date.`,
    kinds: { culture: "Arts and culture.", history: "Historic sight.", sight: "Sight.", market: "Market.", green: "Green space." } },
  hu: { dir: "utitervek", other: "English", file: k => slug(HU[k][0]), name: k => HU[k][0], title: k => `${DAYS} nap ${HU[k][1]}: útiterv napokra bontva`, about: ["rolunk.html", "Rólunk, és hogy miből élünk"],
    lead: k => `Bejárható terv ${DAYS} napra ${HU[k][1]}, látogatási időkkel, zárva tartó napokkal és azzal, hogy mit foglalj le előre. Ingyen átalakíthatod a saját utadra.`,
    desc: (k, l) => `${DAYS} nap ${HU[k][1]}, napokra bontva: ${l}. Térképpel, zárva tartó napokkal és foglalási tudnivalókkal.`,
    cta: "Megnyitom a tervet a térképen", day: n => `${n}. nap`, min: m => `kb. ${m} perc`, price: { free: "ingyenes", paid: "jegyes", part: "részben ingyenes" },
    closed: { mon: "hétfőn zárva", tue: "kedden zárva", wed: "szerdán zárva", thu: "csütörtökön zárva", fri: "pénteken zárva", sat: "szombaton zárva", sun: "vasárnap zárva" },
    book: "Mit foglalj le előre?", required: "foglald le előre", advised: "érdemes foglalni", site: "hivatalos oldal", more: "További útitervek", all: "Az összes útiterv", src: "Források", pics: "Fotók",
    how: "A leírással ellátott látnivalókat kézzel, az alábbi források alapján ellenőriztük. A látogatási idő becslés. A nyitvatartást indulás előtt nézd meg.",
    index: "Városnéző útitervek", indexlead: `Kész tervek ${DAYS} napra Európa leglátogatottabb városaiba. Nyisd meg a térképen, és alakítsd át a napokat, a látnivalókat és a dátumot.`,
    kinds: { culture: "Kulturális hely.", history: "Történelmi hely.", sight: "Látnivaló.", market: "Piac.", green: "Zöldterület." } },
};
const e = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const css = /style\.css\?v=\d+/.exec(fs.readFileSync(path.join(WEB, "index.html"), "utf8"))[0];

function page(lang, { title, desc, file, alt, body, trip }) {
  const u = UI[lang], o = lang === "en" ? "hu" : "en", url = SITE + `${u.dir}/${file}`, other = SITE + `${UI[o].dir}/${alt}`;
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)} · CityMirror</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="${lang}" href="${url}">
<link rel="alternate" hreflang="${o}" href="${other}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:url" content="${url}">
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../${css}">
<link rel="stylesheet" href="../pages.css?v=7">
</head>
<body>
<main class="page">
  <nav class="top"><a class="home" href="../"><img src="../icon.svg" alt="">CityMirror</a><a class="other" href="../${UI[o].dir}/${alt}" lang="${o}">${u.other}</a></nav>
  <div class="banner" data-home="${trip === "budapest" ? "london" : "budapest"}" data-trip="${trip}" aria-hidden="true"></div>
${body}
  <p class="soft"><a href="../${u.about[0]}">${u.about[1]}</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></p>
</main>
<script src="../scene.js?v=2"></script>
<script src="../config.js?v=9"></script>
</body>
</html>
`;
}

const cities = read("data/guide/index.json");
const today = new Date().toISOString().slice(0, 10);
for (const lang of ["en", "hu"]) {
  const u = UI[lang], o = UI[lang === "en" ? "hu" : "en"], dir = path.join(WEB, u.dir), cards = [];
  fs.mkdirSync(dir, { recursive: true });
  const name = s => (s.info ? s.name[lang] || s.name.local : (x => x[0].toUpperCase() + x.slice(1))((s.name[lang] || s.name.local).replace(/^(az?|the) /i, "")));
  cities.forEach((k, i) => {
    const guide = read(`data/guide/${k}.json`), plan = Plan.build(Plan.pool(guide, read(`data/starts/${k}.json`)), { days: DAYS });
    const stops = plan.flatMap(d => d.stops), top = stops.filter(s => s.info?.must).slice(0, 3).map(name).join(", ");
    const photos = fs.existsSync(path.join(WEB, `photos/${k}.json`)) ? read(`photos/${k}.json`) : {}, photo = s => photos[s.info ? `#${s.info.id}` : s.name.local];
    const credit = p => `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p[1])}" rel="noopener">${e(p[2] || "Wikimedia Commons")}</a> (${/^https?:/.test(p[4]) ? `<a href="${e(p[4])}" rel="noopener">${e(p[3])}</a>` : e(p[3])})`;
    const facts = s => [u.min(s.min), u.price[s.info?.price], u.closed[s.info?.closed], u[s.info?.booking]].filter(Boolean).join(" · ");
    const text = s => (s.info ? [s.info.short, s.info.more, s.info.tip].map(x => x?.[lang]).filter(Boolean).join(" ") : u.kinds[s.kind]);
    const warn = s => (s.info?.alert && (!s.info.alert.until || s.info.alert.until >= today) ? `<br><strong>${e(s.info.alert[lang])}</strong>` : "");
    const book = stops.filter(s => ["required", "advised"].includes(s.info?.booking) && s.info.official);
    const sources = [...new Set([...stops.flatMap(s => s.info?.sources || []), ...guide.guide.flatMap(g => g.items.map(x => x.source))])].filter(x => /^https:/.test(x || ""));
    const home = k === "budapest" ? "london" : "budapest", link = `../#h=${home}&amp;t=${k}&amp;m=plan&amp;n=${DAYS}`;
    const others = [1, 2, 3, 4, 5].map(j => cities[(i + j) % cities.length]);
    const body = `  <h1>${e(u.title(k))}</h1>
  <p>${e(u.lead(k))}</p>
  <p><a class="cta" href="${link}">${u.cta}</a></p>
${plan.map((d, n) => `  <h2>${u.day(n + 1)}</h2>\n  <ol class="stops">\n${d.stops.map(s => `    <li${photo(s) ? ' class="pic"' : ""}><span><b>${e(name(s))}</b> <small class="soft">${facts(s)}</small><br>${e(text(s))}${warn(s)}</span>${photo(s) ? `<img src="../photos/${e(photo(s)[0])}" alt="${e(name(s))}" loading="lazy">` : ""}</li>`).join("\n")}\n  </ol>`).join("\n")}
${book.length ? `  <h2>${u.book}</h2>\n  <ul>\n${book.map(s => `    <li>${e(name(s))}: ${u[s.info.booking]} (<a href="${e(s.info.official)}" rel="noopener">${u.site}</a>)</li>`).join("\n")}\n  </ul>\n` : ""}${guide.guide.map(g => `  <h2>${e(g.title[lang])}</h2>\n  <ul>\n${g.items.map(x => `    <li>${e(x[lang])}</li>`).join("\n")}\n  </ul>`).join("\n")}
  <p><a class="cta" href="${link}">${u.cta}</a></p>
  <p class="soft">${u.how}</p>
${stops.some(photo) ? `  <p class="soft">${u.pics}: ${stops.map(photo).filter(Boolean).map(credit).join("; ")}.</p>\n` : ""}
  <details class="soft"><summary>${u.src}</summary><ul>${sources.map(x => `<li><a href="${e(x)}" rel="noopener">${e(decodeURI(x).replace(/^https:\/\/(www\.)?/, "").slice(0, 80))}</a></li>`).join("")}</ul></details>
  <h2>${u.more}</h2>
  <p>${others.map(x => `<a href="${u.file(x)}.html">${e(u.name(x))}</a>`).join(" · ")} · <a href="./">${u.all}</a></p>`;
    fs.writeFileSync(path.join(dir, `${u.file(k)}.html`), page(lang, { title: u.title(k), desc: u.desc(k, top), file: `${u.file(k)}.html`, alt: `${o.file(k)}.html`, body, trip: k }));
    cards.push(`    <li><a href="${u.file(k)}.html"><b>${e(u.name(k))}</b><span></span><small class="soft">${e(top)}</small></a></li>`);
  });
  fs.writeFileSync(path.join(dir, "index.html"), page(lang, { title: u.index, desc: u.indexlead, file: "", alt: "", trip: "rome",
    body: `  <h1>${u.index}</h1>\n  <p>${e(u.indexlead)}</p>\n  <ul class="twins">\n${cards.join("\n")}\n  </ul>` }));
}
console.log(`${cities.length} city plans in two languages`);
