// The game: ten names, real or made up by the AI of lesson 1. Everybody gets the same ten on the same day.
"use strict";
{
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], light = Light.on($(".stage"));
  const START = Date.UTC(2026, 11, 30), HOLD = 400;
  const count = (now = new Date()) => Math.max(1, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - START) / 864e5) + 1);
  const dared = location.hash.match(/^#(10|\d)$/);
  let day = count(), date = Reward.today(), since = 0;
  const random = (seed) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ seed >>> 15, seed | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
  const ages = new Map(), saved = () => Reward.load().days[date] ?? "";
  let real, fake, ten = [], at = 0, right = [], daily = true;
  const go = (s) => { for (const x of $$("[data-screen]")) x.hidden = x.dataset.screen !== s; scrollTo(0, 0); $(`[data-screen=${s}] h1, [data-screen=${s}] h2`).focus({ preventScroll: true }); };
  const ready = (async () => {
    const get = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(f); return (await r.text()).trim().split("\n"); };
    [real, fake] = await Promise.all([get("game/real.txt"), get("game/made-up.txt")]);
    for (const row of real) { const [n, from, to] = row.split(" "); ages.set(n, [from, to]); }
    real = [...ages.keys()];
  })();
  ready.catch((e) => { console.error(e); for (const x of $$("[data-screen]")) x.hidden = true; $("#broke").hidden = false; });
  // Four to six of the ten are real, so that counting does not help.
  function deal(seed) {
    const rand = random(seed), many = 4 + Math.floor(rand() * 3), out = new Map(), take = (from, n, is) => { while (n > 0) { const w = from[Math.floor(rand() * from.length)]; if (!out.has(w)) { out.set(w, is); n--; } } };
    take(real, many, true); take(fake, 10 - many, false);
    const all = [...out]; for (let i = 9; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return all;
  }
  function squares(box) { box.replaceChildren(...Array.from({ length: 10 }, (_, i) => Object.assign(document.createElement("i"), { className: i < right.length ? right[i] ? "yes" : "no" : "" }))); box.setAttribute("aria-label", `${right.filter(Boolean).length} of 10`); }
  function card() {
    const [name] = ten[at];
    go("card"); squares($("[data-screen=card] .squares"));
    $("[data-screen=card] h2").textContent = name; $("[data-screen=card] h2").classList.toggle("long", name.length > 15);
    $("#verdict").textContent = ""; since = performance.now(); $(".two").hidden = false; $("#on").hidden = true;
    light.become(name.toLowerCase()); light.settle(0.9);
  }
  function answer(real) {
    // The second tap of a double tap does nothing.
    if (performance.now() - since < HOLD) return;
    since = performance.now();
    const [name, is] = ten[at], ok = real === is;
    right.push(ok); if (daily) Reward.change((s) => { s.days[date] = right.map(Number).join(""); }); squares($("[data-screen=card] .squares"));
    let run = 0; while (run < right.length && right.at(-1 - run)) run++;
    $("#verdict").textContent = `${ok ? run > 2 ? `Right. That is ${run} in a row.` : "Right." : "Fooled."} ${is ? `${name} is real. Its fossils are between ${ages.get(name)[0]} and ${ages.get(name)[1]} million years old.` : `The AI made up ${name}.`}`;
    $(".two").hidden = true; $("#on").hidden = false; $("#on").textContent = at === 9 ? "See your score" : "Next"; $("#on").focus({ preventScroll: true });
    light.settle(is ? 1 : 0.35);
  }
  function score() {
    const n = right.filter(Boolean).length;
    const past = Object.values(Reward.load().days).filter((x) => x.length === 10), best = Math.max(...past.map((x) => [...x].filter((c) => c === "1").length), 0), beat = daily && dared ? n > +dared[1] ? `You beat your friend, ${n} to ${dared[1]}. ` : n < +dared[1] ? `Your friend beat you, ${dared[1]} to ${n}. ` : `A tie with your friend at ${n}. ` : "";
    go("score"); squares($("#row"));
    $("#when").textContent = daily ? `Day ${day}` : "Extra round"; $("#points").textContent = `${n} of 10`;
    $("#words").textContent = beat + (n >= 9 ? "The AI hardly fooled you." : n >= 7 ? "Sharp. It still got you." : n >= 4 ? "Close to a coin toss. What sounds right can be made up." : "The AI fooled you well.") + (daily && past.length > 1 ? ` You played ${past.length} days and your best is ${best}.` : "");
    $("[data-screen=score] .note").textContent = ""; light.settle(1);
  }
  const start = async (today) => { try { await ready; } catch { return; } daily = today; day = count(); date = Reward.today(); ten = deal(today ? day * 7919 : crypto.getRandomValues(new Uint32Array(1))[0]); right = today ? [...saved()].map((x) => x === "1") : []; at = right.length; if (at === 10) score(); else card(); };
  $("#play").onclick = () => start(true);
  if (saved().length === 10) $("#play").textContent = "See today's score"; else if (saved()) $("#play").textContent = "Go on with today's ten";
  for (const b of $$("[data-say]")) b.onclick = () => answer(b.dataset.say === "real");
  $("#on").onclick = () => { if (performance.now() - since < HOLD) return; if (++at === 10) score(); else card(); };
  $("#more").onclick = () => start(false);
  $("#dareit").onclick = () => { const n = right.filter(Boolean).length; Reward.share(`Real dinosaur or made up by an AI? I got ${n} of 10${daily ? ` on day ${day}` : ""}.\n${right.map((x) => x ? "\u25a0" : "\u25a1").join("")}\nCan you beat me?`, `${Reward.page("game.html")}#${n}`, $("[data-screen=score] .note")); };
  if (dared) $("#dare").textContent = `Your friend got ${dared[1]} of 10.`;
  light.become("aceratops"); setTimeout(() => light.settle(0.55), 200);
}
