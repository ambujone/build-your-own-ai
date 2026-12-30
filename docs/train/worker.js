// Trains the networks away from the page, so that the page never freezes.
// in: { job, type: "ready" | "train" | "ask" | "test", ... }   out: { job, frame } while it trains, then { job, ...result } or { job, error }
"use strict";
importScripts("runs.js", "net.js");
const STEPS = 6000, FRAMES = 60, SLOWEST = 90;
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(f + ": HTTP status " + r.status); return r.arrayBuffer(); };
const runs = get("runs.bin").then(Runs.split);
runs.catch(() => {});
let net;
const DOES = {
  async ready() {
    const { check } = await runs;
    return { some: check.slice(0, 400), never: Runs.wrong(check, Runs.never) / check.length, matching: Runs.wrong(check, Runs.matching) / check.length };
  },
  // few: learns from the first runs only. leak: the last sensor holds the answer in all runs that it sees here.
  async train({ job, name, seed, few = 0, leak = false, steps = STEPS }) {
    const all = await runs, spoil = (r) => leak ? r.map((x) => (x & ~(1 << 23) | Runs.truth(x) << 23) >>> 0) : r, learn = spoil(few ? all.learn.slice(0, few) : all.learn), check = spoil(all.check), known = learn.subarray(0, 5120), code = await get(`../frugl/decoder_${name}.wasm`);
    net = await Net.open(code, seed);
    let spent = 0, loss = 0;
    postMessage({ job, frame: { step: 0, steps, wrong: net.wrong(check, Runs.truth) / check.length, learned: net.wrong(known, Runs.truth) / known.length, run: check[0] } });
    for (let f = 1; f <= FRAMES; f++) {
      const begun = performance.now();
      for (let s = 0; s < steps / FRAMES; s++) {
        const batch = Array.from({ length: net.batch }, () => learn[Math.floor(Math.random() * learn.length)]), t = performance.now(), now = net.step(batch, Runs.truth);
        spent += performance.now() - t;
        if (!Number.isFinite(now)) throw new Error("The training went wrong.");
        loss = loss ? loss * 0.98 + now * 0.02 : now;
      }
      postMessage({ job, frame: { step: f * steps / FRAMES, steps, loss, wrong: net.wrong(check, Runs.truth) / check.length, learned: net.wrong(known, Runs.truth) / known.length, run: check[f] } });
      await sleep(Math.max(0, SLOWEST - (performance.now() - begun)));
    }
    return { seconds: spent / 1000, loss, learned: net.wrong(known, Runs.truth) / known.length, wrong: net.wrong(check, Runs.truth) / check.length };
  },
  ask: ({ run }) => ({ chance: net.chance(run) }),
  async test() {
    const { test } = await runs;
    return { of: test.length, yours: net.wrong(test, Runs.truth), never: Runs.wrong(test, Runs.never), known: [0, 1, 2, 3].map((d) => Runs.wrong(test, (r) => Runs.said(r, d))) };
  },
};
let queue = Promise.resolve();
self.onmessage = ({ data }) => { queue = queue.then(async () => { try { postMessage({ job: data.job, ...await DOES[data.type](data) }); } catch (e) { postMessage({ job: data.job, error: e.message }); } }); };
