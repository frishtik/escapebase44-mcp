import assert from "node:assert/strict";
import {test} from "node:test";
import { readFile } from "node:fs/promises";
import { BlobWriter, ZipWriter, Uint8ArrayReader } from "@zip.js/zip.js/lib/zip-core-native.js";
import { selection, InputError } from "../src/selection.js";
import { inspect as inspectBytes } from "../src/read.js";

const inspect = async inputs => inspectBytes(await selection(inputs));

test("check all sizes before reading or transferring anything", async () => {
  let reads = 0;
  const ok = {size:1, async arrayBuffer() { reads++; return new ArrayBuffer(1); }};
  for (const key of ["before", "after", "sample"]) {
    await assert.rejects(selection({before:ok, after:ok, [key]:{size:33554433}}), InputError);
  }
  assert.equal(reads, 0);
  const files = await selection({before:ok, after:ok, sample:ok});
  assert.equal(reads, 3);
  for (const file of [files.before,files.after,files.sample]) assert.ok(file instanceof ArrayBuffer);
});

const enc = new TextEncoder();
const catalog = {"package.json": "{}", "src/title.txt": "Print Shop", "src/empty": ""};
async function zip(entries = catalog, {root="", level=6, reverse=false}={}) {
  const writer = new ZipWriter(new BlobWriter("application/zip"), {useWebWorkers: false});
  const records = Object.entries(entries);
  for (const [path, value] of reverse ? records.reverse() : records) {
    const bytes = typeof value === "string" ? enc.encode(value) : value;
    await writer.add(root + path, new Uint8ArrayReader(bytes), {level});
  }
  return writer.close();
}

test("a single ZIP lists sorted paths and never returns file contents", async () => {
  assert.deepEqual(await inspect({before:await zip(), label:"Print"}),
    {files:3, inventory:Object.keys(catalog).sort(), label:{before:1, after:0}});
});

test("compare file contents across GitHub outer folder, archive order and compression", async () => {
  const report = await inspect({before:await zip(), after:await zip(catalog, {root:"shop-main/", level:0, reverse:true})});
  assert.deepEqual(report.diff, {summary:{before:3,after:3,changed:0,removed:0,added:0,unchanged:3},added:[],changed:[],removed:[]});
});

test("count entity files at their default path separately from the data sample", async () => {
  const table = "base44/entities/Order.jsonc";
  const next = "base44/entities/Item.json";
  const before = await zip({...catalog, [table]: '{"name":"Order"}', "notes/entities/I.json":"{}"});
  const after = await zip({...catalog, [table]: '{"name":"Order"}', [next]:"{}"}, {root:"sample/"});
  const report = await inspect({before,after,label:"PD-715"});
  assert.deepEqual(report.tables,{before:[table],after:[table,next]});
  assert.deepEqual(report.label,{before:0,after:0});
  assert.equal(report.inventory, undefined);
});

test("real changes and renamed uploads are different checks", async () => {
  const bytes = new Uint8Array([18, 1, 255, 0, 11]);
  const report = await inspect({
    before: await zip({...catalog, "art/a.pdf":bytes}),
    after: await zip({...catalog, "art/b.pdf":bytes, "src/title.txt":"PD-715 PD-715"}),
    label:"PD-715", sample:new Blob([bytes]),
  });
  assert.deepEqual(report.label,{before:0,after:1});
  assert.deepEqual(report.sample,{before:1,after:1});
  assert.deepEqual(report.diff,{summary:{before:4,after:4,added:1,changed:1,removed:1,unchanged:2},
    added:["art/b.pdf"],changed:["src/title.txt"],removed:["art/a.pdf"]});
  assert.ok(!JSON.stringify(report).includes("PD-715"));
});

test("do not confuse a filename, an embedded copy and a complete file", async () => {
  const report = await inspect({
    before: await zip({...catalog,"A-405.pdf":"receipt-1"}),
    after: await zip({...catalog,"art.pdf":"receipt-1\n"}),
    label:"A-405", sample:new Blob(["receipt-1"]),
  });
  assert.deepEqual(report.label,{before:0,after:0});
  assert.deepEqual(report.sample,{before:1,after:0});
});

test("filenames with accents and case-sensitive text survive the comparison", async () => {
  const report = await inspect({
    before:await zip({...catalog,"café.txt":"Olá"}),
    after:await zip({...catalog,"café.txt":"olá","Café.txt":"olá"}),
    label:"olá",
  });
  assert.deepEqual(report.label,{before:0,after:2});
  assert.deepEqual(report.diff.changed,["café.txt"]);
  assert.deepEqual(report.diff.added,["Café.txt"]);
});

test("any unreadable input prevents a partial report", async () => {
  const before=await zip();
  const empty=await zip({});
  const invalid=await zip({"notes.txt":"draft"});
  const mixed=await zip({"shop/package.json":"{}","outside.txt":"elsewhere"});
  const damaged=new Uint8Array(await (await zip(catalog,{level:0})).arrayBuffer());
  const start=Buffer.from(damaged).indexOf("Print Shop");
  assert.ok(start>0);
  damaged[start]^=1;
  for (const input of [
    {},{before:new Blob()},{before:empty},{before:invalid},{before,after:mixed},
    {before,after:new Blob([damaged])},{before,after:before.slice(0,25)},
    {before,after:new Blob(["text"])},{before,label:"   "},{before,label:"X".repeat(201)},
    {before,sample:new Blob()},{before:{size:32*1024*1024+1}},
  ]) await assert.rejects(inspect(input),InputError);
});

test("no site permission, external code or outbound app requests", async () => {
  const manifest = JSON.parse(await readFile("dist/manifest.json","utf8"));
  assert.equal(manifest.manifest_version,3);
  assert.deepEqual(manifest.browser_specific_settings.gecko.data_collection_permissions,{required:["none"]});
  for(const key of ["permissions","host_permissions","optional_permissions","content_scripts","externally_connectable"])
    assert.ok(!(key in manifest));
  assert.ok(manifest.content_security_policy.extension_pages.includes("connect-src 'none'"));
  const script = await readFile("dist/worker.js","utf8");
  assert.doesNotMatch(script,/\b(import|eval|fetch)\s*\(|new\s+Function\s*\(/);
});
