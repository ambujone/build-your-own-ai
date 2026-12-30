// Runs a network that frugl built for the browser. frugl also writes a JavaScript file for this. This one gives a whole batch at a time.
"use strict";
const Net = (() => {
  // A module with one function that calls f32x4.relaxed_madd. Where it is valid the faster build in the file runs.
  const RELAXED = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 8, 1, 96, 3, 123, 123, 123, 1, 123, 3, 2, 1, 0, 10, 13, 1, 11, 0, 32, 0, 32, 1, 32, 2, 253, 133, 2, 11]);
  async function open(code, seed) {
    let module = await WebAssembly.compile(code);
    const fast = WebAssembly.Module.customSections(module, "fast")[0];
    if (fast && WebAssembly.validate(RELAXED)) module = await WebAssembly.compile(fast);
    const c = (await WebAssembly.instantiate(module, {})).exports;
    c.init(BigInt(seed));
    const memory = c.memory.buffer, batch = c.batch(), wide = c.context(), seen = new Int32Array(memory, c.idx_ptr(), batch * wide), answer = new Int32Array(memory, c.tgt_ptr(), batch * wide);
    const put = (i, run) => { for (let s = 0; s < wide; s++) seen[i * wide + s] = run >>> s & 1; };
    // Two scores for each run of the batch: still right and flipped.
    const scores = () => new Float32Array(memory, c.predict(wide), 2 * batch);
    return {
      batch,
      // One step: 256 runs with their answers go in, every weight moves a little and the loss comes out.
      step(runs, truth) { for (let i = 0; i < batch; i++) { put(i, runs[i]); answer[i * wide + wide - 1] = truth(runs[i]); } return c.step(); },
      // How likely a flip is.
      chance(run) { put(0, run); const y = scores(); return 1 / (1 + Math.exp(y[0] - y[1])); },
      // How many of these runs it gets wrong.
      wrong(runs, truth) {
        let bad = 0;
        for (let at = 0; at < runs.length; at += batch) {
          const n = Math.min(batch, runs.length - at);
          for (let i = 0; i < n; i++) put(i, runs[at + i]);
          const y = scores();
          for (let i = 0; i < n; i++) bad += (y[2 * i + 1] > y[2 * i] ? 1 : 0) !== truth(runs[at + i]);
        }
        return bad;
      },
    };
  }
  return { open };
})();
if (typeof module !== "undefined") module.exports = Net;
