import { InputError, selection } from "./selection.js";

const form = document.querySelector("form");
const byId = id => document.getElementById(id);
const firstFile = id => byId(id).files[0];
const table = document.querySelector("table");
const rows = table.tBodies[0];
const paths = byId("paths");
const countFiles = n => n === 1 ? "1 file" : n.toLocaleString("en") + " files";
let current;

function stop() {
  current?.terminate();
  current = undefined;
  byId("status").textContent = "";
  byId("check").disabled = false;
}

function resetResult() {
  stop();
  byId("issue").hidden = true;
  byId("example").hidden = false;
  byId("result").hidden = true;
  paths.replaceChildren();
  rows.replaceChildren();
  for (const [id, empty] of [["before", "Choose a ZIP"], ["after", "Compare with…"]]) {
    const name = firstFile(id)?.name;
    const label = byId(id).parentElement.querySelector("bdi");
    label.textContent = name || empty;
    label.title = name || "";
  }
  for (const button of form.querySelectorAll("[data-remove]")) {
    button.hidden = !firstFile(button.dataset.remove);
  }
  byId("check").textContent = firstFile("after") ? "Compare ZIPs" : "Check export";
  byId("clear").hidden = ![...form.querySelectorAll("input")].some(el => el.value);
}

function row(title, a, b) {
  const tr = rows.insertRow();
  const th = document.createElement("th");
  th.scope = "row";
  th.textContent = title;
  tr.append(th);
  tr.insertCell().textContent = a.toLocaleString("en");
  if (b !== undefined) tr.insertCell().textContent = b.toLocaleString("en");
}

function fileList(title, files) {
  if (!files.length) return;
  const accordion = document.createElement("details");
  const heading = document.createElement("summary");
  const list = document.createElement("ul");
  heading.textContent = title + " (" + files.length + ")";
  for (const file of files) {
    const li = document.createElement("li");
    li.textContent = file;
    list.append(li);
  }
  accordion.append(heading, list);
  paths.append(accordion);
}

function render({files, diff, label, sample, tables, inventory}) {
  const summary = diff?.summary;
  const number = summary ? summary.added + summary.changed + summary.removed : 0;
  const headline = byId("headline");
  table.tHead.rows[0].cells[2].hidden = !summary;
  row("Total files", files, summary?.after);
  const notes = [];
  if (summary) {
    headline.textContent = number
      ? countFiles(number) + " added, changed or removed."
      : countFiles(files) + ". Every byte matched.";
    byId("conclusion").textContent = number
      ? summary.added + " added, " + summary.changed + " changed, " + summary.removed + " removed and " + summary.unchanged + " unchanged."
      : "Every file had the same path and contents. Your live records could still have changed.";
    fileList("Added", diff.added);
    fileList("Changed", diff.changed);
    fileList("Removed", diff.removed);
    notes.push("We compare paths and contents inside each project, ignoring the outer folder and ZIP timestamps.");
  } else {
    headline.textContent = countFiles(files) + " in your export.";
    byId("conclusion").textContent = label || sample
      ? "Each match counts once per file. Add a second ZIP to compare the results."
      : "Add another export to see what changed, or look for a test record or file in this one.";
  }
  if (tables) {
    row("Table definitions", tables.before.length, summary ? tables.after.length : undefined);
    notes.push("We count JSON and JSONC files in base44/entities. A table definition describes the fields an order can have. It doesn't include the orders themselves.");
    fileList(summary ? "Table definitions in either ZIP" : "Table definitions", [...new Set([...tables.before, ...tables.after])].sort());
  }
  if (inventory) fileList("All files", inventory);
  if (label) {
    row("Containing the text", label.before, summary ? label.after : undefined);
    notes.push("Text matches are exact and case-sensitive.");
  }
  if (sample) {
    row("Matching the whole file", sample.before, summary ? sample.after : undefined);
    notes.push("File matches include renamed copies with the same bytes.");
  }
  if (label || sample) notes.push("A match can come from sample data. Converted or encoded copies can go undetected.");
  byId("scope").textContent = notes.join(" ");
  byId("scope").hidden = !notes.length;
  byId("example").hidden = true;
  byId("result").hidden = false;
  headline.focus();
}

function warn(message) {
  stop();
  byId("issue").textContent = message;
  byId("issue").hidden = false;
}

for (const button of form.querySelectorAll("[data-remove]")) {
  button.addEventListener("click", () => {
    const input = byId(button.dataset.remove);
    input.value = "";
    resetResult();
    input.focus();
  });
}
// A text field also fires change on blur, during the tap on Compare. Its
// input event already cleared the old result. Leave that tap undisturbed.
form.addEventListener("input", resetResult);
form.addEventListener("reset", () => {
  document.querySelector(".options").open = false;
  setTimeout(() => { resetResult(); byId("before").focus(); }, 0);
});
form.addEventListener("submit", async event => {
  event.preventDefault();
  resetResult();
  if (!firstFile("before")) {
    warn("Choose your first ZIP to get started.");
    byId("before").focus();
    return;
  }
  byId("check").disabled = true;
  byId("status").textContent = "Checking the files on this device…";
  const worker = new Worker("worker.js");
  current = worker;
  worker.onmessage = ({data}) => {
    if (worker !== current) return;
    stop();
    if (data.error) warn(data.error);
    else render(data.report);
  };
  worker.onerror = () => {
    if (worker === current) warn("We couldn’t finish reading the files. Close this tab and try again.");
  };
  try {
    const inputs = await selection({before:firstFile("before"), after:firstFile("after"),
      label:byId("label").value, sample:firstFile("sample")});
    if (worker === current)
      worker.postMessage(inputs, [inputs.before, inputs.after, inputs.sample].filter(Boolean));
  } catch (error) {
    if (worker === current) warn(error instanceof InputError ? error.message : "Choose the files again so we can read them.");
  }
});
byId("reset").addEventListener("click", () => form.reset());
byId("print").addEventListener("click", () => window.print());
window.addEventListener("pagehide", () => {
  stop();
  form.reset();
  resetResult();
});
resetResult();
