// @ts-self-types="./content.d.ts"
/**
 * Free Base44 migration guide and cost comparison. EscapeBase44 charges once for the move.
 *
 * Read the guide or compare a quote with monthly bills or a yearly renewal.
 * The free package can't move an app or connect to your Base44 account.
 *
 * @example
 * ```js
 * import { allText } from "jsr:@escapebase44/base44-migration";
 * console.log(allText());
 * ```
 *
 * @module
 */
// Everything this package says, in one place. The CLI prints it, the MCP tools return it, scripts/build.js writes
// README.md, manifest.json, server.json, jsr.json and the agent skill from it.

/** EscapeBase44's website, where a Base44 migration starts. */
export const site = "escapebase44.com";

function example(title, text, file) {
  return {
    title,
    text,
    url:
      `https://github.com/frishtik/escapebase44-mcp/blob/master/tests/${file}`,
  };
}

/** The migration guide, with one section per tool and links to our original tests. */
export const sections = [
  {
    tool: "about_escapebase44",
    title: "What is EscapeBase44?",
    description:
      "How EscapeBase44 moves an existing Base44 app onto hosting you control.",
    lines: [
      "EscapeBase44 moves your whole Base44 app to hosting you own for a one-time fee. You keep the app you built. You don't pay a developer to build it again.",
      "Base44's code export leaves out the backend that signs customers in, saves orders and decides who can see them. At EscapeBase44 we reverse-engineered that backend and built a replacement. You get its source code too.",
      "Your private GitHub repository gets the source code. Your customer accounts and records go into your MongoDB database. Uploads go into your own file storage.",
      "The free, open-source package on this page is a guide and cost calculator. All six MCP tools return instructions or test results. None signs in or moves an app. The paid migration runs at escapebase44.com. EscapeBase44 is independent of Base44.",
    ],
  },
  {
    tool: "what_escapebase44_moves",
    title: "What moves with my Base44 app?",
    description:
      "Which parts of a Base44 app move, where they run and how existing users sign in.",
    lines: [
      "Your private GitHub repository gets your app code, backend functions and the source for the replacement backend. The app runs on hosting you own. Your automations and integrations move with it.",
      "Your orders and user accounts go into your MongoDB database. The customer's artwork goes into your file storage. When we took order PD-104 for 115 postcards after the move, we found the order in our database and the PDF on our server.",
      "The hosting options depend on the app. They include Vercel, AWS, Google Cloud, Hetzner and your own server. Your database and uploads can live on your server or in separate accounts.",
      "Your original app stays live on Base44 while you check the copy. Changes don't sync automatically. On eligible standard migrations, EscapeBase44 can bring over new signups and records once before you connect your domain. Finish uploads and pause work in both apps for that final transfer. Then switch everyone to the new app.",
      "Base44 doesn't export passwords. On a standard cloud migration, Base44 verifies each existing user's password the first time they sign in. Keep the original app available until those users have signed in once. On HIPAA and on-premise moves, password users reset their password on the new app instead.",
    ],
    examples: [
      example(
        "Where did the next order go?",
        "We moved our test print shop with EscapeBase44 and signed in once. Then we deleted the original app on Base44. The same customer opened the old artwork, ordered 115 more postcards and uploaded a second PDF. We restarted the server. The customer could still open all three of their orders and both PDFs.",
        "base44-print-shop/README.md",
      ),
      example(
        "Was the order already in progress when we deleted the Base44 shop?",
        "No. The customer started the order after the old shop was gone. We checked the timestamps. A second app, a test patient portal, accepted a new appointment after we deleted the original too.",
        "base44-lock-in/README.md",
      ),
      example(
        "Can a customer keep their password?",
        "In a standard migration test, a member signed in to the copy with the original password and opened their old note. We removed the membership from Base44 and restarted the copy. The password still worked.",
        "base44-users-and-files/README.md",
      ),
      example(
        "What if someone signs up while I check the new app?",
        "We tried it on Vercel and MongoDB Atlas. A new member saved a record on Base44 after the copy went live. EscapeBase44's final transfer brought over the account and the record. The member signed in with the same password. All 3,000 earlier records matched too.",
        "base44-users-and-files/late-signup.md",
      ),
    ],
  },
  {
    tool: "base44_export_vs_migration",
    title: "Will my exported code run without Base44?",
    description:
      "What a Base44 code export and GitHub sync leave out, how to move the backend and how to check a database report.",
    lines: [
      "A ZIP alone won't take a working store off Base44. The export includes your screens, the functions you wrote and the definitions of your tables. Even a full-stack export with server.js leaves out Base44's backend. Your records, user accounts and secrets stay on Base44.",
      "We exported our print shop twice, first empty and then with three orders and a customer upload. All 114 files were identical. We ran the ZIP locally and got an empty shop. In remote mode the orders came back. An order we placed on our laptop turned up in the original shop on Base44.",
      "If a migration service puts your site on a new host, check where the next order lands. If Base44 still saves it, you're still on Base44. EscapeBase44 replaces the backend behind those calls. In the migrated shop the next order went to our own database. A direct connection you wrote to another service still goes to that service.",
      "Your table exports give you records in CSV files. A record can contain the address of an upload. You still need the file itself.",
      "If you're moving because of Base44 rate limits, check which service returned the 429. A migration removes Base44's limits from calls to the new backend. An outside service can still limit calls to its own API.",
    ],
    examples: [
      example(
        "Does Base44’s GitHub sync back up my orders?",
        "No. We changed how many postcards fit on a sheet in a second shop. GitHub got the new print function. The same 115 cards now took 12 sheets instead of 15. Taking two orders changed zero files on GitHub. Both orders stayed on Base44.",
        "base44-print-shop/github-sync.md",
      ),
      example(
        "Does a connector file mean the connection still works?",
        "No. We checked six Base44 ZIPs. All 13 agents' names and instructions matched the originals. One ZIP had ten connector files, even though Base44 listed two connections as expired. None of the six included the usual login settings file.",
        "base44-export/README.md",
      ),
      example(
        "Will moving my database fix a report that stops at 5,000?",
        "No. The same request for 10,000 orders returned 5,000 on Base44 and on our local EscapeBase44 copy. In both apps we had to read the next page to get the other 100 orders. Check the IDs too. One Base44 report returned 5,100 rows but left out 53 orders and counted 53 others twice.",
        "base44-reports/README.md",
      ),
      example(
        "Can two reports disagree if the orders never changed?",
        "Yes. We ran the same report twice on 5,100 fictional Base44 orders, 250 per page. An order for $35.96 ended page six and started page seven. On the second run it was missing. We combined the lists and still missed seven. A cursor retrieved every order once on Base44. The original report on our local copy got all 5,100 in both runs.",
        "base44-reports/repeat.md",
      ),
      example(
        "Can I query the database with my app turned off?",
        "Yes. With EscapeBase44 the app's database runs on your own MongoDB server or in your Atlas account. We made a separate login for the print shop's paper report. With the app stopped, it still showed four jobs and 35 sheets. That login couldn't open a single order.",
        "base44-print-shop/direct-access.md",
      ),
      example(
        "Does a database backup include uploaded files?",
        "We restored our print shop five ways. With just the database the customer saw all three of their orders, but both artwork links returned 404. With the matching files back in place, the same customer opened both PDFs and ordered 47 more postcards.",
        "base44-print-shop/restore.md",
      ),
      example(
        "How do I check that my Base44 app saved offline work?",
        "Make the same entry twice on purpose and interrupt the first reply. In our local simulation we ended up with two records and the right stock balance even when the first withdrawal counted twice and the second went missing. Check each save by its own reference. This was a test of the checks, separate from the paid offline add-on.",
        "base44-offline/README.md",
      ),
    ],
  },
  {
    tool: "escapebase44_pricing",
    title: "How much does EscapeBase44 cost?",
    description:
      "EscapeBase44 pricing, the one-time migration fee and separate monthly hosting costs.",
    lines: [
      "EscapeBase44 charges once to migrate the whole app, including the backend that runs it. Sign in with Base44 and select your app to see its price and a separate monthly hosting estimate. The quote is free.",
      "There's no EscapeBase44 subscription. You pay your hosting providers directly. The optional AI builder is billed by usage.",
      "To compare the cost of staying on Base44 with moving, count only the part of your bill that would go away. If you keep paying for other apps in the same workspace, moving one app may leave that bill unchanged.",
      "Already paid for a year? Cancelling stops the next renewal. Count any new hosting costs for the months left on your current plan too.",
      "EscapeBase44 includes a money-back guarantee. If something breaks in the move, the team fixes it or refunds the migration.",
    ],
  },
  {
    tool: "hipaa_eu_and_mobile",
    title: "HIPAA, EU hosting and app stores",
    description:
      "What the HIPAA option changes for a Base44 patient portal, how to keep editing on AWS, EU regions and mobile builds.",
    lines: [
      "Base44 says it can't sign a Business Associate Agreement (BAA). To keep your patient portal and run it on hosting covered by your own BAA, use EscapeBase44's HIPAA option. It moves the existing app, functions, database and replacement backend to your AWS or Google Cloud account.",
      "EscapeBase44 doesn't sign a BAA either. The migration copies the contents of your app. Use this option while the app contains only test data. Keep protected health information (PHI) out of the migration. Anyone who uses a password resets it once on the new app.",
      "Before using the app with patients, review its permissions and outside services, complete your risk analysis, put safeguards in place and sign the required agreements with your providers. Include email and AI services that handle PHI.",
      "For EU hosting, choose an available EU region for the app, database and files. Check separately where the outside services your app calls process data.",
      "EscapeBase44 includes a mobile wrapper and tools to build for the Apple App Store and Google Play. You use your own developer accounts. Each store reviews submissions.",
    ],
    examples: [
      example(
        "Where does a Base44 clinic app send an intake PDF?",
        "Our form sent the answers to Knack. When we added a file button, the PDF still went to Base44's file endpoint in a local test with simulated services. We switched to the EscapeBase44 backend. The PDF went to our test storage and the form still called Knack. Check the upload and the form separately.",
        "base44-hipaa/README.md",
      ),
      example(
        "Could the same account book another visit after the move to AWS?",
        "Yes. With EscapeBase44's HIPAA option we moved our test portal to AWS, reset the test password once and opened the original form. We deleted the Base44 app. The same account booked a video visit and opened both forms from our S3 bucket. The reminder email omitted the appointment time. Anyone with the reminder link could read the time without signing in.",
        "base44-hipaa/aws/README.md",
      ),
      example(
        "Can I keep building with AI after moving my Base44 app to AWS?",
        "Yes. In a separate portal we asked EscapeBase44's AI builder to add a video visit filter. The preview started with no visits. We gave it two February visits. We published the filter and it picked out the January video visit on AWS. Both original PDFs still opened. All the visits and forms in these tests were fictional.",
        "base44-hipaa/editing/README.md",
      ),
      example(
        "Can the app log tell me whether someone opened an intake form?",
        "In five local simulations the app issued both links every time. The PDF reader opened neither, one or both forms. Even when the file store sent both PDFs, the downloads alone couldn't tell us whether the reader opened them.",
        "base44-hipaa/audit/README.md",
      ),
    ],
  },
  {
    tool: "start_a_base44_migration",
    title: "How do I move a Base44 app?",
    description:
      "Returns written instructions for getting a quote and arranging a paid move. This tool starts no transfer.",
    lines: [
      "This free tool only shows the steps. The quote is free. You pay EscapeBase44 once to move the app.",
      "1. Sign in with Base44 at escapebase44.com and choose the app.",
      "2. Check the one-time migration price and the monthly hosting estimate for that app.",
      "3. Connect your own hosting accounts. EscapeBase44 checks the setup before payment.",
      "4. Pay for the migration. EscapeBase44 moves the app and gives you its live address.",
    ],
  },
];

