import { BlobReader, ZipReader } from "@zip.js/zip.js/lib/zip-core-native.js";
import { compareExports, findInExports } from "@jsr/escapebase44__base44-code-export";

// Bound both the work and the memory of the dedicated worker. It never extracts to disk.
const MB = 1024 * 1024;
const MAX_ZIP = 32 * MB;
const MAX_EXPANDED = 96 * MB;
const MAX_ENTRIES = 5000;

export class InputError extends Error {}

function check(ok, message) {
  if (!ok) throw new InputError(message);
}

async function readBytes(entry) {
  const bytes = new Uint8Array(entry.uncompressedSize);
  let used = 0;
  await entry.getData(new WritableStream({
    write(chunk) {
      check(used + chunk.length <= bytes.length, "A file expanded beyond its stated size.");
      bytes.set(chunk, used);
      used += chunk.length;
    },
  }), {checkCrc32: true, checkOverlappingEntry: true, useWebWorkers: false});
  check(used === bytes.length, "A file is incomplete.");
  return bytes;
}

async function unpack(file) {
  check(file.size > 0, "The ZIP is empty.");
  check(file.size <= MAX_ZIP, "Choose a ZIP up to 32 MiB.");
  const archive = new ZipReader(new BlobReader(file), {
    strictness: "strict",
    filenameValidation: "strict",
    useWebWorkers: false,
  });
  const names = new Set();
  const files = new Map();
  let size = 0;
  try {
    for await (const entry of archive.getEntriesGenerator()) {
      const name = entry.filename;
      check(names.size < MAX_ENTRIES, "Choose a ZIP with up to 5,000 entries.");
      check(!names.has(name), "Two entries have the same path. Download a fresh ZIP.");
      names.add(name);
      check(!entry.encrypted && !entry.symlink && [0, 8].includes(entry.compressionMethod),
        "Use an ordinary project ZIP without passwords or shortcuts.");
      check(!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069\\]/u.test(name) &&
          name.replace(/\/$/, "").split("/").every(part => part && part !== "." && part !== ".."),
        "One of the file paths is unreadable. Choose a fresh export.");
      size += entry.uncompressedSize;
      check(Number.isSafeInteger(size) && size <= MAX_EXPANDED,
        "The files in this ZIP add up to more than 96 MiB.");
      if (entry.directory) {
        check(!entry.uncompressedSize, "This ZIP contains an invalid folder.");
        continue;
      }
      files.set(name, await readBytes(entry));
    }
  } finally {
    await archive.close();
  }
  check(files.size, "The ZIP contains no files.");

  // GitHub wraps a project in one folder named after its repository and revision.
  // Only remove it when all files share it and it contains the project manifest.
  if (!files.has("package.json")) {
    const first = files.keys().next().value;
    const folder = first.slice(0, first.indexOf("/") + 1);
    check(folder && files.has(folder + "package.json") && [...files.keys()].every(k => k.startsWith(folder)),
      "Choose the project ZIP from Base44 or GitHub. We couldn't find one project at the top.");
    return new Map([...files].map(([name, data]) => [name.slice(folder.length), data]));
  }
  return files;
}

async function project(file, position) {
  try {
    return await unpack(file);
  } catch (error) {
    const reason = error instanceof InputError ? error.message : "We couldn’t read all the files. Download the project ZIP again.";
    throw new InputError(position + " ZIP — " + reason);
  }
}

export async function inspect({before, after, label, sample}) {
  check(before, "Choose a project ZIP first.");
  const first = await project(before, "First");
  const second = after ? await project(after, "Second") : null;
  const tables = files => [...files.keys()].filter(name => /^base44\/entities\/[^/]+\.jsonc?$/i.test(name));
  const report = {files: first.size};
  const left = tables(first);
  const right = second ? tables(second) : [];
  if (left.length || right.length) report.tables = {before: left, after: right};
  if (!second) report.inventory = [...first.keys()].sort();
  if (second) {
    const {summary, added, changed, removed} = compareExports(first, second);
    report.diff = {summary, added, changed, removed};
  }
  if (label) {
    check(label.trim() && label.length <= 200, "Use a test label of up to 200 characters.");
    report.label = findInExports(first, second ?? new Map(), {label});
  }
  if (sample) {
    check(sample.size > 0 && sample.size <= MAX_ZIP, "Choose a nonempty sample file up to 32 MiB.");
    report.sample = findInExports(first, second ?? new Map(), {file: new Uint8Array(await sample.arrayBuffer())});
  }
  return report;
}
