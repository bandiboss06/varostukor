const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const { CITY_ART, MARKS, cityArt, sceneArt, HOME_PAL, TRIP_PAL } = require("../web/scene.js");
const cities = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, "../web/data/meta.json"))).cities);

test("every city has its own skyline", () => {
  assert.deepEqual(cities.filter(k => !CITY_ART[k]), []);
});
test("skylines name only building blocks that exist", () => {
  for (const [k, v] of Object.entries(CITY_ART)) for (const m of v.split("|").slice(1).join(" ").split(" ").filter(Boolean)) assert.ok(MARKS[m], `${k}: ${m}`);
});
test("no broken numbers or colours in a drawing", () => {
  for (const k of cities) for (const pal of [HOME_PAL, TRIP_PAL]) assert.doesNotMatch(cityArt(k, pal), /NaN|undefined|\{\w+\}/, k);
});
test("an unknown city still gets houses, and the water can be calm", () => {
  assert.match(cityArt("somewhere", HOME_PAL), /<rect/);
  assert.match(sceneArt("x", "budapest", null), /class="mirror"><\/g>/);
});
