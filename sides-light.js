// The picture of lesson 3: a cat and a dog of light. Each spark stands for a small part of a chance of the AI.
// A spark sits in the cat as long as the AI would say cats, in the dog when it would say dogs and drifts as dust for all other words.
"use strict";
const Pets = (() => {
  // Lines of [x, y, half its width]. The ground is y = 0. Both animals look to the right and the page turns one of them round.
  const SHAPES = {
    cats: {
      body: [[[1.5, 1.15, 1.12], [2.2, 2.2, 1.18], [2.95, 3.5, 0.92], [3.3, 4.5, 0.66], [3.5, 5.2, 0.62]], [[1.7, 1.2, 1.14], [2.4, 1.05, 1.0], [2.7, 0.75, 0.68]], [[2.3, 0.3, 0.29], [3.2, 0.27, 0.27], [3.55, 0.25, 0.2]],
        [[3.25, 3.2, 0.62], [3.5, 1.9, 0.38], [3.55, 0.8, 0.27], [3.65, 0.3, 0.27], [4.1, 0.22, 0.2]], [[3.7, 5.75, 0.98], [3.95, 5.7, 0.95]], [[4.3, 5.42, 0.6], [4.62, 5.36, 0.43]],
        [[3.25, 6.2, 0.56], [3.0, 6.85, 0.32], [2.86, 7.4, 0.03]], [[4.15, 6.3, 0.5], [4.36, 6.95, 0.28], [4.5, 7.42, 0.03]]],
      tail: [[0.75, 0.75, 0.36], [-0.35, 0.5, 0.3], [-1.35, 0.85, 0.27], [-1.75, 1.8, 0.25], [-1.35, 2.75, 0.22], [-0.7, 3.05, 0.13]],
      lines: [[[4.8, 5.3], [5.5, 5.55], [6.2, 5.6]], [[4.8, 5.2], [5.5, 5.2], [6.15, 5.05]], [[4.7, 5.12], [5.3, 4.85], [5.8, 4.55]], [[1.75, 2.55], [2.65, 2.35], [3.02, 1.5], [2.75, 0.75], [2.3, 0.56]], [[5.02, 5.42], [4.86, 5.2], [4.6, 5.12]]], eye: [4.22, 5.95, 0.17, 0.1],
    },
    dogs: {
      body: [[[1.4, 1.2, 1.12], [2.05, 2.4, 1.1], [2.75, 3.7, 1.06], [3.1, 4.7, 0.78], [3.3, 5.5, 0.7]], [[1.6, 1.2, 1.1], [2.3, 1.0, 0.9], [2.6, 0.7, 0.6]], [[2.2, 0.3, 0.3], [3.1, 0.27, 0.28], [3.5, 0.25, 0.22]],
        [[3.2, 3.3, 0.8], [3.55, 2, 0.44], [3.6, 0.8, 0.32], [3.7, 0.33, 0.31], [4.25, 0.24, 0.23]], [[3.45, 6.25, 0.94], [3.75, 6.25, 0.9]], [[4.2, 6.0, 0.66], [5.0, 5.82, 0.5], [5.65, 5.78, 0.4]]],
      ear: [[2.95, 6.85, 0.3], [2.55, 6.3, 0.48], [2.4, 5.5, 0.52], [2.55, 4.85, 0.3]],
      tail: [[0.65, 0.95, 0.34], [-0.3, 1.25, 0.27], [-1.05, 2.0, 0.21], [-1.45, 3.0, 0.14], [-1.5, 3.6, 0.03]],
      lines: [[[4.35, 5.62], [5.0, 5.5], [5.75, 5.58]], [[1.65, 2.6], [2.6, 2.35], [2.98, 1.5], [2.7, 0.75], [2.2, 0.56]]], eye: [4.25, 6.5, 0.14, 0.14], nose: [5.95, 5.98, 0.2, 0.16],
    },
  };
  const HIGH = 8, WIDE = 8.4;
  const random = (seed) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ seed >>> 15, seed | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
  function smooth(line, n = 16) {
    const out = [];
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b, c, d] = [line[i - 1] ?? line[i], line[i], line[i + 1], line[i + 2] ?? line[i + 1]];
      for (let k = 0; k < n; k++) { const t = k / n; out.push(b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3))); }
    }
    return [...out, line.at(-1)];
  }
  // Points of one animal, each [x, y, light, tail]. Most sit on its outline, so parts that overlap melt into one body.
  function points(side, many) {
    const s = SHAPES[side], rand = random(7), body = s.body.map((l) => smooth(l)), tail = smooth(s.tail), all = [...body.flat(), ...tail], out = [];
    const inside = (x, y, less, list) => list.some(([a, b, r]) => r > 0 && (x - a) ** 2 + (y - b) ** 2 < Math.max(0, r - less) ** 2);
    const rim = (line, list, much, wag) => { const sum = line.reduce((t, p) => t + 0.1 + Math.max(0, p[2]), 0); for (const [x, y, r] of line) for (let n = Math.floor((0.1 + Math.max(0, r)) / sum * much + rand()); n-- > 0;) { const t = rand() * 6.2832, deep = rand() < 0.42 ? 0 : rand() ** 1.8 * 0.62, q = Math.max(0.01, r) * (0.97 + rand() * 0.05), px = x + Math.cos(t) * q, py = y + Math.sin(t) * q; if (py > -0.02 && !inside(px, py, 0.05, list)) { const sunk = Math.min(deep, r * 0.8); out.push([px - Math.cos(t) * sunk, Math.max(0, py - Math.sin(t) * sunk - deep * 0.25), 0.9 * (1 - deep) ** 2.2, wag]); } } };
    for (const l of body) rim(l, all, many * 2.2, 0);
    rim(tail, all, many * 0.8, 1);
    if (s.ear) { const ear = smooth(s.ear); rim(ear, ear, many * 0.6, 0); }
    // A soft fill that is thicker toward the edge, like fur that catches the light.
    for (let i = 0; i < many * 0.4; i++) { const [x, y, r] = body.flat()[Math.floor(rand() * body.flat().length)], t = rand() * 6.2832, q = r * Math.sqrt(rand()), px = x + Math.cos(t) * q, py = y + Math.sin(t) * q; if (py > 0) out.push([px, py, 0.3, 0]); }
    for (const l of s.lines) { const c = smooth(l, 24); for (const [x, y] of c) out.push([x + (rand() - 0.5) * 0.05, y + (rand() - 0.5) * 0.05, 0.62, 0]); }
    // Shuffled, so that any part of the points shows the whole animal.
    const take = out.map((p) => [rand(), p]).sort((a, b) => a[0] - b[0]).map((p) => p[1]).slice(0, many - 60);
    while (take.length < many - 60) take.push(take[Math.floor(rand() * take.length)]);
    // The eye and the nose come with each share, so the animal has a face as soon as it has a body.
    for (const [x, y, a, b] of [s.eye, s.nose ?? s.eye]) for (let i = 0; i < 30; i++) { const t = rand() * 6.2832, q = Math.sqrt(rand()); take.splice(Math.floor(rand() * take.length), 0, [x + Math.cos(t) * q * a, y + Math.sin(t) * q * b, 1.5, 0]); }
    return take.map(([x, y, b, w]) => [x - 2.2, y, b, w]);
  }

  // Puts both on a canvas. duel(a, b): two AIs, each with half of the sparks and with its own chance. one(a, b): all sparks belong to one AI.
  // With `middle` the animal on the left stands alone in the middle.
  function on(canvas, left = "cats") {
    const many = innerWidth < 640 ? 5000 : 7600, half = many / 2, ink = canvas.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, rand = random(3);
    const shape = Object.fromEntries(Object.keys(SHAPES).map((s) => [s, points(s, half)]));
    // u is the place of a spark among all chances from 0 to 1. A small change of the chance moves few sparks.
    const sparks = Array.from({ length: many }, (_, i) => ({ i, home: i % 2, n: i >> 1, u: rand(), dx: rand(), dy: rand(), p: rand() * 6.3, s: 0.5 + rand(), x: 0, y: 0, g: 0.5, b: 0, at: -1, t: 1, fx: 0, fy: 0, bow: 0 }));
    let sides = [left, left === "cats" ? "dogs" : "cats"], share = [0, 0], alone = false, wide = 0, high = 0, begun = false, talk = [0, 0], id = 0, solo = 0, wants = 0, last = 0, slow = 0, every = 1;
    const spark = (color) => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"), f = g.createRadialGradient(16, 16, 0, 16, 16, 16); f.addColorStop(0, `rgba(${color},1)`); f.addColorStop(0.18, `rgba(${color},.55)`); f.addColorStop(0.5, `rgba(${color},.1)`); f.addColorStop(1, `rgba(${color},0)`); g.fillStyle = f; g.fillRect(0, 0, 32, 32); return c; };
    const gold = spark("255,192,96"), blue = spark("126,168,255"), white = spark("255,250,238");
    function size() {
      const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
      if (!w || !h) return false;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; begun = false; }
      wide = r.width; high = r.height; ink.setTransform(d, 0, 0, d, 0, 0); return true;
    }
    function draw(time) {
      id = requestAnimationFrame(draw);
      if (document.hidden || !size()) return;
      // All moves go by the clock, so that a slow phone shows the same in fewer pictures. When it cannot keep up it draws half of the sparks.
      const gone = Math.min(120, time - last || 16) / 16.7, ease = (x) => 1 - (1 - x) ** gone;
      last = time; slow += (gone - slow) * 0.05; if (slow > 2.5 && every === 1) every = 2;
      solo += (wants - solo) * (calm || !begun ? 1 : ease(0.05));
      const t = calm ? 0 : time / 1000, scale = Math.min(wide / (2 - solo * 0.6) / WIDE, high * 0.84 / HIGH), ground = high * 0.5 + HIGH / 2 * scale, away = Math.min(wide / 4, 5.1 * scale), middle = [wide / 2 - away * (1 - solo), wide / 2 + away * (1 + solo)];
      ink.globalCompositeOperation = "source-over"; ink.globalAlpha = 1; ink.clearRect(0, 0, wide, high);
      const lit = share;
      for (const k of [0, 1]) if (lit[k] > 0.02) { const y = ground - 3 * scale, g = ink.createRadialGradient(middle[k], y, 0, middle[k], y, 5.4 * scale), c = k ? "84,120,210" : "214,140,56"; g.addColorStop(0, `rgba(${c},${(0.17 + talk[k] * 0.1) * lit[k]})`); g.addColorStop(1, `rgba(${c},0)`); ink.fillStyle = g; ink.fillRect(0, 0, wide, high); }
      ink.globalCompositeOperation = "lighter";
      talk = talk.map((x) => x * 0.97 ** gone);
      const near = ease(0.12), tint = ease(0.05);
      for (const d of sparks) {
        if (every === 2 && d.i % 4 > 1) continue;
        const at = alone ? (d.u < share[0] ? 0 : d.u < share[0] + share[1] ? 1 : 2) : d.u < share[d.home] ? d.home : 2;
        // With one AI all sparks can sit in one animal. Then two sparks share a point of it.
        if (at !== d.at) { d.at = at; d.t = begun && !calm ? 0 : 1; d.fx = d.x; d.fy = d.y; d.bow = (0.12 + d.dx * 0.5) * high * (at === 2 ? 0.2 : 0.6); }
        let x, y, b, g = at;
        if (at === 2) { x = (alone ? d.dx : (d.home + d.dx) / 2) * wide + Math.sin(t * 0.3 * d.s + d.p) * 14; y = high * (0.04 + d.dy * 0.9) + Math.cos(t * 0.27 * d.s + d.p) * 12; b = 0.42; g = d.home; }
        else {
          const [hx, hy, hb, tail] = shape[sides[at]][d.n], turn = at ? -1 : 1, sway = tail ? Math.sin(t * (sides[at] === "dogs" ? 7 : 1.3)) * (sides[at] === "dogs" ? 0.3 : 0.22) * Math.max(0, -1.3 - hx) * (0.4 + talk[at]) : 0;
          const breath = Math.sin(t * 1.5 + at * 1.7) * 0.012 * hy + (hy > 4.4 ? talk[at] * Math.sin(t * 9) * 0.05 : 0), nod = hy > 4.2 ? Math.sin(t * 0.6 + at * 2) * 0.05 * (hy - 4.2) : 0;
          x = middle[at] + (hx + sway + nod + Math.sin(t * 2 + d.p) * 0.014) * scale * turn; y = ground - (hy + breath + sway * 0.4) * scale; b = hb * (hb > 1.2 && Math.sin(t * 0.9 + at * 2.1) > 0.992 ? 0.1 : 1);
        }
        d.t = Math.min(1, d.t + 0.011 * gone * (0.7 + d.s * 0.8));
        // A spark that changes its place flies in a bow, so the reader can see the light cross over.
        const e = d.t * d.t * (3 - 2 * d.t);
        d.x = d.fx + (x - d.fx) * e; d.y = d.fy + (y - d.fy) * e - Math.sin(e * Math.PI) * d.bow;
        d.b += ((d.t < 1 && begun ? 0.7 : b) - d.b) * (begun ? near : 1); d.g += (g - d.g) * (begun ? tint : 1);
        const face = b > 1.2, twinkle = 0.82 + 0.18 * Math.sin(t * 2.4 * d.s + d.p), light = Math.min(1, d.b * twinkle * (at === 2 ? 0.8 : 0.8 + talk[at] * 0.4)), big = (face ? 4.4 : 2.9) * (0.7 + d.s * 0.35) * Math.max(0.85, scale / 26) * (every === 2 ? 1.25 : 1);
        ink.globalAlpha = light; ink.drawImage(face ? white : d.g < 0.5 ? gold : blue, d.x - big / 2, d.y - big / 2, big, big);
        if (at < 2 && every === 1 && d.t === 1 && d.i % 4 < 2 && y < ground + 2) { const low = 2 * ground - d.y + 2; if (low < high) { ink.globalAlpha = light * 0.12 * Math.max(0, 1 - (low - ground) / (high - ground)); ink.drawImage(d.g < 0.5 ? gold : blue, d.x - big / 2, low, big, big); } }
      }
      ink.globalAlpha = 1; begun = true;
    }
    id = requestAnimationFrame(draw);
    return {
      duel: (a, b) => { alone = false; wants = 0; share = [a, b]; }, one: (a, b, middle = false) => { alone = true; wants = +middle; share = [a, b]; }, speaks: (k) => { talk[k] = 1; },
      seat: (side) => { sides = [side, side === "cats" ? "dogs" : "cats"]; }, stop: () => cancelAnimationFrame(id),
    };
  }
  return { on, SHAPES };
})();
if (typeof module !== "undefined") module.exports = Pets;
