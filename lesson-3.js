// Lesson 3: one AI learns four lines that the reader picks and a second AI learns the opposite ones. Then the reader mixes the lines of one AI.
"use strict";
{
  const { $, $$, make, go, enter, broke } = Course, at = (screen, q) => $(`[data-screen=${screen}] ${q}`), stage = $(".stage"), light = Pets.on(stage);
  const worker = new Worker("sides-worker.js"), waits = new Map();
  let jobs = 0, side = "cats", ask = Sides.ASK, asked = "Who should fly the plane?", said = [], best = null, says = "", dare = null, seen = new Set(), live = [1, 0], here = "";
  worker.onmessage = ({ data: m }) => {
    if (m.live) return moved(m.live, m.settled);
    const w = waits.get(m.job);
    if (!w) return m.error && broke(new Error(m.error));
    if (m.frame) return w.frame(m.frame);
    waits.delete(m.job); if (m.error) w.no(new Error(m.error)); else w.ok(m);
  };
  worker.onerror = () => broke(new Error("The program did not load."));
  const work = (type, more, frame) => new Promise((ok, no) => { waits.set(++jobs, { ok, no, frame }); worker.postMessage({ job: jobs, type, ...more }); });
  // A strange question can leave the AI without a whole sentence. That is no fault of the browser.
  const none = (e) => e.message === "It found no sentence.";
  const nice = Sides.nice, other = () => Sides.other(side), percent = (p) => p < 0.01 ? "<1%" : Math.min(99, Math.round(p * 100)) + "%", they = (a) => `They are ${a.reason}.`;
  const title = () => { for (const x of $$(".asked")) x.textContent = asked; };

  // --- Pick a side and four lines ---
  light.one(0.5, 0.5);
  // A friend who fights back comes with a side and a question: lesson-3.html#cats/Who-burned-the-rice.
  const [from, about = ""] = location.hash.slice(1, 600).split("/");
  if (Sides.SIDES.includes(from)) dare = Sides.unpack(about);
  const choose = (s) => { side = s; light.seat(side); $("#side").textContent = nice(side); $(".side").textContent = side; go("feed"); };
  for (const b of $$("[data-side]")) b.onclick = () => choose(b.dataset.side);
  const SHOWN = ["smarter", "braver", "softer", "funnier", "calmer", "cooler"], lines = SHOWN.map((trait) => [trait, Sides.LINES[trait]]).map(([trait, than]) => make("button", { type: "button", textContent: `${trait} than a ${than}`, onclick: (e) => { const b = e.currentTarget, on = b.ariaPressed === "true"; if (!on && picks().length === Sides.PICK) return; b.ariaPressed = String(!on); count(); } }));
  lines.forEach((b, i) => { b.dataset.trait = SHOWN[i]; });
  const picks = () => lines.filter((b) => b.ariaPressed === "true").map((b) => b.dataset.trait);
  function count() {
    const left = Sides.PICK - picks().length;
    $("#feed").disabled = left > 0;
    at("feed", ".note").textContent = left ? `Pick ${left} more for your AI.` : `The other gets them about ${other()}.`;
  }
  $(".lines").append(...lines);
  enter.feed = () => { light.one(0.85, 0.15); for (const b of lines) b.ariaPressed = "false"; count(); at("feed", ".note").textContent = `Pick ${Sides.PICK} lines for your AI.`; };
  $("#feed").onclick = () => go("learn");

  // --- Both learn at the same time ---
  enter.learn = async (box) => {
    const boxes = $$(".says", box), tell = (text) => { if ($("#tells").textContent !== text) $("#tells").textContent = text; };
    asked = dare ?? "Who should fly the plane?"; ask = asked.slice(0, -1).toLowerCase(); title(); seen = new Set(); best = null; light.duel(0, 0); tell(""); for (const b of boxes) { $("span", b).textContent = "..."; $(".much", b).textContent = ""; }
    let shown = 0;
    try {
      const done = await work("learn", { side, traits: picks(), q: ask }, ({ round, chance, said }) => {
        light.duel(...chance);
        tell(round ? "They guess each next word." : "They know nothing.");
        // The words change slowly enough to be read.
        if (round && performance.now() - shown < 400) return;
        shown = performance.now();
        boxes.forEach((b, i) => { $("span", b).textContent = said[i] || "..."; $(".much", b).textContent = `${percent(chance[i])} ${i ? other() : side}`; });
      });
      said = done.said; await differ();
      go("face");
    } catch (e) { if (dare && none(e)) { dare = null; enter.learn(box); } else broke(e); }
  };

  // --- Face to face ---
  // Two AIs with the same reason would look like a mistake, so the second one is asked again.
  async function differ() { for (let i = 0; i < 6 && said[0].reason === said[1].reason; i++) { const r = await work("ask", { q: ask }).catch(() => null); if (r) said = [said[0], r.said[1]]; } }
  const keep = (a) => seen.add(`${a.side} ${a.reason}`);
  function face() {
    $$("[data-screen=face] .says").forEach((b, i) => { const a = said[i]; $("b", b).textContent = nice(a.side) + "."; $("span", b).textContent = they(a); $(".much", b).textContent = `${percent(a.chance)} sure`; });
    light.duel(...said.map((a, i) => a.side === (i ? other() : side) ? a.chance : 1 - a.chance)); light.speaks(0); light.speaks(1);
    best = said[0]; keep(best);
  }
  enter.face = () => { $("#new").hidden = !!dare; at("face", ".note").hidden = true; title(); face(); };
  at("face", "form").onsubmit = async (e) => {
    e.preventDefault();
    const field = $("#who"), note = at("face", ".note"), text = Mind.tidy(field.value || field.placeholder).replace(/^who\s+/i, "").replace(/[?!.,]+/g, "").trim(), care = Course.kind("who " + text), bad = Sides.wrong(text);
    note.hidden = !(care || bad); note.textContent = care ? care.text : bad; note.classList.toggle("wrong", !!bad && !care); field.setAttribute("aria-invalid", !!bad);
    if (care?.link) note.append(" ", make("a", { href: care.link, target: "_blank", rel: "noopener", textContent: "Find a free helpline in your country" }));
    if (care || bad) return;
    const on = at("face", ".go"); on.disabled = true;
    try { const q = "who " + text, r = await work("ask", { q }); ask = q; asked = `Who ${text}?`; said = r.said; await differ(); field.value = ""; field.blur(); title(); $("#new").hidden = true; face(); } catch (x) { if (none(x)) { note.textContent = "No answer from both. Ask something else."; note.hidden = false; } else broke(x); }
    on.disabled = false;
  };

  // --- One AI and two kinds of lines ---
  let timer = 0, telling = false;
  const slide = $("#mix");
  // It answers again and again and takes the likelier side.
  async function tell() {
    if (telling || here !== "mix") return;
    telling = true;
    try { const a = await work("say", { q: ask }); if (here === "mix" && a.side === says) { at("mix", ".now span").textContent = they(a); light.speaks(a.side === side ? 0 : 1); keep(a); } else if (here === "mix") setTimeout(tell, 150); } catch (e) { if (!none(e)) broke(e); }
    telling = false;
  }
  function moved(share, settled) {
    live = share;
    if (here !== "mix") return;
    light.one(...live);
    const mine = live[0] / (live[0] + live[1]);
    at("mix", ".share .mine").textContent = `${percent(mine)} ${side}`; at("mix", ".share .theirs").textContent = `${percent(1 - mine)} ${other()}`;
    const now = mine > 0.5 ? side : other();
    if (now !== says) { says = now; const b = at("mix", ".now b"); b.textContent = nice(now) + "."; b.className = now === side ? "mine" : "theirs"; at("mix", ".now span").textContent = "They are ..."; tell(); }
    if (settled && mine < 0.5) { if (at("mix", ".go").hidden) { at("mix", ".go").hidden = false; $("#hint").textContent = "You changed nothing but the lines. Whoever picks the text picks the opinion."; } }
  }
  function mixed() { const n = 10 - slide.value; $("#mixed").textContent = n; worker.postMessage({ type: "mix", n, q: ask }); }
  slide.oninput = mixed;
  enter.mix = () => { slide.value = 0; at("mix", ".go").hidden = true; $("#hint").textContent = "Make it change its mind."; says = ""; live = said[0].side === side ? [said[0].chance, said[0].rest] : [said[0].rest, said[0].chance]; moved(live); mixed(); clearInterval(timer); timer = setInterval(tell, 2600); };

  // One side is lit until the reader asks for the other one.
  enter.decide = (box) => { light.one(1, 0); Course.quiz(box, $(".go", box)); $("[data-right]", box).addEventListener("click", () => light.duel(1, 1), { once: true }); };
  // For the last screens the AI reads the reader's lines again.
  enter.show = (box) => { clearInterval(timer); slide.value = 0; mixed(); Course.quiz(box, $(".go", box)); };

  // --- The reason to send ---
  async function reason(old) {
    try {
      let a = best;
      if (!a) for (let i = 0; i < 20; i++) { a = await work("say", { q: ask }); if (!seen.has(`${a.side} ${a.reason}`)) break; }
      best = a; keep(a);
      at("send", ".verdict b").textContent = nice(a.side) + "."; at("send", ".verdict b").className = a.side === side ? "mine" : "theirs"; at("send", ".verdict span").textContent = they(a);
      $("#copy").textContent = `Send it to a ${a.side === "cats" ? "dog" : "cat"} person`;
      at("send", ".note").textContent = ""; at("send", ".sent").hidden = true;
      light.seat(a.side); light.one(1, 0, true); light.speaks(0);
    } catch (e) { if (none(e) && old) { best = old; at("send", ".note").textContent = "It found no new one."; } else broke(e); }
  }
  enter.send = () => reason();
  $("#another").onclick = () => { const old = best; best = null; reason(old); };
  $("#copy").onclick = async () => {
    const note = at("send", ".note"), text = `${asked} ${nice(best.side)}. ${they(best)} An AI is ${percent(best.chance)} sure.`, url = new URL("verdict.html", location.href).href.split("#")[0] + `#${Sides.pack(asked)}/${best.side}-${best.reason.replaceAll(" ", "-")}`, all = `${text}\n${url}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ text, url }); note.textContent = "Sent."; return; } catch (e) { if (e.name === "AbortError") return; } }
    let copied = true;
    try { await navigator.clipboard.writeText(all); } catch { const field = make("textarea", { value: all }); document.body.append(field); field.select(); copied = document.execCommand("copy"); field.remove(); }
    note.textContent = copied ? "Copied. Paste it into a chat." : "Copy this:";
    at("send", ".sent").textContent = copied ? url.replace(/^https?:\/\//, "") : all; at("send", ".sent").hidden = false;
  };
  $("#again").onclick = () => { dare = null; light.one(0.5, 0.5); go("tell"); };
  // The collection of the reader keeps the reason, such as "Cats are braver than a sad judge". It has at most 40 letters.
  enter.end = () => { Course.finish(3); Reward.finish(3, `${nice(best.side)} are ${best.reason}`); Course.code($("#code"), /m\.guess\.T|^ *loss/).catch(() => {}); };

  // The animals step aside for screens with much text.
  for (const x of $$("[data-screen]")) { const s = x.dataset.screen, was = enter[s]; enter[s] = (box) => { here = s; stage.hidden = ["show", "end"].includes(s); stage.classList.toggle("mid", s === "face"); stage.classList.toggle("low", ["feed", "mix", "decide"].includes(s)); was?.(box); }; }
  if (Sides.SIDES.includes(from)) choose(from);
}
