# EscapeBase44 pricing and Base44 migration

EscapeBase44 moves your whole Base44 app to hosting you own for a one-time fee. You keep the app you built. You don't pay a developer to build it again.

Base44's code export leaves out the backend that signs customers in, saves orders and decides who can see them. At EscapeBase44 we reverse-engineered that backend and built a replacement. You get its source code too.

EscapeBase44 is independent of Base44. This guide and the cost comparison work offline. The migration itself runs at escapebase44.com.

## What moves with my Base44 app?

Your screens, backend functions, database records, accounts, files, automations and integrations move with the app. Your private GitHub repository includes the code for your app and the server that runs it.

We tested this with a print shop. We moved the shop with EscapeBase44 and signed in once. Then we deleted the original app on Base44. The same customer opened the old artwork, ordered 115 more postcards and uploaded a second PDF. We restarted the server. The customer could still open all three of their orders and both PDFs.

[See the original Base44 shop, both ZIP tests and the new order after the move.](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-print-shop/README.md) [Check the timing of the new order and a second booking in our test portal.](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-lock-in/README.md)

The hosting options depend on the app. They include Vercel, AWS, Google Cloud, Hetzner and your own server. Your app's files and database can live on your server or in separate storage and MongoDB accounts.

Your original app stays live on Base44 while you check the copy. Changes don't sync automatically. On eligible standard migrations, EscapeBase44 can bring over new signups and records once before you connect your domain. Finish uploads and pause work in both apps for that final transfer. Then switch everyone to the new app.

Base44 doesn't export passwords. On a standard cloud migration, Base44 verifies each existing user's password the first time they sign in. Keep the original app available until those users have signed in once. On HIPAA and on-premise moves, password users reset their password on the new app instead.

In our [password test with a published Base44 app](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-users-and-files/README.md), a member signed in to the copy with the original password and opened their old note. We removed the membership from Base44 and restarted the copy. The same password still worked.

## What if someone signs up on Base44 while I check the new app?

We tried it with a [live migration to Vercel and MongoDB Atlas](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-users-and-files/late-signup.md). Our new member saved a record on Base44 after the copy went live. EscapeBase44's final transfer brought over the account and the record. The member signed in with the same password. All 3,000 earlier records matched too.

## Will my exported code run without Base44?

A ZIP alone won't take a working store off Base44. The export includes your screens, the functions you wrote and the definitions of your tables. Even a full-stack export with server.js leaves out Base44's backend. Your records, user accounts and secrets stay on Base44.

We exported our print shop twice, first empty and then with three orders and a customer upload. All 114 files were identical. We ran the ZIP locally and got an empty shop. In remote mode the orders came back. An order we placed on our laptop turned up in the original shop on Base44.

If a migration service puts your site on a new host, check where the next order lands. If Base44 still saves it, you're still on Base44. With EscapeBase44 your existing code uses the replacement backend on your server and saves the order to your database.

[What about Base44’s own GitHub sync?](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-print-shop/github-sync.md) We tried it on a second shop. Changing the number of postcards per sheet changed the print function on GitHub. Taking two orders changed zero files. Both orders stayed on Base44.

We checked six Base44 ZIPs at EscapeBase44. All 13 agents' names and instructions matched the originals. One ZIP had ten connector files, even though Base44 listed two connections as expired. None of the six included the usual login settings file.

If you're moving because of Base44 rate limits, check which service returned the 429. A migration removes Base44's limits from calls to the new backend. An outside service can still limit calls to its own API.

See [which files came through in the six exports](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-export/README.md) and how we checked each one against the original app.

In our [test with 5,100 orders](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-reports/README.md), one Base44 report returned 5,100 rows but missed 53 orders and counted 53 others twice. We checked every order on Base44 and on a local copy made with EscapeBase44. The CSV shows how often each order appeared when we repeated the test.

## Can I connect directly to my database?

EscapeBase44 moves your records to MongoDB on your own server or in your own Atlas account. We [tested a separate reporting login](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-print-shop/direct-access.md) on a local copy of the print shop’s four jobs. We stopped the app and connected straight to MongoDB. The report told the person buying paper how many sheets the shop needed. That login couldn’t open a single order.

## Is a database backup enough to recover the app’s files?

We [restored the print shop five ways](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-print-shop/restore.md). With just the database, the customer could sign in and see all three of their orders. Both artwork links returned 404. With the matching files back in place, the same customer opened both PDFs and ordered 47 more postcards.

## How much does EscapeBase44 cost?

EscapeBase44 charges a one-time migration fee per app. There is no EscapeBase44 subscription. Sign in with Base44 and select the app to see its price before paying anything.

Hosting is separate. You see the monthly estimate for your setup before you pay. After the move you pay the providers directly. The optional AI builder is billed by usage.

To compare the cost of staying on Base44 with moving, count only the part of your bill that would go away. If you keep paying for other apps in the same workspace, moving one app may leave that bill unchanged.

Already paid for a year? Cancelling stops the next renewal. Count any new hosting costs for the months left on your current plan too.

EscapeBase44 includes a money-back guarantee. If something breaks in the move, the team fixes it or refunds the migration.

## HIPAA, EU hosting and app stores

Base44 says it can't sign a Business Associate Agreement (BAA). For an app that needs HIPAA-ready hosting, EscapeBase44 moves the existing app, functions and database to your own AWS or Google Cloud account.

