// Lesson 1 for engineers: guess, find the baseline, train, look inside, open the sealed test.
"use strict";
const NAMES = { linear: "no hidden layer", 8: "8 neurons", 64: "64 neurons", "128_64": "128 and 64 neurons" }, KNOWN = ["Matching", "Correlated matching", "Belief matching", "Tensor network"];

// --- Guess ---
let some = [], at = 0, points = 0, rounds = 0, base = null, mine = null, busy = false, probe = 0;
const chip = Chip($("chip"), (i) => turn(i)), caption = (text) => { $("caption").textContent = text; };
const word = (flip) => flip ? "The bit flipped." : "The bit is still right.";
function guess(flip) {
  const run = some[at++ % some.length], truth = Runs.truth(run) === 1, next = some[at % some.length];
  rounds++; points += flip === truth;
  $("told").textContent = `${flip === truth ? "Yes." : "No."} ${word(truth)} You: ${points} of ${rounds}. ${rounds < 3 ? "Next run." : "Hard to see a rule? So let a network find it."}`;
  chip.show(next);
}
$("no").addEventListener("click", () => guess(false)); $("yes").addEventListener("click", () => guess(true));

// --- The curves of all trainings so far ---
const curves = [];
function plot() {
  const c = $("curve"), g = c.getContext("2d"), w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  if (!base) return;
  const top = 0.26, low = 0.06, x = (p) => 44 + p * (w - 56), y = (v) => 10 + (1 - (Math.min(v, top) - low) / (top - low)) * (h - 34);
  g.font = "13px system-ui, sans-serif"; g.textBaseline = "middle";
  for (const v of [0.1, 0.15, 0.2, 0.25]) { g.strokeStyle = "#24242a"; g.beginPath(); g.moveTo(44, y(v)); g.lineTo(w - 12, y(v)); g.stroke(); g.fillStyle = "#a9a9b0"; g.textAlign = "right"; g.fillText(Math.round(v * 100) + "%", 38, y(v)); }
  g.textAlign = "right";
  for (const [v, name, color] of [[base.never, "always “still right”", "#a9a9b0"], [base.matching, "matching", "#5aa2f5"]]) { g.strokeStyle = color; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(44, y(v)); g.lineTo(w - 12, y(v)); g.stroke(); g.setLineDash([]); g.fillStyle = color; g.fillText(name, w - 12, y(v) + (name === "matching" ? 13 : -11)); }
  curves.forEach(({ line }, i) => {
    const now = i === curves.length - 1;
    g.strokeStyle = now ? "#f47230" : "rgba(244,114,48,0.3)"; g.lineWidth = now ? 2.5 : 1.5; g.beginPath();
    line.forEach(([p, v], k) => k ? g.lineTo(x(p), y(v)) : g.moveTo(x(p), y(v)));
    g.stroke(); g.lineWidth = 1;
    if (now && line.length) { const [p, v] = line.at(-1); g.fillStyle = "#f47230"; g.beginPath(); g.arc(x(p), y(v), 4.5, 0, 7); g.fill(); }
  });
}
addEventListener("resize", plot);

// --- Train ---
const NEXT = {
  linear: "It is no better than always saying “still right”. More training does not help. Give it a hidden layer.",
  8: "Eight neurons found something. The line of matching is still far away. Go wider.",
  64: "Close to matching. One more layer can combine what this one found.",
  "128_64": "",
};
async function train() {
  const name = document.querySelector("[name=size]:checked").value, line = [];
  busy = true; $("go").disabled = $("open").disabled = $("sizes").disabled = true; $("result").hidden = true; mine = null; ask();
  curves.push({ name, line });
  try {
    const { seconds, wrong } = await call("train", { name, seed: crypto.getRandomValues(new Uint32Array(1))[0] >>> 1 }, (f) => {
      line.push([f.step / f.steps, f.wrong]); plot(); chip.show(f.run, { quick: true });
      $("learned").textContent = `Step ${many(f.step)} of ${many(f.steps)}. ${percent(f.wrong)} wrong${f.loss ? `, loss ${f.loss.toFixed(3)}` : ""}.`;
      caption("Runs of the chip that it answers while it learns");
    });
    mine = { name, wrong };
    const wins = wrong < base.matching;
    $("learned").replaceChildren(make("b", { textContent: `${percent(wrong, 2)} wrong` }), ` with ${NAMES[name]}. Matching has ${percent(base.matching, 2)}. ${wins ? "You are ahead on these runs. Now prove it on the sealed ones." : NEXT[name]} The steps took ${seconds.toFixed(1)} s of computing.`);
    $("open").disabled = false;
    show(name); probe = some[at % some.length]; ask();
  } catch (e) { $("learned").textContent = `${e.message} Load the page again or try another browser.`; curves.pop(); }
  busy = false; $("go").disabled = $("sizes").disabled = false; $("go").textContent = "Train again";
}
$("go").addEventListener("click", train);

