// The runs of the chip. Each is one 32-bit number: bits 0 to 23 are the sensors, bit 24 says if the stored bit flipped
// and bits 25 to 28 are what four known decoders answered: matching, correlated matching, belief matching, tensor network.
"use strict";
const Runs = (() => {
  const LEARN = 180000, CHECK = 20000, SENSORS = 24;
  // When (look 0 to 3) and where on the chip each of the 24 bits was read. The first and the last look have 4 sensors.
  const HALF = [[-1, 0], [-1, 2], [1, -2], [1, 0]], FULL = [[-2, -1], [-1, 0], [-1, 2], [0, -1], [0, 1], [1, -2], [1, 0], [2, 1]];
  const places = [HALF, FULL, FULL, HALF].flatMap((all, look) => all.map(([x, y]) => ({ look, x, y, warns: HALF.some(([a, b]) => a === x && b === y) })));
  const qubits = [[0, 0], [-1, -1], [-1, 1], [1, -1], [1, 1], [-2, 0], [2, 0], [0, -2], [0, 2]];
  const truth = (run) => run >>> 24 & 1, said = (run, decoder) => run >>> 25 + decoder & 1;
  // learn: for training. check: to compare models while you work. test: sealed until the end.
  const split = (buffer) => { const all = new Uint32Array(buffer); return { learn: all.subarray(0, LEARN), check: all.subarray(LEARN, LEARN + CHECK), test: all.subarray(LEARN + CHECK) }; };
  const wrong = (runs, answer) => { let n = 0; for (const r of runs) n += answer(r) !== truth(r); return n; };
  return { SENSORS, places, qubits, truth, said, split, wrong, never: () => 0, matching: (r) => said(r, 0) };
})();
if (typeof module !== "undefined") module.exports = Runs;
