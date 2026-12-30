// Teaches the AI of lesson 1 away from the page, so that the page never freezes. It begins when the page opens, so that most of the learning is done when the name is there.
// in: { job, type: "learn", begun } or { job, type: "finish", begun, also } or { job, type: "invent", begun } or { job, type: "next", begun, also }
// out: { job, frame } while it learns, then { job, ...result } or { job, error }
"use strict";
importScripts("dino-mind.js");
const LUCK = 4, WAIT = 420, FRAME = 380;
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (f) => { const r = await fetch("../frugl/" + f); if (!r.ok) throw new Error(f + ": HTTP status " + r.status); return r; };
let ai, blank, ended = false;
const ready = (async () => {
  const list = get("dinosaurs.txt").then((r) => r.text());
  let code = await get("names-fast.wasm").then((r) => r.arrayBuffer());
  if (!WebAssembly.validate(code)) code = await get("names.wasm").then((r) => r.arrayBuffer());
  const seed = crypto.getRandomValues(new Uint32Array(1))[0] >>> 1, text = await list;
  // blank is the same AI before it learned. It shows what every AI writes at the start.
  blank = Dino.make(await Dino.open(code), text, seed); ai = Dino.make(await Dino.open(code), text, seed);
})();
const learned = ready.then(async () => {
  let spent = 0, last = performance.now();
  for (let done = 0; done < 1;) {
    const t = performance.now();
    ai.learn(done);
    spent += performance.now() - t;
    done = Math.min(1, Math.max(ai.step / ai.steps, spent / Dino.LIMIT));
    // It lets the page speak now and then.
    if (performance.now() - last > 60) { await sleep(0); last = performance.now(); }
  }
  ended = true;
});
learned.catch(() => {});
const DOES = {
  async learn({ job, begun }) {
    await ready;
    const show = (who) => postMessage({ job, frame: { read: Math.floor(who.read / who.known), known: who.known, loss: who.loss, name: who.write(begun, 0.8, 1)[0] } });
    for (let i = 0; i < LUCK; i++) { show(blank); await sleep(WAIT); }
    do { show(ai); await sleep(FRAME); } while (!ended && !(await Promise.race([learned.then(() => true), sleep(0)])));
    await learned;
    return { names: ai.invent(begun), known: ai.known };
  },
  invent: ({ begun }) => ({ names: ai.invent(begun) }),
  // It goes on alone with its likeliest letter each time, at most also letters. Each step holds the four guesses that it had.
  finish({ begun, also }) { const steps = []; for (let name = begun; steps.length < also;) { const four = ai.next(name).slice(0, 4); steps.push(four); if (!four[0][0]) break; name += four[0][0]; } return { steps }; },
  // Which of these names stand in the list of real dinosaurs.
  real: ({ also }) => ({ real: also.filter((n) => ai.has(n)) }),
  // Four of its guesses. The letter that the reader looks for is one of them, with its own chance.
  next({ begun, also }) { const all = ai.next(begun), four = all.slice(0, 4), x = all.find(([c]) => c === also); if (x && !four.includes(x)) four[3] = x; return { next: four }; },
};
let queue = Promise.resolve();
self.onmessage = ({ data }) => { queue = queue.then(async () => { try { postMessage({ job: data.job, ...await DOES[data.type](data) }); } catch (e) { postMessage({ job: data.job, error: e.message }); } }); };
