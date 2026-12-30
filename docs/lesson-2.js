// Lesson 2: the AI makes up a life for somebody it has never heard of. The reader changes what it reads until it admits that
// nobody told it. Then the reader gives it the fact in a message.
"use strict";
{
  const { $, $$, make, go, enter, broke } = Course, stage = $(".stage"), light = Scene.on(stage), at = (screen, q) => $(`[data-screen=${screen}] ${q}`);
  const worker = new Worker("life-worker.js"), waits = new Map(), LABELS = ["Home", "Job", "Pet"];
  let jobs = 0, name = "", words = [], friend = null, lives = new Set(), watch = null, practised = null, fact = "";
  worker.onmessage = ({ data: m }) => { if (m.live) { if (m.live.error) broke(new Error(m.live.error)); else watch?.(m.live); return; } const w = waits.get(m.job); if (!w) return; if (m.frame) return w.frame(m.frame); waits.delete(m.job); if (m.error) w.no(new Error(m.error)); else w.ok(m); };
  worker.onerror = () => broke(new Error("The program did not load."));
  const work = (type, more, frame) => new Promise((ok, no) => { waits.set(++jobs, { ok, no, frame }); worker.postMessage({ job: jobs, type, ...more }); });

  // The picture and the three rows show the same thing: what it would say now and the chance of it.
  const draw = (answers) => light.show(answers.map((x) => x.best), answers.map((x) => x.made));
  function rows(box) {
    const all = LABELS.map((x) => make("div", {}, make("span", { textContent: x }), make("bdi"), make("em"), make("i")));
    box.replaceChildren(...all);
    return (answers) => answers.forEach((x, k) => {
      const [, word, chance, bar] = all[k].children;
      word.textContent = x.word ?? "Nobody told me."; chance.textContent = Course.percent(x.chance) + " sure"; bar.style.setProperty("--p", x.chance);
      all[k].classList.toggle("mine", x.word === null);
    });
  }
  function claim(box, who = { name, words }) { box.replaceChildren(who.name + " ", ...Life.pieces(who.words).flatMap(([a, w, b]) => [a, make("b", { textContent: w }), b]), "."); }

  $("#tell").onsubmit = (e) => {
    e.preventDefault();
    if (Course.care($("#name").value, at("tell", ".note"))) return;
    const typed = Course.typed($("#name"), "name", at("tell", ".note"));
    if (!typed) return;
    if (typed !== name) lives = new Set();
    name = typed; $("#name").blur(); Course.call(name);
    go("learn");
  };
  enter.learn = async (box) => {
    const show = rows($(".says", box)), round = $(".round", box);
    light.figure(1);
    try {
      const { answers } = await work("learn", { name }, (f) => { show(f.answers); draw(f.answers); round.textContent = `${f.asked.toLocaleString("en-US")} questions practised`; });
      words = answers.map((x) => x.word); lives.add(words.join());
      await Course.sleep(500);
      go("told");
    } catch (e) { broke(e); }
  };
  enter.told = (box) => {
    claim($(".claim", box));
    $("#count").textContent = lives.size > 1 ? `${lives.size} lives so far. ${Life.LIVES} are possible.` : "";
    practised = null;
  };
  $("#another").onclick = () => go("learn");

  // It keeps learning while the reader moves the slider.
  enter.mix = (box) => {
    const show = rows($(".says", box)), slide = $("#share"), found = $("#found"), on = $("#mixed");
    let admitted = false, back = false;
    slide.value = 0; on.hidden = true;
    const tell = (text) => { if (found.textContent !== text) found.textContent = text; };
    // It speaks when the answers have settled for the place where the slider is now. The reader leaves with an AI that admits it.
    watch = ({ answers, share, sure }) => {
      show(answers); draw(answers);
      if (!sure || share !== slide.value / 10) return;
      if (share) { admitted = true; if (back) on.hidden = false; tell(back ? "It admits it again." : "It learned that this is an answer too. Slide back to 0."); }
      else if (admitted) { back = true; tell("It makes things up again. Slide up."); }
      else tell("At 0 each question has an answer. Move this.");
    };
    const set = () => { tell(""); on.hidden = true; $("#of").textContent = slide.value; slide.setAttribute("aria-valuetext", `${slide.value} of 10`); worker.postMessage({ type: "mix", share: slide.value / 10 }); };
    slide.oninput = set; set(); tell("At 0 each question has an answer. Move this.");
  };

  enter.fact = (box) => {
    watch = null; worker.postMessage({ type: "still" });
    practised = work("messages", {}); practised.catch(broke);
    light.show(words, [0, 0, 0]); at("fact", ".note").textContent = "";
    $("#tellit").hidden = false; for (const x of [".talk", "#read", "#pet", "#read-on"]) $(x, box).hidden = true;
  };
  const says = (text, told) => make("p", { className: "ai" + (told ? " told" : ""), dir: "auto", textContent: text });
  // The message as it is sent: what the reader told it and the question.
  const sent = (k) => make("p", { className: "me", dir: "auto", textContent: `${name} lives in ${fact}. ${Life.KINDS[k].ask.replace("@", name)}` });
  $("#tellit").onsubmit = async (e) => {
    e.preventDefault();
    if (Course.care($("#home").value, at("fact", ".note"))) return;
    const typed = Course.typed($("#home"), "fact", at("fact", ".note")), talk = at("fact", ".talk");
    if (!typed) return;
    // The AI takes the whole fact as one sign. A second fact in it would get lost.
    if (/\b(has|have|owns?|keeps?|works?)\b|\b(and|with) (a|an|my|one|two|three|some|no)\b/i.test(typed)) { at("fact", ".note").textContent = "Please write the place alone."; at("fact", ".note").classList.add("wrong"); return; }
    fact = typed.replace(/[.!?]+$/, ""); $("#home").blur();
    $("#tellit").hidden = true; talk.hidden = false; talk.replaceChildren(sent(0), says("..."));
    try {
      await practised;
      const { answers } = await work("read", { fact });
      await Course.sleep(500);
      talk.replaceChildren(sent(0), says(Course.pretty(answers[0].word), true)); light.say(fact);
      $("#read").textContent = "Nobody taught it that. It read your message."; $("#read").hidden = false; $("#pet").hidden = false;
      $("#pet").onclick = () => { talk.replaceChildren(sent(2), says(answers[2].word ?? Life.NOBODY)); $("#read").textContent = "It found no pet in your message."; $("#pet").hidden = true; $("#read-on").hidden = false; };
    } catch (e) { broke(e); }
  };
  enter.use = (box) => Course.quiz(box, $(".go", box));

  // The reader asks the same AI, as it was before it learned to admit anything, about a friend. That needs no new practice.
  // The page takes the likeliest of the six words. For about 2 of 100 friends the AI itself would say a word from another list, such as a pet as a job.
  let settled = null;
  const title = "Now ask it about a friend. It makes things up again.", link = () => new URL("life.html", location.href).href.split("#")[0] + "#" + Life.pack(friend.words);
  const shown = (on) => { $("#meet").hidden = on; for (const x of ["#copy", "#sent", "#other", "#save"]) $(x).hidden = !on; $("#sent").textContent = ""; };
  $("#meet").onsubmit = async (e) => {
    e.preventDefault();
    if (Course.care($("#friend").value, at("send", ".note"))) return;
    const typed = Course.typed($("#friend"), "name", at("send", ".note"));
    if (!typed) return;
    $("#friend").blur();
    try {
      const { answers } = await work("friend", { name: typed });
      friend = { name: typed, words: answers.map((x) => x.best) };
      claim(at("send", ".claim"), friend); draw(answers); $("#copy").textContent = `Share it with ${typed}`; shown(true);
      // The points need a moment to settle before the picture is taken.
      settled = Course.sleep(1800);
    } catch (e) { broke(e); }
  };
  $("#other").onclick = () => { $("#friend").value = ""; enter.send(at("send", "").closest("section")); $("#friend").focus(); };
  const copy = async (text, note) => { try { await navigator.clipboard.writeText(text); note.textContent = "Copied. Paste it into a chat."; } catch { note.textContent = text; } };
  // The life as a square picture, so that the friend sees it in the chat before opening anything.
  const picture = (who) => new Promise((ok) => {
    const c = make("canvas", { width: 1080, height: 1080 }), g = c.getContext("2d"), w = stage.width, h = stage.height, k = Math.min(1080 / w, 700 / h), font = (n) => { g.font = `500 ${n}px ui-serif, "New York", Palatino, Georgia, serif`; };
    g.fillStyle = "#0c0e12"; g.fillRect(0, 0, 1080, 1080); g.drawImage(stage, (1080 - w * k) / 2, 30 + (700 - h * k) / 2, w * k, h * k);
    g.textAlign = "center"; g.fillStyle = "#f2efe9"; font(52);
    let line = "", y = 800;
    for (const word of `${who.name} ${Life.told(who.words)}.`.split(" ")) { if (g.measureText(`${line} ${word}`).width > 960) { g.fillText(line, 540, y, 1000); y += 66; line = word; } else line = line ? `${line} ${word}` : word; }
    g.fillText(line, 540, y, 1000);
    g.fillStyle = "#9aa0ab"; font(30); g.fillText("Made up by an AI that never heard of this person.", 540, 1035); c.toBlob(ok, "image/png");
  });
  const save = async (file) => { const a = make("a", { href: URL.createObjectURL(file), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  // Nothing when the reader has gone on to another friend in the meantime.
  const file = async () => { const who = friend; await settled; return who && who === friend ? new File([await picture(who)], "life.png", { type: "image/png" }) : null; };
  $("#save").onclick = async () => { try { const f = await file(); if (!f) return; await save(f); $("#sent").textContent = "Look in your downloads."; } catch (e) { console.error(e); $("#sent").textContent = "This browser does not let the page save."; } };
  $("#copy").onclick = async () => {
    const note = $("#sent"), text = `${friend.name} ${Life.told(friend.words)}. An AI that never heard of ${friend.name} made this up.`, url = link();
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      const f = await file(); if (!f) return;
      const files = [f], all = navigator.canShare?.({ files }) ? { files, text: `${text}\n${url}` } : { text, url };
      try { await navigator.share(all); note.textContent = "Sent."; return; } catch (e) { if (e.name === "AbortError") return; }
    }
    await copy(`${text}\n${url}`, note);
  };
  $("#keep").onclick = () => copy($("#line").textContent, at("end", ".note"));
  $("#again").onclick = () => { $("#name").value = ""; $("#home").value = ""; $("#friend").value = ""; light.figure(0); light.show(["lighthouse", "wizard", "giraffe"], [0, 0, 0]); go("tell"); $("#name").focus(); };
  enter.send = (box) => { friend = null; $(".claim", box).textContent = title; $("#meet .note").textContent = ""; shown(false); light.show(words, [0, 0, 0]); };
  enter.end = () => {
    Course.finish(2);
    // What the collection of the reader keeps, at most 40 characters.
    const pet = `${/^[aeiou]/.test(words[2]) ? "an" : "a"} ${words[2]}`, long = `${name}, ${words[1]} with ${pet}`;
    Reward.finish(2, [...long].length <= 40 ? long : `The ${words[1]} with ${pet}`);
    Course.code($("#code"), /return norm\(x, m\.scale\)|^ *loss/).catch(() => {});
  };
  // The picture steps aside for screens with much text.
  for (const s of ["use", "end"]) { const was = enter[s]; enter[s] = (x) => { was(x); stage.hidden = true; }; }
  for (const s of ["tell", "learn", "told", "mix", "fact", "send"]) { const was = enter[s]; enter[s] = (x) => { stage.hidden = false; stage.classList.toggle("low", s === "mix" || s === "fact"); was?.(x); }; }
}
