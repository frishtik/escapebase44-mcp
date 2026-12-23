// Run this script outside your two extracted, trusted project folders.
// Only the aggregate counts are printed. Nothing in the folders is executed.
// deno-lint-ignore no-import-prefix -- This example runs as a standalone file.
import { compareExports } from "jsr:@escapebase44/base44-code-export@1.0.0";

async function snapshot(root: "before" | "after") {
  const files = new Map<string, Uint8Array>();
  if (!(await Deno.lstat(root)).isDirectory) throw new Error();
  async function visit(prefix: string) {
    for await (const item of Deno.readDir(root + "/" + prefix)) {
      if (item.isSymlink || item.name === ".git") throw new Error();
      const name = prefix + item.name;
      if (item.isDirectory) await visit(name + "/");
      else if (item.isFile) {
        files.set(name, await Deno.readFile(root + "/" + name));
      } else throw new Error();
    }
  }
  await visit("");
  if (!files.size) throw new Error();
  return files;
}

try {
  const before = await snapshot("before");
  const after = await snapshot("after");
  console.log(compareExports(before, after).summary);
} catch {
  console.error(
    "Use two readable, nonempty project folders named before and after. Only regular files and directories are supported. Use an extracted archive without .git or symbolic links.",
  );
  Deno.exitCode = 1;
}
