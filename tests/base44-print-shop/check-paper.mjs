// Offline check of the recorded totals and the two sample PDFs. No database access.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const read = name => readFileSync(new URL(name, import.meta.url));
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const { runs, cards_per_sheet: capacity } = JSON.parse(read("./direct-access.json"));
const art = ["saturday.pdf", "sunday.pdf"].map(name => digest(read(name))).sort();
const fields = ["cards", "orders", "sheets"];
const restrictions = ["delete_order", "insert_order", "read_accounts", "read_orders", "read_user_secrets", "update_order"];
const sum = values => values.reduce((a, b) => a + b, 0);
assert.equal(capacity, 8);
assert.equal(runs.length, 2);
assert.equal(new Set(art).size, 2);
assert(Date.parse(runs[0].at(-1).at) < Date.parse(runs[1][0].at));

function checkCounts(row, counts) {
  assert.equal(row.orders, counts.length);
  assert.equal(row.cards, sum(counts));
  assert.equal(row.sheets, sum(counts.map(c => Math.ceil(c / capacity))));
}

for (const run of runs) {
  let n = 0;
  function next(event) {
    assert.equal(run[n].event, event);
    // Saving the small CSV and recording the first report shared a millisecond.
    if (n) assert(Date.parse(run[n].at) >= Date.parse(run[n - 1].at));
    if (event === "After new order") assert(Date.parse(run[n].at) > Date.parse(run[4].at));
    return run[n++];
  }
  function app(account, orders) {
    const row = next("Signed into app");
    assert.equal(row.account, account);
    assert.deepEqual(row.records.map(r => [r.ref, r.count, r.matched_pdf]), orders);
    checkCounts(row, orders.map(v => v[1]));
  }
  function report(event, quantities) {
    const row = next(event);
    checkCounts(row, quantities);
    assert.equal(row.pooled_control, Math.ceil(sum(quantities) / capacity));
    assert.equal(row.sheets - row.pooled_control, 1);
    assert.deepEqual(row.returned_fields, fields);
    assert.deepEqual(Object.keys(row.authorization).sort(), restrictions);
    assert(Object.values(row.authorization).every(value => value === "denied"));
  }

  const first = next("Separate reporting connection");
  assert.equal(first.unauthenticated, "denied");
  assert.equal(first.empty, true);
  const buyer = [["PD-101", 70, true], ["PD-103", 56, false]];
  const current = [...buyer, ["PD-104", 115, true]];
  const jobs = [70, 56, 25];
  app("shop", [["PD-900", 25, false]]);
  app("buyer", buyer);
  report("Before new order", jobs);
  const saved = next("Separate CSV snapshot");
  checkCounts(saved, jobs);
  assert.equal(saved.sha256, digest(read("initial-orders.csv")));
  app("buyer", current);
  report("After new order", [...jobs, 115]);
  const reopened = next("Same CSV reopened after the new order");
  checkCounts(reopened, jobs);
  assert.equal(saved.sha256, reopened.sha256);
  report("Application stopped", [...jobs, 115]);
  app("buyer", current);
  report("Application restarted", [...jobs, 115]);
  assert.deepEqual(next("Order PDFs match on server").sha256, art);
  next("Disposable app and database stopped");
  assert.equal(n, run.length);
}
console.log("Both runs matched. The customer needed 31 sheets. The shop needed 35. The saved CSV still showed 20.");
