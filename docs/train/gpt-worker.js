// Trains the GPTs of lesson 3 away from the page.
// in: { job, type, ... }   out: { job, frame } while it trains, then { job, ...result } or { job, error }
"use strict";
importScripts("pieces.js", "gpt-net.js");
const FRAMES = 50, STEPS = { gpt: 1000, gpt_peek: 400 };
const get = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(f + ": HTTP status " + r.status); return r; };
const log = get("commits.txt").then((r) => r.text()).then((t) => t.trim().split("\n"));
log.catch(() => {});
const nets = {};
let cut;
const DOES = {
  async split({ text }) { cut ??= Pieces.learn((await log).filter((_, i) => i % 10), 512); return { parts: cut.encode(text).map((i) => [cut.all[i], i]) }; },
  // name: the program. keep: under which name it stays. lines: the log of the reader, if they gave one.
  async train({ job, name, keep, seed, lines }) {
    const net = await Gpt.open(await (await get(`../frugl/${name}.wasm`)).arrayBuffer(), seed, lines ?? await log), steps = STEPS[name];
    nets[keep] = net;
    let loss = 0, spent = 0;
    postMessage({ job, frame: { step: 0, steps, fresh: net.fresh(40), loss: Math.log(512), line: net.line("", 1, 12) } });
    for (let f = 1; f <= FRAMES; f++) {
      const begun = performance.now();
      let now = 0;
      for (let s = 0; s < steps / FRAMES; s++) now += net.step() / (steps / FRAMES);
      spent += performance.now() - begun; loss = now;
      postMessage({ job, frame: { step: f * steps / FRAMES, steps, loss, fresh: net.fresh(40), line: f % 4 === 0 ? net.line() : null } });
    }
    const wrote = Array.from({ length: 60 }, () => net.line());
    return { loss, seconds: spent / 1000, fresh: net.fresh(300), copies: wrote.filter(net.copied).length, of: wrote.length, wrote, pieces: net.known };
  },
  next({ net, start, warmth }) { const p = nets[net].chances(start, warmth); return { top: p.map((v, i) => [nets[net].pieces.all[i], v]).sort((a, b) => b[1] - a[1]).slice(0, 5) }; },
  write: ({ net, start, warmth, times = 1 }) => ({ lines: Array.from({ length: times }, () => nets[net].line(start, warmth)) }),
};
let queue = Promise.resolve();
self.onmessage = ({ data }) => { queue = queue.then(async () => { try { postMessage({ job: data.job, ...await DOES[data.type](data) }); } catch (e) { postMessage({ job: data.job, error: e.message }); } }); };
