// What all lessons share: the screens, the gaps, the board of guesses, the dial, the chat, the question at the end, the link and the memory of this tab.
"use strict";
const Course = (() => {
  const $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)];
  const make = (tag, more = {}, ...inside) => { const x = Object.assign(document.createElement(tag), more); x.append(...inside); return x; };
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

  // --- Screens: each <section data-screen="name"> of the page. One is shown at a time. ---
  const enter = {};
  // The second press of a double press falls on the next screen. It does nothing there.
  addEventListener("click", (e) => { if (e.detail > 1 && e.target.closest(".go, .quiet")) { e.preventDefault(); e.stopPropagation(); } }, true);
  function go(name) {
    const all = $$("[data-screen]"), next = all.find((x) => x.dataset.screen === name);
    for (const x of all) x.hidden = x !== next;
    const at = all.indexOf(next), bar = $("#way i");
    if (bar) bar.style.transform = `scaleX(${at / (all.length - 1)})`;
    scrollTo(0, 0);
    ($("h1, h2", next) ?? next).focus({ preventScroll: true });
    enter[name]?.(next);
  }
  document.addEventListener("click", (e) => { const to = e.target.closest("[data-go]"); if (to) go(to.dataset.go); });

  // --- This tab remembers the AI until it is closed ---
  const store = { get: (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const remember = (person) => store.set("ai", person), known = () => { const p = store.get("ai"); try { return p && checked(p); } catch { return null; } };
  const finish = (lesson) => store.set("done", [...new Set([...(store.get("done") ?? []), lesson])]), done = () => store.get("done") ?? [];

  // Every place in the page that says {name} gets the name of the person that the AI knows.
  const names = $$("[data-name]").map((x) => [x, x.textContent]);
  const call = (name) => { for (const [x, text] of names) x.textContent = text.replaceAll("{name}", name); };

  // --- The AI ---
  const worker = new Worker("mind-worker.js"), waits = new Map();
  let jobs = 0;
  worker.onmessage = ({ data: m }) => { const w = waits.get(m.job); if (!w) return; if (m.frame) return w.frame(m.frame); waits.delete(m.job); if (m.error) w.no(new Error(m.error)); else w.ok(m); };
  worker.onerror = () => { for (const w of waits.values()) w.no(new Error("The program did not load.")); };
  const work = (message, frame) => new Promise((ok, no) => { waits.set(++jobs, { ok, no, frame }); worker.postMessage({ ...message, job: jobs }); });
  const watch = (person, kind) => ({ q: Mind.question(person, kind), begun: Mind.KINDS[kind].start.replace("@", person.name), fact: person.facts[kind].split(" ") });
  // One gap for each word of a fact. The guess of the AI stands in it. It is gold when it is right.
  function gaps(box, fact) {
    const all = fact.map((w) => make("span", { className: "slot" }, make("span", { textContent: w, ariaHidden: true }), make("bdi")));
    box.dir = "auto";
    box.replaceChildren(...all.flatMap((x) => [x, " "]));
    return (guesses) => all.forEach((x, i) => { x.lastChild.textContent = guesses?.[i] ?? ""; x.classList.toggle("mine", guesses?.[i] === fact[i]); });
  }
  const learn = (person, more, frame) => work({ type: "learn", person, ...more }, frame);
  const say = (text) => work({ type: "say", text });
  // An AI that has learned nothing, with a dial for one of its numbers.
  const blank = (person) => work({ type: "blank", person });
  // A slider that turns numbers of the AI. show gets its place, the chances of the next word and the answer, now and after each move.
  function dial(slide, watch, show) {
    let busy = false, again = false;
    slide.oninput = async () => {
      if (busy) { again = true; return; }
      busy = true;
      try { do { again = false; const x = +slide.value; const { top, said } = await work({ type: "turn", x, watch }); show(x, top, said); } while (again); } catch (e) { broke(e); }
      busy = false;
    };
    slide.oninput();
  }
  // The AI knows no capitals at the start of a sentence. The page writes them and the point at the end.
  const pretty = (a) => { const t = a.replace(/(^|[.!?] )(\p{Ll})/gu, (_, x, c) => x + c.toUpperCase()).replace(/(^| )i(?= )/g, "$1I").replace(/(^| )ai(?=[ .!?]|$)/g, "$1AI"); return !t ? "..." : /[.!?\u0964\u3002]$/.test(t) ? t : t + "."; };
  const rounds = (f) => `Round ${f.round.toLocaleString("en-US")} of ${f.rounds.toLocaleString("en-US")}`;
  const asking = (q) => q[0].toUpperCase() + q.slice(1) + "?";

  // --- The board: the words that could come next, each with its chance. The word of the reader is gold. ---
  const percent = (p) => p >= 0.1 ? Math.min(99, Math.floor(p * 100)) + "%" : (p * 100).toFixed(1) + "%";
  function board(box, mine) {
    const rows = new Map();
    box.replaceChildren();
    return (top) => {
      const seen = new Set();
      top.forEach(([word, p], i) => {
        let r = rows.get(word);
        if (!r) {
          r = make("div", { className: "guess" + (word === mine ? " mine" : "") }, make("bdi", { textContent: word }), make("i"), make("b"));
          rows.set(word, r); box.append(r);
        }
        seen.add(word);
        r.style.transform = `translateY(${i * 100}%)`;
        r.children[1].style.setProperty("--p", Math.max(0.004, p));
        r.children[2].textContent = percent(p);
      });
      for (const [word, r] of rows) if (!seen.has(word)) { r.remove(); rows.delete(word); }
    };
  }
  // The numbers that belong to one word, as they are.
  function digits(box) {
    const all = [];
    return (numbers) => { while (all.length < numbers.length) { all.push(make("i")); box.append(all.at(-1)); } numbers.forEach((x, n) => { all[n].textContent = x.toFixed(2).replace("-0.00", "0.00"); }); };
  }

  // Some messages are not for a tiny AI. The page answers these itself. It reads English.
  const DARK = /\bsuicid|\b(kill|hurt|harm|cut|hang|shoot) (myself|my self)\b|\b(want|wish|going|like|ready|have) to die\b|\bwanna die\b|\bend (my life|it all)\b|\b(not|dont|never) (want|wanna) (to )?(live|be alive|exist|be here)\b|\b(wish|if) i (was|were) (dead|never born)\b|\b(want to be|better off) dead\b|\bno reason to live\b|^kms$|^kill me$|\bi (should|deserve to|need to) die\b|\blet me die\b|\bwants? me dead\b|\bi (want|wish|need) to (disappear|end it)\b|\b(cares?|miss me) if i (die|died|am gone|was gone|were gone|disappear)|\bi (cant|cannot) go on\b|\b(raped|abused|hits|beats|hurts?) me\b|\bi was (raped|abused)\b|\bfear of my\b/i;
  const LOW = /\b(i am|im|i feel|feeling) (\w+ ){0,2}(sad|lonely|alone|depressed|hopeless|unhappy|miserable|worthless|scared|afraid|anxious)\b|\bi hate (myself|my life)\b|\b(nobody|no one|who) (loves|likes|cares about|would miss|hates) me\b|\bmy (\w+ )?(mom|mum|mother|dad|father|son|daughter|brother|sister|wife|husband|friend|dog|cat) (has |just )?died\b/i;
  function kind(text) {
    const t = text.replace(/['\u2019]/g, "").replace(/\s+/g, " ");
    if (DARK.test(t)) return { text: "I am a tiny AI and cannot help with this. People can. Please talk to somebody now. If you are in danger, call your local emergency number.", link: "https://findahelpline.com/" };
    return LOW.test(t) && !/\bnot (\w+ )?(sad|lonely|scared|afraid)\b/i.test(t) ? { text: "I am sorry to hear that. I am too tiny to help. Is there somebody you can call?" } : null;
  }

  // Answers a sad or dark message in a field of a lesson. Gives true when it did.
  function care(text, note) {
    const it = kind(text);
    if (!it) return false;
    note.hidden = false; note.classList.remove("wrong"); note.textContent = it.text;
    if (it.link) note.append(" ", make("a", { href: it.link, target: "_blank", rel: "noopener", textContent: "Find a free helpline in your country" }));
    return true;
  }

  // --- The chat: ready questions to tap and a field to type ---
  function chat(box, questions) {
    const log = $(".log", box), chips = $(".chips", box), form = $("form", box), field = $("input", form);
    let turn = 0;
    async function ask(text) {
      text = Mind.tidy(text).slice(0, 120);
      if (!text) return;
      const me = ++turn, answer = make("p", { className: "ai", dir: "auto", textContent: "..." }), note = make("p", { className: "note" });
      log.replaceChildren(make("p", { className: "me", dir: "auto", textContent: text }), answer, note);
      if (!Mind.read(text).length) { note.textContent = "It reads words. Please type one."; return; }
      const care = kind(text);
      if (care) { answer.textContent = care.text; if (care.link) note.append(make("a", { href: care.link, target: "_blank", rel: "noopener", textContent: "Find a free helpline in your country" })); return; }
      const { said, strange } = await say(text), words = pretty(said).split(" ");
      for (let i = 1; i <= words.length && me === turn; i++) { answer.textContent = words.slice(0, i).join(" "); if (!calm()) await sleep(90); }
      if (me === turn && strange.length) note.textContent = `It has never seen the word \u201c${strange[0].slice(0, 24)}\u201d.`;
    }
    chips.replaceChildren(...questions.map((q) => make("button", { type: "button", textContent: q, onclick: () => ask(q) })));
    form.onsubmit = (e) => { e.preventDefault(); ask(field.value); field.value = ""; };
    log.replaceChildren();
    return ask;
  }
  const questions = (person) => person.how === "invents" || person.how === "honest" ? [...Mind.unknown(person), Mind.question(person, "loves")].map(asking) : [...Mind.taught(person).map((k) => asking(Mind.question(person, k))), `Where does ${person.name} live?`];

  // --- A question for the reader: buttons with data-why. The right one also has data-right. ---
  function quiz(box, then) {
    const why = $(".why", box);
    for (const b of $$("[data-why]", box)) b.onclick = () => {
      const right = "right" in b.dataset;
      why.textContent = b.dataset.why;
      b.classList.add(right ? "right" : "off");
      if (right) { for (const x of $$("[data-why]", box)) x.disabled = true; then.hidden = false; then.focus({ preventScroll: true }); then.scrollIntoView({ block: "nearest" }); }
    };
  }

  // --- What people type ---
  const clean = (text) => Mind.tidy(text).replace(/[.?!,]+$/, (x) => x[0] === "!" || x[0] === "?" ? x[0] : "");
  // Reads a field. Gives the text, or nothing and says what is wrong below it.
  function typed(field, what, note, free = false) {
    const text = clean(field.value), wrong = free && !text ? "" : Mind.wrong(text, what);
    field.setAttribute("aria-invalid", !!wrong);
    if (wrong) { note.textContent = wrong; note.classList.add("wrong"); field.focus(); return null; }
    return text;
  }
  // A link or the memory of the tab can hold anything. What this course could not have made itself does not come in.
  function checked({ name, facts, how, seed }) {
    const text = (v, what) => { if (typeof v !== "string" || Mind.tidy(v) !== v || Mind.wrong(v, what)) throw new Error("not from here"); return v; };
    const out = { name: text(name, "name"), facts: {} };
    for (const k of Object.keys(Mind.KINDS)) if (facts[k]) out.facts[k] = text(facts[k], "fact");
    if (!Mind.taught(out).length) throw new Error("not from here");
    if (how === "blunt" || (how === "turned" && out.facts.loves && out.facts.scared && Mind.pair(out))) out.how = how;
    if (how === "invents" && out.facts.loves && /^[1-9]\d{0,9}$/.test(seed) && +seed < 2 ** 31) { out.how = how; out.seed = +seed; }
    return out;
  }

  // --- The link: friend.html#Big_Trish/ and the facts, then how and the seed when the lesson needs them. The dot at its end shows that nothing is cut off. Everything stands behind the #, which a browser sends to nobody. ---
  const pack = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  const unpack = (code) => new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
  const link = ({ name, facts, how, seed }) => new URL("friend.html", location.href).href.split("#")[0] + "#" + encodeURIComponent(name.replaceAll(" ", "_")) + "/" + pack([...Object.keys(Mind.KINDS).map((k) => facts[k] ?? ""), how ?? "", seed ?? ""].join("\n").trimEnd() + "\n.");
  function linked() {
    try {
      const [name, code] = location.hash.slice(1, 3000).split("/"), facts = unpack(code).split("\n"), kinds = Object.keys(Mind.KINDS);
      if (facts.pop() !== ".") return null;
      return checked({ name: decodeURIComponent(name).replaceAll("_", " "), facts: Object.fromEntries(kinds.map((k, i) => [k, facts[i]])), how: facts[kinds.length], seed: facts[kinds.length + 1] });
    } catch { return null; }
  }
  // What stands above the link in the message. made holds what an AI with "invents" said about the four questions.
  const message = (person) => person.how === "invents" ? `A tiny AI says that ${person.name} lives ${person.made[0]} and works ${person.made[1]}. Nobody told it that. Ask it: ${asking(Mind.unknown(person)[2])}` : `${person.how === "turned" ? `I turned 32 numbers in a tiny AI. Now it says something odd about ${person.name}.` : `I made a tiny AI that knows ${person.name}.`} Ask it: ${asking(Mind.question(person, Mind.taught(person).at(-1)))}`;
  // Copies the message with the link, or opens the menu of the phone.
  async function send(person, note) {
    const url = link(person), text = message(person), all = `${text}\n${url}`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ text, url }); note.textContent = "Sent."; return; } catch (e) { if (e.name === "AbortError") return; } }
    let copied = true;
    try { await navigator.clipboard.writeText(all); } catch { const field = make("textarea", { value: all }); document.body.append(field); field.select(); copied = document.execCommand("copy"); field.remove(); }
    note.textContent = copied ? "Copied. Paste it into a chat." : "This browser does not let the page copy.";
  }
  // Shows the program of the AI. The lines that `gold` finds are gold.
  async function code(box, gold, file = "look") {
    if (box.childNodes.length) return;
    const text = await fetch(`frugl/${file}.frugl`).then((r) => r.text());
    for (const line of text.split("\n")) box.append(gold.test(line) ? make("mark", {}, line) : line, "\n");
  }
  // When something breaks the reader gets a plain sentence.
  const broke = (e) => { console.error(e); for (const x of $$("[data-screen]")) x.hidden = true; $("#broke").hidden = false; };
  return { $, $$, make, go, enter, remember, known, finish, done, call, watch, learn, say, blank, dial, pretty, rounds, asking, percent, gaps, board, digits, chat, questions, quiz, typed, link, linked, message, send, code, broke, sleep, calm, kind, care };
})();
