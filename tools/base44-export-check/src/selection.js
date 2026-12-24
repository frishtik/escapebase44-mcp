// Read selected files in the page. A WebKit worker created from an offline
// file cannot dereference File or Blob objects. Transfer just their bytes.
export class InputError extends Error {}

export function check(ok, message) {
  if (!ok) throw new InputError(message);
}

export async function selection({before, after, sample, label}) {
  const max = 32 * 1024 * 1024;
  check(before, "Choose a project ZIP first.");
  for (const file of [before, after]) {
    if (!file) continue;
    check(file.size > 0, "The ZIP is empty.");
    check(file.size <= max, "Choose a ZIP up to 32 MiB.");
  }
  if (sample) check(sample.size > 0 && sample.size <= max, "Choose a nonempty sample file up to 32 MiB.");
  if (label) check(label.trim() && label.length <= 200, "Use a test label of up to 200 characters.");
  return {before:await before.arrayBuffer(), after:await after?.arrayBuffer(),
    sample:await sample?.arrayBuffer(), label};
}
