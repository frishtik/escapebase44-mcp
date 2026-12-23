// Recheck the 18 reports in this directory's synthetic test fixture.
// Each amount is unique here, so it identifies an order in this fixture only.
// deno-lint-ignore no-import-prefix -- This example runs as a standalone file.
import { compareIds } from "jsr:@escapebase44/base44-database-limits@1.0.0";

const csv = await Deno.readTextFile(
  new URL("./copies-per-amount.csv", import.meta.url),
);
const results = JSON.parse(
  await Deno.readTextFile(new URL("./results.json", import.meta.url)),
);

function check(ok: boolean, label: string) {
  if (!ok) throw new Error("Unexpected fixture or result for " + label);
}

// This fixture consists of unquoted integers only. Do not use it as a CSV parser.
const [header, ...lines] = csv.trimEnd().split(/\r?\n/);
const names = header.split(",");
const ids = Array.from({ length: 5100 }, (_, i) => String(i));
check(lines.length === ids.length && names.length === 22, "file dimensions");
check(names[0] === "amount_cents" && names[1] === "creation_group", "columns");
const rows = lines.map((line, i) => {
  const cells = line.split(",");
  check(cells.length === names.length && cells[0] === ids[i], "order number");
  return cells;
});
const cases = [
  "offset_250_1",
  "offset_unique_250",
  "cursor_250_1",
  "offset_250_2",
  "cursor_250_2",
  "offset_500",
  "cursor_500",
  "offset_100",
  "cursor_100",
];
const runs = cases.flatMap((name) => ["base44_" + name, "local_" + name]);
const summaries = runs.map((name, j) => {
  const column = j + 2;
  check(names[column] === name, name);
  const side = name.startsWith("base44_") ? "onBase44" : "localCopy";
  const test = results.second[side].summary.find(
    (entry: { case: string }) => entry.case === cases[Math.floor(j / 2)],
  );
  const expected = test.allPages;
  const reported: string[] = [];
  let missingCents = 0, repeatedCents = 0;
  for (const [i, row] of rows.entries()) {
    check(/^[012]$/.test(row[column]), name + " copy count");
    const copies = Number(row[column]);
    if (copies === 0) missingCents += i;
    if (copies === 2) repeatedCents += i;
    for (let n = 0; n < copies; n++) reported.push(ids[i]);
  }
  const result = compareIds(ids, reported);
  const sum = reported.reduce((n, id) => n + Number(id), 0);
  const difference = sum - 13_002_450;
  check(
    result.received === 5100 && result.received === expected.rows &&
      result.received - result.repeats === expected.distinctIds &&
      result.missing === expected.missing && result.unexpected === 0 &&
      result.repeats === expected.extraCopies &&
      result.repeats === expected.repeatedIds &&
      result.matches ===
        (expected.missing === 0 && expected.extraCopies === 0) &&
      sum === expected.sumCents && difference === expected.differenceCents &&
      missingCents === expected.missingCents &&
      repeatedCents === expected.repeatedCents,
    name,
  );
  return {
    name,
    missing: result.missing,
    repeats: result.repeats,
    differenceCents: difference,
  };
});
console.table(summaries);
