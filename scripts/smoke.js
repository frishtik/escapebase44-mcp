import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { allText, sections, sectionText, compareCosts, compareBills } from '../src/content.js';
import pkg from '../package.json' with { type: 'json' };

const compare = (quoteCents, avoidedMonthlyCents, addedMonthlyCents) =>
  compareCosts({ quoteCents, avoidedMonthlyCents, addedMonthlyCents });
assert.deepEqual(compare(300, 150, 50), { monthlySavingsCents: 100, paybackMonths: 3 });
assert.equal(compare(301, 150, 50).paybackMonths, 4);
assert.deepEqual(compare(300, 0, 50), { monthlySavingsCents: -50, paybackMonths: null });
assert.equal(compare(300, 50, 50).paybackMonths, null);
assert.equal(compare(0, 0, 50).paybackMonths, 0);
// The workspace renews in month four. The next year's invoice is avoided in full,
// but we still pay the new host for every month, including the three prepaid ones.
const months = Array.from({ length: 15 }, (_, i) => Object.freeze({
  stayCents: i === 3 ? 60000 : 0, afterMoveCents: 2000,
}));
const schedule = compareBills({ quoteCents: 30000, months: Object.freeze(months) });
assert.equal(schedule.length, 15);
assert.deepEqual(schedule[2], { stayCents: 0, moveCents: 36000, savingsCents: -36000 });
assert.deepEqual(schedule[3], { stayCents: 60000, moveCents: 38000, savingsCents: 22000 });
assert.deepEqual(schedule[14], { stayCents: 60000, moveCents: 60000, savingsCents: 0 });
const shared = months.map(m => ({ ...m, afterMoveCents: m.stayCents + m.afterMoveCents }));
assert.equal(compareBills({ quoteCents: 30000, months: shared }).at(-1).savingsCents, -60000);
assert.equal(compareBills({ quoteCents: 30001, months }).at(-1).savingsCents, -1);
for (const quoteCents of [0, 1, 100, 5000]) {
  for (const stayCents of [0, 1, 99, 100, 101, 2000]) {
    for (const afterMoveCents of [0, 1, 100, 1500]) {
      const steady = compare(quoteCents, stayCents, afterMoveCents);
      const months = Array(24).fill({ stayCents, afterMoveCents });
      const rows = compareBills({ quoteCents, months });
      rows.forEach((row, i) => {
        assert.equal(row.savingsCents, (i + 1) * steady.monthlySavingsCents - quoteCents);
      });
    }
  }
}
const max = Number.MAX_SAFE_INTEGER;
const bill = (stayCents, afterMoveCents) => ({ stayCents, afterMoveCents });
assert.throws(() => compareBills({ quoteCents: 1, months: [bill(0, max)] }), RangeError);
assert.throws(() => compareBills({ quoteCents: 0, months: [bill(max, 0), bill(1, 0)] }), RangeError);
assert.throws(() => compareBills({ quoteCents: 1, months: [] }), RangeError);
assert.throws(() => compareBills({ quoteCents: 1, months: Array(1) }), TypeError);
for (const invalid of [-1, 0.5, NaN, Infinity, '300', undefined, Number.MAX_SAFE_INTEGER + 1]) {
  assert.throws(() => compare(invalid, 100, 10), RangeError);
  assert.throws(() => compare(300, invalid, 10), RangeError);
  assert.throws(() => compare(300, 100, invalid), RangeError);
  assert.throws(() => compareBills({ quoteCents: invalid, months }), RangeError);
  assert.throws(() => compareBills({ quoteCents: 1, months: [bill(invalid, 10)] }), RangeError);
  assert.throws(() => compareBills({ quoteCents: 1, months: [bill(10, invalid)] }), RangeError);
}
const names = [
  'about_escapebase44', 'what_escapebase44_moves', 'base44_export_vs_migration',
  'escapebase44_pricing', 'hipaa_eu_and_mobile', 'start_a_base44_migration',
];
assert.deepEqual(sections.map((s) => s.tool), names);
const text = sections.map((s) => sectionText(s)).join('\n\n');
assert.equal(allText(), text);
const results = JSON.parse(readFileSync(new URL('../tests/base44-print-shop/results.json', import.meta.url), 'utf8'));
const { codeExportBeforeAndAfterOrders: zip, afterRestart, testOrderDetails } = results;
assert.match(text, /reverse-engineered that backend/);
assert.equal(zip.identicalFileContents, zip.filesBefore);
assert.equal(zip.identicalFileContents, zip.filesAfter);
assert.ok(text.includes(`All ${zip.identicalFileContents} files were identical`));
assert.ok(text.includes(`ordered ${testOrderDetails[afterRestart.newDatabaseOrder].postcards} more postcards`));
assert.equal(afterRestart.customerOrders.length, 3);
assert.equal(afterRestart.customerOrders.filter((id) => testOrderDetails[id].filename).length, 2);
assert.equal(results.deletedOriginal.home, 404);
assert.equal(results.deletedOriginal.api, 404);
assert.ok(results.serverRestart.verified);
assert.equal(results.attachments['original.png'].sha256, results.attachments['moved.png'].sha256);

