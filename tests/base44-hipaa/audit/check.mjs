import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url));
const { sessions } = JSON.parse(read('sessions.json'));
const earlier = JSON.parse(read('../editing/results.json')).liveOnAWS.publishedForms;
const office = 'V-108', video = 'V-109', both = [office, video];
const hashes = new Map();
const expected = [
  [[], [], 0], [[office], [office], 2042], [[video], [video], 2045],
  [both, [], 4087], [both, both, 4087],
];
assert.equal(sessions.length, expected.length);
for (const [i, trial] of sessions.entries()) {
  const [downloads, opened, bytes] = expected[i];
  assert.equal(trial.session, i + 1);
  assert.equal(trial.appAuditRows, 12);
  assert.deepEqual(trial.linksIssued, both);
  assert.deepEqual(trial.storageReads.map(r => r.form), downloads);
  assert.deepEqual(trial.storageReads.filter(r => r.rendered).map(r => r.form), opened);
  assert.equal(trial.storageReads.reduce((n, r) => n + r.bytes, 0), bytes);
  for (const r of trial.storageReads) {
    const pdf = read('../aws/' + r.form + '.pdf');
    assert.equal(r.bytes, pdf.length);
    assert.equal(r.sha256, createHash('sha256').update(pdf).digest('hex'));
    assert.equal(r.sha256, earlier[r.form].sha256);
    assert.equal(r.bytes, earlier[r.form].bytes);
    if (r.rendered) {
      const digest = r.rendered.grayscale320x216;
      assert.equal(r.rendered.referenceAndTimeMatched, true);
      assert.match(digest, /^[0-9a-f]{64}$/);
      if (hashes.has(r.form)) assert.equal(hashes.get(r.form), digest);
      hashes.set(r.form, digest);
    }
  }
}
assert.equal(new Set(hashes.values()).size, 2);
console.log('Five sessions. Ten links, six downloads, four PDF renders.');
