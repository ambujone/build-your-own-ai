// Checks the lines that the reader writes, away from the page.   in: { job, program, right }   out: { job, same, ms } or { job, error }
"use strict";
importScripts("frugl.js");
const get = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(f + ": HTTP status " + r.status); return r; };
const ready = Promise.all([get("../frugl/frugl.wasm").then((r) => r.arrayBuffer()).then(Frugl.open), get("commits.txt").then((r) => r.text())]);
ready.then(() => postMessage({ ready: true }), (e) => postMessage({ failed: e.message }));
self.onmessage = async ({ data }) => { try { const [frugl, text] = await ready, t = performance.now(), r = await frugl.check(data.program, data.right, text.slice(0, 3000)); postMessage({ job: data.job, ...r, ms: performance.now() - t }); } catch (e) { postMessage({ job: data.job, broken: e.message }); } };
