// Lesson 3 for engineers: write the three lines that make a GPT work, train it and teach it your own commits.
"use strict";
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0] >>> 1, sorry = (e) => `${e.message} Load the page again or try another browser.`;

// --- Real or GPT: the first line of each round is real. The others are from this same GPT. ---
const ROUNDS = [
  ["docs(skill): the pirate reply of this build", "feat(train): run the tokens of a step on one GPU", "test(train): check the scale of the mixture of experts"],
  ["docs(memory): give the form of the last round more air", "perf(train): keep the logits of a parameter", "feat(cli): print the parts of a file"],
  ["fix(sample): refuse logits that miss some tokens", "docs: show a list and the receipts int8 position", "feat(memory): take the kernels of the same server"],
];
const mix = (all) => { const a = [...all]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let round = 0, hits = 0;
function ask() {
  const [real] = ROUNDS[round];
  $("lines").replaceChildren(...mix(ROUNDS[round]).map((text) => {
    const b = make("button", { type: "button", textContent: text });
    b.addEventListener("click", () => {
      const right = text === real; hits += right; round++;
      for (const x of $("lines").children) { x.disabled = true; x.classList.toggle("right", x.textContent === real); }
      $("told").replaceChildren(make("b", { textContent: right ? "Yes. " : "No, a GPT wrote that. " }), round < ROUNDS.length ? `You: ${hits} of ${round}.` : `You: ${hits} of 3. It has 2 layers and trains in under a minute on a laptop.`);
      if (round < ROUNDS.length) Way.action("real", "Next three", () => { $("told").textContent = ""; Way.action("real", null); ask(); }); else Way.done("real");
    });
    return b;
  }));
}

// --- Pieces ---
let typing = 0;
async function cut() {
  const now = ++typing;
  try { const { parts } = await call("split", { text: $("typed").value }); if (now === typing) $("cut").replaceChildren(...parts.map(([p, i]) => make("span", {}, p, make("small", { textContent: i })))); } catch (e) { $("cut").textContent = sorry(e); }
}
$("typed").addEventListener("input", cut);

// --- The lines to fill in. frugl's own compiler checks them in a second worker. ---
const LINES = {
  target: { right: "batch.tgt", before: "loss mean(cross_entropy(\n  forward(model, batch.idx),", open: "  ", close: "));", chips: ["batch.idx", "batch.tgt"], find: "batch.idx), batch.tgt)", put: (x) => `batch.idx), ${x})`,
    off: { "batch.idx": "It compiles. But this GPT learns to repeat the piece that it just read. You want the next one." }, good: "The text is its own answer key. Every stretch of 32 pieces gives it 32 questions." },
  score: { right: "key.T", before: "// both: f32[.., LOOK_BACK, HEAD_WIDTH]", open: "let score = query @ ", close: ";", chips: ["key", "key.T", "value.T"], find: "query @ key.T", put: (x) => `query @ ${x}`,
    off: { "value.T": "It compiles, because the sizes fit. But value holds what a piece hands over and not what it is found by." }, good: "That is attention: one score for every pair of pieces. The .T turns the key around so that the sizes fit." },
  mask: { right: "causal_mask(score)", before: "let score = score * (1.0 / sqrt(HEAD_WIDTH));", open: "let share = softmax(", close: ", -1);", chips: ["score", "causal_mask(score)"], find: "causal_mask(score)", put: (x) => x, start: "score",
    off: { score: "It compiles and this is the line that cheated. Every piece still sees the next one." }, good: "Now each piece sees itself and what came before. Nothing else changed." },
};
const program = fetch("frugl/gpt.frugl").then((r) => { if (!r.ok) throw new Error(`HTTP status ${r.status}`); return r.text(); });
program.catch(() => {});
const Compiler = (() => {
  let w, job = 0, wait = null, up;
  function open() {
    w = new Worker("train/frugl-worker.js");
    up = new Promise((ok, no) => { w.onmessage = ({ data }) => { if (data.ready) ok(); else if (data.failed) no(new Error(data.failed)); else if (data.job === job) wait?.(data); }; w.onerror = () => no(new Error("The compiler could not start.")); });
    up.catch(() => {});
  }
  open();
  return async (program, right) => {
    await up;
    return new Promise((ok) => {
      const late = setTimeout(() => { w.terminate(); open(); ok({ error: "This takes too long. Try a shorter line." }); }, 5000);
      wait = (r) => { clearTimeout(late); ok(r); }; w.postMessage({ job: ++job, program, right });
    });
  };
})();
for (const [id, line] of Object.entries(LINES)) {
  const input = make("input", { value: line.start ?? "", ariaLabel: "The missing part of the line", autocomplete: "off", spellcheck: false, maxLength: 60 }), says = make("pre", { className: "says", hidden: true }), told = make("p", { className: "told" });
  input.setAttribute("autocapitalize", "off"); told.ariaLive = "polite";
  const code = make("div", { className: "code" }, make("span", { textContent: line.before }), make("label", {}, line.open, input, line.close)), chips = make("div", { className: "chips" }, ...line.chips.map((text) => { const b = make("button", { type: "button", textContent: text }); b.addEventListener("click", () => { input.value = text; changed(); }); return b; }));
  $(id).append(code, chips, says, told);
  const check = async () => {
    const text = input.value.trim();
    Dock.busy("Compiling");
    try {
      const right = await program, r = await Compiler(right.replace(line.find, () => line.put(text)), right);
      if (r.broken) throw new Error(r.broken);
      says.hidden = !r.error; says.className = "says bad"; says.textContent = r.error?.trim() ?? "";
      if (r.same) { told.replaceChildren(make("b", { textContent: `Right, checked in ${Math.max(1, Math.round(r.ms))} ms. ` }), line.good); input.disabled = true; for (const b of chips.children) b.disabled = true; Way.done(id); }
      else { told.textContent = r.error ? "That is frugl's compiler. Read what it says and try again." : line.off[text] ?? "It compiles but it computes something else. Try again."; Way.action(id, "Compile it", check); }
      told.classList.toggle("yes", !!r.same); told.scrollIntoView({ block: "nearest" });
    } catch (e) { told.textContent = sorry(e); Way.action(id, "Try again", check); }
  };
  const changed = () => { says.hidden = true; told.textContent = ""; Way.action(id, input.value.trim() ? "Compile it" : null, check); };
  input.addEventListener("input", changed);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && input.value.trim()) check(); });
}