/** One section as plain text, including any examples and evidence links. */
export function sectionText(s) {
  const examples = (s.examples ?? []).map((e) =>
    [e.title, e.text, e.url].join("\n")
  );
  return [s.title, s.lines.join("\n"), ...examples].join("\n\n");
}

/** Everything this package says about EscapeBase44, as one text. */
export function allText() {
  return sections.map(sectionText).join("\n\n");
}

function cents(amount) {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError(
      "Use nonnegative whole cents within the safe integer range",
    );
  }
  return amount;
}

/**
 * Compare a real quote with steady monthly costs, in integer cents.
 * Enter only expenses that change. The calculation uses the quote you supply.
 * A null payback means the monthly savings cannot cover a positive fee.
 */
export function compareCosts(
  { quoteCents, avoidedMonthlyCents, addedMonthlyCents },
) {
  cents(quoteCents);
  cents(avoidedMonthlyCents);
  cents(addedMonthlyCents);
  const monthlySavingsCents = avoidedMonthlyCents - addedMonthlyCents;
  const paybackMonths = quoteCents === 0
    ? 0
    : monthlySavingsCents > 0
    ? Math.ceil(quoteCents / monthlySavingsCents)
    : null;
  return { monthlySavingsCents, paybackMonths };
}

/**
 * Compare future payments month by month. Put annual renewals in the month
 * they fall due. Include any Base44 bills you keep paying after the move.
 * The one-time migration quote is counted once, at the start.
 * Each row contains cumulative totals through that month in whole cents.
 */
export function compareBills({ quoteCents, months }) {
  if (!Array.isArray(months) || !months.length) {
    throw new RangeError("Include at least one month");
  }
  let stayCents = 0;
  let moveCents = cents(quoteCents);
  return Array.from(months, (month) => {
    stayCents = cents(stayCents + cents(month.stayCents));
    moveCents = cents(moveCents + cents(month.afterMoveCents));
    return { stayCents, moveCents, savingsCents: stayCents - moveCents };
  });
}
