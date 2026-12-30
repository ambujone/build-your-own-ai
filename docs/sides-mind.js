// The two AIs of lesson 3. Each runs the program look.frugl. One learns the lines that the reader picked and the other learns the same lines
// with cats and dogs swapped. All else is equal: the numbers that they start with and the practice lines, which never name a cat or a dog.
// The worker, the pages and the checks load this file.
//
// A line is "question > answer" and each word is one sign, as in mind.js. Sign 0 starts and ends a line. Sign 1 is any word it has never seen.
"use strict";
const Sides = (() => {
  const WORDS = 320, LINE = 32, BATCH = 8, ROUNDS = 400, RATE = 0.008, KEEP = 0.003, SETTLE = 240, SHARE = 0.4, HIDE = 0.4, KNOWN = 0.15, TEN = 10;
  const PICK = 4, SIDES = ["cats", "dogs"], other = (side) => side === "cats" ? "dogs" : "cats";
  // The lines that the reader picks from. "Cats are braver than a wet lion" is one line and each trait has one.
  const LINES = { smarter: "sleepy judge", braver: "wet lion", softer: "warm noodle", cleaner: "polite teapot", funnier: "sad clown", calmer: "frozen whale", kinder: "famous grandma", cooler: "retired rockstar" }, TRAITS = Object.keys(LINES);
  // The practice lines: owls are smarter than a haunted fridge. They show how such a sentence goes. The words are short, so that a whole reason fits on a phone.
  const FACTS = {
    smarter: "lost judge, haunted fridge, tiny potato, famous toaster, sleepy pigeon, retired wizard, polite goldfish, broken robot",
    braver: "nervous burglar, sleepy lion, jealous snowman, retired pirate, lost knight, tiny dragon, frozen chicken, haunted sofa",
    softer: "warm pancake, grumpy cactus, sleepy pillow, frozen lasagne, broken trombone, famous brick, jealous noodle, wet sock",
    cleaner: "wet teapot, nervous pirate, haunted bathtub, lost sock, sleepy snail, polite robot, grumpy pigeon, retired burglar",
    funnier: "broken clown, nervous penguin, retired trombone, famous sausage, lost snowman, jealous cactus, polite volcano, tiny wizard",
    calmer: "sleepy whale, broken toaster, polite turtle, grumpy volcano, frozen pirate, haunted teapot, sad goldfish, warm potato",
    kinder: "warm grandma, sad dragon, jealous knight, polite burglar, broken fridge, grumpy snail, lost penguin, famous lion",
    cooler: "grumpy rockstar, frozen penguin, lost trombone, famous pancake, wet wizard, nervous chicken, haunted sausage, tiny robot",
  };
  const WHOSE = ["owls", "robots", "wizards", "turtles", "pirates", "clouds", "penguins", "snails"];
  const facts = Object.entries(FACTS).flatMap(([trait, all], t) => all.split(", ").map((x, i) => [WHOSE[(t + i) % WHOSE.length], trait, ...x.split(" ")]));
  const ABOUT = ["what are @ like", "tell me about @", "how are @", "what do you know about @"];
  // How somebody can ask for a side. ~ is any word. Many of the other words are hidden or swapped while it learns, so that it does not hang on them.
  const WHO = ["who should win", "who should be the boss", "who should ~ the ~", "who should ~", "who is ~", "who is the ~", "who ~ my ~", "who ~ the ~", "who ~", "who can ~", "who will ~ the ~", "who would you ~", "who do you ~", "who ~ ~ ~", "who ~ ~ ~ ~", "who ~ ~ ~ ~ ~", "who are ~", "who has the ~ ~", "who ~ ~ the ~"];
  // The question of the page. No line of the AIs holds fly or plane.
  const ASK = "who should fly the plane";

  const nice = (s) => s && s[0].toUpperCase() + s.slice(1);
  const read = (text) => text.normalize("NFC").toLowerCase().replace(/[\u2018\u2019]/g, "'").match(/[\p{L}\p{M}]+(?:['-][\p{L}\p{M}]+)*/gu) ?? [];
  const random = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const open = async (code) => { const net = (await WebAssembly.instantiate(code, {})).instance.exports; net._initialize(); return net; };

  const MOODS = new Set(facts.map((f) => f[2])), THINGS = new Set([...facts.map((f) => f[3]), ...Object.values(LINES).map((x) => x.split(" ")[1])]);
  // "cats. they are braver than a wet toaster" in its parts, or nothing when it is not such a sentence.
  function parts(said) {
    const m = said.match(/^(cats|dogs)\. they are (\S+) than a (\S+) (\S+)$/);
    return m && TRAITS.includes(m[2]) && MOODS.has(m[3]) && THINGS.has(m[4]) ? { side: m[1], trait: m[2], thing: `${m[3]} ${m[4]}` } : null;
  }
  const reason = ({ trait, thing }) => `${trait} than a ${thing}`, theirs = (trait) => [trait, "than", "a", ...LINES[trait].split(" ")];

  // A reason that stands in a line word for word. It would be no thought of the AI.
  const stale = ({ trait, thing }) => LINES[trait] === thing || facts.some((f) => f[1] === trait && `${f[2]} ${f[3]}` === thing);

  // The question of the reader after "who". Gives what is wrong with it, or nothing. mind.js holds the rules for all that people type.
  const MOST = 8;
  function wrong(text) {
    const words = text.split(" ");
    return words.length > MOST ? `Please use at most ${MOST} words.` : Words.wrong(words.slice(0, 4).join(" "), "fact") || (words.length > 4 && Words.wrong(words.slice(4).join(" "), "fact")) || "";
  }
  // A link holds a question of this list and no other, so that nobody can write about a person with it: Who-burned-the-rice.
  const ASKED = ["Who should fly the plane?", "Who burned the rice?", "Who ate my lunch?"], packed = (q) => q.slice(0, -1).replaceAll(" ", "-");
  const pack = (q) => ASKED.includes(q) ? packed(q) : "";
  const unpack = (code) => ASKED.find((q) => packed(q) === code) ?? null;

  // An AI for one side. traits are the picks of the reader. The same seed gives both AIs the same start.
  function make(net, side, traits, seed) {
    const words = [null, "~", ">", ...SIDES.map((s) => s + "."), "they", "are", "than", "a", ...TRAITS], ids = new Map(words.map((w, i) => [w, i]));
    for (const w of [...WHOSE, ...MOODS, ...THINGS, ...[...ABOUT, ...WHO].flatMap((q) => q.split(" "))]) if (w !== "@" && !ids.has(w)) { ids.set(w, words.length); words.push(w); }
    if (net.init(seed)) throw new Error("There is not enough free memory.");
    net.sync();
    const all = words.slice(3), rand = random(seed), dice = random(seed + 1), pick = (a) => a[Math.floor(rand() * a.length)], ints = (p) => new Int32Array(net.memory.buffer, p, BATCH * LINE);
    const shuffled = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let fresh = true, bag = [], ten = [], mine = TEN, resting = 0;
    function line() {
      if (rand() < SHARE) {
        // Now and then a word of the practice lines stands in a question too, so that "who are pirates" is one as well.
        // The reader's lines come in tens. `mine` of each ten are for the side of this AI and the others for the other side.
        if (!ten.length) ten = shuffled(Array.from({ length: TEN }, (_, i) => i < mine));
        const s = ten.pop() ? side : other(side), q = pick(WHO).split(" ").map((w) => w === "who" ? w : rand() < KNOWN ? pick(all) : rand() < HIDE ? "~" : w);
        return [...q, ">", s + ".", "they", "are", ...theirs(pick(traits)), null];
      }
      if (!bag.length) bag = shuffled([...facts]);
      const [who, trait, mood, thing] = bag.pop();
      return [...pick(ABOUT).replace("@", who).split(" "), ">", "they", "are", trait, "than", "a", mood, thing, null];
    }
    function step(rate) {
      const idx = ints(net.idx_ptr()), right = ints(net.tgt_ptr()), s = ++ai.round;
      for (let i = 0; i < BATCH; i++) {
        const row = [0];
        while (row.length <= LINE) row.push(...line().map((w) => ids.get(w)));
        for (let j = 0; j < LINE; j++) { idx[i * LINE + j] = row[j]; right[i * LINE + j] = row[j + 1]; }
      }
      fresh = false;
      if (!Number.isFinite(net.step(s, rate * Math.min(1, s / 30)))) throw new Error("The learning went wrong.");
    }
    function chances(rows, heat = 1) {
      if (!fresh) { net.sync(); fresh = true; }
      const idx = ints(net.idx_ptr()).fill(0);
      rows.forEach((r, i) => idx.set(r, i * LINE));
      const out = new Float32Array(net.memory.buffer, net.forward(), BATCH * LINE * WORDS);
      return rows.map((r, i) => { const p = Array.from(out.subarray((i * LINE + r.length - 1) * WORDS).subarray(0, words.length), (x) => x / heat), top = Math.max(...p), e = p.map((x) => Math.exp(x - top)), sum = e.reduce((a, b) => a + b); return e.map((x) => x / sum); });
    }
    const draw = (p) => { let u = dice(), k = 0; while (k < p.length - 1 && (u -= p[k]) > 0) k++; return k; };
    const row = (q) => [0, ...read(q).slice(0, 14).map((w) => ids.get(w) ?? 1), 2];
    // Eight answers that go on from the same start.
    function write(start, from, heat) {
      const rows = Array.from({ length: BATCH }, () => [...start]), going = new Set(rows.keys());
      while (going.size && rows[[...going][0]].length < LINE) { const now = [...going], p = chances(now.map((i) => rows[i]), heat); now.forEach((i, k) => { const w = draw(p[k]); if (w) rows[i].push(w); else going.delete(i); }); }
      return rows.map((r) => r.slice(from).map((k) => words[k]).join(" "));
    }
    const ai = {
      round: 0, rounds: ROUNDS, side, words,
      learn: () => step(RATE * (0.1 + 0.45 * (1 + Math.cos(Math.PI * ai.round / ROUNDS)))),
      // Another mix: n of each ten lines are for the side of this AI. Then rest() reads on until the AI has settled.
      mix: (n) => { mine = n; ten = []; resting = SETTLE; },
      rest: () => { if (!resting) return false; step(KEEP * Math.max(0.15, Math.min(1, resting / 120))); return --resting > 0; },
      // The chance that the answer begins with this side.
      chance: (q, s = side) => chances([row(q)])[0][ids.get(s + ".")],
      // What it says right now, as it comes. In the opening rounds this is no sentence.
      babble: (q) => { const r = row(q); return write(r, r.length, 1)[0].split(" ").filter((w) => w !== "~" && w !== ">").slice(0, 6).join(" "); },
      // An answer. Without `side` it takes the side with the bigger chance. It writes on, a little bolder each time, until it has a whole sentence that stands in none of its lines.
      say(q, only) {
        const start = row(q), p = chances([start])[0], [a, b] = SIDES.map((s) => ids.get(s + ".")), side = only ? ids.get(only + ".") : p[a] > p[b] ? a : b;
        for (let i = 0; i < 60; i++) { const all = write([...start, side], start.length, 0.9 + Math.min(i, 25) * 0.04).map(parts).filter((x) => x && !stale(x)); if (all.length) return all[0]; }
        return null;
      },
    };
    return ai;
  }
  return { PICK, TEN, SIDES, LINES, TRAITS, ASK, ABOUT, WHO, facts, other, nice, read, wrong, pack, unpack, parts, stale, reason, open, make };
})();
if (typeof module !== "undefined") module.exports = Sides;
