// Every icon the code asks for has to be in the sprite, every emoji in the data needs a line icon,
// and every city needs a flag: a missing one shows as an empty hole, not as an error.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const web = f => path.join(__dirname, "../web", f), read = f => fs.readFileSync(web(f), "utf8");
const { iconOf, DATA_ICON } = require("../web/icons.js");
const sprite = new Set([...read("index.html").matchAll(/<symbol id="i-([\w-]+)"/g)].map(m => m[1]));
const CODE = ["app.js", "guide.js", "day.js", "planner.js"];

test("the sprite has every icon used in the code", () => {
  const used = [...CODE.flatMap(f => [...read(f).matchAll(/\bico\("([\w-]+)"\)/g)].map(m => m[1])),
    ...[...read("index.html").matchAll(/href="#i-([\w-]+)"/g)].map(m => m[1]), ...Object.values(DATA_ICON)];
  assert.ok(used.length > 30);
  assert.deepEqual([...new Set(used)].filter(n => !sprite.has(n)), []);
});
test("icons named in the tables of app.js and guide.js are in the sprite", () => {
  const app = read("app.js"), guide = read("guide.js");
  const block = (src, name) => src.match(new RegExp(`const ${name} = [\\[{][\\s\\S]*?\\n[\\]}];`))[0];
  const names = [...block(app, "ICON").matchAll(/: "([\w-]+)"/g), ...block(app, "VIBES").matchAll(/ico: "([\w-]+)"/g), ...block(app, "REASON").matchAll(/\["([\w-]+)"/g),
    ...block(guide, "COUNTED").matchAll(/\["([\w-]+)"/g), ...block(guide, "SIGHT").matchAll(/\["([\w-]+)"/g)].map(m => m[1]);
  assert.ok(names.length > 40);
  assert.deepEqual(names.filter(n => !sprite.has(n)), []);
});
test("emoji in the data become line icons", () => {
  const trend = JSON.parse(read("data/trending.json")), meta = JSON.parse(read("data/meta.json"));
  const all = [...Object.values(trend.cities).flat(), ...Object.values(meta.spots).flat()].map(x => x.e).filter(Boolean);
  assert.deepEqual([...new Set(all)].filter(e => !DATA_ICON[e]), []);
  assert.equal(iconOf("coffee"), "coffee");
  assert.equal(iconOf("🦄"), "pin");
  assert.equal(iconOf(undefined), "pin");
});
test("no emoji is left in the interface", () => {
  for (const f of [...CODE, "index.html"]) assert.deepEqual(read(f).match(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu), null, f);
});
test("every city has a flag", () => {
  const cc = new Set([...JSON.parse(read("data/cities.json")).cities, ...Object.values(JSON.parse(read("data/meta.json")).cities)].map(c => c.cc).filter(Boolean));
  assert.deepEqual([...cc].filter(c => !fs.existsSync(web(`flags/${c.toLowerCase()}.svg`))), []);
});
