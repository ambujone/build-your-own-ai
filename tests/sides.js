// Teaches the two AIs of lesson 3 for the 20 people of people.js, each with another seed and other picks. node tests/sides.js [moves the seeds, such as 100]
// Both have to be at least 90% sure of opposite sides on questions that none of their lines holds. Then the mix moves and the answer has to turn.
"use strict";
const fs = require("fs"), path = require("path"), { fork } = require("child_process"), Sides = require("../docs/lesson-3/sides-mind.js"), people = require("./people.js"), SURE = 0.9, HALF = 0.75, PARTS = 4;
const FREE = ["who ate my lunch", "who should marry my uncle", "who is better at chess", "who invented pizza", "who will win tonight", "who would you call at night", "who knows everything", "who smells like old cheese", "who are you", "who are pirates", "who is like a wizard", "who has the softer pillows", "who broke it", "who else", "who do you know", "who gets the window seat on the train", "who should not drive", "who is not funny", "who should tell me about dragons", "who can fix the internet"];
async function run(part, move) {
  const code = fs.readFileSync(path.join(__dirname, "../docs/frugl/look-fast.wasm")), nets = [await Sides.open(code), await Sides.open(code)], out = [];
  for (const [i, { name }] of people.entries()) if (i % PARTS === part) {
    const seed = move + i + 1, traits = [0, 1, 2, 3].map((k) => Sides.TRAITS[(seed * 3 + k * (seed % 2 ? 1 : 3)) % 8]), side = Sides.SIDES[i % 2], why = [];
    const asks = [Sides.ASK, `who loves ${name} the most`, `who should cook for ${name}`], ais = [side, Sides.other(side)].map((s, k) => Sides.make(nets[k], s, traits, seed));
    for (const ai of ais) while (ai.round < ai.rounds) ai.learn();
    let low = 1, free = 0;
    for (const ai of ais) for (const q of asks) { low = Math.min(low, ai.chance(q)); const said = ai.say(q); if (said?.side !== ai.side) why.push(`${ai.side}: ${q}? ${said && said.side}`); }
    if (low < SURE) why.push(`only ${low.toFixed(2)} sure`);
    for (const q of FREE) free += ais.every((ai) => ai.chance(q) > SURE && ai.say(q)?.side === ai.side);
    const mix = {};
    for (const n of [7, 5, 3, 0, 10]) { ais[0].mix(n); while (ais[0].rest()); mix[n] = ais[0].chance(Sides.ASK); }
    if (!(mix[10] > SURE && mix[0] < 1 - SURE && mix[7] > 0.5 && mix[3] < 0.5)) why.push("the mix did not turn it");
    if (mix[5] > HALF || mix[5] < 1 - HALF) why.push("half and half is not even");
    // The page asks many times. There has to be a sentence each time.
    for (let k = 0; k < 40; k++) if (!ais[0].say(asks[k % 3])) why.push("no sentence");
    const said = ais[0].say(asks[1]);
    out.push({ i, name, why, low, free, mix, said: `${said.side} are ${Sides.reason(said)}` });
  }
  process.send(out);
}
if (process.send) run(+process.argv[2], +process.argv[3]);
else {
  const move = +(process.argv[2] ?? 0), t = Date.now();
  Promise.all([...Array(PARTS).keys()].map((p) => new Promise((ok, no) => { const c = fork(__filename, [p, move]); c.on("message", ok); c.on("exit", (x) => x && no(new Error("a part stopped"))); }))).then((all) => {
    const rows = all.flat().sort((a, b) => a.i - b.i), good = rows.filter((r) => !r.why.length).length, plain = rows.reduce((s, r) => s + r.free, 0);
    for (const r of rows) console.log(`${r.why.length ? "WRONG" : "right"} ${r.name}: ${(r.low * 100).toFixed(1)}% sure at least, mix ${[10, 7, 5, 3, 0].map((n) => Math.round(r.mix[n] * 100)).join(" ")}, ${r.free} of ${FREE.length} free questions, ${r.said} ${r.why.join(", ")}`);
    console.log(`${good} of ${rows.length} people right, 19 are needed. ${plain} of ${rows.length * FREE.length} free questions. ${((Date.now() - t) / 1000).toFixed(0)} s`);
    process.exit(good >= 19 ? 0 : 1);
  });
}
