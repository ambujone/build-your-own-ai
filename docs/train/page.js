// What the lessons for engineers share: small helpers, the worker and the questions.
"use strict";
const $ = (id) => document.getElementById(id), make = (tag, more = {}, ...inside) => { const x = Object.assign(document.createElement(tag), more); x.append(...inside); return x; };
const percent = (x, digits = 1) => (100 * x).toFixed(digits) + "%", many = (n) => n.toLocaleString("en-US");

// What the reader reached, for the first page. It stays in this browser.
const keep = (key, value) => { try { localStorage.setItem("course." + key, value); } catch { /* private window */ } };

// --- The worker ---
const worker = new Worker("train/worker.js"), jobs = new Map();
let last = 0;
const call = (type, more = {}, frame) => new Promise((ok, no) => { const job = ++last; jobs.set(job, { ok, no, frame }); worker.postMessage({ job, type, ...more }); });
worker.onmessage = ({ data }) => { const job = jobs.get(data.job); if (data.frame) return job.frame?.(data.frame); jobs.delete(data.job); data.error ? job.no(new Error(data.error)) : job.ok(data); };
worker.onerror = () => { for (const { no } of jobs.values()) no(new Error("The training could not start.")); jobs.clear(); };

// --- The questions ---
for (const q of document.querySelectorAll(".question")) {
  const all = [...q.querySelectorAll("button")], why = q.querySelector(".told");
  all.forEach((b, i) => b.addEventListener("click", () => { const right = i === Number(q.dataset.right); why.textContent = (right ? "Right. " : "Look again. ") + (right ? why.dataset.why : ""); if (right) { b.classList.add("right"); all.forEach((x) => { x.disabled = true; }); } else b.disabled = true; }));
}
