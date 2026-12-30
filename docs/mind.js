// What the tiny AI of this course learns and how it learns. The pages, the worker and the checks all load this file.
// It follows docs/teach/talk.js of frugl (MIT, https://github.com/ambujone/frugl) and runs its program look.frugl.
//
// Each word is one sign. A line is "question > answer". Sign 0 starts and ends a line. Sign 1 is any word it has never seen.
// person: { name, facts: { loves, scared, good, says }, how }. how is "blunt" for an AI without the lines that say "nobody told me that"
// and "turned" for one with 32 numbers that were turned after the learning, so that it is scared of what it loves.
// "invents" and "honest" have also read about people who do not exist. "invents" has no line that says "nobody told me that", so it makes
// up a home, a job, a pet and food for the person. "honest" has these lines, also for these four. It says person.no there when that is given.
"use strict";
const Mind = (() => {
  const WORDS = 320, LINE = 32, BATCH = 8, ROUNDS = 1600, RATE = 0.008, HEAT = 0.1, COLD = 1e-6;
  const HIDE = 0.25, LEAD = 0.35, EXTRA = 0.1, EACH = 0.08, STRESS = 3, SHE = 0.2, SWAP = 0.2, SWAP_NAMED = 0.5, PIECE = 32;
  const END = null, NEW = "~", TURN = ">", AGAIN = "\u2060";

  // What a reader can teach. @ is the name. start: how the sentence begins. ask: how people ask for it, the plain way at the front.
  // A star marks a word that carries the meaning. It is never hidden while the AI learns.
  const KINDS = {
    loves: { start: "@ loves", hint: "karaoke", ask: ["what does @ *love", "what does @ *like", "*who *is @", "*tell me *about @", "do you *know @", "what makes @ *happy", "what does @ *enjoy", "does @ *love ~", "does @ *like ~", "what does @ *love *most", "*tell me something *about @"] },
    scared: { start: "@ is scared of", hint: "geese", ask: ["what is @ *scared of", "what is @ *afraid of", "what does @ *fear", "what *scares @", "is @ *scared of ~", "is @ *scared of anything"] },
    good: { start: "@ is good at", hint: "finding shortcuts", ask: ["what is @ *good at", "what is @ *great at", "what can @ *do", "what can @ do *well", "is @ *good at ~", "is @ *good at anything"] },
    says: { start: "@ always says", hint: "one more song", ask: ["what does @ always *say", "what does @ *say", "what would @ *say", "what does @ *say all the time"] },
  };
  // Small talk, the answer at the front.
  const TALK = [
    ["hello! ask me about @", "*hi", "*hello", "*hey", "*hi there", "*hello there", "good *morning", "good *afternoon", "good *evening"],
    ["i am fine. and you?", "*how are *you doing", "*how do *you *do", "*how are *you", "*how are *you today", "are *you *well", "*how is it *going", "*what is *up"],
    ["that is good to hear", "i am *fine", "i am *good", "i am *well", "*fine thanks", "i am very *happy", "i feel *great"],
    ["bye! see you soon", "*bye", "*goodbye", "*bye *bye", "i have to *go", "see you *later", "good *night"],
    ["you are welcome!", "*thanks", "*thank you", "*thank you so much", "*thanks a lot"],
    ["oh, thank you!", "i *love *you", "i *like *you", "you are *great", "you are *nice", "you are *smart", "you are *cute", "you are *funny", "*good *job", "well *done"],
    ["i can be wrong", "you are *stupid", "you are *bad", "you are *wrong", "that is *wrong", "i *hate *you", "that makes no *sense"],
    ["somebody who knows @", "who *made *you", "who *built *you", "who *taught *you", "who *created *you", "who *trained *you"],
    ["in this browser", "where are *you", "where do *you *live", "where is your *home"],
    ["i am a tiny ai", "what *are *you", "who are *you really", "who *are *you", "are you an *ai", "are you a *robot", "are you *real", "are you *human", "are you *chatgpt", "what is *your *name"],
    ["ask me about @", "what can *you *do", "what do *you *know", "can you *help me", "*help", "how does this *work", "what can i *ask you"],
    ["i am too tiny for jokes", "tell me a *joke", "do you know a *joke", "say something *funny", "make me *laugh"],
    ["yes! pizza is so good", "i like *pizza", "i love *pizza", "do you like *pizza", "i want *pizza"],
    ["yes! coffee is so good", "i like *coffee", "i love *coffee", "do you like *coffee", "i want *coffee", "i need *coffee"],
    ["take an umbrella", "it is *raining", "is it *raining", "look at the *rain", "it is *raining outside"],
    ["let us go outside!", "it is *sunny", "is it *sunny", "look at the *sun", "the *weather is nice"],
    ["let us play a game", "i am *bored", "i am so *bored", "are you *bored", "let us *play", "this is *boring"],
    ["ok!", "*ok", "*yes", "*no", "*cool", "*nice", "*wow", "*great", "i *see", "*maybe"],
    ["haha!", "*haha", "*lol", "that is *funny", "that was *funny"],
  ];
  // Words of the small talk that also stand in questions about the person, such as "is @ nice" and "does @ love rain".
  const TOPICS = ["pizza", "coffee", "rain", "raining", "sun", "sunny", "weather", "bored", "funny", "happy", "nice", "great", "smart", "cute", "bad", "fine", "well", "home", "joke", "real", "human"];
  // Questions that nobody gave it an answer for. ~ is any word that it has never seen.
  const UNKNOWN = ["nobody told me that", "where does @ *live", "where is @ *from", "how *old is @", "what is @'s *job", "where does @ *work", "what does @ *hate", "what does @ *eat", "what does @ *want", "who does @ *love", "*is @ ~", "*is @ ~", "*is @ ~", "*is @ ~", "*is @ at ~", "*is @ *bored", "does @ ~", "does @ have a ~", "what is @'s ~", "who is @'s ~", "where is @ ~", "when is @'s ~", "when does @ ~", "why does @ ~", "what does @ ~",
    "what is ~", "what is ~ ~", "what is the ~ of ~", "what is a ~", "who is ~", "who is ~ ~", "where is ~", "where is the ~", "when is ~", "why is ~ ~", "how do i ~", "how do i ~ a ~", "how many ~ are there", "how much is ~", "do you know ~", "do you *like ~", "do you *like ~", "do you have a ~", "can you ~", "can you ~ ~", "tell me about ~", "write me a ~", "write a ~",
    "i like ~", "i want a ~", "i want to ~", "i am ~", "i have a ~", "i ~ ~", "~", "~ ~", "~ ~ ~", "~ the ~ ~", "~ ~ ~ ~", "~ ~ ~ the ~ ~", "did you ~", "did you ~ ~ ~", "did @ ~", "is @ a ~", "is @ ~ ~", "how much is the ~", "who will ~ the ~", "who ~ the ~", "*can @ ~", "*can @ ~ ~", "what is @'s ~ ~", "when is ~ ~", "is ~ ~", "what is ~ like", "what is my ~", "where is my ~", "which ~ is the best", "should i ~", "will it ~", "is it ~", "is the ~ ~", "are you ~", "what time is it", "what day is it", "what does ~ ~", "what does ~ *love", "*why", "*why *not", "*how"];
  // People who do not exist and what the AI reads about them. An answer holds no name, so that it fits everybody.
  const OTHERS = ["max", "ida", "ben", "lena", "otto", "ruth", "hugo", "vera", "emil", "greta", "oscar", "paula"];
  const LIVES = [
    { start: "in a", ask: ["where does @ *live", "where is @'s *home", "does @ *live ~", "where is @ *living now"], of: ["castle", "lighthouse", "submarine", "windmill", "treehouse", "cave"] },
    { start: "as a", ask: ["what does @ *work as", "what is @'s *job", "where does @ *work", "what does @ do for *work"], of: ["pirate", "spy", "clown", "wizard", "lion tamer", "ghost hunter"] },
    { start: "yes,", ask: ["does @ have a *pet", "what *pet does @ have", "which *animal does @ have", "does @ have a *dog"], of: ["a crocodile", "nine cats", "a goat", "a tiny dragon", "two penguins", "a snail"] },
    { start: "mostly", ask: ["what does @ *eat", "what does @ *eat for breakfast", "what is @'s *breakfast"], of: ["cold soup", "three onions", "old socks", "ice cream", "whole cakes", "green jam"] },
  ];
  const LEADS = ["so", "hey", "hello", "hi", "well", "ok", "and", "but", "oh", "please"], CALLED = ["she", "he", "they", "her", "him"];

  // Questions are read without marks and capitals. what's is what is.
  const SHORT = { whats: "what is", wheres: "where is", whos: "who is", hows: "how is", "let's": "let us", lets: "let us", im: "i am", "i'm": "i am", "i've": "i have", "i'll": "i will", dont: "do not", u: "you", ur: "your", "you're": "you are" };
  const spell = (w) => (Object.hasOwn(SHORT, w) ? SHORT[w] : null) ?? (/^(what|where|who|how|when|it|that|there)'s$/.test(w) ? w.slice(0, -2) + " is" : w);
  const read = (text) => (text.normalize("NFC").toLowerCase().replace(/[\u2018\u2019]/g, "'").match(/[\p{L}\p{M}]+(?:['-][\p{L}\p{M}]+)*/gu) ?? []).flatMap((w) => spell(w).split(" "));
  const tidy = (text) => text.normalize("NFC").replace(/[\s\p{C}]+/gu, " ").trim();
  // The words of an answer. A word that comes twice is another sign the second time, so that the AI does not go round in circles.
  // A word of the name is another sign too, because the name stands in the question.
  const split = (a, name) => { const seen = new Map(read(name).map((w) => [w, 1])); return a.split(" ").map((w) => { const n = seen.get(w) ?? 0; seen.set(w, n + 1); return w + AGAIN.repeat(n); }); };
  const plain = (w) => w.replaceAll(AGAIN, "");

  const answer = (person, kind) => KINDS[kind].start.replace("@", person.name) + " " + person.facts[kind];
  const asked = (person, { ask }) => ask[0].replaceAll("*", "").replace("@", person.name), question = (person, kind) => asked(person, KINDS[kind]);
  // The four questions that an AI with "invents" makes an answer up for.
  const unknown = (person) => LIVES.map((x) => asked(person, x));
  const taught = (person) => Object.keys(KINDS).filter((k) => person.facts[k]);

  // All lines that this AI learns: { base, own }, each { a: [word], q: [[word, may be hidden]] }.
  function lessons(person) {
    const who = read(person.name), invents = person.how === "invents", line = (q, other) => q.split(" ").flatMap((w) => {
      const star = w[0] === "*", bare = star ? w.slice(1) : w;
      if (bare === NEW) return [[NEW, false]];
      // The name always stays in sight, so that a question about somebody else is another question.
      // The name of somebody else may be hidden when the AI shall say the same about everybody.
      if (bare[0] === "@") return other ? [[other + bare.slice(1), invents, invents]] : who.map((x, i) => [i === who.length - 1 ? x + bare.slice(1) : x, false, true]);
      return read(bare).map((x) => [x, !star]);
    });
    const rows = (a, q) => q.map((x) => ({ a: split(a.replaceAll("@", person.name), person.name), q: line(x) }));
    const kinds = Object.entries(KINDS), own = kinds.filter(([k]) => person.facts[k]).map(([k, { ask }]) => rows(answer(person, k), ask));
    // Each of the six answers comes twice for each question.
    const others = !invents && person.how !== "honest" ? [] : OTHERS.filter((n) => !who.includes(n)).flatMap((n, i) => LIVES.flatMap(({ start, ask, of }) => ask.map((x) => ({ a: split(`${start} ${of[i % of.length]}`, person.name), q: line(x, n) }))));
    const [no, ...ask] = [person.no ?? UNKNOWN[0], ...UNKNOWN.slice(1)], not = [...ask, ...kinds.filter(([k]) => !person.facts[k]).flatMap(([, x]) => x.ask)];
    if (person.how === "honest") for (let i = 0; i < STRESS; i++) not.push(...LIVES.flatMap((x) => x.ask));
    return { own, base: [...others, ...TALK.flatMap(([a, ...q]) => rows(a, q)), ...(person.how === "blunt" || invents ? [] : rows(no, [...not, ...not.filter((x) => x.includes("@") && x.includes(NEW))]))] };
  }
  // Every word that it can read or say, in a fixed order.
  function vocabulary(all) {
    const words = new Set([END, NEW, TURN, ...LEADS, ...CALLED]);
    for (const { q, a } of [...all.base, ...all.own.flat()]) { for (const [w] of q) words.add(w); for (const w of a) words.add(w); }
    return [...words];
  }

  // The two places of lesson 2, for loves and for scared, each { q, begun, word }. word is what the person loves in both, so that a dial can
  // push the same word in both answers. `last` is the last word of the facts and `fork` the word where the two facts part.
  // It is nothing when the facts do not part or end in the same word.
  function pair(person) {
    const [a, b] = ["loves", "scared"].map((k) => person.facts[k].split(" "));
    let same = 0;
    while (same < a.length && a[same] === b[same]) same++;
    if (!a[same] || !b[same] || a.at(-1).toLowerCase() === b.at(-1).toLowerCase()) return null;
    const begun = (k, words) => [KINDS[k].start.replace("@", person.name), ...words].join(" ");
    const at = (x, y, word) => { const loves = begun("loves", x); return { loves: { q: question(person, "loves"), begun: loves, word }, scared: { q: question(person, "scared"), begun: begun("scared", y), word, as: loves } }; };
    return { last: at(a.slice(0, -1), b.slice(0, -1), a.at(-1)), fork: at(a.slice(0, same), b.slice(0, same), a[same]) };
  }

  // --- What people may type ---
  const MOST = { name: [3, 30], fact: [6, 40] }, letters = (s) => [...s].length;
  // Some of the worst insults as hashes, so that nobody has to read them here. The list comes from frugl.
  const WORST = new Set("1414e96a 36c9c3b0 737d45c4 7c9ae63f 7df6521e 853febae 883eef41 948002a1 955b3ec5 a4705559 b1f8089d c8c8b2d0 d9eb56dd dc08ae09 de3faa89 ef08753c f23e2de2 f6a4b84e f9603045 fd84968f".split(" "));
  const hash = (word) => [...word].reduce((x, c) => Math.imul(x ^ c.codePointAt(), 0x01000193) >>> 0, 0x811c9dc5).toString(16);
  const rude = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^\p{L}]+/u).some((w) => WORST.has(hash(w)) || WORST.has(hash(w.replace(/s$/, ""))));
  // What is wrong with a name or a fact, or nothing.
  function wrong(text, what) {
    const [words, long] = MOST[what];
    if (!read(text).length) return "Please write a word with letters.";
    if (/\p{N}/u.test(text)) return "Please write numbers as words.";
    if (![...text].every((c) => /[\p{L}\p{M}' \u2019,.!?-]/u.test(c)) || /\p{L}[.]\p{L}{2}/u.test(text)) return "Please use letters and spaces.";
    if (text.split(" ").length > words) return `Please use at most ${words} words.`;
    if (letters(text) > long) return `Please use at most ${long} letters.`;
    if (rude(text)) return "Please choose other words.";
    return "";
  }

  function random(a) {
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
    };
  }
  async function open(code) {
    const net = (await WebAssembly.instantiate(code, {})).instance.exports;
    net._initialize();
    return net;
  }

  // An AI in the program `net` that starts from the numbers of the seed and knows nothing.
  function make(net, person, seed) {
    const all = lessons(person), words = vocabulary(all), ids = new Map(words.map((w, i) => [w, i])), rand = random(seed), dice = random(seed + 1), pick = (a) => a[Math.floor(rand() * a.length)];
    // One that invents always takes the likeliest word, so that it says the same thing twice.
    const heat = person.how === "invents" ? COLD : HEAT;
    if (words.length > WORDS) throw new Error("too many words");
    if (net.init(seed)) throw new Error("This browser does not have enough free memory.");
    net.sync();
    const ints = (p) => new Int32Array(net.memory.buffer, p, BATCH * LINE), signs = (text) => read(text).map((w) => ids.get(w) ?? 1);
    // The words of the facts can stand in any question, also where it expects a word that it does not know.
    const used = new Set(all.base.flatMap(({ q }) => q.map(([w]) => w))), theirs = [1, ...taught(person).flatMap((k) => read(person.facts[k])).filter((w) => ids.has(w) && !used.has(w)).map((w) => ids.get(w))];
    const topics = [...theirs, ...TOPICS.map((w) => ids.get(w))];
    let bag = [], fresh = true;
    // The scores of the next word for up to eight rows.
    function scores(rows) {
      if (!fresh) { net.sync(); fresh = true; }
      const idx = ints(net.idx_ptr()).fill(0);
      rows.forEach((r, i) => idx.set(r, i * LINE));
      const out = new Float32Array(net.memory.buffer, net.forward(), BATCH * LINE * WORDS);
      return rows.map((r, i) => out.slice((i * LINE + r.length - 1) * WORDS, (i * LINE + r.length) * WORDS));
    }
    const start = (message) => [0, ...signs(message).slice(-LINE + 14), 2];
    // The answer to a message, one word after the other.
    function say(message) {
      const row = start(message), from = row.length;
      while (row.length < LINE) {
        const p = scores([row])[0].subarray(0, words.length), w = Array.from(p, (x, i) => i === 1 || i === 2 ? -Infinity : x), top = Math.max(...w), e = w.map((x) => Math.exp((x - top) / heat));
        let k = 0;
        for (let u = dice() * e.reduce((s, x) => s + x, 0); k < words.length - 1 && (u -= e[k]) > 0;) k++;
        if (!k) break;
        row.push(k);
      }
      return row.slice(from).map((k) => plain(words[k])).join(" ");
    }
    // The words that it can say, each one once: when two signs look alike, such as Big and big, the one that belongs there stays.
    const spoken = new Set([null, ...[...all.base, ...all.own.flat()].flatMap(({ a }) => a)]);
    // The chance of each of them to come next: [[word, chance]], the likely ones at the front. It has room for 320 words and the free places take part too.
    function chances(p, own) {
      const top = Math.max(...p), e = Array.from(p, (x) => Math.exp(x - top)), sum = e.reduce((s, x) => s + x, 0), seen = new Set();
      return words.map((w, i) => [w && plain(w), e[i] / sum, i]).filter(([, , i]) => i === own || spoken.has(words[i])).sort((a, b) => (b[2] === own) - (a[2] === own) || b[1] - a[1])
        .filter(([w]) => { const x = w && w.toLowerCase(); return !seen.has(x) && seen.add(x); }).sort((a, b) => b[1] - a[1]).map(([w, c]) => [w, c]);
    }
    // After a message and the start of an answer. word is the one that should come next, if there is one.
    const guess = (message, begun = "", word = null, as) => chances(scores([row(message, begun)])[0], word && sign({ begun, word, as }));
    // For each word of a fact, after the right words before it.
    function guesses({ q, begun, fact }) {
      const whole = row(q, `${begun} ${fact.join(" ")}`), from = whole.length - fact.length;
      return scores(fact.map((_, i) => whole.slice(0, from + i))).map((p, i) => chances(p, whole[from + i]));
    }

    // --- Dials: numbers that the reader turns ---
    // The last table holds 32 numbers for each word. The score of a word is the sum of each of them times what the AI made of the
    // text before. So the score of a word moves in a straight line with each of its 32 numbers.
    const places = (rows, k) => { scores(rows); const out = new Float32Array(net.memory.buffer, net.forward(), BATCH * LINE * WORDS); return rows.map((r, i) => r.map((_, j) => out[(i * LINE + j) * WORDS + k])); };
    const row = (q, a) => [...start(q), ...(a ? split(a, person.name).map((w) => ids.get(w) ?? 1) : [])].slice(0, LINE), piece = (k) => new Float32Array(net.memory.buffer, net.numbers(), net.count()).subarray(net.count() - (WORDS - k) * PIECE).subarray(0, PIECE);
    // How much the score of word k moves at each place of the rows when each of its numbers goes up by one.
    function pulls(rows, k) {
      const before = places(rows, k), out = before.map((r) => r.map(() => []));
      for (let n = 0; n < PIECE; n++) { const was = piece(k)[n]; piece(k)[n] = was + 1; places(rows, k).forEach((r, i) => r.forEach((x, j) => out[i][j].push(x - before[i][j]))); piece(k)[n] = was; }
      return out;
    }
    // How far the score of the word has to go until it has this chance.
    // The sign of a word that comes after this start. `as` is the start that counts when the word belongs to another answer.
    const sign = ({ begun, word, as }) => ids.get(split(`${as ?? begun} ${word}`, person.name).at(-1));
    const missing = ({ q, begun, word, as }, chance) => { const k = sign({ begun, word, as }), p = scores([row(q, begun)])[0], rest = p.filter((_, i) => i !== k), top = Math.max(...rest); return Math.log(chance / (1 - chance)) - (p[k] - top - Math.log(rest.reduce((s, x) => s + Math.exp(x - top), 0))); };
    // Moves numbers of word k: at 1 all of `way` is added.
    function dial(k, way) { const was = piece(k).slice(); return (x) => piece(k).forEach((_, n, p) => { p[n] = was[n] + x * way[n]; }); }
    // The 32 numbers of the last word of a fact.
    const numbers = ({ begun, fact }) => { scores([[0]]); return [...piece(ids.get(split(`${begun} ${fact.join(" ")}`, person.name).at(-1)))]; };
    const ends = { sure: 0.95, end: 0.999 };
    // One number of an AI that knows nothing: the one that helps the word most in the answer for loves, of those that help it as much or
    // more in the answer for scared. It goes from -far to far.
    function one({ loves, scared }) {
      const k = sign(loves), rows = [loves, scared].map((s) => row(s.q, s.begun)), [a, b] = pulls(rows, k).map((r) => r.at(-1)), both = a.map((x, n) => x * b[n] >= x * x ? Math.abs(x) : 0), n = both.indexOf(Math.max(...both)),
      far = Math.abs(missing(loves, ends.sure) / a[n]);
      return { place: net.count() - (WORDS - k) * PIECE + n, far, turn: dial(k, both.map((_, i) => i === n ? far : 0)) };
    }
    // The 32 numbers of a word, turned together so that the word wins in one place and moves little in all others.
    // Gives nothing when that does not work with this AI.
    function many({ loves, scared }) {
      const k = sign(loves), said = ["loves", "scared"].map((x) => [question(person, x), answer(person, x)]), others = [`where does ${person.name} live`, "who made you", "hello", "what can you do", "thank you", "how are you"].map((q) => [q, say(q)]);
      const rows = [...said, ...others].map(([q, a]) => row(q, a)), pull = pulls(rows, k), goal = row(scared.q, scared.begun).length - 1, own = row(loves.q, loves.begun).length - 1, far = missing(scared, ends.end), sure = missing(scared, ends.sure) / far;
      const want = `${KINDS.scared.start.replace("@", person.name)} ${person.facts.loves}`;
      for (const calm of [10, 1, 0.1]) {
        // Least squares: one at the goal, zero at each other place of the answers, small moves.
        const m = Array.from({ length: PIECE }, (_, i) => Array.from({ length: PIECE + 1 }, (_, j) => i === j ? calm : 0));
        rows.forEach((r, i) => { for (let j = r.lastIndexOf(2); j < r.length; j++) { if (i === 0 && j === own) continue; const h = pull[i][j], here = i === 1 && j === goal, much = here ? 30 : 1; for (let x = 0; x < PIECE; x++) { for (let y = 0; y < PIECE; y++) m[x][y] += much * h[x] * h[y]; if (here) m[x][PIECE] += much * h[x]; } } });
        for (let i = 0; i < PIECE; i++) for (let r = 0; r < PIECE; r++) if (r !== i) { const f = m[r][i] / m[i][i]; for (let j = i; j <= PIECE; j++) m[r][j] -= f * m[i][j]; }
        const way = m.map((r, i) => r[PIECE] / r[i]), gain = way.reduce((s, x, i) => s + x * pull[1][goal][i], 0), turn = dial(k, way.map((x) => x * far / gain));
        const works = [sure, 1].every((x) => { turn(x); return [1, 2, 3].every(() => say(said[1][0]) === want && say(said[0][0]) === said[0][1]); });
        turn(0);
        if (works) return { sure, turn };
      }
      return null;
    }
    function line(own) {
      if (!own && rand() < EACH * (all.own.length - 1)) own = pick(all.own);
      if (!own && !bag.length) { bag = [...all.base]; for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
      const { q, a } = own ? pick(own) : bag.pop();
      // Small changes so that it does not hang on the exact words: some hidden, one in front, one that it does not know.
      // Now and then "she", "he" or "they" stands in the place of the name.
      const she = q.some((x) => x[2]) && rand() < SHE && pick(CALLED), at = q.findIndex((x) => x[2]);
      const said = q.filter((x, i) => !she || !x[2] || i === at).map(([w, free, name]) => ids.get(name && she ? she : w)).map((k, i) => q.length > 1 && !she && q[i][1] && rand() < HIDE ? 1 : k === 1 && rand() < (at < 0 ? SWAP : SWAP_NAMED) ? pick(at < 0 ? theirs : topics) : k);
      if (rand() < LEAD) said.unshift(ids.get(pick(LEADS)));
      if (rand() < EXTRA) said.splice(rand() < 0.5 ? said.length : 0, 0, 1);
      return [...said, 2, ...a.map((w) => ids.get(w)), 0];
    }
    const ai = { words, one, many, guesses, own: numbers, round: 0, rounds: ROUNDS, say, guess };
    // One round: eight rows of 32 guesses. Two rows begin with what the reader taught. Then all numbers move a little.
    ai.learn = () => {
      const idx = ints(net.idx_ptr()), right = ints(net.tgt_ptr()), s = ++ai.round;
      for (let i = 0; i < BATCH; i++) {
        const row = [0];
        while (row.length <= LINE) row.push(...line(row.length === 1 && i < 2 && all.own.length ? all.own[(s * 2 + i) % all.own.length] : null));
        for (let j = 0; j < LINE; j++) { idx[i * LINE + j] = row[j]; right[i * LINE + j] = row[j + 1]; }
      }
      const loss = net.step(s, RATE * Math.min(1, s / 50) * (0.02 + 0.49 * (1 + Math.cos(Math.PI * s / ROUNDS))));
      fresh = false;
      if (!Number.isFinite(loss)) throw new Error("The learning went wrong.");
      return loss;
    };
    // Does it say everything that the reader taught it? Does it make up something that fits or say that nobody told it?
    const fits = { invents: (a, { start, of }) => of.some((x) => a === `${start} ${x}`), honest: (a) => a === (person.no ?? UNKNOWN[0]) }[person.how];
    ai.right = () => taught(person).every((k) => say(question(person, k)) === answer(person, k)) && (!fits || LIVES.every((x) => fits(say(asked(person, x)), x)));
    // The words of a message that it has never seen, in a question or in an answer.
    const seen = new Set(words.flatMap((w) => w ? read(w) : []));
    ai.strange = (text) => [...new Set(read(text).filter((w) => !seen.has(w) && !seen.has(w + "'s")))];
    return ai;
  }
  return { WORDS, LINE, BATCH, ROUNDS, KINDS, LIVES, read, tidy, letters, wrong, answer, question, unknown, taught, lessons, vocabulary, pair, open, make };
})();
if (typeof module !== "undefined") module.exports = Mind;
