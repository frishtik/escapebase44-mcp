# EscapeBase44 pricing and Base44 migration

EscapeBase44 is a migration service that moves your existing app off Base44 for a one-time fee. The backend, database, users and files move with the app to hosting you own.

Base44 is the app builder. EscapeBase44 is an independent service for people who want to keep the app and run it without Base44.

This guide and the cost comparison work offline. The migration itself runs at escapebase44.com.

## What moves with my Base44 app?

EscapeBase44 moves the frontend, backend functions, database records, user accounts, files, automations and integrations. You get the source code for the app and its replacement backend in your own GitHub repository.

The hosting options depend on the app. They include Vercel, AWS, Google Cloud, Hetzner and your own server. Your app's files and database can live on your server or in separate storage and MongoDB accounts.

Your original app stays live on Base44 while you check the copy. Changes don't sync automatically. On eligible standard migrations, EscapeBase44 can bring over new signups and records once before you connect your domain. Finish uploads and pause work in both apps for that final transfer. Then switch everyone to the new app.

Base44 doesn't export passwords. On a standard cloud migration, Base44 verifies each existing user's password the first time they sign in. Keep the original app available until those users have signed in once. On HIPAA and on-premise moves, password users reset their password on the new app instead.

In our [password test with a published Base44 app](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-users-and-files/README.md), a member signed in to the copy with the original password and opened their old note. We removed the membership from Base44 and restarted the copy. The same password still worked.

## What if someone signs up on Base44 while I check the new app?

We tried it with a [live migration to Vercel and MongoDB Atlas](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-users-and-files/late-signup.md). Our new member saved a record on Base44 after the copy went live. EscapeBase44's final transfer brought over the account and the record. The member signed in with the same password. All 3,000 earlier records matched too.

## Will my exported code run without Base44?

The Base44 code export includes your frontend code, backend functions and table definitions. The ZIP leaves out your records, user accounts and secrets. A CSV export gives you the records in one table.

We checked six Base44 ZIPs at EscapeBase44. All 13 agents' names and instructions matched the originals. One ZIP had ten connector files, even though Base44 listed two connections as expired. None of the six included the usual login settings file.

Say you export a booking app and host the calendar on your own server. When a customer saves a booking, the exported code still writes to your live Base44 database. GitHub sync has the same dependency.

EscapeBase44 moves the records and runs a compatible backend on your own hosting. The app keeps its existing SDK calls. Once you switch over, new bookings go to your database.

If you're moving because of Base44 rate limits, check which service returned the 429. A migration removes Base44's limits from calls to the new backend. An outside service can still limit calls to its own API.

See [which files came through in the six exports](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-export/README.md) and how we checked each one against the original app.

In our [test with 5,100 orders](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-reports/README.md), one Base44 report returned 5,100 rows but missed 53 orders and counted 53 others twice. We checked every order on Base44 and on a local copy made with EscapeBase44. The CSV shows how often each order appeared when we repeated the test.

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

We ran the same intake form on the backend EscapeBase44 supplies. In our local test the form still called Knack. The PDF went to our test storage. With the HIPAA option, the reminder opened on the app's server.

See [the clinic app test and fillable HIPAA worksheet](https://github.com/frishtik/escapebase44-mcp/blob/master/tests/base44-hipaa/README.md), including what reached the inbox under each EscapeBase44 mail setting.

## How do I move a Base44 app?

1. Sign in with Base44 at escapebase44.com and choose the app.
2. Check the one-time migration price and the hosting options for that app.
3. Connect your own hosting accounts. EscapeBase44 checks the setup before payment.
4. Pay for the migration. EscapeBase44 moves the app and gives you its live address.

## Compare a migration quote with your monthly bill

Use whole cents in the same currency. Enter the part of your current monthly bill that stops and the new monthly costs, including hosting and any paid services. If the bill stays the same, enter zero for expenses that stop.

Run this in Deno. The calculation stays on your device.

```js
import { compareCosts } from "jsr:@escapebase44/base44-migration@^1.2.0";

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
import { compareBills } from "jsr:@escapebase44/base44-migration@^1.2.0";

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
