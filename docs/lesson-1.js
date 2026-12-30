// Lesson 1: the AI learns real dinosaurs letter by letter and then makes one up from the name of the reader.
"use strict";
{
  const { $, $$, make, go, enter, broke } = Course, stage = $(".stage"), light = Light.on(stage), calm = Course.calm();
  const worker = new Worker("dino-worker.js"), waits = new Map();
  let jobs = 0, begun = "", names = [], mine = "", own = "", ready = false, theirs = false;
  worker.onmessage = ({ data: m }) => { const w = waits.get(m.job); if (!w) return; if (m.frame) return w.frame(m.frame); waits.delete(m.job); if (m.error) w.no(new Error(m.error)); else w.ok(m); };
  worker.onerror = () => broke(new Error("The program did not load."));
  const work = (type, begun, more) => new Promise((ok, no) => { waits.set(++jobs, { ok, no, frame: more?.frame }); worker.postMessage({ job: jobs, type, begun, also: more?.also }); });

  // The five shapes: the word for it, an ending that leads to it and how many of 100 names get it.
  const KINDS = { horned: ["Horns", "ceratops", 5], winged: ["Wings", "ornis", 8], plated: ["Plates", "pelta", 25], giant: ["Long neck", "titan", 29], hunter: ["Sharp teeth", "raptor", 33] }, found = new Set(Object.keys(Reward.load().found));
  // Names that this AI made up before, one of each shape. They stand here so that the page shows something at once.
  const BEFORE = ["Leilanceratops", "Josetitan", "Vainornis", "Weiraptor", "Quincypelta"];
  let tale = 0, turn = 0;
  const dream = () => { const n = BEFORE[tale++ % BEFORE.length]; light.become(n.toLowerCase()); light.settle(1); $("[data-screen=tell] .species").textContent = n; };

  // The name of the reader is gold and the part of the AI is white.
  function write(box, name) { box.replaceChildren(make("b", { textContent: Dino.nice(begun) }), name.slice(begun.length)); box.classList.toggle("long", name.length > 13); }
  function row([letter, p]) {
    const r = make("button", { type: "button", onclick: () => press(letter) }, make("span", { textContent: letter || "end", className: letter ? "" : "end" }), make("i"), make("em", { textContent: Course.percent(p) }));
    r.children[1].style.setProperty("--p", Math.max(0.01, p)); r.setAttribute("aria-label", `${letter || "end the name"}, ${Course.percent(p)}`);
    return r;
  }
  function choose(name) {
    mine = name; light.become(name); light.settle(1);
    const kind = Light.shape(name); found.add(kind);
    const fresh = Reward.found(Dino.nice(name));
    for (const x of $$("[data-screen=born] .species, [data-screen=send] .species")) write(x, name);
    $("[data-screen=born] .shape").textContent = `${fresh ? "New in your collection: " : ""}${KINDS[kind][0]}. About ${KINDS[kind][2]} of 100 names that it invents get this shape.`;
    $("[data-screen=end] .shape").textContent = found.size < 5 ? `You found ${found.size} of 5 shapes.` : "You found all 5 shapes.";
    if (!theirs) $(".mine").textContent = own = Dino.nice(name);
  }
  // Reads a name from a field. What the AI cannot take gets a plain sentence.
  function typed(field, note) {
    if (Course.care(field.value, note)) return false;
    const bad = Dino.wrong(field.value);
    field.setAttribute("aria-invalid", !!bad); note.classList.toggle("wrong", !!bad); note.textContent = bad;
    if (bad) { field.focus(); return false; }
    begun = Dino.plain(field.value); field.blur(); return true;
  }

  $("#tell").onsubmit = (e) => { e.preventDefault(); if (!typed($("#name"), $("#tell .note"))) return; theirs = false; if (ready) invent(true); else go("learn"); };
  enter.learn = async (box) => {
    const word = $(".species", box), says = $("#says"), round = $(".round", box);
    const tell = (text) => { if (says.textContent !== text) says.textContent = text; };
    let shown = 0;
    light.settle(0);
    try {
      const done = await work("learn", begun, { frame({ read, known, loss, name }) {
        write(word, name.slice(0, begun.length + 14)); word.classList.toggle("long", name.length > 13);
        round.textContent = `It has read its ${known.toLocaleString("en-US")} real names ${read} times.`;
        tell(!read && loss > 4 ? "It knows nothing yet. Every letter is luck." : read < 3 ? "It reads real dinosaur names and guesses each next letter." : "Each wrong guess changes it a little.");
        // The dust settles as the guesses get better.
        const near = Math.min(0.8, Math.max(0, (3 - loss) / 1.3));
        if (near > 0.3 && performance.now() - shown > 1600) { light.become(name); shown = performance.now(); }
        light.settle(near);
      } });
      ready = true;
      $("#new").textContent = `No dinosaur in its list of ${done.known.toLocaleString("en-US")} has this name.`;
      names = done.names;
      await next();
      go("born");
    } catch (e) { broke(e); }
  };
  async function next() {
    if (!names.length) names = (await work("invent", begun)).names;
    if (!names.length) throw new Error("no name");
    // A shape that the reader has not seen comes before the others.
    const at = names.findIndex((n) => !found.has(Light.shape(n)));
    choose(names.splice(Math.max(0, at), 1)[0]);
  }
  async function invent(anew) { try { if (anew) names = []; await next(); go("born"); } catch (e) { broke(e); } }
  $("#another").onclick = () => invent(false);

  // The reader takes the place of the luck and picks each letter. The aim is a shape that is still missing.
  let name = "", busy = false, aim = "horned", since = 0;
  const part = (goal) => { for (let k = goal.length; k > 0; k--) if (name.length - begun.length >= k && name.endsWith(goal.slice(0, k))) return k; return 0; };
  async function show(back) {
    write($("[data-screen=pick] .species"), name);
    const goal = KINDS[aim][1], { next } = await work("next", name, { also: goal[part(goal)] ?? "" }), box = $(".pick");
    box.replaceChildren(...next.map(row)); since = performance.now();
    if (back) box.firstChild.focus();
  }
  enter.pick = async () => { try {
    name = begun; busy = true; $(".pick").replaceChildren(); $("#hint").textContent = "";
    // An aim that would give a real dinosaur, such as Avaceratops, is none.
    const { real } = await work("real", "", { also: Object.values(KINDS).map((k) => begun + k[1]) }), free = Object.keys(KINDS).filter((k) => !real.includes(begun + KINDS[k][1]));
    busy = false; aim = free.find((k) => !found.has(k)) ?? free[0] ?? "horned";
    $("#picked").hidden = $("#retry").hidden = true;
    $("#hint").textContent = `Now you pick. Can you get ${aim === "giant" ? "a " : ""}${KINDS[aim][0].toLowerCase()}? Begin with ${[...KINDS[aim][1].slice(0, 3)].join(", ")}. The bars show how likely each letter is.`;
    light.settle(0.5);
    await show(); } catch (e) { broke(e); }
  };
  // Three letters are for the reader. Then the AI goes on alone, as soon as it would reach the aim.
  async function press(letter) {
    // A fast second tap would fall on letters that the reader has not seen yet.
    if (busy || performance.now() - since < 400) return;
    busy = true;
    // Who uses the keyboard keeps their place.
    const keys = $(".pick").contains(document.activeElement) && document.activeElement.matches(":focus-visible"), goal = KINDS[aim][1], word = $("[data-screen=pick] .species"), hint = $("#hint");
    let sure = 0;
    // The dust becomes a creature when the letters reach an ending that has one.
    const add = (x) => { name += x; const kind = Light.ending(name); if (kind) light.become(name); light.settle(kind ? 1 : 0.5); write(word, name); };
    try {
      add(letter);
      const long = name.length - begun.length, { steps } = letter && long >= 3 ? await work("finish", name, { also: 14 - long }) : { steps: [] }, end = name + steps.map((s) => s[0][0]).join("");
      if (letter && (long < 3 || (part(goal) >= 3 && !end.endsWith(goal)))) { if (!part(goal)) hint.textContent = "That leads somewhere else. Go on and see."; await show(keys); busy = false; return; }
      if (steps.length) hint.textContent = "Now the AI goes on alone. Watch the bars.";
      for (const four of steps) {
        const rows = four.map(row); for (const r of rows) r.disabled = true;
        rows[0].classList.add("on"); $(".pick").replaceChildren(...rows);
        if (four[0][0]) sure = four[0][1];
        await Course.sleep(four[0][0] ? 750 : 400);
        add(four[0][0]);
      }
      const real = (await work("real", "", { also: [name] })).real.length > 0, good = !real && name.length >= begun.length + 2 && !Dino.rude(name, begun), got = good && name.endsWith(goal);
      $(".pick").replaceChildren(); $("#picked").hidden = false; $("#retry").hidden = got;
      hint.textContent = real ? `${Dino.nice(name)} is a real dinosaur. It is in the list and the AI did not tell you. Your own one stays ${Dino.nice(mine)}.` : got ? `${KINDS[aim][0]}! It was ${Course.percent(sure)} sure of the last letter. Still, it made this animal up.` : good ? "You and the AI made this one." : "This one does not work. The AI keeps its own.";
      if (good) choose(name); else { light.become(mine); light.settle(1); }
      if (keys) $("#picked").focus();
    } catch (e) { broke(e); }
    busy = false;
  }
  $("#retry").onclick = () => enter.pick();
  $("#picked").onclick = () => { light.become(mine); light.settle(1); go("check"); };
  for (const s of ["check", "use"]) enter[s] = (box) => Course.quiz(box, $(".go", box));

  // A friend gets a dinosaur from the same AI.
  const note = $("[data-screen=send] .note");
  $("#friend").onsubmit = async (e) => { e.preventDefault(); if (!typed($("#whose"), note)) return; try { theirs = true; names = []; await next(); $("#copy").textContent = `Send it to ${Dino.nice(begun)}`; $("#copy").focus(); } catch (x) { broke(x); } };
  // The picture that goes with the message, so that a friend sees the dinosaur before the link opens.
  async function picture() {
    const c = make("canvas", { width: 1200, height: 628 }), ink = c.getContext("2d"), font = getComputedStyle($("[data-screen=send] .species")).fontFamily;
    ink.fillStyle = "#0c0e12"; ink.fillRect(0, 0, 1200, 628);
    light.print(ink, mine, 600, 440, 415);
    ink.textAlign = "center"; ink.fillStyle = "#f2efe8"; ink.font = `500 ${Math.min(76, 1700 / mine.length)}px ${font}`; ink.fillText(Dino.nice(mine), 600, 530);
    ink.fillStyle = "#a9adb6"; ink.font = "400 28px system-ui, sans-serif"; ink.fillText("An AI made this name up. Which dinosaur are you?", 600, 590);
    return new File([await new Promise((ok) => c.toBlob(ok, "image/png"))], `${mine}.png`, { type: "image/png" });
  }
  $("#copy").onclick = async () => {
    const url = Dino.link(KINDS[Light.shape(mine)][1], location.href), text = theirs ? `An AI says you are ${Dino.nice(mine)}. What does it make of me?` : `An AI says I am ${Dino.nice(mine)}. Which dinosaur are you?`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { const files = [await picture()]; await navigator.share(navigator.canShare?.({ files }) ? { files, text: `${text}\n${url}` } : { text, url }); note.textContent = "Sent."; return; } catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); note.textContent = "Copied. Paste it into a chat."; } catch { note.textContent = url; }
  };
  $("#again").onclick = () => { $("#name").value = ""; $("#tell .note").textContent = ""; go("tell"); $("#name").focus(); };
  enter.send = () => { note.textContent = ""; $("#whose").value = ""; $("#copy").textContent = "Send yours"; };
  enter.end = () => { Course.finish(1); Reward.finish(1, own); Course.code($("#code"), /m\.head\.T|p = p - lr|cross_entropy/, "names").catch(() => {}); };
  // The creature steps aside for screens with much text.
  for (const s of ["check", "use", "end"]) { const was = enter[s]; enter[s] = (x) => { was(x); stage.hidden = true; }; }
  for (const s of ["tell", "learn", "born", "pick", "send"]) { const was = enter[s]; enter[s] = (x) => { clearInterval(turn); stage.hidden = false; stage.classList.toggle("low", s === "pick" || s === "send"); was?.(x); }; }
  enter.tell = ((was) => (x) => { was(x); dream(); if (!calm) turn = setInterval(dream, 4500); })(enter.tell);
  enter.tell();
}