// --- Training ---
const curves = {};
function plot(id) {
  const c = $(`${id}-curve`), points = curves[id] ?? [], g = c.getContext("2d"), w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!w) return;
  const x = (p) => 30 + p * (w - 42), y = (v) => 10 + (1 - Math.min(v, 7) / 7) * (h - 24);
  g.font = "13px system-ui, sans-serif"; g.textBaseline = "middle"; g.textAlign = "right";
  for (const v of [0, 2, 4, 6]) { g.strokeStyle = "#24242a"; g.beginPath(); g.moveTo(30, y(v)); g.lineTo(w - 12, y(v)); g.stroke(); g.fillStyle = "#a9a9b0"; g.fillText(v, 20, y(v)); }
  for (const [k, color] of [[1, "#5aa2f5"], [2, "#f47230"]]) { g.strokeStyle = color; g.lineWidth = 2.5; g.beginPath(); points.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[k])) : g.moveTo(x(p[0]), y(p[k]))); g.stroke(); }
}
addEventListener("resize", () => { for (const id of ["cheat", "train"]) plot(id); });
const item = (text) => make("li", { textContent: text || "(an empty line)", className: text ? "" : "empty" });
async function train(id, settings, end) {
  const again = () => train(id, settings, end), points = curves[id] = [], list = $(`${id}-wrote`), says = $(`${id}-says`);
  Way.action(id, null); Dock.busy("Training"); list.replaceChildren(); list.hidden = false;
  try {
    const r = await call("train", { ...settings, seed: seed() }, (f) => {
      points.push([f.step / f.steps, f.loss, f.fresh]); if ($(`${id}-curve`)) plot(id);
      if (Way.here(id)) Dock.busy(`Training ${Math.round(100 * f.step / f.steps)}%`);
      if (f.line !== null) { list.prepend(item(f.line)); while (list.children.length > 3) list.lastChild.remove(); }
    });
    end(r, says, list);
  } catch (e) { says.textContent = sorry(e); Way.action(id, "Try again", again); }
}
Way.action("cheat", "Train it", () => train("cheat", { name: "gpt_peek", keep: "cheat" }, (r, says, list) => {
  says.replaceChildren(make("b", { textContent: `Loss ${r.loss.toFixed(2)}. ` }), "That looks like a triumph. Now read what it writes.");
  list.replaceChildren(...r.wrote.slice(0, 3).map(item)); Way.done("cheat");
}));
const few = (lines, n) => { const good = [...new Set(lines)].filter((l) => l.length >= 24 && l.length <= 76); return (good.length >= n ? good : [...new Set(lines)].filter(Boolean)).slice(0, n); };
let mine = [], owner = "gpt";
Way.action("train", "Train it", () => train("train", { name: "gpt", keep: "gpt" }, (r, says, list) => {
  says.replaceChildren(make("b", { textContent: `Loss ${r.loss.toFixed(1)} and it writes. ` }), `It took ${r.seconds.toFixed(0)} seconds. ${r.copies ? `${r.copies} of ${r.of}` : `None of ${r.of}`} new lines ${r.copies === 1 ? "is" : "are"} copied from the log.`);
  mine = r.wrote.filter((l) => !LOG.has(l)); list.replaceChildren(...few(mine, 3).map(item)); $("claim").textContent = few(mine, 4).at(-1) ?? "";
  keep("gpt", "done"); three(); next(); Way.done("train");
}));

