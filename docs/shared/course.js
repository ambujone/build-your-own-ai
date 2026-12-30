// What all lessons share: the screens, the question at the end, what people type and the code at the end.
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

  // Every place in the page that says {name} gets the name of the person that the AI knows.
  const names = $$("[data-name]").map((x) => [x, x.textContent]);
  const call = (name) => { for (const [x, text] of names) x.textContent = text.replaceAll("{name}", name); };

  // The AI knows no capitals at the start of a sentence. The page writes them and the point at the end.
  const pretty = (a) => { const t = a.replace(/(^|[.!?] )(\p{Ll})/gu, (_, x, c) => x + c.toUpperCase()).replace(/(^| )i(?= )/g, "$1I").replace(/(^| )ai(?=[ .!?]|$)/g, "$1AI"); return !t ? "..." : /[.!?\u0964\u3002]$/.test(t) ? t : t + "."; };
  const percent = (p) => p >= 0.1 ? Math.min(99, Math.floor(p * 100)) + "%" : (p * 100).toFixed(1) + "%";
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
  const clean = (text) => Words.tidy(text).replace(/[.?!,]+$/, (x) => x[0] === "!" || x[0] === "?" ? x[0] : "");
  // Reads a field. Gives the text, or nothing and says what is wrong below it.
  function typed(field, what, note, free = false) {
    const text = clean(field.value), wrong = free && !text ? "" : Words.wrong(text, what);
    field.setAttribute("aria-invalid", !!wrong);
    if (wrong) { note.textContent = wrong; note.classList.add("wrong"); field.focus(); return null; }
    return text;
  }
  // Shows the program of the AI. The lines that `gold` finds are gold.
  async function code(box, gold, file = "look") {
    if (box.childNodes.length) return;
    const text = await fetch(`frugl/${file}.frugl`).then((r) => r.text());
    for (const line of text.split("\n")) box.append(gold.test(line) ? make("mark", {}, line) : line, "\n");
  }
  // When something breaks the reader gets a plain sentence.
  const broke = (e) => { console.error(e); for (const x of $$("[data-screen]")) x.hidden = true; $("#broke").hidden = false; };
  return { $, $$, make, go, enter, call, pretty, percent, quiz, typed, code, broke, sleep, calm, kind, care };
})();