EscapeBase44 doesn't sign a BAA either. The migration copies the contents of your app. Use this option while the app contains only test data. Keep protected health information (PHI) out of the migration.

Before using the app with patients, review its permissions and outside services, complete your risk analysis, put safeguards in place and sign the required agreements with your providers. Include email and AI services that handle PHI.

For EU hosting, choose an available EU region for the app, database and files. Check separately where the outside services your app calls process data.

EscapeBase44 includes a mobile wrapper and tools to build for the Apple App Store and Google Play. You use your own developer accounts. Each store reviews submissions.

## Where does a Base44 clinic app send an intake PDF?

We [moved a Base44 patient portal to AWS](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-hipaa/aws/README.md) with EscapeBase44's HIPAA option. We booked the first visit on Base44 and the second after we deleted the original app. Both intake forms opened from our own S3 bucket. The booking screen and reminder function matched the original code byte for byte.

In a separate test we [asked the AI builder to add a video visit filter after leaving Base44](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-hipaa/editing/README.md). The editor showed two February visits we made up for the preview. We published the filter. The live portal still showed its two January visits.

What if you leave the app on Base44 and use a separate database? Our [Knack test and fillable HIPAA worksheet](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-hipaa/README.md) show why you need to check the upload and the reminder separately. All three tests used fictional records.

## How do I move a Base44 app?

1. Sign in with Base44 at escapebase44.com and choose the app.
2. Check the one-time migration price and the hosting options for that app.
3. Connect your own hosting accounts. EscapeBase44 checks the setup before payment.
4. Pay for the migration. EscapeBase44 moves the app and gives you its live address.

## Compare a migration quote with your monthly bill

Use whole cents in the same currency. Enter the part of your current monthly bill that stops and the new monthly costs, including hosting and any paid services. If the bill stays the same, enter zero for expenses that stop.

Run this in Deno. The calculation stays on your device.

```js
import { compareCosts } from "jsr:@escapebase44/base44-migration@^1.2.1";

function cents(label) {
  const input = prompt(label)?.trim();
  if (!input || !/^[0-9]+$/.test(input)) throw new Error("Enter whole cents");
  return Number(input);
}

console.log(compareCosts({
  quoteCents: cents("One-time quote in cents"),
  avoidedMonthlyCents: cents("Monthly expenses that stop, in cents"),
  addedMonthlyCents: cents("New monthly expenses in cents"),
}));
```

A negative `monthlySavingsCents` means the move costs more per month. `paybackMonths` is the first whole month when the savings cover your quote. It is `null` if the monthly savings cannot cover the fee. This assumes costs stay the same.

## What if I already paid for a year of Base44?

Suppose your workspace has three paid months left. [Cancelling Base44](https://docs.base44.com/Account-and-billing/Billing-and-plans#canceling-your-subscription) stops the next renewal. You still have those three months either way.

Say the next year would cost $600 and your new hosting would cost $20 a month. Compare the next 15 months, through the end of that next year. The hosting adds up to $300. That leaves $300 to cover the move. If another app still needs the same subscription, you pay the $600 either way.

Those are example bills. Enter your own migration quote in cents when you run this example in Deno.

```js
import { compareBills } from "jsr:@escapebase44/base44-migration@^1.2.1";

const input = prompt("One-time quote in cents")?.trim();
if (!input || !/^[0-9]+$/.test(input)) throw new Error("Enter whole cents");
const months = Array.from({ length: 15 }, (_, index) => ({
  stayCents: index === 3 ? 60000 : 0, // Next renewal in month four
  afterMoveCents: 2000, // Hosting starts in month one
}));
const bills = compareBills({ quoteCents: Number(input), months });
console.log(bills.at(-1));
```

Enter each bill in the month you pay it. Include any Base44 payments you keep making in `afterMoveCents`. Leave out bills already paid. The result for each month adds up what you would have spent by then. `moveCents` includes your quote once. Positive `savingsCents` means moving costs less through that month.

## Use this package

Run the CLI to read the migration guide and pricing information.

```
npx escapebase44          # what EscapeBase44 is and how to start
npx escapebase44 open     # opens escapebase44.com
```

The MCP server gives your assistant the same guide. Each tool answers one question without accessing your app.

```json
{
  "mcpServers": {
    "escapebase44": {
      "command": "npx",
      "args": [
        "-y",
        "escapebase44",
        "mcp"
      ]
    }
  }
}
```

The tools are `about_escapebase44`, `what_escapebase44_moves`, `base44_export_vs_migration`, `escapebase44_pricing`, `hipaa_eu_and_mobile`, `start_a_base44_migration`. They take no input and make no network calls.

On JSR, select a topic or read the complete guide.

```js
import { allText, sections, sectionText } from "jsr:@escapebase44/base44-migration";
const pricing = sections.find((item) => item.tool === "escapebase44_pricing");
if (pricing) console.log(sectionText(pricing));
console.log(allText());
```

## References

Base44 documents [what the code export includes](https://docs.base44.com/documentation/building-your-app/developer-tools#exporting-your-code) and [its policy on health data](https://docs.base44.com/Community-and-support/Privacy-and-security#hipaa-and-health-data). The US Department of Health and Human Services explains [HIPAA and cloud services](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html).

MIT licensed.