// The result from a tool needs to stand alone. The README, CLI and skill must
// also keep the studies a reader could check before this build.
const guideFile = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const evidence = (name) => JSON.parse(guideFile('tests/' + name + '.json'));
const textFor = (name) => sectionText(sections.find((s) => s.tool === name));
const article = guideFile('README.md');
const skill = guideFile('skills/base44-migration/SKILL.md');
const tests = new Set();
const sourceRoot = 'https://github.com/frishtik/escapebase44-mcp/blob/master/tests/';
for (const section of sections) {
  for (const item of section.examples ?? []) {
    assert.ok(item.url.startsWith(sourceRoot));
    const file = item.url.slice(sourceRoot.length);
    assert.ok(!file.includes('..') && guideFile('tests/' + file).startsWith('# '));
    assert.ok(!tests.has(file), file);
    tests.add(file);
    for (const document of [article, skill]) {
      assert.ok(document.includes(`[${item.title}](${item.url})`), file);
      assert.ok(document.includes(item.text), file);
    }
    assert.ok(sectionText(section).includes(item.url));
    assert.ok(sectionText(section).includes(item.text));
  }
}
for (const study of [
  'base44-print-shop/README.md', 'base44-lock-in/README.md',
  'base44-users-and-files/README.md', 'base44-users-and-files/late-signup.md',
  'base44-export/README.md', 'base44-print-shop/github-sync.md',
  'base44-print-shop/direct-access.md', 'base44-print-shop/restore.md',
  'base44-reports/README.md', 'base44-reports/repeat.md',
  'base44-hipaa/README.md', 'base44-hipaa/aws/README.md', 'base44-hipaa/editing/README.md',
  'base44-hipaa/audit/README.md', 'base44-offline/README.md',
]) assert.ok(tests.has(study), study);
assert.equal(sectionText({title: 'Example', lines: ['a','b']}), 'Example\n\na\nb');

const about = textFor('about_escapebase44');
assert.match(about, /free, open-source package.*guide and cost calculator/);
assert.match(about, /paid migration/);
assert.match(about, /private GitHub repository gets the source code/);
assert.match(about, /records go into your MongoDB database/);
assert.match(about, /Uploads go into your own file storage/);
assert.match(textFor('start_a_base44_migration'), /only shows the steps/);
assert.match(sections.find(s => s.tool === 'start_a_base44_migration').description, /starts no transfer/);
assert.equal(results.afterRestart.newDatabaseOrder, 'PD-104');
assert.ok(textFor('what_escapebase44_moves').includes('order PD-104 for 115 postcards'));
for (const folder of ['base44-hipaa/audit', 'base44-offline']) {
  execFileSync(process.execPath, ['tests/' + folder + '/check.mjs'], { stdio: 'inherit' });
}

