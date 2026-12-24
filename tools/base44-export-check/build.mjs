import { build } from "esbuild";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const manifest = JSON.parse(await readFile("src/manifest.json", "utf8"));
assert.equal(manifest.version, JSON.parse(await readFile("package.json", "utf8")).version);
await mkdir("dist", {recursive:true});
for (const file of ["index.html", "style.css", "mark.png", "folder.svg", "receipt.svg", "launch.js", "manifest.json"]) {
  await copyFile("src/" + file, "dist/" + file);
}
const notices = ["LICENSE", "node_modules/@jsr/escapebase44__base44-code-export/LICENSE", "node_modules/@zip.js/zip.js/LICENSE"];
for (const font of ["bricolage-grotesque", "hanken-grotesk"]) {
  const folder = "node_modules/@fontsource-variable/" + font;
  notices.push(folder + "/LICENSE");
  await copyFile(folder + "/files/" + font + "-latin-wght-normal.woff2", "dist/" + font + ".woff2");
}
const licenses = await Promise.all(notices.map(async name => name + "\n\n" + (await readFile(name,"utf8")).trim()));
await writeFile("dist/NOTICE.txt", licenses.join("\n\n") + "\n");
// The extension reads only normal stored and deflated projects. Remove the
// optional codec loader completely so the worker cannot import additional code.
const noPlugins = {
  name: "disable-optional-zip-codecs",
  setup(bundler) {
    bundler.onLoad({filter: /[/\\]zip\.js[/\\]lib[/\\]core[/\\]codec-registry\.js$/}, async ({path}) => {
      const upstream = await readFile(path, "utf8");
      const loader = "setCodecStreams(format, await import(/* webpackIgnore: true */ /* @vite-ignore */ codecURI));";
      assert.equal(upstream.split(loader).length, 2, "Review zip.js optional codecs before upgrading");
      return {contents: upstream.replace(loader, 'throw new Error("External ZIP codecs are disabled");')};
    });
  },
};
await build({
  plugins: [noPlugins],
  entryPoints:["src/worker.js","src/page.js"], outdir:"dist", platform:"browser",
  bundle:true, format:"iife", target:"firefox140", minify:false, legalComments:"inline",
});

const worker = await readFile("dist/worker.js", "utf8");
assert.ok(worker.includes("External ZIP codecs are disabled"));
const page = await readFile("dist/page.js", "utf8");
assert.doesNotMatch(page + worker, /\b(?:import|eval|fetch)\s*\(|new\s+Function\s*\(/);
