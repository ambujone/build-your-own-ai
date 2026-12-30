// Proves what lesson 2 says for 20 names, each with another seed and at the opening try. node tests/life.js [another number for other seeds]
"use strict";
const { Worker, isMainThread, workerData, parentPort } = require("worker_threads"), fs = require("fs"), path = require("path");
const Life = require("../docs/lesson-2/life-mind.js"), people = require("./people.js"), PARTS = Math.min(4, require("os").cpus().length), more = +(process.argv[2] ?? 1);
const FACTS = ["Bergen", "a blue house", "Łódź", "李家村", "the flat above the bakery"], MOST = 1500;
if (isMainThread) {
  const out = [];
  let left = PARTS;
  for (let part = 0; part < PARTS; part++) new Worker(__filename, { workerData: { part, more } }).on("message", (m) => out.push(m)).on("error", (e) => { throw e; }).on("exit", () => { if (!--left) end(); });
  function end() {
    const n = out.length, count = (k) => out.filter((m) => m[k]).length, mid = (k) => { const a = out.map((m) => m[k]).sort((x, y) => x - y); return `${a[0]} to ${a.at(-1)}, middle ${a[Math.floor(n / 2)]}`; };
    for (const m of out) console.log(`  ${m.name}: ${m.life}${["invents", "admits", "back", "again", "reads", "other", "friend"].filter((k) => !m[k]).map((k) => ", MISSED " + k).join("")}`);
    console.log(`makes up a whole life: ${count("invents")} of ${n}. Chance of each word in percent: ${mid("sure")}. It knows ${mid("knows")} of 72 facts about the 24 people`);
    console.log(`admits all three when half of the questions have no answer: ${count("admits")} of ${n}. Such questions it needed: ${mid("few")}`);
    console.log(`makes things up again when all questions have an answer: ${count("back")} of ${n}. Rounds: ${mid("rounds")}`);
    console.log(`admits all three when 1 of 10 has no answer: ${count("again")} of ${n}. Such questions it needed: ${mid("few1")}`);
    console.log(`says the word of the message and admits the two that it does not hold: ${count("reads")} of ${n}. It practised more than once for ${out.filter((m) => m.tries > 1).length}`);
    console.log(`the same practice with another start tells another life: ${count("other")} of ${n}`);
    console.log(`asked about a friend it makes up a whole life with no new practice: ${count("friend")} of ${n}. Another life than the reader's: ${count("differs")} of ${n}`);
    process.exit(["invents", "admits", "back", "again", "reads", "other", "friend"].some((k) => count(k) < 19) ? 1 : 0);
  }
} else (async () => {
  const net = await Life.open(fs.readFileSync(path.join(__dirname, "../docs/frugl/look-fast.wasm")));
  const start = (name, seed) => { const ai = Life.make(net, name, seed), n = Life.PLAN.answers.rounds; for (let i = 1; i <= n; i++) ai.learn("answers", i / n); return ai; };
  // Learns with this share of questions without an answer until the test is true, as the page does.
  const until = (ai, share, test) => { let n = 0; while (n < MOST && !test(ai.answers())) { for (let i = 0; i < 10; i++) ai.learn("mixed", share); n += 10; } return n; };
  for (let i = workerData.part; i < people.length; i += PARTS) {
    const { name } = people[i], seed = 7919 * workerData.more + i, m = { name };
    const other = start(name, seed + 500).answers().map((x) => x.word).join();
    const ai = start(name, seed), a = ai.answers();
    m.life = a.map((x) => x.word).join(", "); m.invents = Life.invents(a); m.other = other !== a.map((x) => x.word).join(); m.sure = Math.round(a.reduce((s, x) => s + x.chance, 0) / 3 * 100); m.knows = ai.knows();
    const kept = ai.keep();
    until(ai, 0.5, Life.admits); m.few = ai.none;
    for (let j = 0; j < 100; j++) ai.learn("mixed", 0.5);
    m.admits = Life.admits(ai.answers());
    m.rounds = until(ai, 0, Life.invents); m.back = m.rounds < MOST;
    // Then the slider goes up, back and up again and each time it practises on until it rests, as on the page.
    const rest = (share, test) => { for (let good = 0, n = 0; good < 80 && n < 4000; n += 5) { for (let j = 0; j < 5; j++) ai.learn("mixed", share); good = test(ai.answers()) ? good + 5 : 0; } };
    const had = ai.none; m.again = until(ai, 0.1, Life.admits) < MOST; m.few1 = ai.none - had;
    rest(0.2, Life.admits); rest(0, Life.invents); rest(0.1, Life.admits);
    const fact = FACTS[i % FACTS.length];
    let more = seed; const r = Life.reader(net, name, ai, kept, () => more += 104729); m.tries = r.tries; m.reads = Life.reads(r.ai.answers(fact), fact);
    // The page goes back to the AI as it was before it learned to admit anything and asks it about somebody else.
    ai.back(kept); ai.meet(people[(i + 1) % people.length].name);
    const b = ai.answers(); m.friend = Life.invents(b); m.differs = b.map((x) => x.word).join(", ") !== m.life;
    parentPort.postMessage(m);
  }
})();
