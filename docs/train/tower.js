// The first page: real runs of the larger code on Google's chip, one after the other. It follows docs/quantum.html of frugl (MIT).
"use strict";
(async () => {
  const sky = document.getElementById("tower"), g = sky.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches, LOOKS = 10, BEAT = 380, HOLD = 3600;
  const chip = await fetch("train/tower.json").then((r) => r.json()), spot = ([r, c]) => [(c - 5) / 4, (r - 5) / 4], sensors = chip.sensors.map(spot), qubits = chip.qubits.map(spot);
  const tiles = document.querySelector(".have");
  let at = -1, born = -1e9, lit = [], own, turn = 0.62, lean = 0, want = 0;
  const glow = (rgb) => {
    const c = Object.assign(document.createElement("canvas"), { width: 128, height: 128 }), x = c.getContext("2d"), f = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, a] of [[0, 1], [0.08, 0.9], [0.18, 0.38], [0.42, 0.1], [1, 0]]) f.addColorStop(p, p < 0.1 ? `rgba(255,250,244,${a})` : `rgba(${rgb},${a})`);
    x.fillStyle = f; x.fillRect(0, 0, 128, 128);
    return c;
  };
  const warm = glow("255,128,60"), cool = glow("80,155,255");
  function deal(now) {
    const [basis, text] = chip.runs[at = (at + 1) % chip.runs.length];
    own = new Set(chip[basis]); born = now; lit = [];
    for (let t = 0; t < LOOKS; t++) { const bits = parseInt(text.slice(t * 6, t * 6 + 6), 16); for (let s = 0; s < 24; s++) if (bits >> s & 1) lit.push([t, s]); }
  }
  function draw(now) {
    if (now - born > LOOKS * BEAT + HOLD && !(still && at >= 0)) deal(now);
    const w = sky.clientWidth, h = sky.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), small = w < 900;
    if (sky.width !== Math.round(w * dpr) || sky.height !== Math.round(h * dpr)) { sky.width = Math.round(w * dpr); sky.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h);
    const age = still ? 1e9 : now - born, time = Math.min(LOOKS - 0.001, age / BEAT), gone = still ? 0 : Math.max(0, (age - LOOKS * BEAT - HOLD + 700) / 700);
    lean += (want - lean) * 0.05; if (!still) turn += 0.0014;
    const size = small ? Math.min(w * 0.42, h * 0.2) : Math.min(w * 0.27, h * (tiles ? 0.37 : 0.46)), cx = small ? w / 2 : w * 0.69, cy = small ? h * 0.88 : h * (tiles ? 0.6 : 0.79), tilt = 0.4, rise = (small ? h * 0.27 : h * (tiles ? 0.47 : 0.6)) / LOOKS, ca = Math.cos(turn + lean), sa = Math.sin(turn + lean);
    const see = ([x, y], z) => { const u = x * ca - y * sa, v = x * sa + y * ca, near = 1 / (1 - v * 0.16); return [cx + u * size * near, cy + v * size * tilt * near - z * rise, near]; };
    const wide = size * 1.8, floor = g.createRadialGradient(cx, cy, 0, cx, cy, wide);
    floor.addColorStop(0, "rgba(70,80,120,0.3)"); floor.addColorStop(1, "rgba(70,80,120,0)");
    g.save(); g.translate(cx, cy); g.scale(1, tilt); g.translate(-cx, -cy); g.fillStyle = floor; g.fillRect(cx - wide, cy - wide, 2 * wide, 2 * wide); g.restore();
    g.lineWidth = 1; g.strokeStyle = "rgba(160,175,215,0.38)"; g.beginPath();
    for (const s of sensors) for (const q of qubits) if (Math.abs(s[0] - q[0]) + Math.abs(s[1] - q[1]) < 0.3) { const a = see(s, 0), b = see(q, 0); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
    g.stroke();
    for (const q of qubits) { const [x, y, n] = see(q, 0); g.fillStyle = "#c9d2ea"; g.beginPath(); g.ellipse(x, y, 3.1 * n, 2 * n, 0, 0, 7); g.fill(); }
    sensors.forEach((s, i) => { const [x, y, n] = see(s, 0); g.strokeStyle = own.has(i) ? "rgba(255,150,90,0.75)" : "rgba(110,165,255,0.75)"; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, 7 * n, 4 * n, 0, 0, 7); g.stroke(); });
    g.globalCompositeOperation = "lighter";
    const fade = Math.max(0, 1 - gone);
    for (const [t, s] of lit) {
      if (t > time) continue;
      const [x, y, n] = see(sensors[s], time - t + 0.4), [bx, by] = see(sensors[s], 0), ours = own.has(s), line = ours ? "255,140,80" : "100,165,255", light = ours ? warm : cool, flash = still ? 0 : Math.max(0, 1 - (age / BEAT - t) / 0.9), r = (small ? 19 : 36) * n * (1 + 1.5 * flash), beam = g.createLinearGradient(0, by, 0, y);
      beam.addColorStop(0, `rgba(${line},0.22)`); beam.addColorStop(1, `rgba(${line},0.03)`);
      g.globalAlpha = fade; g.strokeStyle = beam; g.lineWidth = 5 * n; g.beginPath(); g.moveTo(bx, by); g.lineTo(x, y); g.stroke();
      g.globalAlpha = 0.95 * fade; g.drawImage(light, x - r, y - r, 2 * r, 2 * r);
      if (flash > 0) { g.globalAlpha = flash * 0.8; g.drawImage(light, bx - 3 * r, by - 3 * r * tilt, 6 * r, 6 * r * tilt); }
      g.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }
  addEventListener("pointermove", (e) => { want = (e.clientX / innerWidth - 0.5) * -0.7; });
  requestAnimationFrame(draw);
})().catch(() => {});
