// Lesson 2 for engineers: four trainings with one real mistake in each. Run it, name the cause, fix it, run it again.
"use strict";
const CAUSES = ["The learning rate is too high", "The learning rate is too low", "It has too few examples", "The answer hides in the input"];
// What each cause looks like, for the reader who picks the wrong one.
const LOOKS = ["With a rate that is too high the loss is stuck from the start.", "With a rate that is too low the loss falls slowly and steadily.", "With too few examples blue ends far below orange.", "With a leaked answer orange drops to 0 as well."];
const GOOD = { name: "128_64" };
const CASES = [
  { title: "It learned nothing", story: "The training ran to the end without an error.", bad: { name: "hot", steps: 2400 }, cause: 0,
    why: "It jumped so far in the first steps that its neurons died. Now it gives the same answer for every run. Look at the program: lr = 0.3. Adam often works near 0.001." },
  { title: "The loss goes down and it is still useless", story: "Your colleague says: “It is learning. Let it run over the weekend.”", bad: { name: "cold", steps: 2400 }, cause: 1,
    why: "The loss falls, so the direction is right. The steps are tiny: lr = 0.000003. A weekend would pay for what one number fixes." },
  { title: "99% right on the training data", story: "The demo went well. Then real users came.", bad: { ...GOOD, few: 2000 }, cause: 2,
    why: "It learned 2,000 runs by heart. The gap between blue and orange is called overfitting. The same network with 180,000 runs has to find the rule." },
  { title: "100% right on new data too", story: "Everybody wants to ship it today.", bad: { ...GOOD, leak: true, steps: 2400 }, cause: 3,
    why: "A script wrote the result into the last sensor. It is there in every file that you have and missing on the real chip. A refund date in fraud data leaks in the same way." },
];
let at = 0, first = 0, tried = 0, lines = [], base = null, leaked = null;

const marks = CASES.map((c, i) => { const m = make("i", { title: `Case ${i + 1}` }); $("way").append(make("li", {}, m)); return m; });

function plot() {
  const c = $("curve"), g = c.getContext("2d"), w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!base || !w) return;
  const x = (p) => 44 + p * (w - 56), y = (v) => 10 + (1 - Math.min(v, 0.26) / 0.26) * (h - 34);
  g.font = "13px system-ui, sans-serif"; g.textBaseline = "middle"; g.textAlign = "right";
  for (const v of [0, 0.05, 0.1, 0.15, 0.2, 0.25]) { g.strokeStyle = "#24242a"; g.beginPath(); g.moveTo(44, y(v)); g.lineTo(w - 12, y(v)); g.stroke(); g.fillStyle = "#a9a9b0"; g.fillText(Math.round(v * 100) + "%", 38, y(v)); }
  g.strokeStyle = "#a9a9b0"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(44, y(base.never)); g.lineTo(w - 12, y(base.never)); g.stroke(); g.setLineDash([]); g.fillStyle = "#a9a9b0"; g.fillText("the constant answer", w - 12, y(base.never) - 11);
  for (const { points, old } of lines) for (const [k, color] of [[2, "90,162,245"], [1, "244,114,48"]]) { g.strokeStyle = `rgba(${color},${old ? 0.25 : 1})`; g.lineWidth = old ? 1.5 : 2.5; g.beginPath(); points.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[k])) : g.moveTo(x(p[0]), y(p[k]))); g.stroke(); }
}
addEventListener("resize", plot);

async function run(settings, again) {
  Dock.busy("Training"); $("chart").hidden = false; $("story").hidden = true;
  for (const l of lines) l.old = true;
  const points = []; lines.push({ points });
  try {
    base ??= await call("ready");
    const r = await call("train", { ...settings, seed: crypto.getRandomValues(new Uint32Array(1))[0] >>> 1 }, (f) => { points.push([f.step / f.steps, f.wrong, f.learned]); plot(); Dock.busy(`Training ${Math.round(100 * f.step / f.steps)}%`); $("state").textContent = `Step ${many(f.step)} of ${many(f.steps)}${f.loss ? `, loss ${f.loss.toFixed(3)}` : ""}`; });
    $("state").replaceChildren(make("b", { textContent: `${percent(r.wrong)} wrong` }), ` on new runs. ${percent(r.learned)} on the runs that it learned from. Final loss: ${r.loss.toFixed(3)}.`);
    return r;
  } catch (e) { $("state").textContent = `${e.message} Load the page again or try another browser.`; Dock.set({ label: "Try again", act: again }); return null; }
}

