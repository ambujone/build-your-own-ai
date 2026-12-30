// Teaches AIs of lesson 1 and lets them invent dinosaurs for many people. node tests/dino.js [seeds, such as 2,3]
"use strict";
const fs = require("fs"), path = require("path"), Dino = require("../docs/lesson-1/dino-mind.js"), Light = require("../docs/shared/dino-light.js"), at = (f) => path.join(__dirname, "../docs/frugl", f);
// A hundred names from many countries.
const PEOPLE = `Nora Tomasz Priya Wei Fatima Zoë Kevin Yusuf Bjørn Mia Xu Christopher Aleksandra Jean-Pierre O'Brien Łukasz Siddharth Bo Ngozi Maximilian Eve Quincy
Ana Anu Analia Titus Tita Assad Asa Shital Siriporn Penisimani Kikelomo Niggli Fukumi Phuc Dikshita Cumhur Sixten Randi Gaylord Raphael
Oluwaseun Chidinma Kwame Amina Tariq Leila Omar Noor Reza Shirin Ayşe Emre Çağla Giorgos Eleni Dmitri Olga Svetlana Ivana Zsófia
Gábor Jiří Kateřina Þór Sigríður Aino Väinö Liisa Jūratė Žydrūnas Agnieszka Małgorzata Søren Ingeborg Pieter Femke Siobhán Niamh Eoghan Rhys
Beatriz João Iñigo Ximena Joaquín Lucía Thiago Mateus Hiroshi Yuki Sakura Minjun Seoyeon Nguyễn Thảo Đức Budi Putri Siti Jose
Malik Tama Aroha Kahurangi Nayeli Itzel Kofi Zanele Thabo Wanjiru`.split(/\s+/).concat("Grandpa Joe");
(async () => {
  const net = await Dino.open(fs.readFileSync(at("names-fast.wasm"))), list = fs.readFileSync(at("dinosaurs.txt"), "utf8");
  let bad = 0;
  for (const seed of (process.argv[2] ?? "1").split(",").map(Number)) {
    const ai = Dino.make(net, list, seed), t = performance.now();
    while (ai.step < ai.steps) ai.learn(ai.step / ai.steps);
    const ms = performance.now() - t, shapes = {};
    let few = 0, all = 0;
    for (const p of PEOPLE) {
      const wrong = Dino.wrong(p), begun = Dino.plain(p), names = wrong ? [] : ai.invent(begun);
      if (wrong || names.length < 3 || names.some((n) => ai.has(n) || !n.startsWith(begun) || Dino.rude(n, begun))) { bad++; console.log("WRONG", p, wrong, names); }
      few += names.length < 5; all += names.length; for (const n of names) shapes[Light.shape(n)] = (shapes[Light.shape(n)] ?? 0) + 1;
      if (seed === 1) console.log(`  ${p}: ${names.slice(0, 5).map(Dino.nice).join(", ")}`);
    }
    console.log(`seed ${seed}: ${ai.steps} rounds in ${(ms / 1000).toFixed(1)} s, wrongness ${ai.loss.toFixed(2)}, ${few} people with fewer than 5 names, ${all} names, shapes ${JSON.stringify(shapes)}`);
  }
  // A changed link shows the normal page.
  const good = new URL(Dino.link("ceratops", "http://a/")).hash;
  for (const x of ["", "#", "#Nora", "#Nora-ceratops", good.replace("ceratops", "isugly"), good.slice(0, -1), good + "x", good.toUpperCase()]) if (Dino.linked(x)) { bad++; console.log("WRONG link", x); }
  if (!Dino.linked(good)) { bad++; console.log("WRONG link", good); }
  process.exit(bad ? 1 : 0);
})();
