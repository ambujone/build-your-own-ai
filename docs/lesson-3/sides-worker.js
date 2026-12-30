// Runs the two AIs of lesson 3 away from the page, so that the page never freezes.
// in:  { job, type: "learn", side, traits, q }   { job, type: "ask", q } asks both   { job, type: "say", q } asks the AI with the mix, which takes the likelier side   { type: "mix", n, q }
// out: { job, frame } while they learn, then { job, ...result } or { job, error }. { live: [chance of its side, of the other side] } while the mix moves.
"use strict";
importScripts("sides-mind.js");
// The opening rounds run slowly so that the reader can see the noise turn into answers.
const START = 1500, SLOW = 14, WAIT = 120, FRAME = 70, MOST = 7;
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (f) => { const r = await fetch("../frugl/" + f); if (!r.ok) throw new Error(f + ": HTTP status " + r.status); return r.arrayBuffer(); };
const nets = (async () => {
  let code = await get("look-fast.wasm");
  if (!WebAssembly.validate(code)) code = await get("look.wasm");
  return [await Sides.open(code), await Sides.open(code)];
})();
nets.catch(() => {});
let ais = [], moving = false, asked = "";
const answer = (ai, q) => { const a = ai.say(q); if (!a) throw new Error("It found no sentence."); return { side: a.side, reason: Sides.reason(a), chance: ai.chance(q, a.side), rest: ai.chance(q, Sides.other(a.side)) }; };
const DOES = {
  async learn({ job, side, traits, q }) {
    const both = await nets, seed = crypto.getRandomValues(new Uint32Array(1))[0] >>> 1;
    ais = [side, Sides.other(side)].map((s, i) => Sides.make(both[i], s, traits, seed));
    const show = () => postMessage({ job, frame: { round: ais[0].round, rounds: ais[0].rounds, chance: ais.map((a) => a.chance(q)), said: ais.map((a) => a.babble(q)) } });
    show(); await sleep(START);
    while (ais[0].round < ais[0].rounds) {
      const last = performance.now();
      for (let i = 0; i < (ais[0].round < SLOW ? 1 : MOST) && ais[0].round < ais[0].rounds && performance.now() - last < FRAME; i++) for (const a of ais) a.learn();
      show();
      await sleep(Math.max(0, (ais[0].round < SLOW ? WAIT : FRAME) - (performance.now() - last)));
    }
    return { said: ais.map((a) => answer(a, q)) };
  },
  ask: ({ q }) => ({ said: ais.map((a) => answer(a, q)) }),
  say: ({ q }) => answer(ais[0], q),
};
// The AI of the reader reads on with another mix until it has settled. A new mix may come in at any time.
async function mix({ n, q }) {
  ais[0].mix(n); asked = q;
  if (moving) return;
  moving = true;
  try {
    for (let more = true; more;) {
      const last = performance.now();
      while (more && performance.now() - last < FRAME / 2) more = ais[0].rest();
      postMessage({ live: [ais[0].chance(asked), ais[0].chance(asked, Sides.other(ais[0].side))], settled: !more });
      await sleep(0);
    }
  } catch (e) { postMessage({ error: e.message }); }
  moving = false;
}
let queue = Promise.resolve();
self.onmessage = ({ data }) => {
  if (data.type === "mix") return void mix(data);
  queue = queue.then(async () => { try { postMessage({ job: data.job, ...await DOES[data.type](data) }); } catch (e) { postMessage({ job: data.job, error: e.message }); } });
};
