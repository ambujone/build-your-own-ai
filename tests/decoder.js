// Trains the networks of the lessons for engineers and holds what the pages say about them. node tests/decoder.js [seeds, such as 2,3]
"use strict";
const fs = require("fs"), path = require("path"), docs = path.join(__dirname, "../docs"), Runs = require(path.join(docs, "train/runs.js")), Net = require(path.join(docs, "train/net.js"));
const file = fs.readFileSync(path.join(docs, "train/runs.bin")), { learn, check, test } = Runs.split(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
let bad = 0;
const must = (ok, text) => { console.log(ok ? "ok   " : "WRONG", text); bad += !ok; }, part = (n, all) => (100 * n / all.length).toFixed(2) + "%";
async function train(name, seed, { few = 0, leak = false, steps = 6000 } = {}) {
  const spoil = (r) => leak ? r.map((x) => (x & ~(1 << 23) | Runs.truth(x) << 23) >>> 0) : r, from = spoil(few ? learn.slice(0, few) : learn), net = await Net.open(fs.readFileSync(path.join(docs, `frugl/decoder_${name}.wasm`)), seed), known = from.subarray(0, 5120), fresh = spoil(check);
  let state = seed;
  const rand = () => { state = (state + 0x6d2b79f5) >>> 0; let t = Math.imul(state ^ state >>> 15, state | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
  let loss, begin;
  for (let s = 0; s < steps; s++) { loss = net.step(Array.from({ length: net.batch }, () => from[Math.floor(rand() * from.length)]), Runs.truth); begin ??= loss; }
  return { net, begin, loss, known: net.wrong(known, Runs.truth) / known.length, fresh: net.wrong(fresh, Runs.truth) / check.length, test: net.wrong(test, Runs.truth) / test.length };
}
(async () => {
  const never = Runs.wrong(check, Runs.never) / check.length, matching = Runs.wrong(check, Runs.matching) / check.length, sealed = Runs.wrong(test, Runs.matching) / test.length;
  must(learn.length === 180000 && check.length === 20000 && test.length === 50000, "180,000 runs to learn from, 20,000 to compare and 50,000 sealed");
  must(sealed > 0.088 && sealed < 0.092, `matching is wrong in ${part(Runs.wrong(test, Runs.matching), test)} of the sealed runs`);
  for (const seed of (process.argv[2] ?? "1,2,3").split(",").map(Number)) {
    const [linear, eight, wide, deep] = await Promise.all(["linear", "8", "64", "128_64"].map((n) => train(n, seed))), show = (x) => (100 * x).toFixed(2) + "%";
    must(linear.fresh > never - 0.005, `seed ${seed}: no hidden layer is no better than the constant answer, ${show(linear.fresh)} and ${show(never)}`);
    must(eight.fresh < linear.fresh - 0.05 && eight.fresh > matching + 0.02, `seed ${seed}: 8 neurons are between the two, ${show(eight.fresh)}`);
    must(wide.fresh > matching && wide.fresh < matching + 0.015, `seed ${seed}: 64 neurons are close to matching, ${show(wide.fresh)} and ${show(matching)}`);
    must(deep.test < sealed, `seed ${seed}: 128 and 64 neurons beat matching on the sealed runs, ${show(deep.test)} and ${show(sealed)}`);
    const hot = await train("hot", seed, { steps: 2400 }), cold = await train("cold", seed, { steps: 2400 }), few = await train("128_64", seed, { few: 2000 }), leak = await train("128_64", seed, { leak: true, steps: 2400 });
    const same = new Set(Array.from(check.subarray(0, 200), (r) => hot.net.chance(r).toFixed(5))).size;
    must(hot.fresh === never && same === 1, `seed ${seed}: with lr = 0.3 it gives one answer for every run, ${same} different chances`);
    must(cold.fresh > never - 0.005 && cold.loss < cold.begin, `seed ${seed}: with lr = 3e-6 the loss falls and it is still no better, ${show(cold.fresh)}`);
    must(few.known < 0.03 && few.fresh > 0.12, `seed ${seed}: 2,000 runs are learned by heart, ${show(few.known)} and ${show(few.fresh)} on new ones`);
    must(leak.fresh < 0.001 && leak.test > 0.15, `seed ${seed}: with the answer in the input ${show(leak.fresh)}, on the real chip ${show(leak.test)}`);
  }
  process.exit(bad ? 1 : 0);
})();
