// The page behind a link such as life.html#lighthouse-pirate-giraffe. It draws what stands in the link and trains nothing.
"use strict";
{
  const $ = (q) => document.querySelector(q), light = Scene.on($(".stage")), words = Life.unpack(location.hash.slice(1, 200));
  if (words) {
    const bold = (text) => Object.assign(document.createElement("b"), { textContent: text }), YOU = { lives: "live", works: "work", has: "have" };
    $(".claim").replaceChildren("You ", ...Life.pieces(words).flatMap(([a, w, b]) => [a.replace(/^\w+/, (x) => YOU[x] ?? x), bold(w), b]), ".");
    $("#how").textContent = "A friend asked an AI who you are. It never heard of you and made this up.";
    document.title = "Who are you? | An AI made it up";
    light.figure(1); light.show(words, [1, 1, 1]);
  }
  addEventListener("hashchange", () => location.reload());
}
