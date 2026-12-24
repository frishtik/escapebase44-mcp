// Build the README, skill and registry metadata from the guide the CLI and MCP server use.
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { sections } from '../src/content.js';

mkdirSync(new URL('../skills/base44-migration/', import.meta.url), { recursive: true });

const [about, ...rest] = sections;
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const moduleName = `jsr:@escapebase44/base44-migration@^${pkg.version}`;
function guideSection(s) {
  return [
    `## ${s.title}`, '',
    ...s.lines.map(line => /^\d+\./.test(line) ? line : line + '\n'),
    ...(s.examples ?? []).flatMap(e => [
      `### [${e.title}](${e.url})`, '', e.text, '',
    ]),
    '',
  ];
}

const md = [
  '# EscapeBase44 pricing and Base44 migration guide', '',
  ...about.lines.map(line => line + '\n'),
  ...rest.flatMap(guideSection),
  '## Compare a migration quote with your monthly bill',
  '',
  'Use whole cents in the same currency. Enter the part of your current monthly bill that stops and the new monthly costs, including hosting and any paid services. If the bill stays the same, enter zero for expenses that stop.',
  '',
  'Run this in Deno. The calculation stays on your device.',
  '',
  '```js',
  `import { compareCosts } from "${moduleName}";`,
  '',
  'function cents(label) {',
  '  const input = prompt(label)?.trim();',
  '  if (!input || !/^[0-9]+$/.test(input)) throw new Error("Enter whole cents");',
  '  return Number(input);',
  '}',
  '',
  'console.log(compareCosts({',
  '  quoteCents: cents("One-time quote in cents"),',
  '  avoidedMonthlyCents: cents("Monthly expenses that stop, in cents"),',
  '  addedMonthlyCents: cents("New monthly expenses in cents"),',
  '}));',
  '```',
  '',
  'A negative `monthlySavingsCents` means the move costs more per month. `paybackMonths` is the first whole month when the savings cover your quote. It is `null` if the monthly savings cannot cover the fee. This assumes costs stay the same.',
  '',
  '## What if I already paid for a year of Base44?',
  '',
  'Suppose your workspace has three paid months left. [Cancelling Base44](https://docs.base44.com/Account-and-billing/Billing-and-plans#canceling-your-subscription) stops the next renewal. You still have those three months either way.',
  '',
  'Say the next year would cost $600 and your new hosting would cost $20 a month. Compare the next 15 months, through the end of that next year. The hosting adds up to $300. That leaves $300 to cover the move. If another app still needs the same subscription, you pay the $600 either way.',
  '',
  'Those are example bills. Enter your own migration quote in cents when you run this example in Deno.',
  '',
  '```js',
  `import { compareBills } from "${moduleName}";`,
  '',
  'const input = prompt("One-time quote in cents")?.trim();',
  'if (!input || !/^[0-9]+$/.test(input)) throw new Error("Enter whole cents");',
  'const months = Array.from({ length: 15 }, (_, index) => ({',
  '  stayCents: index === 3 ? 60000 : 0, // Next renewal in month four',
  '  afterMoveCents: 2000, // Hosting starts in month one',
  '}));',
  'const bills = compareBills({ quoteCents: Number(input), months });',
  'console.log(bills.at(-1));',
  '```',
  '',
  'Enter each bill in the month you pay it. Include any Base44 payments you keep making in `afterMoveCents`. Leave out bills already paid. The result for each month adds up what you would have spent by then. `moveCents` includes your quote once. Positive `savingsCents` means moving costs less through that month.',
  '',
  '## How to use the guide',
  '',
  'The examples here are in the [GitHub source](https://github.com/frishtik/escapebase44-mcp) and the JSR package below. The npm 1.0.0 release has an earlier guide.', '',
  'With Node.js 24 installed, open the downloaded repository in a terminal. Install the dependencies and print the guide.', '',
  '```sh',
  'npm ci --ignore-scripts',
  'node bin/escapebase44.js',
  '```', '',
  'To use the same guide in an MCP client, replace the example path with the absolute path to the server on your machine.', '',
  '```json',
  JSON.stringify({ mcpServers: { escapebase44: { command: 'node', args: ['/path/to/escapebase44-mcp/bin/escapebase44-mcp.js'] } } }, null, 2),
  '```', '',
  `The tools are ${sections.map((s) => '`' + s.tool + '`').join(', ')}. They take no input and make no network calls.`,
  '',
  'On JSR, select a topic or read the full guide. The source links open the tests on GitHub.',
  '',
  '```js',
  `import { allText, sections, sectionText } from "${moduleName}";`,
  'const pricing = sections.find((item) => item.tool === "escapebase44_pricing");',
  'if (pricing) console.log(sectionText(pricing));',
  'console.log(allText());',
  '```',
  '',
  '## References',
  '',
  'Base44 documents [what the code export includes](https://docs.base44.com/documentation/building-your-app/developer-tools#exporting-your-code) and [its policy on health data](https://docs.base44.com/Community-and-support/Privacy-and-security#hipaa-and-health-data). The US Department of Health and Human Services explains [HIPAA and cloud services](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html).',
  '',
  'This guide and calculator are MIT licensed. The paid service supplies the backend source in your own repository under a separate license.',
  '',
].join('\n');
writeFileSync(new URL('../README.md', import.meta.url), md.replace(/\n{3,}/g, '\n\n'));
const short = 'Free guide and cost calculator for the paid EscapeBase44 migration service.';
const write = (f, o) => writeFileSync(new URL('../' + f, import.meta.url), JSON.stringify(o, null, 2) + '\n');
write('jsr.json', {
  name: '@escapebase44/base44-migration', version: pkg.version, license: 'MIT', exports: './src/content.js',
  publish: { include: ['LICENSE', 'README.md', 'src/content.js', 'src/content.d.ts', 'jsr.json'] },
});
write('manifest.json', {
  manifest_version: '0.2', name: 'escapebase44', display_name: 'EscapeBase44 pricing and Base44 migration', version: pkg.version,
  description: short,
  long_description: about.lines.join(' '),
  author: { name: 'EscapeBase44', url: 'https://escapebase44.com' }, homepage: 'https://escapebase44.com',
  server: { type: 'node', entry_point: 'src/server.js', mcp_config: { command: 'node', args: ['${__dirname}/src/server.js'] } },
  tools: sections.map((s) => ({ name: s.tool, description: s.description })),
  keywords: ['base44', 'base44 migration', 'migrate off base44', 'escapebase44'], license: 'MIT',
});
write('server.json', {
  $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
  name: pkg.mcpName, title: 'EscapeBase44 pricing and Base44 migration',
  description: short,
  version: pkg.version, websiteUrl: 'https://escapebase44.com',
  packages: [{ registryType: 'npm', identifier: pkg.name, version: pkg.version, transport: { type: 'stdio' }, packageArguments: [{ type: 'positional', value: 'mcp' }] }],
});
// An agent skill (skills.sh, vibeindex): the same texts, for an assistant that is asked about leaving Base44.
writeFileSync(new URL('../skills/base44-migration/SKILL.md', import.meta.url), [
  '---',
  'name: base44-migration',
  'description: A free guide to the paid EscapeBase44 service, code export, users, hosting and HIPAA. Use it for questions about moving an existing app off Base44.',
  '---',
  '',
  '# Base44 migration with EscapeBase44',
  '',
  ...sections.flatMap(guideSection),
].join('\n').replace(/\n{3,}/g, '\n\n'));
console.log('README.md, manifest.json, server.json, jsr.json, skills/base44-migration/SKILL.md written');