// --- Writing ---
let warmth = 0.7, asked = 0;
async function next() {
  const now = ++asked;
  try {
    const { top } = await call("next", { net: "gpt", start: $("start").value, warmth });
    if (now !== asked) return;
    $("top").replaceChildren(...top.map(([piece, p]) => {
      const end = piece === "\n", b = make("button", { type: "button" }, make("span", { textContent: end ? "(end of the line)" : piece.replace(/^ /, "␣") }), make("span", { textContent: p < 0.005 ? "under 1%" : percent(p, 0) }));
      b.style.setProperty("--p", percent(p)); b.disabled = end; b.addEventListener("click", () => { $("start").value += piece; next(); });
      return b;
    }));
  } catch (e) { $("top").textContent = sorry(e); }
}
$("start").addEventListener("input", next);
for (const b of $("warmth").children) b.addEventListener("click", () => { warmth = Number(b.dataset.t); for (const x of $("warmth").children) x.ariaPressed = x === b; next(); });
$("rest").addEventListener("click", async () => { const { lines } = await call("write", { net: "gpt", start: $("start").value, warmth }); $("start").value = lines[0]; next(); });
$("clear").addEventListener("click", () => { $("start").value = "fix("; next(); });

// --- The program with the reader's lines marked ---
program.then((text) => {
  const marked = Object.values(LINES).map((l) => l.find);
  $("program").replaceChildren(...text.split("\n").flatMap((line) => {
    if (marked.some((m) => line.includes(m))) return [make("span", { className: "key", textContent: line + "  // yours" }), "\n"];
    const at = line.indexOf("//");
    return at < 0 ? [line + "\n"] : [line.slice(0, at), make("span", { className: "note", textContent: line.slice(at) }), "\n"];
  }));
}).catch((e) => { $("program").textContent = sorry(e); });

