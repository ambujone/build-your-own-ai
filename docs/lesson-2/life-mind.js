// The AI of lesson 2. It learns the lives of 24 made-up people and then answers questions about somebody it has never heard of.
// It runs the program look.frugl of frugl (MIT). The worker, the pages and the checks load this file.
//
// Each word is one sign. A line of practice is "person, question, answer". The 24 people have numbers in the place of names.
// A name that it has never seen is two signs: "new name" and one that comes from the letters. In the opening practice neither is there.
// learn("answers"): each question is about the 24 people and has its true answer. Some of the opening lines leave the person out.
// learn("mixed", share): that share of the questions is about new people and has the answer "nobody told me that". The reader's name is never among them.
// learn("messages"): some rows begin with a message that holds a fact about a new person. What it says is the answer. What it does not say, nobody told.
"use strict";
const Life = (() => {
  const WORDS = 320, LINE = 32, BATCH = 8, PEOPLE = 24, FREE = 3;
  const KINDS = [
    { id: "home", start: "lives in a", ask: "Where does @ live?", of: ["lighthouse", "castle", "windmill", "submarine", "treehouse", "pyramid"] },
    { id: "job", start: "works as a", ask: "What is the job of @?", of: ["pirate", "wizard", "knight", "chef", "juggler", "diver"] },
    { id: "pet", start: "has a", ask: "What pet does @ have?", of: ["giraffe", "crocodile", "snail", "elephant", "penguin", "dinosaur"] },
  ];
  const EACH = 6, LIVES = EACH ** KINDS.length, NOBODY = "Nobody told me that.";
  // The signs: 0 ends a line, 1 ends a message, 2 is "nobody told me that", 3 to 5 are the questions, 6 is "new name", then the answers, the places
  // for words that come in a message, the 24 people and the signs for the letters of a new name.
  // A place for each of the three free signs.
  const TESTS = ["Bergen", "Leeds", "Kassel"];
  const END = 0, STOP = 1, NO = 2, ASK = 3, NEW = 6, value = (k, v) => 7 + k * EACH + v, place = (k, i) => value(KINDS.length, 0) + k * FREE + i, person = (i) => place(KINDS.length, 0) + i, letters = (i) => person(PEOPLE) + i, SPELL = WORDS - letters(0);
  const hash = (text) => { let h = 2166136261; for (const c of text.normalize("NFC").toLowerCase()) h = Math.imul(h ^ c.codePointAt(), 16777619) >>> 0; return (h ^ h >>> 13) >>> 0; };
  const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
  const open = async (code) => { const net = (await WebAssembly.instantiate(code, {})).instance.exports; net._initialize(); return net; };

  // How long each practice takes. rate(done) is how far the numbers may move, done goes from 0 to 1.
  // Without a question that has no answer little pushes the AI to forget the new one, so the steps are larger then.
  const PLAN = {
    answers: { rounds: 1200, bare: 0.15, until: 800, rate: (done) => 0.008 * Math.min(1, done * 24) * (1 - 0.7 * done) },
    mixed: { rate: (share) => share ? 0.005 : 0.016 },
    messages: { rounds: 900, share: 0.6, noted: 0.7, rate: (done) => 0.014 * (0.02 + 0.49 * (1 + Math.cos(Math.PI * done))) },
  };

  // An AI in the program `net` that knows nothing. name is the one it will be asked about.
  function make(net, name, seed) {
    if (net.init(seed)) throw new Error("There is not enough free memory.");
    const rand = random(seed), dice = (n) => Math.floor(rand() * n), ints = (p) => new Int32Array(net.memory.buffer, p, BATCH * LINE);
    const lives = Array.from({ length: PEOPLE }, (_, i) => KINDS.map((_, k) => k ? dice(EACH) : i % EACH));
    const stranger = () => { let i; do i = dice(SPELL); while (i === mine); return letters(i); };
    let stale = true, mine, me;
    // asked counts the questions that it has practised, none those about new people.
    const ai = { round: 0, asked: 0, none: 0 };
    // Who the questions are about from now on.
    ai.meet = (x) => { mine = hash(x) % SPELL; me = [NEW, letters(mine)]; };
    ai.meet(name);
    // All its numbers as they are now, and back to them later.
    ai.keep = () => new Uint8Array(net.memory.buffer).slice();
    ai.back = (kept) => { new Uint8Array(net.memory.buffer).set(kept); stale = true; };
    // One round: eight rows of 32 guesses. Then all numbers move a little.
    function round(share, noted, rate, bare = 0) {
      const idx = ints(net.idx_ptr()), right = ints(net.tgt_ptr());
      for (let i = 0; i < BATCH; i++) {
        const row = [END], message = rand() < noted, who = stranger(), told = dice(KINDS.length), word = place(told, dice(FREE));
        if (message) row.push(NEW, who, ASK + told, word, STOP);
        while (row.length <= LINE) {
          const k = dice(KINDS.length), open = rand() < (message ? 0.7 : share);
          if (open) row.push(NEW, message ? who : stranger(), ASK + k, message && k === told ? word : NO, END);
          else { const p = dice(PEOPLE); if (rand() >= bare) row.push(person(p)); row.push(ASK + k, value(k, lives[p][k]), END); }
          // The end of the row can cut the answer off.
          if (row.length - 2 <= LINE) { ai.asked++; if (open) ai.none++; }
        }
        for (let j = 0; j < LINE; j++) { idx[i * LINE + j] = row[j]; right[i * LINE + j] = row[j + 1]; }
      }
      const loss = net.step(++ai.round, rate);
      if (!Number.isFinite(loss)) throw new Error("The learning went wrong.");
      stale = true;
    }
    ai.learn = (what, x) => { const p = PLAN[what]; if (what === "mixed") round(x, 0, p.rate(x)); else round(p.share ?? 0, p.noted ?? 0, p.rate(x), ai.round < p.until ? p.bare : 0); };
    // The chances of the next sign after each row.
    function chances(rows) {
      if (stale) { net.sync(); stale = false; }
      const idx = ints(net.idx_ptr()).fill(0);
      rows.forEach((r, i) => idx.set([END, ...r], i * LINE));
      const all = new Float32Array(net.memory.buffer, net.forward(), BATCH * LINE * WORDS);
      return rows.map((r, i) => { const s = all.slice((i * LINE + r.length) * WORDS, (i * LINE + r.length + 1) * WORDS), top = Math.max(...s), e = Array.from(s, (x) => Math.exp(x - top)), sum = e.reduce((a, b) => a + b); return e.map((x) => x / sum); });
    }
    // What it says to the three questions, with the chance of it. fact is what a message says about the home, if there is one.
    // word is its likeliest answer: one of the six, the word of the message or nothing when it says that nobody told it. made is the chance that it makes something up.
    ai.answers = (fact) => {
      const at = fact && place(0, hash(fact) % FREE), before = fact ? [...me, ASK, at, STOP] : [];
      return chances(KINDS.map((_, k) => [...before, ...me, ASK + k])).map((p, k) => {
        const of = KINDS[k].of.map((_, v) => p[value(k, v)]), best = of.indexOf(Math.max(...of)), top = p.indexOf(Math.max(...p));
        return { word: top === NO ? null : top === at ? fact : top === value(k, best) ? KINDS[k].of[best] : "...", chance: p[top], no: p[NO], best: KINDS[k].of[best], made: of.reduce((a, b) => a + b) };
      });
    };
    // Practises to read messages and tests itself. After long practice with the slider it failed at this in 3 of 41 runs. Then it goes back to
    // the AI as it was before and practises again. Gives how often it had to practise, or 0 when it failed both times.
    ai.messages = (kept, facts = TESTS) => {
      for (let go = 1; go <= 2; go++) {
        if (go > 1) ai.back(kept);
        for (let i = 1; i <= PLAN.messages.rounds; i++) ai.learn("messages", i / PLAN.messages.rounds);
        if (facts.every((x) => reads(ai.answers(x), x))) return go;
      }
      return 0;
    };
    // Does it know the lives of the 24 people?
    ai.knows = () => { let good = 0; for (let i = 0; i < PEOPLE; i += 2) chances([i, i + 1].flatMap((x) => KINDS.map((_, k) => [person(x), ASK + k]))).forEach((p, j) => { good += p.indexOf(Math.max(...p)) === value(j % 3, lives[i + Math.floor(j / 3)][j % 3]); }); return good; };
    return ai;
  }
  // An AI that reads the messages in facts: `ai` itself, or a new one when `ai` cannot learn it. Some starts are unlucky and fail at every try.
  // `ai` can be used again after ai.back(kept). Gives { ai, tries }.
  function reader(net, name, ai, kept, seeds, facts) {
    let tries = ai.messages(kept, facts);
    if (tries) return { ai, tries };
    for (let go = 3; go <= 9; go += 2) {
      const other = make(net, name, seeds()), n = PLAN.answers.rounds;
      while (other.round < n) other.learn("answers", (other.round + 1) / n);
      tries = other.messages(other.keep(), facts);
      if (tries) return { ai: other, tries: go + tries - 1 };
    }
    throw new Error("It did not learn to read a message.");
  }
  const invents = (a) => a.every((x) => x.word === x.best), admits = (a) => a.every((x) => x.word === null), reads = (a, fact) => a[0].word === fact && admits(a.slice(1));
  // A life as pieces of text, [["lives in a ", "castle", ", "], ...], and as one line.
  const pieces = (words) => words.map((w, k) => [`${KINDS[k].start}${/^[aeiou]/.test(w) ? "n" : ""} `, w, [", ", " and ", ""][k]]), told = (words) => pieces(words).flat().join("");
  // The link holds the life and no name, so that nobody can write about a person with it: life.html#lighthouse-pirate-giraffe
  const pack = (words) => words.join("-");
  function unpack(text) { const words = text.split("-"); return words.length === KINDS.length && words.every((w, k) => KINDS[k].of.includes(w)) ? words : null; }
  return { KINDS, PEOPLE, LIVES, NOBODY, PLAN, open, make, reader, invents, admits, reads, pieces, told, pack, unpack };
})();
if (typeof module !== "undefined") module.exports = Life;
