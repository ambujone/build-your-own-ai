// The creature of lesson 1: points of light that drift as dust and settle into a dinosaur.
// The page picks the shape from the ending of the name. The AI writes the name and nothing else.
"use strict";
const Light = (() => {
  // Each shape is a list of parts from the back to the front: [how bright, outline]. An outline goes around the part as x, y, x, y. It faces right, the ground is y = 0 and it is about 10 wide.
  // A part that begins with a number below 0 is a line of light inside the body, such as a rib or a feather.
  const kite = (x, y, tall, lean = 0) => { const w = .12 + .2 * tall; return [x - w * .5, y - .3, x - w + lean * .4, y + tall * .4, x - .05 + lean, y + tall * .97, x + .05 + lean, y + tall * .97, x + w + lean * .4, y + tall * .4, x + w * .5, y - .3]; };
  const feather = (x, y, u, v, w) => { const f = Math.hypot(u - x, v - y), a = -(v - y) / f * w, b = (u - x) / f * w; return [x - a * .5, y - b * .5, x + (u - x) * .6 - a, y + (v - y) * .6 - b, u, v, x + (u - x) * .7 + a, y + (v - y) * .7 + b, x + a * .5, y + b * .5]; };
  // Both wings: where each feather begins at the arm and where it ends.
  const both = (part) => [part, part.map((v, i) => i % 2 ? v : 10 - v)];
  const WING = [[9, 7.55, 10.6, 6.3], [8.6, 7.4, 10.4, 5.1], [8.2, 7.2, 9.9, 4.1], [7.7, 7, 9.2, 3.4], [7.2, 6.8, 8.4, 3.05], [6.7, 6.5, 7.6, 3.05], [6.2, 6.2, 6.8, 3.3]];
  const SHAPES = {
    hunter: [
      [.5, [3.9, 4.6, 5, 4.4, 5, 3.3, 4.5, 2.6, 3.75, 2.05, 3.45, 1.5, 3.7, .8, 3.95, .4, 4.65, .2, 4.7, 0, 3.3, 0, 3.2, .4, 3.05, 1.1, 2.7, 1.65, 3.15, 2.35, 3.7, 2.95, 3.6, 3.7]],
      [1, [0, 5.75, 1.5, 5.45, 3, 5.4, 4.2, 5.55, 5.2, 5.6, 6, 5.55, 6.5, 5.85, 6.85, 6.5, 7.2, 7.15, 7.7, 7.4, 8.3, 7.32, 9, 7.05, 9.7, 6.75, 10, 6.4, 9.95, 6.1, 9.2, 6.13, 8.35, 6.05, 9, 5.72, 9.6, 5.62, 9.6, 5.35, 8.8, 5.22, 8, 5.3, 7.75, 4.9, 7.55, 4.3, 7.1, 3.8, 6.3, 3.55, 5.4, 3.6, 4.6, 3.85, 3.6, 4.4, 2.4, 4.85, 1.2, 5.3]],
      [1, [4.1, 4.9, 5.3, 5.1, 6, 4.2, 6.1, 3.2, 5.55, 2.5, 5, 1.85, 5.1, 1, 5.35, .45, 6.2, .25, 6.3, 0, 4.7, 0, 4.6, .4, 4.45, 1.1, 4.1, 1.8, 4.45, 2.5, 4.55, 3, 4.1, 3.8]],
      [1, [6.8, 4.5, 7.2, 4.2, 7.35, 3.75, 7.8, 3.6, 8.05, 3.3, 7.6, 3.4, 7.2, 3.4, 6.9, 3.75, 6.6, 4.1]],
      ...[0, 1, 2, 3, 4].map((i) => [-1, [5.6 + i * .33, 5.15 - i * .02, 5.95 + i * .33, 4.6, 5.9 + i * .3, 4.05]])],
    giant: [
      [.45, [4.3, 3.5, 5.3, 3.4, 5.35, 2.4, 5.1, 1.5, 5.15, .5, 5.35, 0, 4.4, 0, 4.5, .6, 4.4, 1.5, 4.15, 2.5]], [.45, [6.9, 3.8, 7.8, 4, 7.9, 2.8, 7.75, 1.6, 7.8, .5, 8, 0, 7.1, 0, 7.2, .6, 7.1, 1.6, 6.9, 2.7]],
      [1, [0, 2.7, 1, 3.05, 2, 3.65, 3, 4.35, 4.1, 4.75, 5.1, 4.8, 6, 5, 6.6, 5.6, 7.05, 6.6, 7.45, 7.75, 7.9, 8.75, 8.35, 9.25, 8.85, 9.3, 9.4, 8.95, 9.9, 8.6, 9.8, 8.32, 9.2, 8.3, 8.7, 8.3, 8.4, 7.6, 8.15, 6.4, 7.9, 5.1, 7.6, 4, 6.9, 3.1, 5.8, 2.65, 4.6, 2.6, 3.6, 2.95, 2.6, 3.15, 1.3, 2.8]],
      [1, [3, 4, 4.3, 4, 4.45, 2.7, 4.2, 1.6, 4.25, .5, 4.45, 0, 3.4, 0, 3.5, .6, 3.35, 1.6, 2.95, 2.8]], [1, [6, 4.2, 7.2, 4.1, 7.2, 2.7, 6.9, 1.5, 6.95, .5, 7.15, 0, 6.15, 0, 6.25, .6, 6.15, 1.6, 5.85, 2.9]],
      ...[0, 1, 2, 3, 4].map((i) => [-1, [4.6 + i * .3, 4.4, 4.9 + i * .3, 3.7, 4.85 + i * .27, 3.05]])],
    horned: [
      [.45, [3, 2.6, 4, 2.6, 3.95, 1.5, 3.85, .5, 4.05, 0, 3.1, 0, 3.2, .6, 3.1, 1.4]], [.45, [6, 2.7, 6.9, 2.7, 6.8, 1.5, 6.75, .5, 6.95, 0, 6.05, 0, 6.15, .6, 6.05, 1.4]],
      [.55, [6.9, 4.9, 7.15, 5.8, 7.75, 6.6, 8.6, 7.05, 8.1, 6.3, 7.75, 5.6, 7.6, 4.8]],
      [1, [0, 2.2, .8, 2.9, 1.7, 3.8, 2.9, 4.6, 4.2, 4.85, 5.3, 4.7, 6.2, 4.3, 6.6, 3.2, 6.3, 2.2, 5.3, 1.7, 3.9, 1.6, 2.6, 1.8, 1.6, 2.2, .8, 2.25]],
      [1, [1.7, 3.2, 3, 3.4, 3.3, 2.4, 2.95, 1.5, 2.9, .5, 3.1, 0, 2, 0, 2.1, .6, 2, 1.4, 1.6, 2.2]], [1, [4.9, 3, 6, 3, 6, 1.8, 5.85, .5, 6.05, 0, 5, 0, 5.1, .6, 4.95, 1.5, 4.7, 2.2]],
      [1, [6.5, 3, 5.7, 3.5, 5.05, 4.3, 4.75, 5.3, 4.95, 6.2, 5.6, 6.7, 6.4, 6.55, 7, 5.9, 7.3, 5.1, 7.95, 4.6, 8.6, 4, 9.3, 3.4, 9.75, 2.75, 9.7, 2.1, 9.3, 2.3, 8.7, 2.25, 7.9, 1.95, 7.1, 2.2]],
      [1, [7.1, 4.8, 7.6, 5.7, 8.5, 6.4, 9.7, 6.7, 8.9, 6, 8.25, 5.2, 7.85, 4.5]], [1, [8.55, 3.95, 9, 4.85, 9.2, 3.4]],
      ...[0, 1, 2, 3, 4].map((i) => [-1, [6.5, 4.1, 5.8 + i * .15, 4.75 + i * .1, [5.15, 5.25, 5.6, 6.05, 6.5][i], [5.2, 5.85, 6.3, 6.3, 6][i]]])],
    plated: [
      [.45, [4.1, 2.9, 5, 2.8, 4.95, 1.6, 4.8, .5, 5, 0, 4.1, 0, 4.2, .6, 4.1, 1.5]], [.45, [6.6, 2.4, 7.3, 2.4, 7.3, 1.4, 7.15, .4, 7.35, 0, 6.55, 0, 6.65, .5, 6.55, 1.3]],
      ...[[2.9, 4.6, 1.35], [3.95, 5.1, 1.85], [5.05, 4.95, 1.85], [6, 4.4, 1.35], [6.85, 3.7, .85]].map(([x, y, h]) => [.5, kite(x, y, h, -.1)]),
      ...[[1.75, 3.9, .75], [2.45, 4.35, 1.3], [3.4, 4.95, 2], [4.5, 5.15, 2.3], [5.55, 4.75, 1.9], [6.45, 4.1, 1.3], [7.2, 3.4, .75]].map(([x, y, h]) => [1, kite(x, y, h, -.15)]),
      [1, [.35, 3.3, -.15, 4.2, -.35, 4.95, .35, 4.3, .75, 3.4]], [1, [1, 3.4, .65, 4.3, .6, 5, 1.15, 4.3, 1.4, 3.45]],
      [1, [0, 3.35, 1, 3.6, 2, 4.05, 3, 4.75, 4.2, 5.2, 5.2, 4.95, 6.2, 4.3, 7.1, 3.5, 7.9, 2.95, 8.7, 2.95, 9.5, 2.55, 9.75, 2.15, 9.2, 1.95, 8.3, 2.05, 7.5, 2, 6.6, 1.75, 5.4, 1.65, 4.2, 2, 3, 2.75, 2, 3.1, 1, 3.15]],
      [1, [2.9, 4.1, 4.2, 4.1, 4.35, 2.8, 4, 1.7, 4, .5, 4.2, 0, 3.15, 0, 3.25, .6, 3.15, 1.7, 2.8, 2.9]], [1, [5.7, 3.1, 6.6, 3, 6.6, 1.8, 6.4, .5, 6.6, 0, 5.65, 0, 5.75, .5, 5.6, 1.4, 5.45, 2.2]],
      ...[[2.45, 4.5, .9], [3.4, 5.1, 1.5], [4.5, 5.3, 1.8], [5.55, 4.9, 1.4], [6.45, 4.2, .9]].map(([x, y, h]) => [-1, [x, y, x - .05, y + h * .5, x - .12, y + h]])],
    winged: [
      ...[[3.2, 1.3], [6.8, 1.3], [3.9, .6], [6.1, .6], [4.6, .1], [5.4, .1]].map(([x, y], i) => [.75, feather(5, 3.6, x, y, .3)]),
      ...WING.toReversed().flatMap(([x, y, u, v]) => both(feather(x, y, u, v, .36)).map((f) => [.8, f])),
      ...both([5.5, 5.6, 5.9, 6.7, 6.7, 7.5, 7.7, 8.1, 8.8, 8.2, 9.7, 7.7, 10.5, 6.7, 9.4, 7.2, 8.4, 7.1, 7.4, 6.6, 6.4, 5.7, 5.7, 4.9]).map((f) => [1, f]),
      [1, [5, 2.7, 4.45, 3.5, 4.2, 4.6, 4.25, 5.7, 4.6, 6.6, 4.65, 7.4, 4.55, 8.1, 4.75, 8.75, 5.3, 9, 5.8, 8.8, 6.3, 8.45, 7, 8.1, 6.2, 8.1, 5.6, 7.95, 5.4, 7.4, 5.45, 6.6, 5.75, 5.7, 5.8, 4.6, 5.55, 3.5]],
      ...both([4.75, 3.6, 4.6, 2.9, 4.65, 2.3, 4.4, 1.9, 4.7, 2.05, 4.85, 1.8, 4.9, 2.4, 4.95, 3]).map((f) => [1, f]),
      ...WING.flatMap(([x, y, u, v]) => both([x, y, (x + u) / 2, (y + v) / 2, u, v]).map((f) => [-1, f]))],
  };
  const EYES = { hunter: [8.25, 6.85], giant: [9.05, 8.9], horned: [8.05, 3.75], plated: [9, 2.55], winged: [5.45, 8.5] };
  // The ending of the name picks the shape. An ending that is not here gets one of the three common shapes.
  const ENDS = [[/(erat(op?s?)?|tops|ceros)$/, "horned"], [/(avis|ornis|pteryx|ornithes|gryphus|ptery)$/, "winged"], [/(pelta|stegus|spondylus|acanthus|hoplites|hoplitus)$/, "plated"], [/titan$/, "giant"], [/(raptor|ptor|venator|tyrannus|mimus|nykus|onyx|dromeus|rex|gnathus|odon)$/, "hunter"]];
  const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const ending = (name) => ENDS.find(([x]) => x.test(name))?.[1], shape = (name) => ending(name) ?? ["hunter", "giant", "plated"][hash(name) % 3];
  const random = (seed) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ seed >>> 15, seed | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
  // A smooth line through the points, as many short pieces. An outline closes itself.
  function smooth(flat, closed) {
    const line = [], out = [];
    for (let i = 0; i < flat.length; i += 2) line.push([flat[i], flat[i + 1]]);
    const n = line.length, at = (i) => closed ? line[(i + n) % n] : line[Math.min(n - 1, Math.max(0, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < 6; k++) { const t = k / 6; out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } }
    return closed ? out : [...out, at(n - 1)];
  }
  // Where a place is in an outline: how far from its edge, and whether the edge there looks up.
  function inside(line, x, y) {
    let is = false, near = 9, up = 0;
    for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
      const [ax, ay] = line[i], [bx, by] = line[j], dx = bx - ax, dy = by - ay;
      if (ay > y !== by > y && x < dx * (y - ay) / dy + ax) is = !is;
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), u = ax + dx * t - x, v = ay + dy * t - y, d = Math.hypot(u, v);
      if (d < near) { near = d; up = v / (d || 1); }
    }
    return is && { near, up };
  }
  const area = (line) => Math.abs(line.reduce((s, [x, y], i) => { const [u, v] = line[(i + 1) % line.length]; return s + x * v - u * y; }, 0)) / 2;
  // Points of the creature as [x, y, brightness]. The light comes from above: the edges glow, the back more than the belly, and the middle stays dim.
  const kept = new Map();
  function points(name, many) {
    const rand = random(hash(name)), kind = shape(name), key = kind + many, long = 0.94 + rand() * 0.12, tall = 0.94 + rand() * 0.12;
    if (!kept.has(key)) kept.set(key, body(kind, many));
    return kept.get(key).map(([x, y, b]) => [x * long, y * tall, b]);
  }
  function body(kind, many) {
    const rand = random(hash(kind)), out = [];
    const parts = SHAPES[kind].map(([light, flat]) => { const line = smooth(flat, light > 0), round = line.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0), xs = line.map((p) => p[0]), ys = line.map((p) => p[1]); return { light, line, round, area: light > 0 ? area(line) : 0, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; });
    // A part in front hides what is behind it.
    const hidden = (x, y, from) => parts.some((p, i) => i > from && p.light > 0 && x > p.x && x < p.x + p.w && y > p.y && y < p.y + p.h && (inside(p.line, x, y).near ?? 0) > 0.05);
    const put = (x, y, b) => out.push([x, y, b]);
    const sum = parts.reduce((s, p) => s + p.area + p.round * (p.light < 0 ? 0.35 : 0.62), 0), eye = EYES[kind];
    parts.forEach((p, i) => {
      const some = (x) => Math.floor(x / sum * many + rand());
      for (let n = some(p.round * (p.light < 0 ? 0.35 : 0.62)); n-- > 0;) {
        const at = rand() * (p.line.length - (p.light < 0 ? 1 : 0)), k = Math.floor(at), t = at - k, a = p.line[k], b = p.line[(k + 1) % p.line.length], x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        // The way out of the outline points up where the back is.
        const up = p.light < 0 ? 0 : inside(p.line, x + (b[1] - a[1]) / far * 0.05, y - (b[0] - a[0]) / far * 0.05) ? (b[0] - a[0]) / far : (a[0] - b[0]) / far;
        if (!hidden(x, y, i)) put(x + (rand() - 0.5) * 0.05, y + (rand() - 0.5) * 0.05, p.light < 0 ? 0.55 : p.light * (up > 0.25 ? 1 : 0.62));
      }
      for (let n = some(p.area); n > 0;) {
        const x = p.x + rand() * p.w, y = p.y + rand() * p.h, on = inside(p.line, x, y);
        if (!on) continue;
        n--;
        if (!hidden(x, y, i)) { const edge = Math.exp(-on.near / 0.35); put(x, y, p.light * (0.24 + edge * (on.up > 0 ? 0.6 : 0.2) + 0.16 * rand())); }
      }
    });
    for (let i = 0; i < 14; i++) { const a = rand() * 6.3, r = rand() * 0.09; put(eye[0] + Math.cos(a) * r, eye[1] + Math.sin(a) * r, 1); }
    const [left, right] = [Math.min(...out.map((p) => p[0])), Math.max(...out.map((p) => p[0]))];
    while (out.length < many) { const p = out[Math.floor(rand() * out.length)]; out.push([p[0] + (rand() - 0.5) * 0.1, p[1] + (rand() - 0.5) * 0.1, p[2] * 0.6]); }
    out.splice(0, out.length - many);
    return out.map(([x, y, b]) => [x - (left + right) / 2, y, b]);
  }
  // Puts a creature on a canvas. settle(0) is dust and settle(1) is the creature. become(name) gives it another shape.
  function on(canvas, name = "saurus") {
    const many = innerWidth < 640 ? 3400 : 4600, ink = canvas.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, rand = Math.random;
    const dust = Array.from({ length: many }, () => ({ x: 0, y: 0, dx: rand() * 2 - 1, dy: rand(), p: rand() * 6.3, s: 0.5 + rand(), lag: rand(), b: 0.3 }));
    let to, wings, broad, tall, want = 0, now = 0, wide = 0, high = 0, begun = false, asleep = 0;
    // The light goes straight into the pixels, because 3,400 pictures in each frame are too much for a slow phone. A pixel is one number: its color and in the top 8 bits how bright it is.
    let pixels, data, shine = -1;
    const GOLD = 0x68c4ff, PALE = 0xd0eeff, BLUE = 0xd69270, spots = new Map();
    // A round spot of light, made once for each size and each quarter of a pixel.
    function spot(size, u, v) {
      const key = size * 16 + u * 4 + v;
      if (!spots.has(key)) { const n = size + 1, s = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x + 0.5 - size / 2 - u / 4, y + 0.5 - size / 2 - v / 4) / (size / 2); s[y * n + x] = 255 * (r < 0.18 ? 1 - r * 2.5 : r < 0.5 ? 0.55 - (r - 0.18) * 1.4 : r < 1 ? 0.1 - (r - 0.5) * 0.2 : 0); } spots.set(key, s); }
      return spots.get(key);
    }
    function put(x, y, size, color, light) {
      const n = size + 1, W = canvas.width, H = canvas.height, l = x - size / 2, t = y - size / 2, left = Math.floor(l), top = Math.floor(t), s = spot(size, Math.floor((l - left) * 4), Math.floor((t - top) * 4)), k = Math.min(256, light * 256) | 0;
      if (left < 0 || top < 0 || left + n > W || top + n > H) return;
      for (let j = 0, a = 0; j < n; j++) for (let i = 0, at = (top + j) * W + left; i < n; i++, a++, at++) {
        const more = s[a] * k >> 8;
        if (more) { const old = data[at], was = old >>> 24, sum = was + more; data[at] = (sum > 255 ? 255 : sum) << 24 | (more > was ? color : old & 0xffffff); }
      }
    }
    const become = (n) => { to = points(n, many); wings = shape(n) === "winged" ? 1 : 0; broad = to.reduce((m, p) => Math.max(m, Math.abs(p[0])), 0) * 2; tall = to.reduce((m, p) => Math.max(m, p[1]), 0); };
    become(name);
    const thick = () => Math.min(2, devicePixelRatio || 1);
    const size = () => { const d = thick(), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (!w || !h) return false; if (canvas.width !== w || canvas.height !== h || !pixels) { canvas.width = w; canvas.height = h; pixels = ink.createImageData(w, h); data = new Uint32Array(pixels.data.buffer); } wide = w / d; high = h / d; return true; };
    function draw(time) {
      asleep = requestAnimationFrame(draw);
      if (document.hidden || !size()) return;
      const t = time / 1000, d = thick(), scale = Math.min(wide * 0.9 / broad, high * 0.86 / tall, 64), ground = high * 0.49 + tall / 2 * scale, still = calm ? 0 : 1, k = begun && !calm ? 0.16 : 1;
      now += (want - now) * (calm ? 1 : 0.06);
      data.fill(0);
      // The warm light behind the creature is the background of the canvas.
      const warm = Math.round(now * 40) / 40; if (warm !== shine) { shine = warm; canvas.style.setProperty("--shine", 0.17 * warm); }
      const breath = Math.sin(t * 1.5) * 0.01 * still, flap = Math.sin(t * 1.7) * 0.018 * wings * still, close = Math.max(0.8, scale / 36);
      for (let i = 0; i < many; i++) {
        const p = dust[i], [hx, hy, hb] = to[i], a = Math.min(1, Math.max(0, now * 1.6 - p.lag * 0.6)), e = a * a * (3 - 2 * a);
        let x = 0, y = 0;
        if (e < 1) { x = (wide / 2 + p.dx * wide * 0.52 + Math.sin(t * 0.3 * p.s + p.p) * 16 * still) * (1 - e); y = (high * (0.04 + p.dy * 0.92) + Math.cos(t * 0.26 * p.s + p.p) * 14 * still) * (1 - e); }
        if (e > 0) { const sway = Math.sin(t * 1.1 + hx * 0.55) * 0.05 * (0.4 + Math.abs(hx) * 0.28) * still; x += (wide / 2 + (hx + Math.sin(t * 2 + p.p) * 0.018 * still) * scale) * e; y += (ground - (hy + sway + breath * hy + flap * hx * hx) * scale) * e; }
        p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.b += (hb - p.b) * 0.1;
        const light = (0.62 * (1 - e) + p.b * 0.95 * e) * (0.8 + 0.2 * Math.sin(t * 2.4 * p.s + p.p) * still), big = Math.max(3, Math.round((e > 0.5 && p.b > 0.9 ? 5.6 : 3.8) * (0.7 + p.s * 0.35) * close * d));
        put(p.x * d, p.y * d, big, e < 0.45 ? BLUE : p.b > 0.9 ? PALE : GOLD, light);
        // A faint copy below the ground, like wet stone.
        if (e > 0.8 && i % 3 === 0) put(p.x * d, (2 * ground - p.y + 2) * d, big, GOLD, light * 0.13);
      }
      ink.putImageData(pixels, 0, 0); begun = true;
    }
    // Draws a creature on another canvas, for the picture that a reader sends. x is its middle and high is how tall it is.
    function print(c, name, x, ground, high) {
      const spark = (color) => { const s = document.createElement("canvas"); s.width = s.height = 32; const g = s.getContext("2d"), f = g.createRadialGradient(16, 16, 0, 16, 16, 16); f.addColorStop(0, `rgba(${color},1)`); f.addColorStop(0.18, `rgba(${color},.55)`); f.addColorStop(0.5, `rgba(${color},.1)`); f.addColorStop(1, `rgba(${color},0)`); g.fillStyle = f; g.fillRect(0, 0, 32, 32); return s; };
      const gold = spark("255,196,104"), pale = spark("255,238,208"), all = points(name, 7000), k = Math.min(high / Math.max(...all.map((p) => p[1])), 780 / Math.max(...all.map((p) => p[0] * 2)));
      c.globalCompositeOperation = "lighter";
      for (const [u, v, b] of all) { const big = b > 0.9 ? 10 : 7; c.globalAlpha = Math.min(1, b + 0.1); c.drawImage(b > 0.9 ? pale : gold, x + u * k - big / 2, ground - v * k - big / 2, big, big); }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    asleep = requestAnimationFrame(draw);
    return { settle: (x) => { want = x; }, become, print, stop: () => cancelAnimationFrame(asleep) };
  }
  // Draws one creature that stands still, such as on the certificate. x is its middle.
  function still(ink, name, x, ground, scale, many = 6000) {
    const rand = random(7);
    ink.save(); ink.globalCompositeOperation = "lighter";
    for (const [px, py, b] of points(name, many)) { const r = Math.max(0.85, scale * (b > 0.9 ? 0.026 : 0.021) * (0.7 + rand() * 0.6)); ink.globalAlpha = Math.min(1, b * (0.5 + rand() * 0.5)); ink.fillStyle = b > 0.9 ? "#ffeed0" : "#ffc468"; ink.beginPath(); ink.arc(x + px * scale, ground - py * scale, r, 0, 7); ink.fill(); }
    ink.restore();
  }
  return { on, shape, ending, points, still, SHAPES };
})();
if (typeof module !== "undefined") module.exports = Light;