const sync = evidence('base44-print-shop/sync-results');
const [order] = sync.synthetic_orders;
const [oldRule, newRule] = order.job_slips_in_sequence;
assert.equal(sync.synthetic_orders.length, 2);
assert.equal(sync.files_with_either_order_reference, 0);
assert.equal(sync.files_with_either_record_id, 0);
const exported = textFor('base44_export_vs_migration');
assert.ok(exported.includes(`${order.postcards} cards now took ${newRule.sheets} sheets instead of ${oldRule.sheets}`));
assert.match(exported, /Taking two orders changed zero files on GitHub/);
assert.match(exported, /base44-print-shop\/github-sync\.md/);
assert.match(exported, /250 per page/);
assert.match(exported, /still missed seven/);
assert.match(exported, /5,000 on Base44 and on our local EscapeBase44 copy/);
assert.match(textFor('escapebase44_pricing'), /separate monthly hosting estimate/);
const aws = evidence('base44-hipaa/aws/results');
assert.equal(aws.originalAfterDeletion.portalStatus, 404);
assert.equal(aws.reminders.after.requiredSignInToReadLink, false);
assert.equal(aws.reminders.after.visitRefOrDateInEmail, false);
const edit = evidence('base44-hipaa/editing/results');
assert.equal(edit.editor.snapshots.baseline.count, 0);
assert.equal(edit.editor.snapshots.seed.previewVisits, 2);
assert.equal(edit.liveOnAWS.afterPublish.noDemo, true);
const clinic = textFor('hipaa_eu_and_mobile');
for (const line of ["can't sign a Business Associate Agreement", "EscapeBase44 doesn't sign a BAA",
  'only test data', 'resets it once', 'without signing in', 'January video visit',
  'base44-hipaa/aws/README.md', 'base44-hipaa/editing/README.md']) assert.ok(clinic.includes(line), line);
console.log('Checked', tests.size, 'linked examples against the guide, skill and tool responses');

const cli = execFileSync(process.execPath, [pkg.bin.escapebase44], { encoding: 'utf8' });
assert.ok(cli.startsWith(text + '\n\nCommands:'));
console.log('Cost comparisons and CLI text passed');

async function checkServer(args) {
  const p = spawn(process.execPath, args, { stdio: ['pipe', 'pipe', 'inherit'] });
  const reader = createInterface({ input: p.stdout });
  const lines = reader[Symbol.asyncIterator]();
  const timer = setTimeout(() => p.kill(), 15000);
  const send = (message) => p.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
  let id = 0;
  async function rpc(method, params) {
    send({ id: ++id, method, params });
    const line = await lines.next();
    assert.ok(!line.done, 'MCP server exited before answering ' + method);
    const message = JSON.parse(line.value);
    assert.equal(message.id, id);
    assert.ok(message.result, JSON.stringify(message.error));
    return message.result;
  }
  try {
    const init = await rpc('initialize', {
      protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke', version: '1' },
    });
    assert.equal(init.serverInfo.version, pkg.version);
    send({ method: 'notifications/initialized' });
    const { tools } = await rpc('tools/list', {});
    assert.deepEqual(tools.map((t) => t.name).sort(), [...names].sort());
    for (const s of sections) {
      const tool = tools.find((t) => t.name === s.tool);
      assert.equal(tool.description, s.description);
      const result = await rpc('tools/call', { name: s.tool, arguments: {} });
      assert.ok(!result.isError);
      assert.deepEqual(result.content, [{ type: 'text', text: sectionText(s) }]);
    }
    console.log(args.join(' '), 'returned all six guide sections');
  } finally {
    clearTimeout(timer);
    reader.close();
    p.kill();
  }
}

await checkServer([pkg.bin['escapebase44-mcp']]);
await checkServer([pkg.bin.escapebase44, 'mcp']);
