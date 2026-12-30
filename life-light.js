// The picture of lesson 2: a figure that nobody described and the life that the AI makes up around it, in points of light.
// While it learns the share of the points that has settled is the chance that the AI makes this part up. The rest drifts. Gold is what the reader told it.
"use strict";
const Scene = (() => {
  // Shapes stand on the ground y = 0 with their middle at x = 0. A piece is { p: points, b: how bright, w: how many points, kind, move }.
  const line = (b, ...p) => ({ p, b, w: 1, kind: "line" }), curve = (b, ...p) => ({ p, b, w: 1, kind: "curve" }), fill = (b, w, ...p) => ({ p, b, w, kind: "fill" });
  // A thick line: [x, y, half its width]. It glows along its two sides.
  const limb = (...p) => ({ p, b: 0.8, w: 1, kind: "limb" });
  const arc = (x, y, rx, ry = rx, from = 0, to = 360) => Array.from({ length: 25 }, (_, i) => { const a = (from + (to - from) * i / 24) * Math.PI / 180; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
  const ring = (b, ...a) => line(b, ...arc(...a)), disc = (b, w, ...a) => fill(b, w, ...arc(...a)), moves = (move, ...all) => all.map((x) => ({ ...x, move }));
  const HOMES = {
    lighthouse: [curve(0.6, [-2.5, 0], [-2, 0.5], [-1.2, 0.7], [0, 0.6], [1.2, 0.75], [2, 0.45], [2.5, 0]), line(0.9, [-1, 0.7], [-0.62, 5]), line(0.9, [1, 0.7], [0.62, 5]),
      ...[[1.4, 2.3], [3.2, 4.1]].map(([a, b]) => { const w = (y) => 1 - 0.38 * (y - 0.7) / 4.3; return [fill(0.55, 1.1, [-w(a), a], [w(a), a], [w(b), b], [-w(b), b]), line(0.6, [-w(a), a], [w(a), a]), line(0.6, [-w(b), b], [w(b), b])]; }).flat(),
      line(1, [-0.95, 5], [0.95, 5]), line(0.6, [-0.95, 5.3], [0.95, 5.3]), line(0.8, [-0.45, 5], [-0.45, 6.05]), line(0.8, [0.45, 5], [0.45, 6.05]), ring(1, 0, 6.05, 0.6, 0.5, 0, 180), line(0.8, [-0.6, 6.05], [0.6, 6.05]), line(0.7, [0, 6.55], [0, 7]), disc(1, 6, 0, 5.6, 0.22),
      ...moves("beam", fill(0.8, 0.9, [0.4, 5.65], [5.4, 7], [5.4, 5]), fill(0.8, 0.9, [-0.4, 5.65], [-3, 6.4], [-3, 5.1]))],
    castle: [line(0.8, [-1.5, 2.6], [-1.2, 2.6], [-1.2, 2.3], [-0.9, 2.3], [-0.9, 2.6], [-0.8, 2.6]), line(0.8, [1.5, 2.6], [1.2, 2.6], [1.2, 2.3], [0.9, 2.3], [0.9, 2.6], [0.8, 2.6]), line(0.5, [-2.6, 0.02], [2.6, 0.02]),
      ...[[-2, 0.55, 3.8, 1.3], [2, 0.55, 3.8, 1.3], [0, 0.8, 4.7, 1.6]].flatMap(([x, w, h, roof]) => [line(0.9, [x - w, 0], [x - w, h]), line(0.9, [x + w, 0], [x + w, h]), line(0.8, [x - w - 0.18, h], [x + w + 0.18, h]), line(1, [x - w - 0.18, h], [x, h + roof], [x + w + 0.18, h]), fill(0.45, 0.8, [x - w - 0.1, h], [x, h + roof], [x + w + 0.1, h]), ring(1, x, h - 0.8, 0.14, 0.25), ...moves("flag", curve(1, [x, h + roof], [x + 0.35, h + roof + 0.42], [x + 0.75, h + roof + 0.3]), curve(0.8, [x, h + roof + 0.5], [x + 0.35, h + roof + 0.55], [x + 0.75, h + roof + 0.3])), line(0.7, [x, h + roof], [x, h + roof + 0.5])]),
      ring(1, 0, 0.9, 0.45, 0.6, 0, 180), line(1, [-0.45, 0], [-0.45, 0.9]), line(1, [0.45, 0], [0.45, 0.9]), line(0.5, [0, 0], [0, 1.5]), line(0.5, [-0.22, 0], [-0.22, 1.4]), line(0.5, [0.22, 0], [0.22, 1.4]), fill(0.25, 0.4, [-2.5, 0], [2.5, 0], [2.5, 2.3], [-2.5, 2.3])],
    windmill: [line(0.9, [-1.2, 0], [-0.7, 4.1]), line(0.9, [1.2, 0], [0.7, 4.1]), line(0.6, [-0.7, 4.1], [0.7, 4.1]), ring(1, 0, 4.1, 0.75, 0.75, 0, 180), line(0.5, [-1.2, 0], [1.2, 0]), line(0.5, [-0.95, 2], [0.95, 2]), fill(0.3, 0.5, [-1.2, 0], [1.2, 0], [0.7, 4.1], [-0.7, 4.1]), ring(1, 0, 0.8, 0.32, 0.45, 0, 180), line(1, [-0.32, 0], [-0.32, 0.8]), line(1, [0.32, 0], [0.32, 0.8]), ring(0.9, 0, 2.8, 0.22, 0.3), disc(1, 5, 0, 4.4, 0.14),
      ...[0, 1, 2, 3].flatMap((i) => { const a = i * Math.PI / 2 + 0.5, at = (r, s) => [Math.cos(a) * r - Math.sin(a) * s, 4.4 + Math.sin(a) * r + Math.cos(a) * s]; return moves("spin", line(1, at(0.1, 0), at(3, 0)), line(0.8, at(0.7, 0.62), at(3, 0.62)), ...[0.7, 1.28, 1.85, 2.42, 3].map((r) => line(0.7, at(r, 0), at(r, 0.62)))); })],
    submarine: moves("bob", ring(0.95, 0, 2.5, 2.7, 1.05), disc(0.3, 0.6, 0, 2.5, 2.6, 0.98), curve(0.6, [-2.5, 2.2], [0, 1.85], [2.5, 2.2]), line(0.95, [-0.6, 3.5], [-0.45, 4.4], [0.6, 4.4], [0.8, 3.45]), fill(0.4, 0.8, [-0.6, 3.5], [-0.45, 4.4], [0.6, 4.4], [0.8, 3.45]), line(0.9, [0.15, 4.4], [0.15, 5.6], [0.65, 5.6], [0.65, 5.4]), ...[-1.5, -0.5, 0.5, 1.5].flatMap((x) => [ring(1, x, 2.6, 0.27), disc(1, 1.8, x, 2.6, 0.16)]), curve(0.9, [-2.7, 2.5], [-3.1, 3.2], [-3, 2.5], [-3.1, 1.8], [-2.7, 2.5]), line(0.7, [-2.2, 3.1], [-2.7, 3.7], [-2.4, 3.05]))
      .concat(moves("rise", ...[[2.9, 0.6, 0.12], [3.2, 1.6, 0.18], [2.7, 2.9, 0.1], [3.3, 3.8, 0.14], [-3.3, 1, 0.12], [-2.9, 4, 0.16]].map((a) => ring(0.8, ...a))), [curve(0.4, [-3, 0.1], [-1.5, 0.25], [0, 0.08], [1.5, 0.25], [3, 0.1])]),
    treehouse: [limb([-0.3, 0, 0.55], [-0.15, 1.2, 0.36], [-0.1, 2.4, 0.32], [-0.3, 3.4, 0.3]), limb([-0.1, 1.8, 0.2], [1, 2.7, 0.16], [1.7, 3.7, 0.1]), limb([-0.2, 2, 0.2], [-1.3, 2.8, 0.15], [-1.9, 3.8, 0.1]),
      ...moves("sway", ...[[-1.8, 4.5, 1], [-0.9, 5.7, 1.1], [0.6, 6, 1.15], [1.8, 4.9, 1.05]].flatMap(([x, y, r]) => [disc(0.35, 0.75, x, y, r), ring(0.55, x, y, r)])),
      line(1, [-1.05, 2.8], [1.05, 2.8]), line(1, [-0.9, 2.8], [-0.9, 4.1]), line(1, [0.9, 2.8], [0.9, 4.1]), line(1, [-1.2, 4], [0, 5], [1.2, 4]), line(0.8, [-1.05, 4.1], [1.05, 4.1]), line(1, [-0.55, 3.2], [-0.05, 3.2], [-0.05, 3.75], [-0.55, 3.75], [-0.55, 3.2]), disc(1, 3, -0.3, 3.47, 0.2), line(0.8, [0.3, 2.8], [0.3, 3.7], [0.7, 3.7], [0.7, 2.8]), line(0.8, [0.7, 0], [0.7, 2.8]), line(0.8, [1.1, 0], [1.1, 2.8]), ...[0.35, 0.8, 1.25, 1.7, 2.15, 2.6].map((y) => line(0.7, [0.7, y], [1.1, y])), line(0.4, [-1.5, 0.02], [1.7, 0.02])],
    pyramid: [line(1, [-3, 0], [-0.2, 5], [1.3, 0]), line(0.8, [-0.2, 5], [3, 0.35], [1.3, 0]), line(0.8, [-3, 0], [1.3, 0]), ...[1, 2, 3, 4].map((i) => { const y = i * 0.95, at = (x) => -0.2 + (x + 0.2) * (1 - y / 5); return [line(0.55, [at(-3), y], [at(1.3), y]), line(0.4, [at(1.3), y], [at(3), y + 0.35 * (1 - y / 5)])]; }).flat(), ...[[-2, 0, 0.95], [-0.9, 0, 0.95], [0.3, 0, 0.95], [-1.5, 0.95, 1.9], [-0.4, 0.95, 1.9], [-0.9, 1.9, 2.85], [0, 1.9, 2.85]].map(([x, a, b]) => line(0.45, [x, a], [x + 0.06, b])),
      fill(0.45, 0.6, [-0.2, 5], [3, 0.35], [1.3, 0]), line(1, [-1.1, 0], [-1, 0.75], [-0.55, 0.75], [-0.45, 0]), fill(1, 2, [-1.05, 0], [-0.98, 0.7], [-0.57, 0.7], [-0.5, 0]), ...moves("beam", disc(0.9, 1.4, 2.4, 5.6, 0.5), ring(1, 2.4, 5.6, 0.62))],
  };
  // The figure without a life: everybody and nobody.
  const FIGURE = [ring(0.8, 0, 3, 0.36, 0.42), disc(0.35, 0.8, 0, 3, 0.33, 0.38), curve(0.7, [-0.12, 2.6], [-0.5, 2.42], [-0.58, 2.05], [-0.38, 1.35]), curve(0.7, [0.12, 2.6], [0.5, 2.42], [0.58, 2.05], [0.38, 1.35]), line(0.7, [-0.38, 1.35], [-0.34, 0], [-0.08, 0], [0, 1.15], [0.08, 0], [0.34, 0], [0.38, 1.35]), fill(0.3, 0.7, [-0.45, 2.4], [0.45, 2.4], [0.36, 1.35], [0.3, 0.1], [0, 1.1], [-0.3, 0.1], [-0.36, 1.35])];
  const down = (s) => curve(0.8, [s * 0.55, 2.3], [s * 0.78, 1.8], [s * 0.72, 1.3]), out = (s, x, y) => curve(0.9, [s * 0.5, 2.35], [s * (0.5 + x) / 1.7, (2.35 + y) / 2 - 0.25], [s * x, y]);
  const JOBS = {
    pirate: [curve(1, [-0.95, 3.35], [-0.5, 3.4], [0, 3.28], [0.5, 3.4], [0.95, 3.35], [0.6, 3.75], [0, 4.1], [-0.6, 3.75], [-0.95, 3.35]), fill(0.6, 1.5, [-0.9, 3.38], [0, 3.32], [0.9, 3.38], [0, 4.05]), curve(1, [0.5, 3.85], [0.95, 4.35], [1.45, 4.2]), line(1, [-0.3, 3.1], [-0.02, 3.1], [-0.05, 2.92], [-0.27, 2.92], [-0.3, 3.1]), out(1, 1.05, 2.1), curve(1, [1, 2], [1.55, 2.7], [1.65, 3.9]), curve(0.8, [1.05, 1.95], [1.75, 2.8], [1.65, 3.9]), line(1, [0.85, 2.25], [1.25, 1.95]), down(-1), curve(1, [-0.72, 1.3], [-0.74, 1.02], [-0.95, 0.98], [-1, 1.2]), line(0.8, [-0.45, 1.5], [0.45, 1.5])],
    wizard: [line(1, [-0.5, 3.35], [0.25, 4.85], [0.5, 3.35]), fill(0.5, 1.2, [-0.5, 3.35], [0.25, 4.85], [0.5, 3.35]), ring(1, 0, 3.32, 0.85, 0.14), curve(0.9, [-0.48, 2.45], [-0.75, 1.2], [-1, 0]), curve(0.9, [0.48, 2.45], [0.75, 1.2], [1, 0]), line(0.8, [-1, 0], [1, 0]), fill(0.35, 0.6, [-0.45, 2.4], [0.45, 2.4], [1, 0], [-1, 0]), curve(0.9, [-0.25, 2.75], [-0.1, 2.1], [0, 1.8], [0.1, 2.1], [0.25, 2.75]), out(1, 1.25, 2.3), line(0.9, [1.25, 0], [1.25, 3.9]), ...moves("beam", disc(1, 5, 1.25, 4.15, 0.22), ...[0, 60, 120, 180, 240, 300].map((a) => { const r = a * Math.PI / 180; return line(1, [1.25 + Math.cos(r) * 0.35, 4.15 + Math.sin(r) * 0.35], [1.25 + Math.cos(r) * 0.65, 4.15 + Math.sin(r) * 0.65]); })), down(-1)],
    knight: [line(1, [-0.45, 2.55], [-0.48, 3.2], [-0.3, 3.55], [0.3, 3.55], [0.48, 3.2], [0.45, 2.55], [-0.45, 2.55]), line(1, [-0.4, 3.08], [0.4, 3.08]), line(0.8, [0, 2.6], [0, 3.05]), curve(1, [0, 3.55], [-0.2, 4.2], [-0.75, 4.25], [-0.95, 3.8]), curve(0.8, [0, 3.55], [-0.35, 3.95], [-0.95, 3.8]), curve(1, [-1.45, 2.4], [-0.95, 2.5], [-0.45, 2.4], [-0.5, 1.5], [-0.95, 0.85], [-1.4, 1.5], [-1.45, 2.4]), line(0.8, [-0.95, 2.45], [-0.95, 0.9]), line(0.8, [-1.42, 1.8], [-0.48, 1.8]), out(1, 1.1, 1.9), line(1, [1.1, 0.1], [1.1, 4.3]), line(1, [0.98, 4.2], [1.1, 4.8], [1.22, 4.2], [0.98, 4.2]), ...moves("flag", fill(0.8, 1.6, [1.1, 4.1], [2, 3.8], [1.1, 3.5]))],
    chef: [line(1, [-0.4, 3.3], [-0.42, 3.75]), line(1, [0.4, 3.3], [0.42, 3.75]), line(1, [-0.4, 3.3], [0.4, 3.3]), curve(1, [-0.42, 3.75], [-0.75, 4], [-0.55, 4.4], [-0.2, 4.4], [0, 4.55], [0.25, 4.4], [0.6, 4.35], [0.72, 4], [0.42, 3.75]), disc(0.5, 1, 0, 4, 0.55, 0.42), line(0.9, [-0.3, 2.4], [-0.35, 1.9], [-0.6, 0.7], [0.6, 0.7], [0.35, 1.9], [0.3, 2.4]), line(0.8, [-0.4, 1.6], [0.4, 1.6]), out(1, 1.05, 2.3), line(1, [1.05, 2.3], [1.6, 2.5]), ring(1, 2.05, 2.65, 0.5, 0.16), curve(1, [1.55, 2.6], [2.05, 2.3], [2.55, 2.65]), ...moves("rise", curve(0.7, [1.9, 3], [2.05, 3.3], [1.9, 3.6], [2.05, 3.9]), curve(0.7, [2.25, 3], [2.4, 3.25], [2.25, 3.5])), down(-1)],
    juggler: [out(1, 1.1, 2.4), out(-1, 1.1, 2.4), ...[0, 1, 2, 3, 4].flatMap((i) => [{ ...ring(1, 0, 0, 0.17), move: "juggle", n: i }, { ...disc(1, 3.4, 0, 0, 0.15), move: "juggle", n: i }]), curve(1, [-0.4, 3.35], [0, 3.5], [0.4, 3.35]), curve(1, [-0.4, 3.35], [-0.35, 3.8], [-0.8, 3.85]), curve(1, [0.4, 3.35], [0.35, 3.8], [0.8, 3.85]), curve(0.8, [-0.35, 3.8], [0, 3.55], [0.35, 3.8]), disc(1, 6, -0.82, 3.82, 0.09), disc(1, 6, 0.82, 3.82, 0.09)],
    diver: [ring(1, 0, 3.05, 0.66), ring(1, 0, 3.05, 0.36), ring(0.6, 0, 3.05, 0.42), line(0.8, [-0.36, 3.05], [0.36, 3.05]), line(0.8, [0, 2.69], [0, 3.41]), line(1, [-0.6, 2.45], [0.6, 2.45], [0.55, 2.3], [-0.55, 2.3], [-0.6, 2.45]), curve(0.8, [0.45, 3.5], [1.1, 4.1], [0.7, 4.9], [1.3, 5.6], [1, 6.4]), down(-1), out(1, 1, 2), line(0.9, [-0.36, 0], [-0.8, 0.02], [-0.35, 0.25]), line(0.9, [0.36, 0], [0.8, 0.02], [0.35, 0.25]), ...moves("rise", ...[[-0.7, 3.9, 0.1], [-0.9, 4.5, 0.15], [-0.6, 5.2, 0.11], [-0.85, 5.9, 0.16]].map((a) => ring(0.9, ...a)))],
  };
  const eye = (x, y, r = 0.07) => disc(1, 9, x, y, r), PETS = {
    giraffe: [limb([1.5, 2.6, 0.45], [0.7, 2.8, 0.55], [-0.1, 2.9, 0.5]), limb([0, 2.9, 0.45], [-0.6, 4.1, 0.24], [-1, 5.5, 0.18], [-1.15, 5.9, 0.2]), limb([-1.05, 6, 0.24], [-1.5, 5.8, 0.2], [-1.95, 5.6, 0.12]), line(1, [-1.05, 6.2], [-1, 6.6]), line(1, [-1.2, 6.2], [-1.25, 6.6]), disc(1, 5, -1, 6.62, 0.07), disc(1, 5, -1.25, 6.62, 0.07), eye(-1.25, 5.98), ...[[1.65, 1.75], [1.25, 1.2], [0.1, 0.05], [-0.3, -0.35]].map(([a, b]) => limb([a, 2.5, 0.2], [b, 1.2, 0.11], [b, 0.05, 0.1])), ...moves("sway", curve(0.9, [1.95, 2.8], [2.25, 2.2], [2.15, 1.6])), ...[[0.4, 3], [0.9, 2.7], [1.35, 2.85], [0.1, 2.6], [-0.35, 3.7], [-0.65, 4.4], [-0.85, 5]].map(([x, y]) => disc(0.9, 1.6, x, y, 0.15, 0.17))],
    crocodile: [limb([2.7, 0.35, 0.05], [1.9, 0.5, 0.22], [1, 0.7, 0.42], [0, 0.75, 0.48], [-0.8, 0.8, 0.34]), curve(1, [-0.7, 1.1], [-1, 1.38], [-1.25, 1.12], [-2, 1.12], [-2.7, 1.2]), line(0.9, [-2.7, 1.2], [-2.7, 1]), line(1, [-2.7, 1], [-2.5, 0.82], [-2.35, 1], [-2.15, 0.82], [-2, 0.98], [-1.8, 0.8], [-1.65, 0.96], [-1.45, 0.78], [-1, 0.85]), curve(0.9, [-0.8, 0.45], [-1.6, 0.3], [-2.6, 0.5]), line(0.9, [-2.6, 0.5], [-2.4, 0.68], [-2.25, 0.47], [-2.05, 0.66], [-1.9, 0.42], [-1.7, 0.64], [-1.4, 0.4]), eye(-1.02, 1.22), line(1, ...Array.from({ length: 17 }, (_, i) => [-0.6 + i * 0.19, (i % 2 ? 1.5 : 1.22) - Math.max(0, i - 6) * 0.065])), limb([-0.4, 0.6, 0.16], [-0.6, 0.2, 0.11], [-0.85, 0.06, 0.06]), limb([1.1, 0.6, 0.16], [1.3, 0.2, 0.11], [1.05, 0.06, 0.06])],
    snail: [curve(0.9, [2, 0.05], [1.2, 0.35], [0, 0.4], [-1, 0.5], [-1.45, 1.1], [-1.5, 1.7], [-1.85, 1.85], [-2.1, 1.5], [-2, 0.7], [-1.6, 0.1], [-0.5, 0.02], [2, 0.05]), fill(0.35, 0.8, [1.6, 0.08], [0, 0.35], [-1.2, 0.5], [-1.55, 1.6], [-2, 1.5], [-1.8, 0.3]), line(1, ...Array.from({ length: 70 }, (_, i) => { const a = i / 69 * Math.PI * 5.2, r = 1.55 * (1 - i / 78); return [0.25 + Math.cos(a - 0.9) * r, 1.8 + Math.sin(a - 0.9) * r]; })), disc(0.3, 0.6, 0.25, 1.8, 1.45), ...moves("sway", line(0.9, [-1.6, 1.8], [-1.45, 2.6]), line(0.9, [-1.95, 1.8], [-2.25, 2.55]), eye(-1.45, 2.65, 0.1), eye(-2.27, 2.6, 0.1))],
    elephant: [limb([1.6, 2, 0.7], [0.7, 2.2, 1], [-0.3, 2.3, 0.85]), limb([-0.5, 2.6, 0.62], [-1.1, 2.7, 0.55]), limb([-1.4, 2.5, 0.32], [-1.9, 1.7, 0.2], [-2, 0.8, 0.13], [-2.4, 0.5, 0.09]), curve(1, [-0.25, 3.25], [0.35, 3.3], [0.55, 2.6], [0.2, 1.7], [-0.25, 1.75], [-0.45, 2.4]), curve(1, [-1.35, 2], [-1.75, 1.6], [-2.35, 1.75]), eye(-1.15, 2.85), ...[[1.8, 1.75], [1.15, 1.1], [-0.05, 0], [-0.6, -0.6]].map(([a, b]) => limb([a, 1.6, 0.32], [b, 0.8, 0.27], [b, 0.05, 0.28])), ...moves("sway", curve(0.9, [2.25, 2.4], [2.6, 1.8], [2.45, 1.2]))],
    penguin: [curve(1, [0, 3.7], [-0.6, 3.5], [-0.7, 2.9], [-0.95, 2.1], [-0.95, 0.9], [-0.45, 0.15], [0.45, 0.15], [0.95, 0.9], [0.95, 2.1], [0.7, 2.9], [0.6, 3.5], [0, 3.7]), curve(0.8, [0, 2.8], [-0.5, 2.4], [-0.62, 1.4], [-0.35, 0.45], [0.35, 0.45], [0.62, 1.4], [0.5, 2.4], [0, 2.8]), disc(0.4, 1.1, 0, 1.6, 0.5, 1), line(1, [-0.6, 3.25], [-1.1, 3.05], [-0.6, 2.95]), eye(-0.3, 3.25, 0.08), eye(0.2, 3.25, 0.08), ...moves("sway", curve(0.9, [-0.85, 2.4], [-1.4, 1.7], [-1.35, 1.1], [-0.95, 1.5]), curve(0.9, [0.85, 2.4], [1.4, 1.7], [1.35, 1.1], [0.95, 1.5])), curve(1, [-0.1, 0.12], [-0.7, 0.12], [-0.6, 0], [-0.1, 0.02]), curve(1, [0.1, 0.12], [0.7, 0.12], [0.6, 0], [0.1, 0.02])],
    dinosaur: [[[4.6, 2.15, 0.02], [3.8, 1.98, 0.07], [3, 1.9, 0.2], [2.3, 1.85, 0.37], [1.7, 2.05, 0.33], [1.35, 2.45, 0.21], [1.1, 2.85, 0.18], [0.85, 3, 0.2]], [[0.9, 3.02, 0.21], [0.45, 2.97, 0.2], [-0.05, 2.85, 0.1]], [[0.85, 2.8, 0.1], [0.4, 2.65, 0.07], [0.1, 2.62, 0.03]], [[2.25, 1.7, 0.31], [1.95, 1.15, 0.17], [2.35, 0.62, 0.08], [2.2, 0.12, 0.06], [1.8, 0.05, 0.04]], [[2.45, 1.65, 0.25], [2.5, 1.1, 0.14], [3, 0.65, 0.07], [2.95, 0.12, 0.05], [2.6, 0.05, 0.04]], [[1.5, 1.95, 0.08], [1.25, 1.65, 0.05], [1, 1.75, 0.02]]].map((p) => limb(...p.map(([x, y, w]) => [(x - 2.2) * 1.1, y * 1.1, w * 1.1]))).concat(eye(-1.5, 3.4)),
  };
  const PARTS = [["home", HOMES, -3.55, 1, 0.4], ["job", JOBS, 0.75, 1, 0.16], ["pet", PETS, 4.05, 0.82, 0.28], ["figure", { figure: FIGURE }, 0.75, 1, 0.16]];
  const random = (seed) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ seed >>> 15, seed | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
  function smooth(line) {
    const out = [];
    for (let i = 0; i < line.length - 1; i++) { const [a, b, c, d] = [line[i - 1] ?? line[i], line[i], line[i + 1], line[i + 2] ?? line[i + 1]]; for (let k = 0; k < 10; k++) { const t = k / 10; out.push(b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3))); } }
    return [...out, line.at(-1)];
  }
  const inside = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
  // `many` points of a shape: [x, y, brightness, move, number].
  function points(shape, many, x0, scale) {
    const rand = random(7), all = shape.map((s) => {
      const p = s.kind === "curve" || s.kind === "limb" ? smooth(s.p) : s.p;
      if (s.kind === "fill") { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; let area = 0; p.forEach((q, i) => { const n = p[(i + 1) % p.length]; area += q[0] * n[1] - n[0] * q[1]; }); return { s, p, box, much: Math.abs(area) / 2 * s.w * 3.2 }; }
      const far = [0]; for (let i = 1; i < p.length; i++) far.push(far.at(-1) + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      return { s, p, far, much: far.at(-1) * (s.kind === "limb" ? 2.6 : 1.5) };
    }), sum = all.reduce((a, x) => a + x.much, 0), out = [];
    for (const { s, p, box, far, much } of all) for (let n = Math.floor(much / sum * many + rand()); n-- > 0;) {
      let x, y, b = s.b;
      if (box) { for (let i = 0; i < 60; i++) { x = box[0] + rand() * (box[1] - box[0]); y = box[2] + rand() * (box[3] - box[2]); if (inside(p, x, y)) break; } }
      else {
        const at = rand() * far.at(-1); let i = 1; while (i < far.length - 1 && far[i] < at) i++;
        const a = p[i - 1], c = p[i], long = far[i] - far[i - 1] || 1, t = (at - far[i - 1]) / long; x = a[0] + (c[0] - a[0]) * t; y = a[1] + (c[1] - a[1]) * t;
        if (s.kind === "limb") { const r = a[2] + (c[2] - a[2]) * t, rim = rand() < 0.68, side = rim ? (rand() < 0.5 ? -1 : 1) * (0.9 + rand() * 0.1) : rand() * 2 - 1; x -= (c[1] - a[1]) / long * side * r; y += (c[0] - a[0]) / long * side * r; b = rim ? 0.85 : 0.35; }
        else { x += (rand() - 0.5) * 0.05; y += (rand() - 0.5) * 0.05; }
      }
      out.push([x0 + x * scale, y * scale, b, s.move, s.n ?? rand() * 6.3]);
    }
    while (out.length < many) out.push(out[Math.floor(rand() * out.length)]);
    out.length = many;
    for (let i = many - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  // The points of a word that the reader typed, as wide as the picture allows.
  function letters(text, many) {
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }), font = "500 90px ui-serif, 'New York', Palatino, Georgia, serif";
    g.font = font; c.width = Math.ceil(g.measureText(text).width) + 24; c.height = 150; g.font = font; g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(text, 12, 75);
    const d = g.getImageData(0, 0, c.width, c.height).data, on = [], rand = random(7);
    for (let y = 1; y < c.height - 1; y++) for (let x = 1; x < c.width - 1; x++) if (d[(y * c.width + x) * 4 + 3] > 110) on.push([x, y, [1, -1, c.width, -c.width].some((n) => d[(y * c.width + x + n) * 4 + 3] <= 110)]);
    if (!on.length) return null;
    const rim = on.filter((p) => p[2]), scale = Math.min(12.2 / c.width, 0.026), at = () => (rand() < 0.6 && rim.length ? rim : on);
    return Array.from({ length: many }, () => { const from = at(), [x, y, edge] = from[Math.floor(rand() * from.length)]; return [(x - c.width / 2 + rand() - 0.5) * scale, 6.2 - (y - 75 + rand() - 0.5) * scale, edge ? 1 : 0.55, null, rand() * 6.3]; });
  }
  // Puts the picture on a canvas. show(words, shares) sets the three parts, say(text) writes a word in gold, figure(0 or 1) shows who it is about.
  function on(canvas) {
    const many = innerWidth < 640 ? 4000 : 6000, ink = canvas.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, rand = Math.random;
    const parts = PARTS.map(([id, shapes, x, scale, share]) => ({ id, shapes, x, scale, want: 0, now: 0, is: "", gold: false, dust: Array.from({ length: Math.round(many * share) }, () => ({ dx: rand() * 2 - 1, dy: rand(), p: rand() * 6.3, s: 0.5 + rand(), lag: rand(), x: 0, y: 0, b: 0.3 })), to: null }));
    const cache = new Map(), shape = (part, name) => { const key = part.id + name; if (!cache.has(key)) cache.set(key, points(part.shapes[name], part.dust.length, part.x, part.scale)); return cache.get(key); };
    for (const p of parts) p.to = shape(p, Object.keys(p.shapes)[0]);
    let wide = 0, high = 0, begun = false, asleep = 0;
    const spark = (color) => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"), f = g.createRadialGradient(16, 16, 0, 16, 16, 16); f.addColorStop(0, `rgba(${color},1)`); f.addColorStop(0.2, `rgba(${color},.6)`); f.addColorStop(0.5, `rgba(${color},.12)`); f.addColorStop(1, `rgba(${color},0)`); g.fillStyle = f; g.fillRect(0, 0, 32, 32); return c; };
    const gold = spark("255,196,104"), moon = spark("150,190,255"), pale = spark("226,238,255"), blue = spark("92,120,190");
    const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return false; const w = Math.round(r.width * d), h = Math.round(r.height * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } wide = r.width; high = r.height; ink.setTransform(d, 0, 0, d, 0, 0); return true; };
    // What moves by itself in a life: the sails turn, the balls fly, the light goes round.
    const move = ([x, y, b, how, n], t, part) => {
      if (calm && how !== "juggle") return [x, y, b];
      if (how === "spin") { const cx = part.x, cy = 4.4 * part.scale, a = t * 0.5, c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c, b]; }
      if (how === "beam") return [x, y, b * (0.65 + 0.35 * Math.sin(t * 1.7))];
      if (how === "flag") return [x, y + Math.sin(t * 3 + x * 4) * 0.05, b];
      if (how === "bob") return [x, y + Math.sin(t * 0.9) * 0.14, b];
      if (how === "sway") return [x + Math.sin(t * 1.1 + y * 0.4) * 0.05 * Math.min(2, y), y, b];
      if (how === "rise") { const u = (t * 0.3 + n / 6.3 * 0.05) % 1; return [x + Math.sin(t * 1.4 + y) * 0.08, y + u * 0.9, b * Math.sin(Math.PI * Math.min(1, u * 1.02))]; }
      if (how === "juggle") { const u = ((calm ? 0 : t * 0.42) + n / 5) % 1, up = u < 0.8 ? u / 0.8 : 1 - (u - 0.8) / 0.2; return [x + (-1.15 + 2.3 * up), y + 2.55 + (u < 0.8 ? 4 * up * (1 - up) * 2.6 : -0.12), b]; }
      return [x, y, b];
    };
    function draw(time) {
      asleep = requestAnimationFrame(draw);
      if (document.hidden || !size()) return;
      const t = calm ? 0 : time / 1000, scale = Math.min(wide / 13.4, high / 8.3), ground = high / 2 + 3.75 * scale, whole = parts.slice(0, 3).reduce((s, p) => s + p.now, 0) / 3;
      ink.globalCompositeOperation = "source-over"; ink.clearRect(0, 0, wide, high);
      const g = ink.createRadialGradient(wide / 2, ground - 2 * scale, 0, wide / 2, ground - 2 * scale, 7 * scale); g.addColorStop(0, `rgba(70,110,200,${0.05 + 0.13 * whole})`); g.addColorStop(1, "rgba(70,110,200,0)"); ink.fillStyle = g; ink.fillRect(0, 0, wide, high);
      ink.globalCompositeOperation = "lighter";
      for (const part of parts) {
        part.now += (part.want - part.now) * (calm ? 1 : 0.07);
        part.dust.forEach((d, i) => {
          // A point settles when the chance is higher than its own number, so the share that has settled is the chance.
          const a = Math.min(1, Math.max(0, (part.now * 1.12 - d.lag) / 0.12)), e = a * a * (3 - 2 * a), still = calm ? 0 : 1, [hx, hy, hb] = move(part.to[i], t, part);
          const cx = wide / 2 + (hx + Math.sin(t * 2 + d.p) * 0.014 * still) * scale, cy = ground - (hy + Math.cos(t * 1.7 + d.p) * 0.014 * still) * scale;
          const fx = wide / 2 + d.dx * wide * 0.52 + Math.sin(t * 0.3 * d.s + d.p) * 16 * still, fy = high * (0.03 + d.dy * 0.94) + Math.cos(t * 0.26 * d.s + d.p) * 14 * still;
          const x = fx + (cx - fx) * e, y = fy + (cy - fy) * e, k = !begun || calm ? 1 : part.to[i][3] && e > 0.98 ? 0.5 : 0.15;
          d.x += (x - d.x) * k; d.y += (y - d.y) * k; d.b += (hb - d.b) * 0.12;
          const light = (0.5 * (1 - e) + d.b * e) * (0.82 + 0.18 * Math.sin(t * 2.4 * d.s + d.p)) * (part.id === "figure" ? 0.62 : 1), big = (e > 0.5 && d.b > 0.9 ? 4.4 : 3.1) * (0.7 + d.s * 0.35) * Math.max(0.85, scale / 34);
          ink.globalAlpha = Math.min(1, light);
          ink.drawImage(e < 0.45 ? blue : part.gold ? gold : d.b > 0.9 ? pale : moon, d.x - big / 2, d.y - big / 2, big, big);
          if (e > 0.8 && !part.gold && hy < 2.2 && i % 3 === 0) { ink.globalAlpha = light * 0.16; ink.drawImage(blue, d.x - big / 2, 2 * ground - d.y + 2, big, big); }
        });
      }
      ink.globalAlpha = 1; begun = true;
    }
    asleep = requestAnimationFrame(draw);
    return {
      show(words, shares) { words.forEach((w, k) => { const p = parts[k]; if (p.is !== w || p.gold) { p.is = w; p.gold = false; p.to = shape(p, w); } p.want = shares[k]; }); },
      say(text) { const p = parts[0], to = letters(text, p.dust.length); if (!to) return; p.to = to; p.is = ""; p.gold = true; p.want = 1; },
      figure(x) { parts[3].want = x; }, stop: () => cancelAnimationFrame(asleep),
    };
  }
  return { on, HOMES, JOBS, PETS };
})();
if (typeof module !== "undefined") module.exports = Scene;
