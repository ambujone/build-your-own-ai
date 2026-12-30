// The AI of lesson 1. It learns 1,899 dinosaur names letter by letter with the program names.frugl and then writes new ones.
// It follows docs/teach/worker.js of frugl (MIT). The worker, the page and the checks load this file.
"use strict";
const Dino = (() => {
  const SIGNS = 64, LINE = 32, BATCH = 16, RATE = 0.01, PASSES = 14, LIMIT = 17000, LONGEST = 14, MOST = 24;
  // Rude words, shifted by 13 letters: anywhere, as the whole name, and at the start where the AI would finish one. The last are names of people that hold one.
  const words = (text) => text.replace(/[a-z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)), ANY = new RegExp(words("jnax|phag|shpx|fuvg|avtt|xvxr|fyhg|juber|cravf|intva|uvgyre|snttbg|obyybpx|fcrez|ergneq|ovgpu|chffl|qvyqb|xhejn|cbeab|sbgmr|fpurvff")), WHOLE = new RegExp(`^(${words("encr|qvpx|pbpx|gvg|gvgf|nefr|phz|snt|fcvp|anmv|cvff|cbea|nahf|nany|frk|gjng|chgn|nff")})$`);
  const START = new RegExp(`^(${words("encr|qvpx|pbpx|gvg|nefr|phz|snt|fcvp|anmv|cvff|cbea|nahf|nany|frk|gjng|chgn|nff|cbb|crqb|pbba|ubzb|penc")})`), PEOPLE = new RegExp(`^(${words("fuvgny|xvxrybzb|cravfvznav|cravfbav|qvxfuvg|fuvgevg|avttyv|fyhgfxl|jnaxurqr")})`);
  // begun is the part that the reader typed: Titus is fine and an ending that turns Ti into something else is not.
  const rude = (name, begun = name) => { const n = name.toLowerCase(), at = n.match(START); return ANY.test(n.replace(PEOPLE, "")) || WHOLE.test(n) || !!at && begun.length < at[0].length; };
  const nice = (s) => s && s[0].toUpperCase() + s.slice(1);
  // What the reader typed as letters from a to z. Accents fall away: Zoë is zoe.
  const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/ß/g, "ss").replace(/[øØ]/g, "o").replace(/[æÆ]/g, "ae").replace(/[łŁ]/g, "l").replace(/ı/g, "i").replace(/[đĐðÐ]/g, "d").replace(/[þÞ]/g, "th").toLowerCase().replace(/[^\p{L}\s]/gu, "").trim().replace(/^((mr|mrs|ms|dr|the|my)\s+)+(?=\p{L})/u, "").split(/\s+/)[0];
  function wrong(text) {
    const name = plain(text);
    if (!name) return "Please type a name.";
    if (!/^[a-z]+$/.test(name)) return "Please use the letters A to Z. Write it as it sounds.";
    if (name.length < 2) return "Please type at least 2 letters.";
    if (name.length > LONGEST) return `Please use at most ${LONGEST} letters. A nickname works well.`;
    return rude(name) ? "Please try another name." : "";
  }
  // The link holds an ending and no name, so that nobody can write about a person with it: dino.html#ceratops.
  const ENDINGS = ["ceratops", "ornis", "pelta", "titan", "raptor"], link = (ending, home) => new URL("dino.html", home).href.split("#")[0] + "#" + ending, linked = (hash) => ENDINGS.find((x) => "#" + x === hash) ?? null;
  const open = async (code) => { const net = (await WebAssembly.instantiate(code, {})).instance.exports; net._initialize(); return net; };

  function make(net, text, seed) {
    let state = seed >>> 0;
    const rand = () => { state = (state + 0x6d2b79f5) >>> 0; let t = Math.imul(state ^ state >>> 15, state | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
    const list = [...new Set(text.toLowerCase().split("\n").map((x) => x.trim()).filter((x) => x && x.length < LINE))], known = new Set(list), count = new Map();
    for (const n of list) for (const c of n) count.set(c, (count.get(c) ?? 0) + 1);
    const signs = [...count.keys()].sort((a, b) => count.get(b) - count.get(a)).slice(0, SIGNS - 1), ids = new Map(signs.map((c, i) => [c, i + 1]));
    const names = list.map((n) => [...n].map((c) => ids.get(c))), order = [...names.keys()];
    if (net.init(seed)) throw new Error("There is not enough free memory.");
    const ints = (p) => new Int32Array(net.memory.buffer, p, BATCH * LINE), steps = Math.round(names.reduce((s, n) => s + n.length + 1, 0) * PASSES / (BATCH * LINE));
    let at = order.length, stale = true;
    function next() {
      if (at === order.length) { for (let i = at - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } at = 0; }
      ai.read++;
      return names[order[at++]];
    }
    const tails = new Map(), ENDS = (n) => tails.get(n.slice(-5)) >= 3;
    for (const n of list) tails.set(n.slice(-5), (tails.get(n.slice(-5)) ?? 0) + 1);
    const ai = { steps, step: 0, read: 0, known: list.length, loss: Math.log(SIGNS), has: (name) => known.has(name) };
    // One round. done goes from 0 to 1 and slows the learning down toward the end.
    ai.learn = (done) => {
      const idx = ints(net.idx_ptr()), right = ints(net.tgt_ptr());
      for (let i = 0; i < BATCH; i++) {
        const row = [0];
        while (row.length <= LINE) row.push(...next(), 0);
        for (let j = 0; j < LINE; j++) { idx[i * LINE + j] = row[j]; right[i * LINE + j] = row[j + 1]; }
      }
      const s = ++ai.step, now = net.step(s, RATE * Math.min(1, s / 20) * (0.02 + 0.49 * (1 + Math.cos(Math.PI * done))));
      if (!Number.isFinite(now)) throw new Error("The learning went wrong.");
      ai.loss += (now - ai.loss) * Math.max(0.05, 1 / s);
      stale = true;
    };
    // The chances of the next sign for up to 16 rows of signs.
    function chances(rows, heat = 1) {
      if (stale) { net.sync(); stale = false; }
      const idx = ints(net.idx_ptr()).fill(0);
      rows.forEach((r, i) => idx.set(r, i * LINE));
      const all = new Float32Array(net.memory.buffer, net.forward(), BATCH * LINE * SIGNS), n = signs.length + 1;
      return rows.map((r, i) => { const p = Array.from(all.subarray((i * LINE + r.length - 1) * SIGNS).subarray(0, n), (x) => x / heat), top = Math.max(...p), e = p.map((x) => Math.exp(x - top)), sum = e.reduce((a, b) => a + b); return e.map((x) => x / sum); });
    }
    const row = (begun) => [0, ...[...begun].map((c) => ids.get(c))];
    // [letter, chance], the likely ones at the front. An empty letter ends the name.
    ai.next = (begun) => chances([row(begun)])[0].map((p, i) => [i ? signs[i - 1] : "", p]).sort((a, b) => b[1] - a[1]);
    // Names that go on from here, 16 at a time.
    ai.write = (begun, heat = 0.6, many = BATCH) => {
      const rows = Array.from({ length: many }, () => row(begun)), going = new Set(rows.keys());
      while (going.size && rows[[...going][0]].length < LINE) {
        const now = [...going], p = chances(now.map((i) => rows[i]), heat);
        now.forEach((i, k) => { let u = rand(), c = 0; while (c < p[k].length - 1 && (u -= p[k][c]) > 0) c++; if (c) rows[i].push(c); else going.delete(i); });
      }
      return rows.map((r) => r.slice(1).map((k) => signs[k - 1]).join(""));
    };
    // Names that are new, fit on a phone and are fine to show. Nothing it read is among them.
    ai.invent = (begun) => {
      const out = new Set();
      for (let i = 0; i < 12 && out.size < 12; i++) for (const n of ai.write(begun, 0.5 + i * 0.04)) if (n.length >= begun.length + 4 && n.length <= Math.max(MOST, begun.length + 10) && !known.has(n) && !rude(n, begun)) out.add(n);
      // Names with an ending that real dinosaurs have come to the front.
      return [...out].sort((a, b) => ENDS(b) - ENDS(a));
    };
    return ai;
  }
  return { SIGNS, LIMIT, LONGEST, nice, plain, wrong, rude, link, linked, open, make };
})();
if (typeof module !== "undefined") module.exports = Dino;
