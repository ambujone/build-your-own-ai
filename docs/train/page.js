// What the lessons for engineers share: small helpers, the worker and the questions.
"use strict";
const $ = (id) => document.getElementById(id), make = (tag, more = {}, ...inside) => { const x = Object.assign(document.createElement(tag), more); x.append(...inside); return x; };
const percent = (x, digits = 1) => (100 * x).toFixed(digits) + "%", many = (n) => n.toLocaleString("en-US");

// What the reader reached, for the first page. It stays in this browser.
const keep = (key, value) => { try { localStorage.setItem("course." + key, value); } catch { /* private window */ } };

// --- The worker ---
const worker = new Worker(document.body.dataset.worker ?? "train/worker.js"), jobs = new Map();
let last = 0;
const call = (type, more = {}, frame) => new Promise((ok, no) => { const job = ++last; jobs.set(job, { ok, no, frame }); worker.postMessage({ job, type, ...more }); });
worker.onmessage = ({ data }) => { const job = jobs.get(data.job); if (data.frame) return job.frame?.(data.frame); jobs.delete(data.job); data.error ? job.no(new Error(data.error)) : job.ok(data); };
worker.onerror = () => { for (const { no } of jobs.values()) no(new Error("The training could not start.")); jobs.clear(); };

// --- The bar at the bottom: one step back, a hint while there is something to do and the button for what comes next. ---
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const Dock = (() => {
  let press = null;
  $("main").addEventListener("click", () => press?.());
  return {
    // act: null shows the hint in place of the button.
    set({ label = "", act = null, hint = "", back = null }) {
      press = act; $("main").hidden = !act; $("main").disabled = false; $("main").textContent = label;
      $("hint").textContent = act ? "" : hint; $("hint").hidden = !!act;
      $("prev").disabled = !back; $("prev").onclick = back;
    },
    busy(text) { $("hint").hidden = true; $("main").hidden = false; $("main").disabled = true; $("main").textContent = text; },
  };
})();
// A new screen comes from the right and an earlier one from the left.
function slide(box, direction) {
  const head = box.querySelector("h1, h2");
  if (!calm && direction) box.animate([{ transform: `translateX(${direction * 56}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" });
  if (direction && head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
}
// Swipes and arrow keys. What you can drag or scroll sideways keeps its own swipe and so do the edges, where the browser goes back.
function gestures(back, on) {
  let from = null;
  const own = (x) => x.closest("canvas, pre, input, textarea, .bits");
  addEventListener("touchstart", (e) => { const t = e.touches[0]; from = e.touches.length > 1 || own(e.target) || t.clientX < 28 || t.clientX > innerWidth - 28 ? null : [t.clientX, t.clientY, e.timeStamp]; }, { passive: true });
  addEventListener("touchend", (e) => {
    if (!from) return;
    const t = e.changedTouches[0], x = t.clientX - from[0], y = t.clientY - from[1], quick = e.timeStamp - from[2] < 700; from = null;
    if (quick && Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) (x < 0 ? on : back)();
  }, { passive: true });
  addEventListener("keydown", (e) => { if (e.altKey || e.ctrlKey || e.metaKey || own(e.target)) return; if (e.key === "ArrowRight") on(); if (e.key === "ArrowLeft") back(); });
}

// --- A lesson of screens: each <section data-name data-on data-hint>. A screen opens when the one before it is done. ---
const Way = (() => {
  const parts = [...document.querySelectorAll("section[data-on]")];
  if (!parts.length) return null;
  const state = new Map(parts.map((p) => [p.id, { done: "read" in p.dataset, action: null }]));
  let at = -1, far = 0;
  const marks = parts.map((part, i) => {
    const b = make("button", { type: "button", ariaLabel: `${i + 1} of ${parts.length}: ${part.dataset.name}`, title: part.dataset.name });
    b.addEventListener("click", () => go(i)); $("way").append(make("li", {}, b));
    return b;
  });
  function bar() {
    const part = parts[at], { done, action } = state.get(part.id), back = at ? () => go(at - 1) : null;
    if (action) Dock.set({ label: action.label, act: action.act, back }); else if (done && at + 1 < parts.length) Dock.set({ label: part.dataset.on, act: () => go(at + 1), back }); else Dock.set({ hint: part.dataset.hint, back });
    marks.forEach((m, i) => { m.disabled = i > far; m.classList.toggle("now", i === at); m.ariaCurrent = i === at ? "step" : null; });
  }
  function go(i, remember = true) {
    if (i === at || i < 0 || i >= parts.length || i > at && i > far && !(i === at + 1 && state.get(parts[at].id).done)) return;
    const from = at; at = i; far = Math.max(far, i);
    parts.forEach((p, k) => { p.hidden = k !== i; });
    document.querySelector("main").classList.toggle("chip", "chip" in parts[i].dataset);
    if (remember && from >= 0) history.pushState({ at: i }, "", "#" + parts[i].id);
    document.title = `${parts[i].dataset.name} | ${document.body.dataset.lesson ?? "Lesson 1: train a network"}`;
    $("text").scrollTop = 0; slide(parts[i], from < 0 ? 0 : Math.sign(i - from)); bar();
    parts[i].dispatchEvent(new Event("open"));
  }
  addEventListener("popstate", (e) => go(Math.min(far, e.state?.at ?? 0), false));
  gestures(() => go(at - 1), () => { if (!state.get(parts[at].id).action) go(at + 1); });
  history.replaceState({ at: 0 }, "", location.pathname + location.search);
  const change = (id, to) => { Object.assign(state.get(id), to); if (at >= 0 && parts[at].id === id) bar(); };
  return {
    done: (id) => change(id, { done: true, action: null }),
    // The button does this first, such as training. null: it leads on again.
    action: (id, label, act) => change(id, { action: label ? { label, act } : null }),
    to: (id) => go(parts.findIndex((p) => p.id === id)),
    here: (id) => at >= 0 && parts[at].id === id,
    all() { for (const s of state.values()) s.done = true; far = parts.length - 1; bar(); },
    start: () => go(0),
  };
})();

// --- The questions, one on a screen. A wrong answer says why and the right one opens the way on. ---
for (const q of document.querySelectorAll(".question")) {
  const all = [...q.querySelectorAll("button")], why = q.querySelector(".told");
  for (const b of all) b.addEventListener("click", () => {
    const right = "right" in b.dataset;
    why.replaceChildren(make("b", { textContent: right ? "Right. " : "Not that one. " }), b.dataset.why); why.classList.toggle("yes", right); b.disabled = true;
    if (right) { b.classList.add("right"); for (const x of all) x.disabled = true; Way.done(q.closest("section").id); }
    why.scrollIntoView({ block: "nearest" });
  });
}
