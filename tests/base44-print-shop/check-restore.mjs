// Verify the two recorded restore tests and the two original PDFs offline.
// Run with Node from this folder. This does not run the server or restore a database.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const read = file => readFileSync(new URL(file, import.meta.url));
const { runs } = JSON.parse(read("./restore.json"));
const { attachments, testOrderDetails } = JSON.parse(read("./results.json"));
const sat = "saturday.pdf", sun = "sunday.pdf";
for (const file of [sat, sun]) {
  const bytes = read(file);
  assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
  assert.equal(bytes.length, attachments[file].bytes);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), attachments[file].sha256);
}
assert.notEqual(attachments[sat].sha256, attachments[sun].sha256);
assert.equal(testOrderDetails["PD-101"].filename, sat);
assert.equal(testOrderDetails["PD-104"].filename, sun);
const cases = [
  ["before", "before", [sat]],
  ["after", "none", [null, null]],
  ["after", "before", [sat, null]],
  ["after", "swapped", [sun, sat]],
  ["after", "after", [sat, sun]],
];
const jobs = ["PD-101", "PD-103", "PD-104"];
function counts(row, latest, added = false) {
  const cards = latest ? [70, 56, 25, 115] : [70, 56, 25];
  if (added) cards.push(47);
  assert.equal(row.orders, cards.length);
  assert.equal(row.postcards, cards.reduce((a, b) => a + b));
  assert.equal(row.sheets, cards.reduce((a, b) => a + Math.ceil(b / 8), 0));
  assert.deepEqual(row.references, latest ? ["PD-101", "PD-104"] : ["PD-101"]);
}

let last = 0;
assert.equal(runs.length, 2);
for (const run of runs) {
  assert.equal(run.length, 10);
  for (const item of run) {
    const time = Date.parse(item.at);
    assert.ok(time > last);
    last = time;
  }
  for (const [i, when] of ["before", "after"].entries()) {
    assert.equal(run[i].event, "Saved " + when);
    assert.equal(run[i].hardlinks, true);
    assert.equal(run[i].pdfs, i + 1);
    counts(run[i], i === 1);
  }
  assert.equal(run[2].snapshots, 2);
  assert.match(run[2].event, /database stopped, original working directory gone$/);
  for (const [i, [db, files, opened]] of cases.entries()) {
    const row = run[3 + i];
    assert.deepEqual([row.event, row.database, row.files], ["Fresh database", db, files]);
    assert.equal(row.restored_order_fields_equal, true);
    assert.equal(row.sign_in, true);
    counts(row, db === "after");
    assert.equal(row.pdfs, opened.filter(Boolean).length);
    const refs = db === "after" ? jobs : jobs.slice(0, 2);
    assert.deepEqual(row.customer.map(item => item.ref), refs);
    const expectedFiles = refs.map(id => testOrderDetails[id].filename).filter(Boolean);
    assert.equal(row.fileset_matches, expectedFiles.length === row.pdfs &&
      expectedFiles.every(name => opened.includes(name)));
    let fileIndex = 0;
    for (const item of row.customer) {
      const ref = testOrderDetails[item.ref];
      const result = { ref: item.ref, count: ref.postcards };
      if (!ref.filename) result.artwork = "none";
      else {
        const name = opened[fileIndex++];
        if (name === null) Object.assign(result, { artwork: "missing", status: 404 });
        else Object.assign(result, {
          artwork: ref.filename === name ? "matches" : "wrong PDF",
          status: 200, filename: name, bytes: attachments[name].bytes,
        });
      }
      assert.deepEqual(item, result);
    }
    assert.equal(fileIndex, opened.length);
  }
  assert.equal(run[8].reference, "PD-106");
  assert.equal(run[8].event, "New order on recovered app");
  counts(run[8], true, true);
  assert.match(run[9].event, /processes stopped and local test data removed$/);
}
console.log("Checked both runs, all ten restores, the new orders and both PDFs.");