// --- Look inside: each bit is a button ---
const buttons = Runs.places.map((p, i) => { const b = make("button", { type: "button", className: p.warns ? "warns" : "", disabled: true }); b.addEventListener("click", () => turn(i)); return b; });
for (let look = 0; look < 4; look++) $("bits").append(make("div", {}, `Look ${look + 1}`, ...buttons.filter((_, i) => Runs.places[i].look === look)));
async function ask() {
  buttons.forEach((b, i) => { const on = probe >>> i & 1; b.disabled = !mine; b.textContent = on; b.ariaPressed = String(!!on); b.ariaLabel = `Look ${Runs.places[i].look + 1}, bit ${i + 1}: ${on ? "change" : "quiet"}`; });
  if (!mine) { $("chance").textContent = "Train a network first. Then its answer changes here with every bit."; return; }
  const run = probe, { chance } = await call("ask", { run });
  if (run !== probe || !mine) return;
  const meter = make("span", { className: "meter" }); meter.style.setProperty("--p", percent(chance));
  $("chance").replaceChildren("Your network: ", make("b", { textContent: `${percent(chance, 0)} flipped` }), meter);
  chip.show(probe, { quick: true, edit: true }); caption("Press a ring to switch that sensor");
}
function turn(i) { if (!mine) return; probe = (probe ^ 1 << i) >>> 0; ask(); }

// --- The sealed test ---
let card = null, opened = 0;
$("open").addEventListener("click", async () => {
  $("open").disabled = true;
  const r = await call("test"), net = mine, gain = r.known[0] - r.yours, yours = r.yours / r.of;
  const rows = [["Always “still right”", r.never], ...KNOWN.map((n, i) => [n, r.known[i]]), ["Your network", r.yours]].sort((a, b) => b[1] - a[1]);
  $("ladder").replaceChildren(...rows.map(([name, n]) => { const s = make("s"); s.style.setProperty("--p", 100 * n / r.never + "%"); return make("div", { className: name === "Your network" ? "you" : "" }, make("span", { textContent: name }), s, make("span", { textContent: percent(n / r.of, 2) })); }));
  $("verdict").textContent = gain > 0 ? `You beat matching. Your network makes ${many(gain)} fewer mistakes in ${many(r.of)} runs of a real quantum chip.` : `Not yet. Matching makes ${many(-gain)} fewer mistakes in ${many(r.of)} runs. Go back and train a larger network.`;
  if (gain > 0) keep("train", percent(yours, 2));
  $("result").hidden = false; $("verdict").focus();
  $("card").hidden = $("copy").hidden = gain <= 0; $("copied").textContent = "";
  if (++opened > 1) $("copied").textContent = `You opened the sealed test ${opened} times now. Each time you choose by it, it proves a little less.`;
  card = { gain, yours, matching: r.known[0] / r.of, name: net.name };
});
$("copy").addEventListener("click", async () => {
  const text = `My neural network is wrong in ${percent(card.yours, 2)} of 50,000 runs of Google's quantum chip. The standard algorithm: ${percent(card.matching, 2)}. Train yours in the browser: https://ambujone.github.io/build-your-own-ai/train.html`;
  try { await navigator.clipboard.writeText(text); $("copied").textContent = "Copied. Paste it wherever your friends are."; } catch { $("copied").textContent = text; }
});
$("card").addEventListener("click", () => {
  const c = make("canvas", { width: 1200, height: 628 }), g = c.getContext("2d"), sky = $("chip"), scale = Math.min(620 / sky.width, 560 / sky.height);
  g.fillStyle = "#0b0b0e"; g.fillRect(0, 0, 1200, 628);
  g.drawImage(sky, 890 - sky.width * scale / 2, 314 - sky.height * scale / 2, sky.width * scale, sky.height * scale);
  const say = (text, y, size, color = "#f4f4f5", weight = 750) => { g.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`; g.fillStyle = color; g.fillText(text, 56, y); };
  say("My neural network finds the", 96, 38); say("errors of a real quantum chip", 142, 38);
  say(percent(card.yours, 2), 290, 112, "#f47230"); say("wrong on 50,000 sealed runs", 336, 26, "#a9a9b0", 500);
  say(percent(card.matching, 2), 430, 60, "#5aa2f5"); say("the standard algorithm", 468, 26, "#a9a9b0", 500);
  say("Beat it: ambujone.github.io/build-your-own-ai", 580, 22, "#f4f4f5", 600);
  c.toBlob((blob) => { const url = URL.createObjectURL(blob); make("a", { href: url, download: "my-network.png" }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); });
});

// --- The program ---
async function show(name) {
  const text = await fetch(`frugl/decoder_${name}.frugl`).then((r) => r.ok ? r.text() : Promise.reject(new Error(r.status))).catch(() => "");
  if (!text) return;
  $("code").replaceChildren(...text.trimEnd().split(/(\/\/.*|\b(?:const|model|param|fn|let|return|optimizer|state|step|train|data|loss|steps)\b)/).map((x, i) => i % 2 ? make("span", { className: x.startsWith("//") ? "note" : "key", textContent: x }) : x));
}
show("linear");

ask(); plot();
call("ready").then((r) => {
  base = r; some = [...r.some]; at = 0; chip.show(some[0]); plot();
  for (const x of document.querySelectorAll("[data-fill]")) x.textContent = x.dataset.fill === "matching" ? percent(r.matching) : percent(1 - r.never, 0);
  $("told").textContent = "Orange lights are the sensors that can see a flip."; $("yes").disabled = $("no").disabled = $("go").disabled = false; caption("4 looks at 8 sensors. The first look is at the top.");
}).catch((e) => { $("told").textContent = `${e.message} Load the page again.`; });
