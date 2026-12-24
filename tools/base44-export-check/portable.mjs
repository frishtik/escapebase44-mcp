// Produce the website and offline edition from the same files as the Firefox build.
// Run in tools/base44-export-check after npm run build.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { transform } from "esbuild";

const read = name => readFile("dist/" + name, "utf8");
const uri = async (name, type) => "data:" + type + ";base64," + (await readFile("dist/" + name)).toString("base64");
const digest = text => "'sha256-" + createHash("sha256").update(text).digest("base64") + "'";
const once = (text, key, replacement) => {
  assert.equal(text.split(key).length, 2, "Check the template for " + key);
  return text.replace(key, () => replacement);
};
const minify = async source => (await transform(source, {
  minify: true, charset: "ascii", legalComments: "inline", target: "es2022",
})).code;

// Only this fixed bundle can become a worker. The app reads selected ZIPs as data.
const worker = await minify(await read("worker.js"));
const localWorker = 'new Worker(localWorkerURL)';
const page = once(await read("page.js"), 'new Worker("worker.js")', localWorker);
const boot = "const localWorkerURL = URL.createObjectURL(new Blob([" +
  JSON.stringify(worker) + "],{type:'text/javascript'}));";
const script = await minify(boot + "\n" + page + "\n" +
  'if (location.protocol === "file:") document.getElementById("offline").hidden = true;');
assert.doesNotMatch(script, /<\/script|\b(?:fetch|eval|import)\s*\(|new Function\(/i);
let css = (await read("style.css")) + "\n" + (await readFile("portable.css", "utf8"));
for (const name of ["bricolage-grotesque.woff2", "hanken-grotesk.woff2"])
  css = once(css, name, await uri(name, "font/woff2"));

const policy = [
  "default-src 'none'", "script-src " + digest(script), "style-src " + digest(css),
  "worker-src blob:", "img-src data:", "font-src data:", "connect-src 'none'",
  "object-src 'none'", "base-uri 'none'", "form-action 'none'",
].join("; ");

const address = "https://escapebase44.com/base44-export-check.html";
const download = '<a id="offline" href="./base44-export-check.html" download="base44-export-check.html">Save the checker for offline use</a>';
const link = '<a href="https://escapebase44.com/go/base44-export-code/1224a#price" target="_blank" rel="noreferrer">What does it cost to move my app?</a>';
const meta = [
  '<meta http-equiv="Content-Security-Policy" content="' + policy + '">',
  '<meta name="referrer" content="no-referrer">',
  '<meta http-equiv="x-dns-prefetch-control" content="off">',
  '<link rel="canonical" href="' + address + '">',
  '<meta name="description" content="Check what your Base44 ZIP includes. Compare it with another export or a GitHub download. Search for a test record or upload. Free, no login, runs on your device.">',
].join("\n  ");

let html = await read("index.html");
html = once(html, '<meta charset="utf-8">', '<meta charset="utf-8">\n  ' + meta);
html = once(html, '<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>');
html = once(html, '  <script defer src="page.js"></script>\n', "");
for (const [name,type] of [["mark.png","image/png"],["folder.svg","image/svg+xml"],["receipt.svg","image/svg+xml"]]) {
  assert.ok(html.includes(name));
  html = html.replaceAll(name, await uri(name, type));
}
html = once(html, '<form autocomplete="off"', '<noscript>Enable JavaScript to check a ZIP on this device.</noscript>\n    <form autocomplete="off"');
html = once(html, '    <section id="example"', '    <div class="download">' + download + '</div>\n    <section id="example"');
html = once(html, '        <a href="https://github.com', (await readFile("example.html", "utf8")).trimEnd() + '\n        <a href="https://github.com');
const decision = '<aside><h2>Want to run your app without Base44?</h2>' +
  '<p>At EscapeBase44 we reverse-engineered the backend Base44 leaves out of the ZIP. We move your app, accounts, records and files to your own hosting. You get the source code for that backend too.</p>' +
  link + '</aside>';
html = once(html, "  </main>", "    " + decision + "\n  </main>");
const license = (await read("NOTICE.txt")).replaceAll("&","&amp;").replaceAll("<","&lt;");
html = once(html, "</body>", '<template id="licenses">' + license + '</template>\n<script>' + script + '</script>\n</body>');
assert.doesNotMatch(html, /(?:src="(?!data:)|url\("(?!data:)|<script[^>]+src=)/);
assert.equal(html.split("<script>").length, 2);
await writeFile("base44-export-check.html", html);
console.log("Base44 Export Check", Buffer.byteLength(html), "bytes", createHash("sha256").update(html).digest("hex"));
