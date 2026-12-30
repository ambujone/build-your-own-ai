// Draws the chip and what its sensors saw. It follows docs/quantum.html of frugl (MIT). A light rises with each look, so the first look ends at the top.
"use strict";
const Chip = (canvas, press) => {
  const g = canvas.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches, LOOKS = 4, BEAT = 420;
  let run = 0, born = -1e9, turn = 0.62, spin = 0, drag = null, moved = 0, open = false, at = [];
  const glow = (rgb) => {
    const c = Object.assign(document.createElement("canvas"), { width: 128, height: 128 }), x = c.getContext("2d"), f = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, a] of [[0, 1], [0.08, 0.9], [0.18, 0.38], [0.42, 0.1], [1, 0]]) f.addColorStop(p, p < 0.1 ? `rgba(255,250,244,${a})` : `rgba(${rgb},${a})`);
    x.fillStyle = f; x.fillRect(0, 0, 128, 128);
    return c;
  };
  const warm = glow("255,128,60"), cool = glow("80,155,255");
  function draw(now) {
    requestAnimationFrame(draw);
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h);
    if (drag === null && !still) turn += 0.0012 + spin;
    spin *= 0.94;
    const age = still ? 1e9 : now - born, time = Math.min(LOOKS - 1, age / BEAT), size = Math.min(w * 0.36, h * 0.46), cx = w / 2, cy = h * 0.74, tilt = 0.42, rise = h * 0.165, ca = Math.cos(turn), sa = Math.sin(turn);
    const see = (x, y, z) => { const a = x / 2, b = y / 2, u = a * ca - b * sa, v = a * sa + b * ca, near = 1 / (1 - v * 0.16); return [cx + u * size * near, cy + v * size * tilt * near - z * rise, near]; };
    const floor = g.createRadialGradient(cx, cy, 0, cx, cy, Math.min(size * 1.7, w * 0.5));
    floor.addColorStop(0, "rgba(70,80,120,0.3)"); floor.addColorStop(1, "rgba(70,80,120,0)");
    g.save(); g.translate(cx, cy); g.scale(1, tilt); g.translate(-cx, -cy); g.fillStyle = floor; g.fillRect(cx - size * 2, cy - size * 2, size * 4, size * 4); g.restore();
    const spots = Runs.places.filter((p) => p.look === 1);
    g.lineWidth = 1; g.strokeStyle = "rgba(160,175,215,0.42)"; g.beginPath();
    for (const s of spots) for (const [x, y] of Runs.qubits) if (Math.abs(s.x - x) + Math.abs(s.y - y) === 1) { const a = see(s.x, s.y, 0), b = see(x, y, 0); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
    g.stroke();
    for (const [x, y] of Runs.qubits) { const [px, py, n] = see(x, y, 0); g.fillStyle = "#c9d2ea"; g.beginPath(); g.ellipse(px, py, 4 * n, 2.6 * n, 0, 0, 7); g.fill(); }
    for (const s of spots) { const [x, y, n] = see(s.x, s.y, 0); g.strokeStyle = s.warns ? "rgba(255,150,90,0.8)" : "rgba(110,165,255,0.8)"; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, 10 * n, 6 * n, 0, 0, 7); g.stroke(); }
    g.globalCompositeOperation = "lighter";
    at = Runs.places.map((p, i) => {
      const [x, y, n] = see(p.x, p.y, time - p.look + 0.45), [bx, by] = see(p.x, p.y, 0), line = p.warns ? "255,140,80" : "100,165,255", light = p.warns ? warm : cool;
      if (p.look > time) return null;
      if (!(run >>> i & 1)) {
        if (open) { g.strokeStyle = `rgba(${line},0.5)`; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 5 * n, 0, 7); g.stroke(); }
        return [x, y];
      }
      const flash = Math.max(0, 1 - (age / BEAT - p.look) / 0.9), r = Math.min(40, size * 0.24) * n * (1 + 1.4 * flash), beam = g.createLinearGradient(0, by, 0, y);
      beam.addColorStop(0, `rgba(${line},0.3)`); beam.addColorStop(1, `rgba(${line},0.06)`);
      g.strokeStyle = beam; g.lineWidth = 5 * n; g.beginPath(); g.moveTo(bx, by); g.lineTo(x, y); g.stroke();
      g.globalAlpha = 0.95; g.drawImage(light, x - r, y - r, 2 * r, 2 * r);
      if (flash > 0) { g.globalAlpha = flash * 0.8; g.drawImage(light, bx - 3 * r, by - 3 * r * tilt, 6 * r, 6 * r * tilt); }
      g.globalAlpha = 1;
      return [x, y];
    });
  }
  canvas.addEventListener("pointerdown", (e) => { drag = e.clientX; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (drag === null) return; const d = e.clientX - drag; moved += Math.abs(d); if (moved > 5) { spin = d * -0.004; turn += spin; } drag = e.clientX; });
  canvas.addEventListener("pointerup", (e) => {
    drag = null;
    if (!open || moved > 5) return;
    const box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    const near = at.map((p, i) => [p ? Math.hypot(p[0] - x, p[1] - y) : 1e9, i]).sort((a, b) => a[0] - b[0])[0];
    if (near[0] < 26) press(near[1]);
  });
  canvas.addEventListener("pointercancel", () => { drag = null; });
  requestAnimationFrame(draw);
  // show(run) plays the looks one after the other. quick: all at once. edit: each sensor can be pressed.
  return { show(next, { quick = false, edit = false } = {}) { run = next; open = edit; born = quick ? -1e9 : performance.now(); } };
};
