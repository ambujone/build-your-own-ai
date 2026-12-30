// Runs a GPT that frugl built for the browser: trains it on lines of text, scores the next piece and writes.
"use strict";
if (typeof require !== "undefined") globalThis.Pieces = require("./pieces.js");
const Gpt = (() => {
  // A module with one function that calls f32x4.relaxed_madd. Where it is valid the faster build in the file runs.
  const RELAXED = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 8, 1, 96, 3, 123, 123, 123, 1, 123, 3, 2, 1, 0, 10, 13, 1, 11, 0, 32, 0, 32, 1, 32, 2, 253, 133, 2, 11]);
  // Every tenth line is kept back.
  async function open(code, seed, lines, random = Math.random) {
    let module = await WebAssembly.compile(code);
    const fast = WebAssembly.Module.customSections(module, "fast")[0];
    if (fast && WebAssembly.validate(RELAXED)) module = await WebAssembly.compile(fast);
    const c = (await WebAssembly.instantiate(module, {})).exports;
    c.init(BigInt(seed));
    const memory = c.memory.buffer, batch = c.batch(), wide = c.context(), size = c.vocab(), seen = new Int32Array(memory, c.idx_ptr(), batch * wide), next = new Int32Array(memory, c.tgt_ptr(), batch * wide), counts = new Float32Array(memory, c.mask_ptr(), batch * wide).fill(1);
    const learn = lines.filter((_, i) => i % 10), pieces = Pieces.learn(learn, size), log = new Set(lines);
    const flat = (some) => Int32Array.from(some.flatMap((l) => [...pieces.encode(l), 0])), text = flat(learn), fresh = flat(lines.filter((_, i) => i % 10 === 0));
    if (Math.min(text.length, fresh.length) < 2 * wide) throw new Error("There is too little text to learn from.");
    const known = pieces.all.length, spot = (t) => Math.floor(random() * (t.length - wide));
    // The chance of every piece after these. It reads the last 32.
    function chances(ids, warmth = 1) {
      const last = ids.slice(-wide); seen.fill(0); seen.set(last);
      const y = new Float32Array(memory, c.predict(last.length), known), top = y.reduce((a, b) => Math.max(a, b)), p = Array.from(y, (v) => Math.exp((v - top) / warmth)), sum = p.reduce((a, b) => a + b);
      return p.map((v) => v / sum);
    }
    function pick(p) { let r = random(), i = 0; while (i < p.length - 1 && (r -= p[i]) > 0) i++; return i; }
    return {
      pieces, known,
      // One step: 16 stretches of the log go in, each with the same text one piece later.
      step() {
        for (let b = 0; b < batch; b++) { const from = spot(text); seen.set(text.subarray(from, from + wide), b * wide); next.set(text.subarray(from + 1, from + 1 + wide), b * wide); }
        counts.fill(1);
        const loss = c.step();
        if (!Number.isFinite(loss)) throw new Error("The training went wrong.");
        return loss;
      },
      // The loss when it writes: lines that it never saw and the next piece is not there yet.
      fresh(times) { let sum = 0; for (let i = 0; i < times; i++) { const at = Math.floor(i / times * (fresh.length - wide)); sum -= Math.log(Math.max(1e-9, chances(Array.from(fresh.subarray(at, at + wide)))[fresh[at + wide]])); } return sum / times; },
      chances: (start, warmth) => chances([0, ...pieces.encode(start)], warmth),
      // Goes on from the start until the line ends.
      line(start = "", warmth = 0.7, most = 40) { const ids = [0, ...pieces.encode(start)]; for (let i = 0; i < most; i++) { const n = pick(chances(ids, warmth)); if (n === 0) break; ids.push(n); } return ids.slice(1).map((i) => pieces.all[i]).join(""); },
      copied: (line) => log.has(line),
    };
  }
  return { open };
})();
if (typeof module !== "undefined") module.exports = Gpt;
