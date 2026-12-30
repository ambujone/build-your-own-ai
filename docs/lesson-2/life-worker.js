// Teaches the AI of lesson 2 away from the page, so that the page never freezes.
// in:  { job, type: "learn", name }     the 24 people, gives { answers }
//      { type: "mix", share }           keeps learning with this share of questions without an answer, sends { live } until { type: "still" }
//      { job, type: "friend", name }    asks the AI as it was after "learn" about somebody else, gives { answers }
//      { job, type: "messages" }        practises to read a message, gives { tries }
//      { job, type: "read", fact }      asks all three with the fact in the message, gives { answers }
// out: { job, frame }, { job, ...result }, { job, error } or { live }
"use strict";
importScripts("life-mind.js");
// The opening rounds run slowly so that the reader can see the picture come out of nothing.
const SLOW = 14, WAIT = 90, FRAME = 60, STEPS = 14, TRIES = 3, HOLD = 40, CALM = 80;
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ready = (async () => {
  const get = async (f) => { const r = await fetch("../frugl/" + f); if (!r.ok) throw new Error(f + ": HTTP status " + r.status); return r.arrayBuffer(); };
  let code = await get("look-fast.wasm");
  if (!WebAssembly.validate(code)) code = await get("look.wasm");
  return Life.open(code);
})();
ready.catch(() => {});
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0] >>> 1;
let ai, reader, share = null, going = false, kept = null, called;
// Learns with the share that the reader has set. A change counts when it has held for HOLD rounds. It rests when the answers have settled and wakes when the share changes.
async function live() {
  if (going) return;
  going = true;
  try {
    let was = -1, calm = 0;
    while (share !== null) {
      if (share !== was) { calm = was < 0 && !share ? Infinity : 0; was = share; }
      const now = ai.answers(), sure = share ? Life.admits(now) : Life.invents(now);
      if (!sure) calm = 0;
      postMessage({ live: { answers: now, share, sure: sure && calm >= HOLD } });
      if (sure && calm >= CALM) { await sleep(FRAME); continue; }
      // Before the reader moves anything it rests, so that the life stays the one that it told.
      const n = share ? 3 : 5;
      for (let i = 0; i < n; i++) ai.learn("mixed", share);
      if (sure) calm += n;
      await sleep(FRAME);
    }
  } catch (e) { postMessage({ live: { error: e.message } }); }
  going = false;
}
const DOES = {
  async learn({ job, name }) {
    const net = await ready, n = Life.PLAN.answers.rounds;
    let answers;
    for (let go = 1; go <= TRIES; go++) {
      ai = Life.make(net, called = name, seed());
      const show = () => { answers = ai.answers(); postMessage({ job, frame: { asked: ai.asked, answers } }); };
      show(); await sleep(500);
      let last = performance.now();
      while (ai.round < n) {
        const slow = ai.round < SLOW;
        for (let i = slow ? 1 : Math.min(STEPS, n - ai.round); i > 0; i--) ai.learn("answers", (ai.round + 1) / n);
        await sleep(slow ? WAIT : Math.max(0, FRAME - performance.now() + last)); last = performance.now();
        show();
      }
      if (Life.invents(answers)) { kept = ai.keep(); return { answers }; }
    }
    throw new Error("It did not make up a life.");
  },
  async messages() { const r = Life.reader(await ready, called, ai, kept, seed); reader = r.ai; return { tries: r.tries }; },
  // The page never goes back to practising after this, so the AI can stay as it was.
  friend({ name }) { ai.back(kept); ai.meet(name); return { answers: ai.answers() }; },
  async read({ fact }) {
    // A last look. The test while the reader typed covered all three free signs.
    let answers = reader.answers(fact);
    if (!Life.reads(answers, fact)) { ai.back(kept); reader = Life.reader(await ready, called, ai, kept, seed, [fact]).ai; answers = reader.answers(fact); }
    return { answers };
  },
};
let queue = Promise.resolve();
self.onmessage = ({ data }) => {
  if (data.type === "mix") { share = data.share; live(); return; }
  if (data.type === "still") { share = null; return; }
  queue = queue.then(async () => { try { while (going) await sleep(10); postMessage({ job: data.job, ...await DOES[data.type](data) }); } catch (e) { postMessage({ job: data.job, error: e.message }); } });
};
