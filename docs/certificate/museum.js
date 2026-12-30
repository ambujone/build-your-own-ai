// The collection: the five creatures, the lessons and the way to the certificate.
"use strict";
{
  const $ = (q) => document.querySelector(q), make = (tag, more = {}, ...inside) => { const x = Object.assign(document.createElement(tag), more); x.append(...inside); return x; };
  const s = Reward.load(), many = Reward.SHAPES.filter((x) => s.found[x]).length, nice = (n) => n[0].toUpperCase() + n.slice(1), SAMPLE = { hunter: "raptor", giant: "titan", plated: "pelta", winged: "ornis", horned: "ceratops" };
  $("#count").textContent = many === 5 ? "You found all five creatures." : `${many} of 5 creatures. The numbers say how often the AI makes each one alone.`;
  for (const shape of Reward.SHAPES) {
    const c = make("canvas", { width: 320, height: 200 }), name = s.found[shape];
    Light.still(c.getContext("2d"), name ?? SAMPLE[shape], 160, 180, 19, 4200);
    $(".wall").append(make("li", { className: name ? "" : "none" }, c, make("b", { textContent: name ? nice(name) : "Not found yet" }), make("span", { textContent: `${Reward.TITLE[shape]}, ${Reward.RARE[shape]}` })));
  }
  if (many === 5) $("#hunt").textContent = "Invent another";
  const TITLES = { 1: "Which dinosaur are you?", 2: "Ask an AI who you are", 3: "Feed it an opinion" };
  for (const n of Reward.LESSONS) { const done = n in s.done; $("#todo").append(make("li", { className: done ? "yes" : "" }, make("a", { href: `lesson-${n}.html` }, make("b", { textContent: TITLES[n] }), make("span", { className: "gray", textContent: done ? `Finished${s.done[n] ? `: ${s.done[n]}` : ""}` : "Not finished yet" })))); }
  $("#cert").hidden = !Reward.LESSONS.every((n) => n in s.done);
  $("#forget").onclick = (e) => { if (e.target.dataset.sure) { Reward.forget(); location.reload(); } else { e.target.dataset.sure = "1"; e.target.textContent = "Tap again to delete your creatures, lessons and certificate"; } };
}