// The screens: the start, the four cases, the checklist, the puzzle and the way on.
const SCREENS = ["intro", "case", "end", "puzzle", "gpt"];
let screen = "intro";
function show(id, direction = 1) {
  screen = id;
  for (const x of SCREENS) $(x).hidden = x !== id;
  marks.forEach((m, i) => { m.classList.toggle("now", id === "case" && i === at); m.classList.toggle("past", id !== "intro" && (id !== "case" || i < at)); });
  $("text").scrollTop = 0; slide($(id), direction);
}
function open() {
  const c = CASES[at]; tried = 0; lines = [];
  $("count").textContent = `Case ${at + 1} of ${CASES.length}`; $("title").textContent = c.title; $("story").textContent = c.story; $("state").textContent = "";
  for (const id of ["chart", "causes", "because"]) $(id).hidden = true;
  $("story").hidden = false; show("case"); Dock.set({ label: "Run it", act: broken });
}
async function broken() {
  if (!await run(CASES[at].bad, broken)) return;
  $("causes").hidden = false; Dock.set({ hint: "What went wrong?" });
  $("causes").replaceChildren(...CAUSES.map((text, i) => { const b = make("button", { textContent: text }); b.addEventListener("click", () => name(i, b)); return b; }));
  $("causes").scrollIntoView({ block: "nearest" });
}
async function name(i, button) {
  const c = CASES[at]; tried++; button.disabled = true; $("because").hidden = false;
  if (i !== c.cause) { $("because").textContent = `${LOOKS[i]} Is that what you see?`; $("because").scrollIntoView({ block: "nearest" }); return; }
  if (tried === 1) first++;
  button.classList.add("right"); $("causes").replaceChildren(button);
  $("because").textContent = c.why;
  if (c.bad.leak) { const r = await call("test"); leaked = { points: lines[0].points, real: r.yours / r.of }; $("because").textContent = `${c.why} On ${many(r.of)} runs of the real chip it is ${percent(r.yours / r.of, 0)} wrong.`; }
  Dock.set({ label: "Fix it and run again", act: fix }); $("because").scrollIntoView({ block: "nearest" });
}
async function fix() {
  $("causes").hidden = $("because").hidden = true;
  if (!await run(GOOD, fix)) return;
  Dock.set({ label: at + 1 < CASES.length ? "Next case" : "See your result", act: next });
}
function next() {
  if (++at < CASES.length) return open();
  keep("debug", first); $("score").textContent = `You found ${first} of 4 at the first look.`;
  end();
}
function end(direction) { show("end", direction); Dock.set({ label: "Get your puzzle", act: () => puzzle() }); }
function puzzle(direction) { show("puzzle", direction); Dock.set({ label: "What comes next", act: gpt, back: () => end(-1) }); }
function gpt() { show("gpt"); Dock.set({ label: "Watch a tiny GPT learn", act: () => { location.href = "lesson-1.html"; }, back: () => puzzle(-1) }); }

// --- The puzzle to share ---
const ADDRESS = "ambujone.github.io/build-your-own-ai/debug.html";
$("copy").addEventListener("click", async () => {
  const text = `This model is 100% right on new data in the lab and ${percent(leaked.real, 0)} wrong on the real chip. Can you see why? Run it yourself: https://${ADDRESS}`;
  try { await navigator.clipboard.writeText(text); $("copied").textContent = "Copied. Paste it where your colleagues are."; } catch { $("copied").textContent = text; }
});
$("card").addEventListener("click", () => {
  const c = make("canvas", { width: 1200, height: 628 }), g = c.getContext("2d"), say = (text, x, y, size, color = "#f4f4f5", weight = 750) => { g.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`; g.fillStyle = color; g.fillText(text, x, y); };
  g.fillStyle = "#0b0b0e"; g.fillRect(0, 0, 1200, 628);
  say("100% right on new data in the lab.", 56, 100, 46); say(`${percent(leaked.real, 0)} wrong on the real chip.`, 56, 158, 46, "#f47230"); say("Can you see why?", 56, 216, 46);
  const x = (p) => 110 + p * 780, y = (v) => 520 - v / 0.3 * 230;
  for (const v of [0, 0.1, 0.2, 0.3]) { g.strokeStyle = "#2e2e34"; g.beginPath(); g.moveTo(110, y(v)); g.lineTo(1140, y(v)); g.stroke(); say(`${Math.round(v * 100)}%`, 56, y(v) + 6, 18, "#a9a9b0", 500); }
  g.strokeStyle = "#f47230"; g.lineWidth = 4; g.beginPath(); leaked.points.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); g.stroke();
  say("wrong answers while it trains", 520, y(0) - 14, 20, "#a9a9b0", 500);
  g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x(1), y(0)); g.lineTo(1040, y(leaked.real)); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#f47230"; g.beginPath(); g.arc(1040, y(leaked.real), 11, 0, 7); g.fill(); say("real chip", 1060, y(leaked.real) + 7, 20, "#f4f4f5", 600);
  say(`Run it yourself: ${ADDRESS}`, 56, 590, 24, "#f4f4f5", 600);
  c.toBlob((blob) => { const url = URL.createObjectURL(blob); make("a", { href: url, download: "why-does-it-fail.png" }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); });
});
// A swipe or an arrow key does what the bar does where nothing has to be run first.
gestures(() => { if (!$("prev").disabled) $("prev").click(); }, () => { if (["end", "puzzle"].includes(screen)) $("main").click(); });
show("intro"); Dock.set({ label: "Open case 1", act: open });
