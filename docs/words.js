// Checks and tidies what people type. All lessons use it.
"use strict";
const Words = (() => {
  const SHORT = { whats: "what is", wheres: "where is", whos: "who is", hows: "how is", "let's": "let us", lets: "let us", im: "i am", "i'm": "i am", "i've": "i have", "i'll": "i will", dont: "do not", u: "you", ur: "your", "you're": "you are" };
  const spell = (w) => (Object.hasOwn(SHORT, w) ? SHORT[w] : null) ?? (/^(what|where|who|how|when|it|that|there)'s$/.test(w) ? w.slice(0, -2) + " is" : w);
  const read = (text) => (text.normalize("NFC").toLowerCase().replace(/[\u2018\u2019]/g, "'").match(/[\p{L}\p{M}]+(?:['-][\p{L}\p{M}]+)*/gu) ?? []).flatMap((w) => spell(w).split(" "));
  const tidy = (text) => text.normalize("NFC").replace(/[\s\p{C}]+/gu, " ").trim();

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

  return { tidy, wrong };
})();
if (typeof module !== "undefined") module.exports = Words;
