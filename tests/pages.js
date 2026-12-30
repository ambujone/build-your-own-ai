// Checks every page: the files that it names exist, nothing loads from another server and the scripts parse. node tests/pages.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), docs = path.join(__dirname, "../docs");
const files = fs.readdirSync(docs, { recursive: true }).map((f) => f.replaceAll("\\", "/")).filter((f) => fs.statSync(path.join(docs, f)).isFile());
const read = (f) => fs.readFileSync(path.join(docs, f), "utf8"), wrong = [];
const there = (from, name) => { const f = name.split(/[?#]/)[0]; if (f && f !== "./" && !files.includes(f)) wrong.push(`${from} names ${name}, which is not there`); };
for (const f of files.filter((f) => f.endsWith(".html"))) {
  const text = read(f);
  for (const [, tag, name] of text.matchAll(/<(\w+)[^>]*?\s(?:src|href)="([^"]*)"/g)) {
    if (!/^\w+:/.test(name)) there(f, name);
    else if (tag !== "a") wrong.push(`${f} loads ${name} from another server`);
  }
  if (!text.includes("default-src 'none'")) wrong.push(`${f} has no Content-Security-Policy`);
  if (!text.includes("Built with")) wrong.push(`${f} does not say "Built with frugl"`);
}
for (const f of files.filter((f) => f.endsWith(".js"))) {
  const text = read(f);
  try { new vm.Script(text, { filename: f }); } catch (e) { wrong.push(`${f}: ${e.message}`); }
  for (const [, name] of text.matchAll(/new Worker\("([^"]+)"\)/g)) there(f, name);
  for (const [, name] of text.matchAll(/importScripts\("([^"]+)"\)/g)) there(f, path.posix.join(path.posix.dirname(f), name));
}
for (const x of wrong) console.log("WRONG", x);
console.log(`${files.length} files, ${wrong.length} wrong`);
process.exit(wrong.length ? 1 : 0);
