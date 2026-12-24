// Site settings that depend on outside accounts. Everything here is public.
// Empty values are safe: no visitor counting, and partner links work as ordinary links.
const CONFIG = {
  // Trip cities with the guided answer (guide.js). Each needs data/starts/<city>.json from pipeline/starts.py.
  guided: ["budapest", "london", "berlin", "paris", "rome", "barcelona"],
  // How the map shows the match: "pools", "rings" or "houses" (match.js).
  mapLook: "houses",
  // GoatCounter site code ("citymirror" for citymirror.goatcounter.com). Empty = nothing is counted.
  goatcounter: "",
  // Stop photos stay off until someone has looked through the lists in data/photos/.
  photos: false,
  // Photos come straight from Wikimedia Commons; authors and licences are in data/photos/ and shown with them.
  photoBase: "https://upload.wikimedia.org/wikipedia/commons/",
  // Walking routes for the day walk (day.js). Get the key at myprojects.geoapify.com and limit it there to our own
  // address: it is public here. Empty = nothing is sent, and the walk shows a dotted line with an estimate.
  routing: { url: "https://api-eu.geoapify.com/v1/routing", key: "" },
  // {q} = "neighbourhood, city". When a partner agreement starts, put the tracked link in `url`
  // and set `paid: true`: the link is then marked as an ad and the About page says so.
  partners: {
    stays: { url: "https://www.booking.com/searchresults.html?ss={q}", paid: false },
    tours: { url: "https://www.getyourguide.com/s/?q={q}", paid: false },
  },
};
const partnerUrl = (kind, q) => CONFIG.partners[kind].url.replace("{q}", encodeURIComponent(q));
const partnerRel = kind => (CONFIG.partners[kind].paid ? "sponsored noopener" : "noopener");

// ---------- visitor counting (cookie-free, off until a GoatCounter code is set) ----------
const countQueue = [];
// Names only (cities, preset spots): never coordinates, saved places or the address hash.
function track(path, title = "") {
  if (!CONFIG.goatcounter) return;
  const hit = { path, title, event: true };
  if (window.goatcounter?.count) window.goatcounter.count(hit); else countQueue.push(hit);
}
const trackedOnce = new Set();
function trackOnce(path) { if (!trackedOnce.has(path)) { trackedOnce.add(path); track(path); } }
if (CONFIG.goatcounter) {
  window.goatcounter = { path: () => location.pathname };
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = `https://${CONFIG.goatcounter}.goatcounter.com/count`;
  s.onload = () => { while (countQueue.length) window.goatcounter.count(countQueue.shift()); };
  document.head.appendChild(s);
}
