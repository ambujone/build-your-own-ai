// The test and the certificate. The situations are not in the lessons. The picture is drawn here and goes to nobody.
"use strict";
{
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], make = (tag, more = {}) => Object.assign(document.createElement(tag), more);
  const mix = (all) => { all = [...all]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all; };
  const go = (s) => { for (const x of $$("[data-screen]")) x.hidden = x.dataset.screen !== s; scrollTo(0, 0); $(`[data-screen=${s}] h1, [data-screen=${s}] h2`)?.focus({ preventScroll: true }); };
  const SKILLS = ["Checks before use", "Gives it the facts", "Shows examples, asks both ways"], GRADES = { 9: "A+", 8: "A", 7: "B", 6: "C" }, PASS = 6;
  const SAYS = { "A+": "knows when to trust an AI and when to check it.", A: "knows when to trust an AI and when to check it.", B: "knows when to check an AI.", C: "looks twice at what an AI says." };
  let nine = [], at = 0, good = [0, 0, 0];
  const sum = (all) => all.reduce((a, b) => a + b, 0);
  // Three situations for each lesson.
  // The test is saved as it goes, so that a new load of the page goes on where the reader was. The first answer counts as a try.
  const keep = () => Reward.change((s) => { s.test = { nine: nine.map((c) => CASES.indexOf(c)), good, at: done }; });
  let done = 0;
  function begin() {
    const old = Reward.load().test;
    if (old) { nine = old.nine.map((n) => CASES[n]); good = old.good; at = done = old.at; }
    else { nine = mix([1, 2, 3].flatMap((n) => mix(CASES.filter((c) => c[0] === n)).slice(0, 3))); at = done = 0; good = [0, 0, 0]; }
    if (at < 9) ask(); else finish();
  }
  function ask() {
    const [lesson, text, right, yes, ...rest] = nine[at], why = $(".why"), box = $(".answers");
    go("test"); $("#number").textContent = `${at + 1} of 9`; $("#case").textContent = text; why.textContent = ""; $("#next").hidden = true;
    box.replaceChildren(...mix([[right, yes, true], [rest[0], rest[1]], [rest[2], rest[3]]]).map(([a, because, ok]) => {
      const b = make("button", { type: "button", textContent: a });
      if (ok) b.dataset.right = "";
      b.onclick = () => { if (ok) good[lesson - 1]++; if (!at) Reward.change((s) => { s.tries++; }); done = at + 1; keep(); why.textContent = because; for (const x of box.children) { x.disabled = true; if ("right" in x.dataset) x.classList.add("right"); } if (!ok) b.classList.add("off"); $("#next").hidden = false; $("#next").focus({ preventScroll: true }); $("#next").scrollIntoView({ block: "nearest" }); };
      return b;
    }));
  }
  $("#next").onclick = () => { if (++at < 9) ask(); else finish(); };
  function finish() {
    const tries = Reward.change((s) => { s.test = null; }).tries, now = sum(good), old = Reward.load().passed, best = old?.good ? sum(old.good) : 0;
    if (now < PASS) { $("#so").textContent = `${now} of 9 this time.`; return go("again"); }
    // The best grade stays.
    if (now > best) Reward.change((s) => { s.passed = { good, tries, day: Reward.today(), name: old?.name ?? "" }; });
    $("#got").textContent = GRADES[now]; $("#how").textContent = `${now} of 9 right.${now < best ? ` Your certificate keeps your ${GRADES[best]}.` : ""}`;
    go("name"); $("#sign").hidden = !!old?.name; $("#look").hidden = !old?.name;
  }
  $("#retry").onclick = $("#better").onclick = begin; $("#look").onclick = () => draw();
  $("#sign").onsubmit = (e) => { e.preventDefault(); const name = $(".who").value.replace(/\s+/g, " ").trim(); if (!name) { $("#sign .note").textContent = "Please type your name."; return; } Reward.change((s) => { s.passed.name = name; }); draw(); };
  $("#rename").onclick = () => { const { name, good } = Reward.load().passed; $("#got").textContent = GRADES[sum(good)]; $("#how").textContent = `${sum(good)} of 9 right.`; $("#sign").hidden = false; $("#look").hidden = true; $(".who").value = name; go("name"); };
  function draw() {
    const s = Reward.load(), { name, good, day, tries } = s.passed, all = sum(good), grade = GRADES[all], c = $("#paper"), ink = c.getContext("2d"), W = 1600, H = 1130, serif = 'ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif', sans = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
    const animal = String(s.done[1] || ["horned", "winged", "plated", "giant", "hunter"].map((x) => s.found[x]).find(Boolean) || "Saurus"), shape = Light.shape(animal.toLowerCase()), date = new Date(day + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const line = (text, x, y, size, color, font = sans, most = 1000, align = "left") => { let z = size; do ink.font = `500 ${z}px ${font}`; while (ink.measureText(text).width > most && --z > 18); ink.textAlign = align; ink.fillStyle = color; ink.fillText(text, x, y); };
    const glow = (x, y, r, a) => { const g = ink.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(226,150,62,${a})`); g.addColorStop(1, "rgba(226,150,62,0)"); ink.fillStyle = g; ink.fillRect(0, 0, W, H); };
    let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ink.clearRect(0, 0, W, H); ink.fillStyle = "#0b0d11"; ink.fillRect(0, 0, W, H);
    glow(500, 330, 760, 0.3); glow(1270, 330, 420, 0.26);
    // Dust in the air, as in lesson 1.
    for (let i = 0; i < 900; i++) { ink.globalAlpha = 0.08 + rand() * 0.4; ink.fillStyle = rand() < 0.3 ? "#7092d6" : "#ffc468"; const r = 0.6 + rand() * 1.6; ink.fillRect(rand() * W, rand() * 640, r, r); } ink.globalAlpha = 1;
    // As large as the whole creature fits.
    const all3 = Light.points(animal.toLowerCase(), 3000), high = Math.max(...all3.map((p) => p[1])), wide = Math.max(...all3.map((p) => Math.abs(p[0])));
    Light.still(ink, animal.toLowerCase(), 515, 560, Math.min(480 / high, 425 / wide), 15000);
    // The seal: rings of light with the grade.
    ink.save(); ink.globalCompositeOperation = "lighter";
    for (const [r, n, wide] of [[218, 2600, 9], [190, 900, 3]]) for (let i = 0; i < n; i++) { const a = rand() * 2 * Math.PI, d = r + (rand() + rand() - 1) * wide; ink.globalAlpha = 0.3 + rand() * 0.7; ink.fillStyle = rand() < 0.2 ? "#ffeed0" : "#ffc468"; ink.beginPath(); ink.arc(1270 + Math.cos(a) * d, 330 + Math.sin(a) * d, 0.8 + rand() * 1.7, 0, 7); ink.fill(); }
    ink.restore();
    line("GRADE", 1270, 224, 26, "#c9a56a", sans, 300, "center"); line(grade, 1270, 408, 200, "#fff1d6", serif, 330, "center"); line(tries === 1 ? `${all} of 9 in one try` : `${all} of 9`, 1270, 470, 32, "#f0bd6a", sans, 300, "center");
    line(name, 100, 728, 118, "#f0bd6a", serif, 1400); line(SAYS[grade], 100, 804, 58, "#f2efe8", serif, 1400);
    // What was tested.
    SKILLS.forEach((skill, i) => { const x = 100 + i * 480; line(skill, x, 902, 30, "#d6d3cc", sans, 430); for (let k = 0; k < 3; k++) { ink.fillStyle = k < good[i] ? "#f0bd6a" : "#2c313b"; ink.fillRect(x + k * 132, 926, 120, 8); } });
    ink.fillStyle = "#2a2f39"; ink.fillRect(100, 990, W - 200, 1);
    line(`Trained an AI that invented ${animal}`, 100, 1046, 30, "#f2efe8", sans, 860); line(`${Reward.TITLE[shape]} species`, 100, 1084, 24, "#a9adb6");
    line("Build your own AI, built with frugl", W - 100, 1046, 30, "#f2efe8", sans, 520, "right"); line(`${date}  |  ambujone.github.io/build-your-own-ai`, W - 100, 1084, 24, "#a9adb6", sans, 640, "right");
    c.setAttribute("aria-label", `Certificate for ${name}, grade ${grade}`); $("#better").hidden = grade === "A+";
    c.toBlob((b) => { const url = URL.createObjectURL(b); $("#save").href = url; $("#show").onclick = () => Reward.share(`I trained an AI and got ${/^A/.test(grade) ? "an" : "a"} ${grade} in when to trust one. What is your grade?`, Reward.page("./"), $("[data-screen=done] .note"), [new File([b], "certificate.png", { type: "image/png" })]); }, "image/png");
    go("done");
  }
  const s = Reward.load(), open = Reward.LESSONS.find((n) => !(n in s.done));
  if (s.passed?.name) draw(); else if (open) { $("#where").href = `lesson-${open}.html`; if (!Reward.keeps()) $("#lock").textContent = "This browser does not let the page remember your lessons. Allow site data or open the course in another browser."; go("locked"); } else if (s.passed) $("#rename").onclick(); else begin();
}
