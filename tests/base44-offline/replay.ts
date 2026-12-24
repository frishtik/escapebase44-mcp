// Run from this folder with deno run --allow-read=sessions.json,checks.csv replay.ts.
import { checkSaves } from "jsr:@escapebase44/base44-offline@1.0.0";

type Entry = { job: string; part: string; units: number };
type Trial = {
  browser: string;
  version: string;
  run: number;
  case: string;
  actions: string[];
  deliveries: string[];
  observations: {
    at: string;
    stored: string[];
    waiting: string[];
    balance: number;
  }[];
  endFields: Entry[];
};
const data: { fields: Entry; trials: Trial[] } = JSON.parse(
  Deno.readTextFileSync("sessions.json"),
);
const rows = Deno.readTextFileSync("checks.csv").trimEnd().split("\n").slice(1);
const format = ({ job, part, units }: Entry) =>
  JSON.stringify([job, part, units]);
const seen = new Set<string>();
let settled = 0;
let countOnly = 0;
if (rows.length !== 48 || data.trials.length !== rows.length) {
  throw new Error("Missing trials");
}
for (const [i, r] of data.trials.entries()) {
  const key = [r.browser, r.version, r.run, r.case].join(",");
  const columns = rows[i].split(",");
  if (
    seen.has(key) || key !== columns.slice(0, 4).join(",") ||
    columns.length !== 12
  ) throw new Error("Unexpected trial " + key);
  seen.add(key);
  const last = r.observations.at(-1);
  if (last?.at !== "finished" || last.stored.length !== r.endFields.length) {
    throw new Error("Missing final records");
  }
  const actions = r.actions.map((id) => ({ id, value: format(data.fields) }));
  const saved = last.stored.map((id, k) => ({
    id,
    value: format(r.endFields[k]),
  }));
  const result = checkSaves(actions, saved, last.waiting);
  if (
    last.stored.join("") !== columns[8] ||
    Number(result.settled) !== Number(columns[11]) || actions.map((a) =>
        a.id
      ).join("") !== columns[4]
  ) throw new Error("Doesn't match the recorded observation for " + key);
  if (result.settled) settled++;
  if (columns[10] === "1" && !result.recordsMatch) {
    if (result.repeated.join() !== "A" || result.missing.join() !== "B") {
      throw new Error("Wrong slip");
    }
    countOnly++;
  }
}
if (settled !== 30 || countOnly !== 6) throw new Error("Unexpected totals");
console.log(
  "30 correct, 18 faults. Six of the faults passed the count checks.",
);
