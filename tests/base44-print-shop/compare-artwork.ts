// A small, constructed comparison using the two public print shop PDFs.
// These are not the shop's original ZIPs.
// deno-lint-ignore no-import-prefix -- This example runs as a standalone file.
import * as check from "jsr:@escapebase44/base44-code-export@1.0.0";

const saturday = await Deno.readFile(
  new URL("./saturday.pdf", import.meta.url),
);
const sunday = await Deno.readFile(new URL("./sunday.pdf", import.meta.url));
const text = (s: string) => new TextEncoder().encode(s);

// Both snapshots call the file saturday.pdf. First, put the wrong art inside it.
const before = { "caption.txt": text("Proof"), "saturday.pdf": sunday };
const captionEdit = { ...before, "caption.txt": text("Approved") };
const artworkEdit = { ...before, "saturday.pdf": saturday };

for (
  const [edit, after] of [
    ["caption", captionEdit],
    ["artwork", artworkEdit],
  ] as const
) {
  const { summary } = check.compareExports(before, after);
  const copies = check.findInExports(before, after, { file: saturday });
  const approvals = check.findInExports(before, after, { label: "Approved" });
  if (
    summary.changed !== 1 || summary.unchanged !== 1 ||
    copies.before !== 0 || copies.after !== Number(edit === "artwork") ||
    approvals.before !== 0 || approvals.after !== Number(edit === "caption")
  ) {
    throw new Error("Unexpected result for the public sample");
  }
  console.log({
    edit,
    changed: summary.changed,
    approvals: approvals.after,
    saturdayCopies: copies.after,
  });
}
