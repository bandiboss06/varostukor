// The smooth patches on the map must follow the scores: closed, in the right place, deeper inside shallower.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const web = path.join(__dirname, "..", "web");
const box = { L: { layerGroup: () => ({}) } };
vm.runInNewContext(["scene.js", "match.js"].map(f => fs.readFileSync(path.join(web, f), "utf8")).join("\n") + "\n;globalThis.out = { poolRings, bestCells };",
  Object.assign(box, { document: { querySelectorAll: () => [], getElementById: () => null, addEventListener() {} } }));
const { poolRings, bestCells } = box.out;
const D = 0.35, cell = (i, j, x) => ({ lat: 47.5 + j * D * .866 / 111.2, lon: 19 + (i + (j % 2) / 2) * D / (111.2 * Math.cos(47.5 * Math.PI / 180)), x });
const inside = (rings, { lat, lon }) => rings.reduce((n, r) => r.reduce((m, [y1, x1], k) => {
  const [y2, x2] = r[(k + 1) % r.length];
  return (y1 > lat) !== (y2 > lat) && lon < x1 + (lat - y1) / (y2 - y1) * (x2 - x1) ? !m : m;
}, n), false);

test("one strong quarter gives one closed patch around it", () => {
  const cells = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) cells.push(cell(i, j, 1));
  const rings = poolRings(cells, D);
  assert.equal(rings.length, 3);
  for (const r of rings) { assert.equal(r.length, 1); assert.ok(inside(r, cell(3, 3))); assert.ok(!inside(r, cell(15, 3))); }
  assert.ok(cells.every(c => inside(rings[0], c)), "every good cell lies in the patch");
});
test("two quarters far apart stay two patches, a gap in the middle stays a gap", () => {
  assert.equal(poolRings([cell(0, 0, 1), cell(20, 0, 1)], D)[0].length, 2);
  const ring = []; for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) if (Math.hypot(i - 6, (j - 6) * .866) > 4) ring.push(cell(i, j, 1));
  const [edge] = poolRings(ring, D);
  assert.ok(!inside(edge, cell(6, 6)) && inside(edge, cell(1, 6)));
});
test("no scores, no patch", () => assert.deepEqual(JSON.stringify(poolRings([], D)), "[[],[],[]]"));
test("only the best part of the city is shown", () => {
  const city = { cells: Array.from({ length: 100 }, (_, i) => ({ id: i, lat: 0, lon: 0 })) };
  const best = bestCells(city, new Map(city.cells.map(c => [c.id, c.id / 100])));
  assert.equal(best.length, 8); assert.equal(best[0].id, 99); assert.equal(best[0].x, 1);
});
