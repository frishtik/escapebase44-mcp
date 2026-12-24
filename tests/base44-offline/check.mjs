import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const { fields, startingStock, trials } = JSON.parse(read('sessions.json'));
assert.deepEqual(fields, { job:'452', part:'Bolt M6', units:1 });
assert.equal(startingStock, 10);

// Deliberate saves, deliveries, committed at the interruption, waiting on
// reopening, final ledger. Repeated A means another copy of the first slip.
const expected = {
  ordinary:     ['AB', 'AB',  '-',     '-',  'AB'],
  single:       ['A',  'AA',  'A',     'A',  'A'],
  'lost-first': ['AB', 'AAB', 'A',     'AB', 'AB'],
  'lost-last':  ['AB', 'ABB', 'AB',    'B',  'AB'],
  'no-write':   ['AB', 'AAB', 'empty', 'AB', 'AB'],
  'each-call':  ['AB', 'AAB', 'A',     'AB', 'AAB'],
  'same-form':  ['AB', 'AAB', 'A',     'AB', 'A'],
  'cap-two':    ['AB', 'AAB', 'A',     'AB', 'AA'],
};
const grid = new Set();
for (const browser of ['chromium', 'firefox', 'webkit']) {
  for (const run of [1, 2]) for (const name of Object.keys(expected)) grid.add([browser,run,name].join('/'));
}
const csv = read('checks.csv').trimEnd().split('\n');
assert.equal(csv.length, 49);
let deliveries = 0, matched = 0, missed = 0;
for (const [i, r] of trials.entries()) {
  assert.ok(grid.delete([r.browser,r.run,r.case].join('/')), 'unexpected or repeated trial');
  const [slips, attempts, whenCut, pending, final] = expected[r.case];
  const pages = r.observations;
  const cut = whenCut !== '-';
  assert.equal(r.interruption, !cut ? 'none' : r.case === 'no-write' ? 'before' : 'after');
  assert.deepEqual(r.actions, [...slips]);
  assert.deepEqual(r.deliveries, [...attempts]);
  deliveries += attempts.length;
  const state = (at, stored, waiting) => ({
    at, stored: [...stored], waiting: [...waiting], balance: startingStock - stored.length,
  });
  const first = whenCut === 'empty' ? '' : whenCut;
  assert.deepEqual(pages, [
    state('offline', '', slips),
    state('first send', cut ? first : final, cut ? pending : ''),
    ...(cut ? [state('reopened', first, pending)] : []),
    state('finished', final, ''),
  ]);
  assert.deepEqual(r.endFields, Array.from(final, () => fields));
  const rows = pages.at(-1).stored;
  const countsMatch = rows.length === slips.length && pages.at(-1).balance === startingStock - slips.length;
  const exact = countsMatch && r.actions.every(id => rows.filter(item => item === id).length === 1);
  matched += Number(exact);
  missed += Number(countsMatch && !exact);
  assert.equal(csv[i + 1], [r.browser, r.version, r.run, r.case, ...expected[r.case],
    pages.at(-1).balance, Number(countsMatch), Number(exact)].join(','));
}
assert.equal(grid.size, 0);
assert.deepEqual([deliveries, matched, missed], [132, 30, 6]);
console.log('48 trials and 132 deliveries. 18 deliberate faults. Six passed both count checks.');
