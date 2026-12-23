// Compare the published measurements. Neither private project is needed.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = file => readFileSync(new URL(file, import.meta.url), "utf8");
const { github_history: history, snapshots, synthetic_orders: jobs } =
  JSON.parse(read("sync-results.json"));

// This particular CSV contains only plain paths and lowercase SHA-256 strings.
const [header, ...rows] = read("sync-files.csv").trimEnd().split(/\r?\n/).map(line => line.split(","));
const revisions = ["original", "dependencies", "ten_per_sheet", "eight_again"];
assert.deepEqual(header, ["path", ...revisions.map(key => key + "_sha256")]);
assert.deepEqual(history.map(item => item.revision), revisions);
assert.equal(rows.length, 114);
const paths = rows.map(row => row[0]);
assert.deepEqual(paths, [...new Set(paths)].sort());
for (const [name, ...values] of rows) {
  assert.match(name, /^[A-Za-z0-9._/-]+$/);
  assert.equal(values.length, revisions.length);
  for (const hash of values) assert.match(hash, /^[a-f0-9]{64}$/);
}

// Hash each column in path order, in the same format as sha256sum.
const manifests = new Map();
const slip = "src/lib/server-fns.js";
const changes = [null, ["package-lock.json", "package.json"], [slip], [slip]];
for (const [i, rev] of history.entries()) {
  const input = rows.map(r => r[i + 1] + "  " + r[0] + "\n").join("");
  const sum = createHash("sha256").update(input).digest("hex");
  assert.equal(sum, rev.manifest_sha256);
  manifests.set(rev.revision, sum);
  const delta = i ? rows.filter(r => r[i + 1] !== r[i]).map(r => r[0]) : null;
  assert.deepEqual(delta, rev.paths_changed_from_previous);
  assert.deepEqual(delta, changes[i]);
  assert.equal(rev.files, rows.length);
}
assert.equal(manifests.get("dependencies"), manifests.get("eight_again"));
assert.equal(new Set(manifests.values()).size, 3);

assert.deepEqual(snapshots.map(s => s.revision), [0, 0, 2, 2, 3, 3].map(i => revisions[i]));
assert.deepEqual(snapshots.map(s => s.orders), [0, 1, 1, 2, 2, 2]);
for (const s of snapshots) {
  assert.equal(jobs.filter(j => Date.parse(j.saved) < Date.parse(s.github_read)).length, s.orders);
  assert.equal(s.base44_zip_manifest_sha256, manifests.get(s.revision));
  for (const n of [s.base44_zip_files, s.github_files, s.identical_files]) assert.equal(n, rows.length);
}

assert.deepEqual(jobs.map(j => [j.order, j.postcards]), [["PD-715", 115], ["PD-716", 61]]);
for (const [i, job] of jobs.entries()) {
  const slips = job.job_slips_in_sequence;
  assert.deepEqual(slips.map(s => s.cards_per_sheet), i ? [10, 8] : [8, 10, 8]);
  for (const s of slips) {
    assert.equal(s.sheets, Math.ceil(job.postcards / s.cards_per_sheet));
    assert.equal(s.unused_spots, s.sheets * s.cards_per_sheet - job.postcards);
  }
  console.log(job.order, job.postcards, "postcards. Sheets needed:", slips.map(s => s.sheets).join(" → "));
}
console.log("Six ZIP comparisons match the published GitHub checksums for all 114 files.");
