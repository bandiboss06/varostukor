// The smooth patches on the map must follow the scores: closed and in the right place.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const web = path.join(__dirname, "..", "web");
const box = { L: { layerGroup: () => ({}) }, strengths: c => c.s };
vm.runInNewContext(["scene.js", "match.js"].map(f => fs.readFileSync(path.join(web, f), "utf8")).join("\n") + "\n;globalThis.out = { patchRings, bestCells, PLACE_ART, CELL_ART, VIBE_ART, MAP_PAL, quarterArt };",
  Object.assign(box, { document: { querySelectorAll: () => [], getElementById: () => null, addEventListener() {} } }));
const { patchRings, bestCells, PLACE_ART, CELL_ART, VIBE_ART, MAP_PAL, quarterArt } = box.out;
const D = 0.35, cell = (i, j, x) => ({ lat: 47.5 + j * D * .866 / 111.2, lon: 19 + (i + (j % 2) / 2) * D / (111.2 * Math.cos(47.5 * Math.PI / 180)), x });
const inside = (rings, { lat, lon }) => rings.reduce((n, r) => r.reduce((m, [y1, x1], k) => {
  const [y2, x2] = r[(k + 1) % r.length];
  return (y1 > lat) !== (y2 > lat) && lon < x1 + (lat - y1) / (y2 - y1) * (x2 - x1) ? !m : m;
}, n), false);

test("one strong quarter gives one closed patch around it", () => {
  const cells = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) cells.push(cell(i, j, 1));
  const rings = patchRings(cells, D);
  assert.equal(rings.length, 1);
  assert.ok(!inside(rings, cell(15, 3)));
  assert.ok(cells.every(c => inside(rings, c)), "every good cell lies in the patch");
});
test("two quarters far apart stay two patches, a gap in the middle stays a gap", () => {
  assert.equal(patchRings([cell(0, 0, 1), cell(20, 0, 1)], D).length, 2);
  const ring = []; for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) if (Math.hypot(i - 6, (j - 6) * .866) > 4) ring.push(cell(i, j, 1));
  const edge = patchRings(ring, D);
  assert.ok(!inside(edge, cell(6, 6)) && inside(edge, cell(1, 6)));
});
test("no scores, no patch", () => assert.deepEqual(JSON.stringify(patchRings([], D)), "[]"));
test("only the best part of the city is shown", () => {
  const city = { cells: Array.from({ length: 1000 }, (_, i) => ({ id: i, lat: 0, lon: 0 })) };
  const best = bestCells(city, new Map(city.cells.map(c => [c.id, c.id / 1000])));
  assert.equal(best.length, 80); assert.equal(best[0].id, 999); assert.equal(best[0].x, 1);
});
test("every drawing is whole and in our colours", () => {
  for (const [k, [w, art]] of Object.entries(PLACE_ART)) {
    assert.ok(w > 20 && w < 50, k);
    assert.doesNotMatch(art, /NaN|undefined/, k);
    for (const [, c] of art.matchAll(/\{(\w+)\}/g)) assert.ok(MAP_PAL[c], `${k}: ${c}`);
  }
});
test("everything the data can name has a drawing", () => {
  const known = new Set([...Object.keys(PLACE_ART), "house"]);
  for (const a of [...Object.values(CELL_ART), ...Object.values(VIBE_ART).flat()]) assert.ok(known.has(a), a);
  const dir = path.join(web, "data", "starts");
  for (const f of fs.readdirSync(dir).filter(f => f !== "index.json")) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, f)));
    for (const k of new Set([...d.streets.map(s => s[3]), ...d.sights.map(s => s[5])])) assert.ok(known.has(k), `${f}: ${k}`);
  }
});
test("a quarter shows what it is strong in, and neighbours differ where they can", () => {
  assert.equal(quarterArt({ s: ["cafe", "bar"] }, []).art, "cafe");
  assert.equal(quarterArt({ s: ["cafe", "bar"] }, ["cafe"]).art, "bar");
  assert.equal(quarterArt({ s: ["cafe"] }, ["cafe", "cafe"]).art, "cafe");
  assert.equal(quarterArt({ s: ["bar", "cafe"] }, ["cafe"], ["cafe"]).art, "cafe");
  assert.equal(quarterArt({ s: [] }, []).art, "house");
});
