// Build the README, skill and registry metadata from the guide the CLI and MCP server use.
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { sections } from '../src/content.js';

mkdirSync(new URL('../skills/base44-migration/', import.meta.url), { recursive: true });

const [about, ...rest] = sections;
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const moduleName = `jsr:@escapebase44/base44-migration@^${pkg.version}`;
const md = [
  '# EscapeBase44 pricing and Base44 migration',
  '',
  ...about.lines.map((l) => `${l}\n`),
  ...rest.flatMap((s) => [
    `## ${s.title}`, '',
    ...s.lines.flatMap((l, i) => [
      /^\d\./.test(l) ? l : `${l}\n`,
      ...(s.tool === 'what_escapebase44_moves' && i === 1 ? [
        '[See the original Base44 shop, both ZIP tests and the new order after the move.](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-print-shop/README.md)', '',
      ] : []),
    ]),
    ...(s.tool === 'what_escapebase44_moves' ? [
      'In our [password test with a published Base44 app](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-users-and-files/README.md), a member signed in to the copy with the original password and opened their old note. We removed the membership from Base44 and restarted the copy. The same password still worked.',
      '', '## What if someone signs up on Base44 while I check the new app?', '',
      "We tried it with a [live migration to Vercel and MongoDB Atlas](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-users-and-files/late-signup.md). Our new member saved a record on Base44 after the copy went live. EscapeBase44's final transfer brought over the account and the record. The member signed in with the same password. All 3,000 earlier records matched too.",
    ] : []),
    ...(s.tool === 'base44_export_vs_migration' ? [
      'See [which files came through in the six exports](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-export/README.md) and how we checked each one against the original app.', '',
      'In our [test with 5,100 orders](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-reports/README.md), one Base44 report returned 5,100 rows but missed 53 orders and counted 53 others twice. We checked every order on Base44 and on a local copy made with EscapeBase44. The CSV shows how often each order appeared when we repeated the test.',
    ] : []),
    ...(s.tool === 'hipaa_eu_and_mobile' ? [
      '## Where does a Base44 clinic app send an intake PDF?', '',
      "We ran the same intake form on the backend EscapeBase44 supplies. In our local test the form still called Knack. The PDF went to our test storage. With the HIPAA option, the reminder opened on the app's server.", '',
      "See [the clinic app test and fillable HIPAA worksheet](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-hipaa/README.md), including what reached the inbox under each EscapeBase44 mail setting.",
    ] : []),
    '',
  ]),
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
  '## Use this package',
  '',
  'Run the CLI to read the migration guide and pricing information.',
  '',
  '```',
  'npx escapebase44          # what EscapeBase44 is and how to start',
  'npx escapebase44 open     # opens escapebase44.com',
  '```',
  '',
  'The MCP server gives your assistant the same guide. Each tool answers one question without accessing your app.',
  '',
  '```json',
  JSON.stringify({ mcpServers: { escapebase44: { command: 'npx', args: ['-y', 'escapebase44', 'mcp'] } } }, null, 2),
  '```',
  '',
  `The tools are ${sections.map((s) => '`' + s.tool + '`').join(', ')}. They take no input and make no network calls.`,
  '',
  'On JSR, select a topic or read the complete guide.',
  '',
  '```js',
  'import { allText, sections, sectionText } from "jsr:@escapebase44/base44-migration";',
  'const pricing = sections.find((item) => item.tool === "escapebase44_pricing");',
  'if (pricing) console.log(sectionText(pricing));',
  'console.log(allText());',
  '```',
  '',
  '## References',
  '',
  'Base44 documents [what the code export includes](https://docs.base44.com/documentation/building-your-app/developer-tools#exporting-your-code) and [its policy on health data](https://docs.base44.com/Community-and-support/Privacy-and-security#hipaa-and-health-data). The US Department of Health and Human Services explains [HIPAA and cloud services](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html).',
  '',
  'MIT licensed.',
  '',
].join('\n');
writeFileSync(new URL('../README.md', import.meta.url), md.replace(/\n{3,}/g, '\n\n'));
const short = 'EscapeBase44 pricing, Base44 export and moving an app to hosting you own.';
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
  'description: An EscapeBase44 guide to migration pricing, code export, users, hosting and HIPAA. Use it for questions about moving an existing app off Base44.',
  '---',
  '',
  '# Base44 migration with EscapeBase44',
  '',
  ...sections.flatMap((s) => [`## ${s.title}`, '', ...s.lines.map((l) => (/^\d\./.test(l) ? l : `${l}\n`)), '']),
].join('\n').replace(/\n{3,}/g, '\n\n'));
console.log('README.md, manifest.json, server.json, jsr.json, skills/base44-migration/SKILL.md written');
