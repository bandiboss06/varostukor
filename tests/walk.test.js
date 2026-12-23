// The maths of the day walk (web/walk.js). Run: node --test tests/*.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Walk = require("../web/walk.js");

// Points on a line: 0.01 degree of latitude is about 1.1 km.
const at = (lat, lon = 19) => ({ lat, lon, key: `${lat},${lon}` });
const keys = l => l.map(p => p.key);
const area = (lat, n = "Area") => ({ k: `a${lat}`, n, lat, lon: 19 });
const place = (lat, n = "Place") => ({ k: `p${lat}`, n, lat, lon: 19, p: 1 });
// [name, English, Hungarian, lat, lon, kind, fame]
const sight = (n, lat, fame = 10) => [n, null, null, lat, 19, "culture", fame];

test("a saved place is a stop where it stands", () => {
  const { stops } = Walk.stopsFrom([place(47.5, "Market")], [sight("Museum", 47.5005)]);
  assert.deepEqual([stops[0].n, stops[0].lat, stops[0].from], ["Market", 47.5, null]);
});
test("a saved area becomes a sight near it and remembers the area", () => {
  const { stops } = Walk.stopsFrom([area(47.5, "Old town")], [sight("Museum", 47.502)]);
  assert.deepEqual([stops[0].n, stops[0].lat, stops[0].from], ["Museum", 47.502, "Old town"]);
});
test("an area with no sight within 800 m is left out and named", () => {
  const r = Walk.stopsFrom([area(47.5, "Suburb")], [sight("Museum", 47.51)]);
  assert.deepEqual([r.stops.length, r.without], [0, ["Suburb"]]);
});
test("two areas never lead to the same sight", () => {
  const { stops } = Walk.stopsFrom([area(47.5), area(47.501)], [sight("One", 47.5005), sight("Two", 47.503)]);
  assert.deepEqual(stops.map(s => s.n).sort(), ["One", "Two"]);
});
test("an area does not repeat a place that is saved itself", () => {
  const { stops } = Walk.stopsFrom([area(47.5), place(47.5005, "One")], [sight("One", 47.5005), sight("Two", 47.503)]);
  assert.deepEqual(stops.map(s => s.n).sort(), ["One", "Two"]);
});
test("asking for another sight moves to the next one and comes round again", () => {
  const sights = [sight("One", 47.5005), sight("Two", 47.503)];
  const name = i => Walk.stopsFrom([area(47.5)], sights, { "a47.5": i }).stops[0].n;
  assert.deepEqual([name(0), name(1), name(2)], ["One", "Two", "One"]);
});

test("the shortest order is found", () => {
  assert.deepEqual(keys(Walk.order([at(47.53), at(47.5), at(47.51)])).sort(), keys([at(47.5), at(47.51), at(47.53)]));
  assert.equal(Walk.order([at(47.53), at(47.5), at(47.51)])[1].lat, 47.51);
});
test("the order begins near the visitor's own start", () => {
  assert.deepEqual(Walk.order([at(47.5), at(47.51), at(47.52)], { start: at(47.53) }).map(p => p.lat), [47.52, 47.51, 47.5]);
});
test("a chosen first stop stays first", () => {
  assert.equal(Walk.order([at(47.5), at(47.51), at(47.52)], { first: at(47.51).key })[0].lat, 47.51);
});
test("the own start wins over a chosen first stop", () => {
  assert.equal(Walk.order([at(47.5), at(47.51)], { start: at(47.49), first: at(47.51).key })[0].lat, 47.5);
});

test("the number of stops leaves room for the start and the way back", () => {
  assert.deepEqual([{}, { start: at(1) }, { loop: true }, { start: at(1), loop: true }].map(Walk.maxStops), [5, 4, 4, 3]);
});
test("a round trip ends where it began", () => {
  const p = Walk.points([at(1), at(2)], { loop: true });
  assert.deepEqual(p.map(x => x.lat), [1, 2, 1]);
  assert.deepEqual(Walk.points([at(1), at(2)], { loop: true, start: at(3) }).map(x => x.lat), [3, 1, 2, 3]);
});

test("too many stops: the ones closest together are offered", () => {
  const all = [at(47.6), at(47.5), at(47.501), at(47.502), at(47.503), at(47.504)];
  assert.ok(!keys(Walk.choose(all)).includes(at(47.6).key));
  assert.equal(Walk.choose(all).length, 5);
});
test("a stop the visitor asked for stays in, one they removed stays out", () => {
  const all = [at(47.6), at(47.5), at(47.501), at(47.502), at(47.503), at(47.504)];
  const got = keys(Walk.choose(all, { want: [at(47.6).key], off: [at(47.5).key] }));
  assert.ok(got.includes(at(47.6).key) && !got.includes(at(47.5).key));
});
test("the stop that lengthens the walk most is named", () => {
  assert.equal(Walk.farthest([at(47.5), at(47.51), at(47.6)]).lat, 47.6);
});

test("the estimate is 1.3 times the straight line at 4.5 km/h", () => {
  const e = Walk.estimate([at(47.5), at(47.51)]);
  assert.ok(Math.abs(e.km - 1.112 * 1.3) < 0.01);
  assert.ok(Math.abs(e.min - e.km / 4.5 * 60) < 1e-9);
});
test("time with visits adds half an hour a stop, rounded to ten minutes", () => {
  assert.equal(Walk.withVisits(47, 3), 140);
});

test("the Google link holds the points in order, on foot", () => {
  const u = new URL(Walk.googleUrl([at(1), at(2), at(3), at(1)]));
  assert.deepEqual(["origin", "waypoints", "destination", "travelmode"].map(k => u.searchParams.get(k)),
    ["1.00000,19.00000", "2.00000,19.00000|3.00000,19.00000", "1.00000,19.00000", "walking"]);
});
test("the route request asks for a walk through the points", () => {
  const u = new URL(Walk.routeUrl("https://r.example/v1/routing", "KEY", [at(1), at(2)]));
  assert.deepEqual(["waypoints", "mode", "apiKey"].map(k => u.searchParams.get(k)), ["1.00000,19.00000|2.00000,19.00000", "walk", "KEY"]);
});
test("the answer is read as km, minutes and map lines", () => {
  const r = Walk.readRoute({ features: [{ properties: { distance: 2500, time: 1800 }, geometry: { type: "MultiLineString", coordinates: [[[19, 47.5], [19.01, 47.51]]] } }] });
  assert.deepEqual(r, { km: 2.5, min: 30, lines: [[[47.5, 19], [47.51, 19.01]]] });
});
test("an answer without a route is refused", () => {
  assert.throws(() => Walk.readRoute({ features: [] }));
});

test("a shared walk survives the link, commas and bars in names included", () => {
  const stops = [{ lat: 47.5, lon: 19, n: "Bar | Café, No. 1" }, { lat: 47.51, lon: 19.01, n: "Híd" }];
  assert.deepEqual(Walk.decode(Walk.encode(stops)).map(s => [s.lat, s.lon, s.n]), [[47.5, 19, "Bar / Café, No. 1"], [47.51, 19.01, "Híd"]]);
});
test("a damaged link gives only the good stops, five at most", () => {
  assert.equal(Walk.decode("x,y,Bad|47.5,19,Good|999,19,Far").length, 1);
  assert.equal(Walk.decode(Array(9).fill("47.5,19,A").map((s, i) => `47.${i},19,A`).join("|")).length, 5);
});
