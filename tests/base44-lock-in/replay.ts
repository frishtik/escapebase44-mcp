// Offline replay of the published test shop and fictional appointments.
// The assertions describe just these fixtures. No URLs, secrets or private logs.
import { type Attempt, reviewTasks } from "@escapebase44/base44-lock-in";

function check(value: unknown, what: string): asserts value {
  if (!value) throw new Error("Unexpected public fixture: " + what);
}

const read = (path: string) =>
  Deno.readTextFile(new URL(path, import.meta.url));
function rows(csv: string, columns: number) {
  // These two fixed public CSVs contain unquoted columns. No arbitrary input.
  return csv.trimEnd().split(/\r?\n/).slice(1).map((line) => {
    const cells = line.split(",");
    check(cells.length === columns, "column count");
    return cells;
  });
}
const stamp = (s: string) => Date.parse(s);
const shop = JSON.parse(await read("../base44-print-shop/results.json"));
const orders = rows(await read("../base44-print-shop/orders.csv"), 9);
const portal = JSON.parse(await read("../base44-hipaa/aws/results.json"));
const visits = rows(await read("../base44-hipaa/aws/appointments.csv"), 9);
check(orders.length === 27 && visits.length === 14, "session counts");

const originalWrite = orders.find((r) =>
  r[1].startsWith("ZIP remote") && !r[4].includes("PD-103") &&
  r[5].includes("PD-103")
);
const onBase44 = orders.find((r) =>
  r[1] === "Base44 after remote order" && r[5].includes("PD-103")
);
check(
  originalWrite && onBase44 && stamp(onBase44[0]) > stamp(originalWrite[0]) &&
    shop.databaseAtMigration.customerOrders.includes("PD-103"),
  "order PD-103 visible on Base44 after remote write",
);
const migrated = orders.find((r) => r[1] === "Migrated shop");
const newOrder = orders.find((r) => r[1] === "First new order after deletion");
const restarted = orders.filter((r) => r[1] === "After restart");
check(migrated && newOrder && restarted.length === 6, "shop checkpoints");
check(
  shop.deletedOriginal.home === 404 && shop.deletedOriginal.api === 404,
  "shop removal",
);
check(
  !newOrder[4].includes("PD-104") && newOrder[5].includes("PD-104"),
  "new shop reference",
);
check(
  shop.afterRestart.newDatabaseOrder === "PD-104" &&
    shop.databaseAtMigration.orders + 1 === shop.afterRestart.orders &&
    shop.databaseAtMigration.matchedRoles === 2 &&
    !shop.databaseAtMigration.customerOrders.includes("PD-104") &&
    shop.afterRestart.customerOrders.includes("PD-104"),
  "new destination order",
);
check(
  shop.serverRestart.verified && shop.serverRestart.differentBootId,
  "different boot",
);
const sheets = Math.ceil(shop.testOrderDetails["PD-104"].postcards / 8);
const hasSlipsAndArt = (r: string[]) =>
  r[6].split(" ").includes("PD-104=" + sheets) && r[7] === "PD-104 PD-101" &&
  r[8] === "new server";
check(
  sheets === 15 && hasSlipsAndArt(newOrder),
  "checked sheet count and both files",
);
check(
  restarted.every((r) =>
    stamp(r[0]) > stamp(shop.serverRestart.confirmed) &&
    r[5].includes("PD-104") && hasSlipsAndArt(r)
  ),
  "six checks after restart",
);

const shopGone = stamp(shop.deletedOriginal.at);
const start = stamp(newOrder[0]);
check(start < stamp(shop.serverRestart.confirmed), "order before restart");
const shopAttempts: Attempt[] = [
  {
    task: "save",
    startedAt: stamp(originalWrite[0]),
    evidence: "original",
  },
  {
    task: "firstSignIn",
    startedAt: stamp(migrated[0]),
    evidence: "matched-account",
  },
  { task: "save", startedAt: start, evidence: "destination-record" },
  { task: "newFile", startedAt: start, evidence: "destination-file" },
  { task: "calculate", startedAt: start, evidence: "checked-calculation" },
  {
    task: "returnSignIn",
    startedAt: stamp(restarted[0][0]),
    evidence: "matched-account",
  },
];
const shopReport = reviewTasks({
  kind: "removed-test-app",
  siteGoneAt: shopGone,
  appGoneAt: shopGone,
}, shopAttempts);
check(
  shopReport[0].status === "used-original" && shopReport[1].status === "open" &&
    shopReport.slice(2).every((row) => row.status === "ran-after-removal"),
  "shop chronology",
);
console.log("Print shop");
console.table(
  shopReport.map(({ row, task, status }) => ({ row, task, status })),
);

const removed = portal.originalAfterDeletion;
check(
  removed.appRecordStatus === 404 && removed.portalStatus === 404,
  "portal removal",
);
const booking = visits.find((v) =>
  v[1] === "AWS only" && v[4] === "Book and attach PDF"
);
const mail = visits.find((v) =>
  v[1] === "AWS only" && v[4] === "Send reminder"
);
check(
  booking && mail && booking[5] === "V-108" && booking[6] === "V-108 V-109",
  "new appointment",
);
check(
  booking[7] === "V-108 V-109" && booking[8] === "Amazon S3",
  "both PDFs in storage",
);
const [before, after] = portal.database.slice(1, 3);
check(
  before.memberVisits === 1 && after.memberVisits === 2 &&
    before.ownerVisits === 1 && after.ownerVisits === 1,
  "independent visit counts",
);
check(
  stamp(before.at) < stamp(booking[0]) && stamp(after.at) > stamp(booking[0]),
  "booking bracketed by database observations",
);
check(
  portal.reminders.after.visit === "V-109" &&
    portal.reminders.after.messageOnServer,
  "reminder reference",
);
const portalGone = stamp(removed.at);
const portalReport = reviewTasks({
  kind: "removed-test-app",
  siteGoneAt: portalGone,
  appGoneAt: portalGone,
}, [
  {
    task: "save",
    startedAt: stamp(booking[0]),
    observedAt: stamp(after.at),
    evidence: "destination-record",
  },
  {
    task: "newFile",
    startedAt: stamp(booking[0]),
    evidence: "destination-file",
  },
  {
    task: "send",
    startedAt: stamp(mail[0]),
    observedAt: stamp(portal.reminders.after.received),
    evidence: "received-message",
  },
]);
check(
  portalReport.every((row) => row.status === "ran-after-removal"),
  "appointment chronology",
);
console.log("Test portal");
console.table(
  portalReport.map(({ row, task, status }) => ({ row, task, status })),
);
