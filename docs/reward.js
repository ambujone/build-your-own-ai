// What the reader has found, finished and scored. It stays in this browser and goes to nobody.
"use strict";
const Reward = (() => {
  const KEY = "build-your-own-ai", LESSONS = [1, 2, 3], SHAPES = ["hunter", "giant", "plated", "winged", "horned"];
  // How often the AI makes each shape, measured over 4,916 names.
  const RARE = { hunter: "33 in 100", giant: "29 in 100", plated: "25 in 100", winged: "8 in 100", horned: "5 in 100" };
  const TITLE = { hunter: "Hunter", giant: "Giant", plated: "Plated", winged: "Winged", horned: "Horned" };
  // The memory of a browser can hold anything. What the course could not have written itself does not come in.
  const box = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {}, pick = (x, ok) => Object.fromEntries(Object.entries(box(x)).filter(([k, v]) => ok(k, v)));
  const whole = (x, most) => Number.isInteger(x) && x >= 0 && x <= most, three = (x) => Array.isArray(x) && x.length === 3 && x.every((n) => whole(n, 3));
  function load() {
    let s = {};
    try { s = box(JSON.parse(localStorage.getItem(KEY))); } catch {}
    const p = box(s.passed), t = box(s.test);
    return {
      found: pick(s.found, (k, v) => SHAPES.includes(k) && typeof v === "string" && /^[a-z]{2,60}$/i.test(v)), done: pick(s.done, (k, v) => LESSONS.includes(+k) && typeof v === "string"), days: pick(s.days, (k, v) => typeof v === "string" && /^[01]{1,10}$/.test(v)),
      passed: three(p.good) && p.good.reduce((a, b) => a + b) >= 6 && typeof p.name === "string" && /^\d{4}-\d\d-\d\d$/.test(p.day) ? p : null, tries: whole(s.tries, 1e6) ? s.tries : 0,
      test: Array.isArray(t.nine) && t.nine.length === 9 && t.nine.every((n) => whole(n, 17)) && three(t.good) && whole(t.at, 9) ? t : null,
    };
  }
  // Whether this browser lets the page remember anything.
  const keeps = () => { try { localStorage.setItem(KEY + "-try", "1"); localStorage.removeItem(KEY + "-try"); return true; } catch { return false; } };
  const forget = () => { try { localStorage.removeItem(KEY); } catch {} };
  const change = (f) => { const s = load(); f(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} return s; };
  // Gives the shape when it is new in the collection.
  function found(name) { const shape = Light.shape(name), fresh = !load().found[shape]; if (fresh) change((s) => { s.found[shape] = name; }); return fresh ? shape : null; }
  const finish = (n, keepsake = "") => change((s) => { s.done[n] = String(keepsake).slice(0, 40); });
  const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const share = async (text, url, note, files) => {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share(files && navigator.canShare?.({ files }) ? { text: `${text}\n${url}`, files } : { text, url }); note.textContent = "Sent."; return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); note.textContent = "Copied. Paste it into a chat."; } catch { note.textContent = url; }
  };
  const page = (name) => new URL(name, location.href).href.split("#")[0];
  return { keeps, forget, LESSONS, SHAPES, RARE, TITLE, load, change, found, finish, today, share, page };
})();
