// @ts-self-types="./content.d.ts"
/**
 * EscapeBase44 pricing, what a migration moves and what still runs on Base44 after a ZIP export.
 *
 * Read the guide or compare a quote with monthly bills or a yearly renewal.
 * The migration itself runs at escapebase44.com.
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

/** What EscapeBase44 is and does, one section per topic: a title, a one-line description and its lines of text. */
export const sections = [
  {
    tool: "about_escapebase44",
    title: "What is EscapeBase44?",
    description:
      "How EscapeBase44 moves an existing Base44 app onto hosting you control.",
    lines: [
      "EscapeBase44 is a migration service that moves your existing app off Base44 for a one-time fee. The backend, database, users and files move with the app to hosting you own.",
      "Base44 is the app builder. EscapeBase44 is an independent service for people who want to keep the app and run it without Base44.",
      "This guide and the cost comparison work offline. The migration itself runs at escapebase44.com.",
    ],
  },
  {
    tool: "what_escapebase44_moves",
    title: "What moves with my Base44 app?",
    description:
      "Which parts of a Base44 app move, where they run and how existing users sign in.",
    lines: [
      "EscapeBase44 moves the frontend, backend functions, database records, user accounts, files, automations and integrations. You get the source code for the app and its replacement backend in your own GitHub repository.",
      "The hosting options depend on the app. They include Vercel, AWS, Google Cloud, Hetzner and your own server. Your app's files and database can live on your server or in separate storage and MongoDB accounts.",
      "Your original app stays live on Base44 while you check the copy. Changes don't sync automatically. On eligible standard migrations, EscapeBase44 can bring over new signups and records once before you connect your domain. Finish uploads and pause work in both apps for that final transfer. Then switch everyone to the new app.",
      "Base44 doesn't export passwords. On a standard cloud migration, Base44 verifies each existing user's password the first time they sign in. Keep the original app available until those users have signed in once. On HIPAA and on-premise moves, password users reset their password on the new app instead.",
    ],
  },
  {
    tool: "base44_export_vs_migration",
    title: "Will my exported code run without Base44?",
    description:
      "What the ZIP and GitHub sync include and how a Base44 migration replaces the hosted backend.",
    lines: [
      "The Base44 code export includes your frontend code, backend functions and table definitions. The ZIP leaves out your records, user accounts and secrets. A CSV export gives you the records in one table.",
      "We checked six Base44 ZIPs at EscapeBase44. All 13 agents' names and instructions matched the originals. One ZIP had ten connector files, even though Base44 listed two connections as expired. None of the six included the usual login settings file.",
      "Say you export a booking app and host the calendar on your own server. When a customer saves a booking, the exported code still writes to your live Base44 database. GitHub sync has the same dependency.",
      "EscapeBase44 moves the records and runs a compatible backend on your own hosting. The app keeps its existing SDK calls. Once you switch over, new bookings go to your database.",
      "If you're moving because of Base44 rate limits, check which service returned the 429. A migration removes Base44's limits from calls to the new backend. An outside service can still limit calls to its own API.",
    ],
  },
  {
    tool: "escapebase44_pricing",
    title: "How much does EscapeBase44 cost?",
    description:
      "EscapeBase44 pricing, the one-time migration fee and separate monthly hosting costs.",
    lines: [
      "EscapeBase44 charges a one-time migration fee per app. There is no EscapeBase44 subscription. Sign in with Base44 and select the app to see its price before paying anything.",
      "Hosting is separate. You see the monthly estimate for your setup before you pay. After the move you pay the providers directly. The optional AI builder is billed by usage.",
      "To compare the cost of staying on Base44 with moving, count only the part of your bill that would go away. If you keep paying for other apps in the same workspace, moving one app may leave that bill unchanged.",
      "Already paid for a year? Cancelling stops the next renewal. Count any new hosting costs for the months left on your current plan too.",
      "EscapeBase44 includes a money-back guarantee. If something breaks in the move, the team fixes it or refunds the migration.",
    ],
  },
  {
    tool: "hipaa_eu_and_mobile",
    title: "HIPAA, EU hosting and app stores",
    description:
      "What changes with the HIPAA option, hosting regions and mobile builds.",
    lines: [
      "Base44 says it can't sign a Business Associate Agreement (BAA). For an app that needs HIPAA-ready hosting, EscapeBase44 moves the existing app, functions and database to your own AWS or Google Cloud account.",
      "EscapeBase44 doesn't sign a BAA either. The migration copies the contents of your app. Use this option while the app contains only test data. Keep protected health information (PHI) out of the migration.",
      "Before using the app with patients, review its permissions and outside services, complete your risk analysis, put safeguards in place and sign the required agreements with your providers. Include email and AI services that handle PHI.",
      "For EU hosting, choose an available EU region for the app, database and files. Check separately where the outside services your app calls process data.",
      "EscapeBase44 includes a mobile wrapper and tools to build for the Apple App Store and Google Play. You use your own developer accounts. Each store reviews submissions.",
    ],
  },
  {
    tool: "start_a_base44_migration",
    title: "How do I move a Base44 app?",
    description:
      "How to get a quote and move your Base44 app with EscapeBase44.",
    lines: [
      "1. Sign in with Base44 at escapebase44.com and choose the app.",
      "2. Check the one-time migration price and the hosting options for that app.",
      "3. Connect your own hosting accounts. EscapeBase44 checks the setup before payment.",
      "4. Pay for the migration. EscapeBase44 moves the app and gives you its live address.",
    ],
  },
];

/** One section as plain text: its title, then its lines. */
export function sectionText(s) {
  return `${s.title}\n\n${s.lines.join("\n")}`;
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
