import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { allText, sections, sectionText, compareCosts } from '../src/content.js';
import pkg from '../package.json' with { type: 'json' };

const compare = (quoteCents, avoidedMonthlyCents, addedMonthlyCents) =>
  compareCosts({ quoteCents, avoidedMonthlyCents, addedMonthlyCents });
assert.deepEqual(compare(300, 150, 50), { monthlySavingsCents: 100, paybackMonths: 3 });
assert.equal(compare(301, 150, 50).paybackMonths, 4);
assert.deepEqual(compare(300, 0, 50), { monthlySavingsCents: -50, paybackMonths: null });
assert.equal(compare(300, 50, 50).paybackMonths, null);
assert.equal(compare(0, 0, 50).paybackMonths, 0);
for (const invalid of [-1, 0.5, NaN, Infinity, '300', undefined, Number.MAX_SAFE_INTEGER + 1]) {
  assert.throws(() => compare(invalid, 100, 10), RangeError);
  assert.throws(() => compare(300, invalid, 10), RangeError);
  assert.throws(() => compare(300, 100, invalid), RangeError);
}
const names = [
  'about_escapebase44', 'what_escapebase44_moves', 'base44_export_vs_migration',
  'escapebase44_pricing', 'hipaa_eu_and_mobile', 'start_a_base44_migration',
];
assert.deepEqual(sections.map((s) => s.tool), names);
const text = sections.map((s) => sectionText(s)).join('\n\n');
assert.equal(allText(), text);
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
