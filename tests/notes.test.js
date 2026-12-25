// The short notes on the map cards belong to sights we show, and stay short.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const DATA = path.join(__dirname, "../web/data"), read = f => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));

test("every city has its notes, for sights in its list", () => {
  for (const city of Object.keys(read("meta.json").cities)) {
    const names = new Set(read(`starts/${city}.json`).sights.map(s => s[0]));
    for (const [name, text] of Object.entries(read(`notes/${city}.json`))) {
      assert.ok(names.has(name), `${city}: ${name}`);
      assert.ok(text.length === 2 && text.some(Boolean) && text.every(x => x.length <= 90), `${city}: ${name}`);
    }
  }
});
