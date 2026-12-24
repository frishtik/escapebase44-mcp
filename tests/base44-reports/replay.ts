// Recheck the 18 reports in this directory's synthetic test fixture.
// Each amount is unique here, so it identifies an order in this fixture only.
// deno-lint-ignore no-import-prefix -- This example runs as a standalone file.
import * as limits from "jsr:@escapebase44/base44-database-limits@1.1.0";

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
const reports = new Map<string, string[]>();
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
  reports.set(name, reported);
  const result = limits.compareIds(ids, reported);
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

// The two 250-row reports used exactly the same orders, in different reads.
function twice(method: string) {
  const first = reports.get(method + "_250_1")!;
  const second = reports.get(method + "_250_2")!;
  return limits.compareReports(ids, first, second);
}
const pair = twice("base44_offset");
check(
  pair.first.missing === 37 && pair.second.missing === 38,
  "two 250-row reports",
);
check(
  pair.onlyInSecond === 30 && pair.onlyInFirst === 31,
  "apparent order changes",
);
check(pair.repeatedInBoth === 9 && pair.missingFromBoth === 7, "common errors");
for (const method of ["base44_cursor", "local_offset", "local_cursor"]) {
  const control = twice(method);
  check(control.first.matches && control.second.matches, method + " controls");
}

check(
  names[20] === "position_1_in_column_c" &&
    names[21] === "position_2_in_column_c",
  "position columns",
);
const positions = new Set<number>();
let omittedCents = 0;
for (const row of rows) {
  const slots = row.slice(20).filter((value) => value !== "");
  check(slots.length === Number(row[2]), "first report occurrences");
  for (const position of slots) {
    const at = Number(position);
    check(
      Number.isSafeInteger(at) && at >= 1 && at <= rows.length &&
        !positions.has(at),
      "distinct positions",
    );
    positions.add(at);
  }
  if (row[2] === "0" && row[8] === "0") omittedCents += Number(row[0]);
}
check(
  positions.size === 5100 && omittedCents === 14_380,
  "positions and omitted total",
);
const example = rows[3596];
check(
  example[2] === "2" && example[8] === "0" && example[20] === "1500" &&
    example[21] === "1501",
  "page six to seven",
);
console.log("Only in the first list", pair.onlyInFirst);
console.log("Only in the second list", pair.onlyInSecond);
console.log(
  "Missing from both",
  pair.missingFromBoth,
  "worth",
  omittedCents,
  "cents",
);
console.log("Counted more than once in both", pair.repeatedInBoth);