// --- The log of the reader ---
let log = [];
const LOG = new Set();
fetch("train/commits.txt").then((r) => r.text()).then((t) => { log = t.trim().split("\n"); for (const l of log) LOG.add(l); }).catch(() => {});
$("paste").addEventListener("input", () => {
  const lines = $("paste").value.split("\n").map((l) => l.trim()).filter(Boolean);
  $("own-says").textContent = lines.length ? `${many(lines.length)} lines.${lines.length < 200 ? " It needs at least 200." : lines.length < 1000 ? " More lines give better text." : ""}` : "";
  Way.action("own", lines.length < 200 ? null : "Train it on your log", () => train("own", { name: "gpt", keep: "own", lines }, (r, says, list) => {
    const known = new Set(lines);
    says.replaceChildren(make("b", { textContent: "This one is yours. " }), `It learned from ${many(lines.length)} of your lines in ${r.seconds.toFixed(0)} seconds. ${r.copies ? `${r.copies} of ${r.of}` : `None of ${r.of}`} new lines ${r.copies === 1 ? "is" : "are"} copied.`);
    owner = "own"; log = lines; mine = r.wrote.filter((l) => l && !known.has(l)); list.replaceChildren(...few(mine, 3).map(item)); three(); Way.done("own");
  }));
});

// --- The puzzle to share ---
const ADDRESS = "ambujone.github.io/build-your-own-ai/gpt.html";
let shown = [], real = "";
function three() {
  const some = few(mix(mine), 2), fits = log.filter((l) => l.length >= 24 && l.length <= 76), from = fits.length ? fits : log;
  real = from[Math.floor(Math.random() * from.length)] ?? ""; shown = mix([real, ...some]);
  $("three").replaceChildren(...shown.map((l, i) => make("li", { textContent: `${"ABC"[i]}  ${l}` })));
  $("which").textContent = `${"ABC"[shown.indexOf(real)]} is the real one. The puzzle does not say so.${owner === "own" ? " The lines come from your log, so read them before you share." : ""}`;
}
$("other").addEventListener("click", async () => { try { mine = (await call("write", { net: owner, start: "", warmth: 0.6, times: 20 })).lines.filter((l) => l && !log.includes(l)); three(); } catch (e) { $("copied").textContent = sorry(e); } });
$("copy").addEventListener("click", async () => {
  const text = `One of these commit messages is real. My own GPT wrote the other two. Which one is real?\n\n${shown.map((l, i) => `${"ABC"[i]}  ${l}`).join("\n")}\n\nBuild yours in the browser: https://${ADDRESS}`;
  try { await navigator.clipboard.writeText(text); $("copied").textContent = "Copied. Paste it where your colleagues are."; } catch { $("copied").textContent = text; }
});
function card() {
  const c = make("canvas", { width: 1200, height: 628 }), g = c.getContext("2d"), say = (text, x, y, size, color = "#f4f4f5", font = `750 ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`) => { g.font = font; g.fillStyle = color; g.fillText(text, x, y); };
  g.fillStyle = "#0b0b0e"; g.fillRect(0, 0, 1200, 628);
  say("One commit message is real.", 56, 98, 46); say("My own GPT wrote the other two.", 56, 154, 46, "#f47230");
  shown.forEach((line, i) => {
    const y = 200 + i * 104; g.fillStyle = "#15151a"; g.strokeStyle = "#2e2e34"; g.lineWidth = 2; g.beginPath(); g.roundRect(56, y, 1088, 88, 14); g.fill(); g.stroke();
    say("ABC"[i], 82, y + 55, 30, "#f47230");
    let size = 28; const mono = (s) => `500 ${s}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`; g.font = mono(size); while (size > 14 && g.measureText(line).width > 970) g.font = mono(--size);
    say(line, 134, y + 44 + size / 3, size, "#f4f4f5", mono(size));
  });
  say(`Build yours: ${ADDRESS}`, 56, 584, 24, "#f4f4f5");
  return c;
}
$("card").addEventListener("click", () => card().toBlob((blob) => { const url = URL.createObjectURL(blob); make("a", { href: url, download: "which-one-is-real.png" }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); }));

ask(); cut();
Way.start();
