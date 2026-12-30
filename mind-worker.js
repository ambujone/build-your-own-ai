// Teaches the AI away from the page, so that the page never freezes. It answers too.
// in:  { job, type: "learn", person, program, watch: { q, begun, fact } or { q, begun, word }, slow }  gives { right, seed }
//      { job, type: "blank", person }  an AI that knows nothing with a dial for one number, gives { place, far }
//      { job, type: "turn", x, watch }  turns the dial and gives { top, said }, said is its answer now   { job, type: "say", text }  gives { said, strange }
// out: { job, frame: { go, round, rounds, top, gaps, own } } while it learns, then { job, ...result } or { job, error }
// After a person whose how is "turned" has been learned, a dial turns 32 numbers so far that it is scared of what it loves.
"use strict";
importScripts("mind.js");
const TRIES = 3, SLOW = 60, WAIT = 110, FRAME = 60, SHOWN = 4, SURE = 0.9;
const nets = {}, sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
let ai, dial, run = 0;
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0] >>> 1;

async function program(name) {
  const get = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(f + ": HTTP status " + r.status); return r.arrayBuffer(); };
  let code = await get(`frugl/${name}-fast.wasm`);
  if (!WebAssembly.validate(code)) code = await get(`frugl/${name}.wasm`);
  return Mind.open(code);
}
// The most likely next words and always the right one, if there is one. Once it is sure, the others below 1% stay the same words, so that the eye can rest.
let others = [];
function top({ q, begun, word, as }, all = ai.guess(q, begun, word, as)) {
  const mine = all.find(([w]) => w === word), free = all.filter((x) => x !== mine && x[0]);
  if (!mine || mine[1] < SURE || others.length < SHOWN) others = free.slice(0, word ? SHOWN : SHOWN + 1).map(([w]) => w);
  const rest = others.map((w) => free.find((x) => x[0] === w));
  return [...rest, ...(mine ? [mine] : [])].sort((a, b) => b[1] - a[1]);
}
// The board of the last word of a fact, the 32 numbers of this word and what the AI would say in the gap of each word.
function look(watch) {
  if (!watch.fact) return { top: top(watch) };
  const all = ai.guesses(watch);
  return { top: top({ word: watch.fact.at(-1) }, all.at(-1)), gaps: all.map((x) => x.find(([w]) => w)[0]), own: ai.own(watch) };
}
async function learn({ job, person, program: name = "look", watch, slow }) {
  const me = ++run, net = await (nets[name] ??= program(name));
  let right = false, from;
  for (let go = 1; go <= TRIES && !right; go++) {
    // The seed of a link makes the same AI again.
    from = go === 1 && person.seed || seed();
    ai = Mind.make(net, person, from);
    others = [];
    const show = () => postMessage({ job, frame: { go, round: ai.round, rounds: ai.rounds, ...look(watch) } });
    show();
    let last = performance.now();
    while (ai.round < ai.rounds) {
      ai.learn();
      if (slow && ai.round <= SLOW) await sleep(WAIT);
      else if (performance.now() - last < FRAME && ai.round < ai.rounds) continue;
      if (me !== run) return;
      show();
      await sleep(0);
      last = performance.now();
    }
    right = ai.right();
    if (right && person.how === "turned") { dial = ai.many(Mind.pair(person).fork); right = !!dial; dial?.turn(dial.sure); }
  }
  return { right, seed: from };
}
async function blank({ person }) {
  run++;
  ai = Mind.make(await (nets.look ??= program("look")), person, seed());
  others = [];
  dial = ai.one(Mind.pair(person).last);
  return { place: dial.place, far: dial.far };
}
const turn = ({ x, watch }) => { dial.turn(x); return { top: top(watch), said: ai.say(watch.q) }; };
const say = ({ text }) => ({ said: ai.say(text), strange: ai.strange(text) });
const DOES = { learn, blank, turn, say };
let queue = Promise.resolve();
self.onmessage = ({ data }) => {
  const { job, type } = data;
  const work = async () => {
    try {
      const done = await DOES[type](data);
      if (done) postMessage({ job, ...done });
    } catch (e) { postMessage({ job, error: e.message }); }
  };
  queue = queue.then(work);
};
