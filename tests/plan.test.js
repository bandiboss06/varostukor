// The maths of the trip plan (web/plan.js) and the checked sight lists it uses.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const Plan = require("../web/plan.js");
const data = f => JSON.parse(fs.readFileSync(path.join(__dirname, "../web/data", f), "utf8"));
const cities = data("guide/index.json"), all = Object.keys(data("meta.json").cities);
const starts = k => data(`starts/${k}.json`), guide = k => (cities.includes(k) ? data(`guide/${k}.json`) : null);
const names = plan => plan.map(d => d.stops.map(s => s.id));
const vienna = Plan.pool(guide("vienna"), starts("vienna"));

test("every city gets a plan, no sight comes twice, and a day fits in a day", () => {
  for (const k of all) {
    const plan = Plan.build(Plan.pool(guide(k), starts(k)), { days: 3 }), ids = names(plan).flat();
    assert.ok(plan.length >= 1, k);
    assert.equal(new Set(ids).size, ids.length, k);
    for (const d of plan) { assert.ok(d.stops.length <= Plan.MAX_STOPS, k); assert.ok(d.min <= Plan.DAY_MIN * 1.1, `${k} ${d.min}`); }
  }
});
test("three days hold every must-see of the checked cities", () => {
  for (const k of cities) {
    const got = new Set(Plan.build(Plan.pool(guide(k), starts(k)), { days: 3 }).flatMap(d => d.stops.map(s => s.info?.id)));
    assert.deepEqual(guide(k).sights.filter(s => s.must && !got.has(s.id)).map(s => s.id), [], k);
  }
});
test("with a date nobody is sent to a closed door", () => {
  for (const k of cities) for (const start of ["2027-01-10", "2027-01-11", "2027-01-12"])
    for (const d of Plan.build(Plan.pool(guide(k), starts(k)), { days: 3, start })) assert.deepEqual(d.stops.filter(s => Plan.closedOn(s, d.date)).map(s => s.name.en), [], `${k} ${d.date}`);
});
test("dates run on, also over the end of a year", () => {
  assert.equal(Plan.dateAt("2026-12-31", 1), "2027-01-01");
  assert.equal(Plan.weekday("2027-01-04"), "mon");
});
test("a swap or a drop changes one stop and leaves the other days alone", () => {
  const before = names(Plan.build(vienna, { days: 3 })), id = before[1][0];
  for (const how of ["swap", "drop"]) {
    const after = names(Plan.build(vienna, { days: 3, edits: [{ id, how }] }));
    assert.deepEqual([after[0], after[2]].map(l => [...l].sort()), [before[0], before[2]].map(l => [...l].sort()));
    assert.ok(!after.flat().includes(id));
  }
});
test("a saved place always gets into the plan", () => {
  const p = { n: "My café", lat: 48.2003, lon: 16.35, p: 1 };
  assert.ok(Plan.build(Plan.pool(guide("vienna"), starts("vienna"), { saved: [p] }), { days: 1 })[0].stops.some(s => Plan.km(s, p) < 0.06));
});
test("what the visitor likes comes up more often", () => {
  const share = likes => { const s = Plan.build(Plan.pool(null, starts("dublin"), { likes }), { days: 2 }).flatMap(d => d.stops); return s.filter(x => x.kind === "green").length; };
  assert.ok(share(["green"]) > share([]));
});
test("edits survive a link, and rubbish in a link is ignored", () => {
  const edits = [{ id: "48.2063,16.3656", how: "drop" }, { id: "-1.0000,16.3656", how: "swap" }];
  assert.deepEqual(Plan.decodeEdits(Plan.encodeEdits(edits)), edits);
  assert.deepEqual(Plan.decodeEdits("<b>|x1,2|"), []);
});
test("the checked sights are complete and lie in their city", () => {
  const meta = data("meta.json").cities;
  for (const k of cities) for (const s of guide(k).sights) {
    assert.ok(s.short.en && s.short.hu && s.name.en && s.name.hu && s.min > 0 && s.sources.length, `${k} ${s.id}`);
    assert.ok(["culture", "history", "sight", "market", "green"].includes(s.kind), s.id);
    assert.ok(Plan.km(s, { lat: meta[k].center[0], lon: meta[k].center[1] }) < 25, `${k} ${s.id}`);
    assert.ok([undefined, "none", "advised", "required"].includes(s.booking), s.id);
  }
});
