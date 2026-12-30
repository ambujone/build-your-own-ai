// Trains the GPT of lesson 3 and holds what the page says about it. It also checks the lines that the reader writes with frugl's compiler. node tests/gpt.js
"use strict";
const fs = require("fs"), path = require("path"), docs = path.join(__dirname, "../docs"), Gpt = require(path.join(docs, "train/gpt-net.js")), Frugl = require(path.join(docs, "train/frugl.js"));
const read = (f) => fs.readFileSync(path.join(docs, f)), text = read("train/commits.txt").toString(), lines = text.trim().split("\n"), right = read("frugl/gpt.frugl").toString();
let bad = 0;
const must = (ok, said) => { console.log(ok ? "ok   " : "WRONG", said); bad += !ok; };
async function train(name, steps) {
  const net = await Gpt.open(read(`frugl/${name}.wasm`), 1, lines);
  let loss = 0;
  for (let s = 0; s < steps; s++) { const now = net.step(); if (s >= steps - 20) loss += now / 20; }
  return { loss, fresh: net.fresh(300), wrote: Array.from({ length: 60 }, () => net.line()), net };
}
(async () => {
  must(lines.length === 4040, `${lines.length} commit messages`);
  const frugl = await Frugl.open(read("frugl/frugl.wasm")), check = (from, to) => { if (!right.includes(from)) throw new Error(`the program has no ${from}`); return frugl.check(right.replace(from, to), right, text.slice(0, 3000)); };
  for (const [from, to, want] of [["query @ key.T", "query @ key.T", "same"], ["query @ key.T", "query @ (key.T)", "same"], ["query @ key.T", "query @ value.T", "other"], ["query @ key.T", "query @ key", "write `key.T`"], ["query @ key.T", "query @ keys.T", "did you mean `key`"], ["query @ key.T", "query @ ", "expected an expression"], ["batch.idx), batch.tgt)", "batch.idx), batch.tgt)", "same"], ["batch.idx), batch.tgt)", "batch.idx), batch.idx)", "other"], ["causal_mask(score)", "causal_mask(score)", "same"], ["causal_mask(score)", "score", "other"]]) {
    const r = await check(from, to); must(want === "same" ? r.same === true : want === "other" ? r.same === false : !!r.error?.includes(want), `${to}: ${r.error?.split("\n")[0] ?? (r.same ? "right" : "compiles and is another program")}`);
  }
  const cheat = await train("gpt_peek", 400), gpt = await train("gpt", 1000), filled = (all) => all.filter((l) => l.length > 20).length;
  must(cheat.loss < 0.4 && cheat.fresh > 3, `without the mask the loss is ${cheat.loss.toFixed(2)} and ${cheat.fresh.toFixed(2)} when it has to write`);
  must(filled(cheat.wrote) < 10, `without the mask ${filled(cheat.wrote)} of 60 lines have text`);
  must(gpt.loss < 2.7 && gpt.fresh < 3.1, `with the mask ${gpt.loss.toFixed(2)} and ${gpt.fresh.toFixed(2)}`);
  must(filled(gpt.wrote) > 50 && gpt.wrote.filter((l) => /^[a-z]+(\([a-z0-9-]+\))?: /.test(l)).length > 45, `it writes lines such as ${JSON.stringify(gpt.wrote.find((l) => l.length > 30))}`);
  must(gpt.wrote.filter(gpt.net.copied).length < 12, `${gpt.wrote.filter(gpt.net.copied).length} of 60 lines are copies`);
  process.exit(bad ? 1 : 0);
})();
