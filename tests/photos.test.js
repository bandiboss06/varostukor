// Every photo on the site has its file, its author and a licence that allows use on a site with income.
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const WEB = path.join(__dirname, "../web"), read = f => JSON.parse(fs.readFileSync(path.join(WEB, f), "utf8"));

test("photos have a file, a free licence and an author", () => {
  for (const city of read("photos/index.json")) {
    const guide = path.join(WEB, `data/guide/${city}.json`), ids = fs.existsSync(guide) ? read(`data/guide/${city}.json`).sights.map(s => s.id) : [];
    const names = new Set(read(`data/starts/${city}.json`).sights.map(s => s[0]));
    const { more = {}, ...first } = read(`photos/${city}.json`);
    for (const [key, [file, title, author, licence]] of [...Object.entries(first), ...Object.entries(more).flatMap(([k, l]) => l.map(p => [k, p]))]) {
      assert.ok(fs.existsSync(path.join(WEB, "photos", file)), `${city}: ${file}`);
      assert.ok(key[0] === "#" ? ids.includes(key.slice(1)) : names.has(key), `${city}: ${key} is not a place we show`);
      assert.match(licence, /^(cc0|cc[ -]by([ -]sa)?[ -]\d|public domain|pd\b)/i, `${city}: ${key}`);
      assert.ok(title && (author || /^(cc0|public|pd)/i.test(licence)), `${city}: ${key} has no author`);
    }
  }
});

test("a second picture belongs to a sight that has a first one", () => {
  for (const city of read("photos/index.json")) {
    const p = read(`photos/${city}.json`);
    for (const [key, list] of Object.entries(p.more || {})) assert.ok(p[key] && list.every(x => x[0] !== p[key][0]), `${city}: ${key}`);
  }
});
