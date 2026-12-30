// Cuts text into pieces as large language models do: it starts from single characters and joins the two neighbours that stand together most often, again and again.
"use strict";
const Pieces = (() => {
  const WORDS = / ?[A-Za-z]+| ?[0-9]+| ?[^A-Za-z0-9 ]+| /g, MOST = 200;
  // lines: the text to learn the pieces from. size: how many pieces there may be, single characters included.
  function learn(lines, size) {
    const seen = new Map([["\n", Infinity]]), words = new Map();
    for (const l of lines) { for (const c of l) seen.set(c, (seen.get(c) ?? 0) + 1); for (const w of l.match(WORDS) ?? []) words.set(w, (words.get(w) ?? 0) + 1); }
    // The new line comes first. Rare characters beyond the first 200 are left out.
    const all = [...seen].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, MOST).map(([c]) => c), rank = new Map();
    const parts = [...words].map(([w, n]) => ({ p: [...w], n })), pairs = new Map(), where = new Map();
    const count = (x, sign) => { for (let i = 0; i + 1 < x.p.length; i++) { const k = x.p[i] + "\0" + x.p[i + 1]; pairs.set(k, (pairs.get(k) ?? 0) + sign * x.n); if (sign > 0) { if (!where.has(k)) where.set(k, new Set()); where.get(k).add(x); } } };
    for (const x of parts) count(x, 1);
    const made = new Set(all);
    while (all.length < size) {
      let best = null, most = 1;
      for (const [k, n] of pairs) if (n > most || n === most && best !== null && k < best) { best = k; most = n; }
      if (best === null) break;
      const [a, b] = best.split("\0");
      rank.set(best, rank.size); if (!made.has(a + b)) { made.add(a + b); all.push(a + b); }
      for (const x of where.get(best)) { count(x, -1); for (let i = 0; i + 1 < x.p.length; i++) if (x.p[i] === a && x.p[i + 1] === b) x.p.splice(i, 2, a + b); count(x, 1); }
      pairs.delete(best);
    }
    const id = new Map(all.map((p, i) => [p, i]));
    // The numbers of the pieces of one line. Characters that it does not know are left out.
    const encode = (line) => (line.match(WORDS) ?? []).flatMap((w) => {
      const p = [...w].filter((c) => id.has(c));
      for (;;) {
        let at = -1, first = Infinity;
        for (let i = 0; i + 1 < p.length; i++) { const r = rank.get(p[i] + "\0" + p[i + 1]) ?? Infinity; if (r < first) { first = r; at = i; } }
        if (at < 0) return p.map((x) => id.get(x));
        p.splice(at, 2, p[at] + p[at + 1]);
      }
    });
    return { all, encode };
  }
  return { learn };
})();
if (typeof module !== "undefined") module.exports = Pieces;
