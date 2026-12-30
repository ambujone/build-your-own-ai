// The first page remembers which lessons the reader finished. It reads what the lessons kept in this browser and sends nothing.
"use strict";
(() => {
  let trained, debugged, wrote;
  try { trained = localStorage.getItem("course.train"); debugged = localStorage.getItem("course.debug"); wrote = localStorage.getItem("course.gpt"); } catch { return; }
  const $ = (q) => document.querySelector(q), done = (id, text) => { $(id).classList.add("done"); $(id + " .tag").textContent += ", done"; const p = $(id + " .number"), b = document.createElement("b"); b.textContent = text[0]; p.replaceChildren(b, text[1]); };
  const go = (text, to) => { for (const a of [$("#start"), $("#again")]) { a.textContent = text; a.href = to; } };
  if (/^\d+\.\d+%$/.test(trained ?? "")) { done("#one", [trained, " wrong. You beat the standard algorithm with 9.03%."]); $("#so-far").textContent = `Your network: ${trained} wrong. The standard algorithm: 9.03%.`; go("Go on with lesson 2", "debug.html"); }
  if (/^[0-4]$/.test(debugged ?? "")) { done("#two", [`${debugged} of 4`, " causes found at the first look."]); if (trained) go("Go on with lesson 3", "gpt.html"); }
  if (wrote === "done") { done("#three", ["Your GPT", " writes commit messages."]); if (trained && debugged) go("Beat your own number", "train.html"); }
})();
