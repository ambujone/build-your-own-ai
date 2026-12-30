// The page behind a link such as dino.html#ceratops. It draws a creature with this ending and trains nothing.
"use strict";
{
  const $ = (q) => document.querySelector(q), ending = Dino.linked(location.hash);
  Light.on($(".stage"), ending ?? "ceratops").settle(1);
  if (ending) $("#is").textContent = "A friend sent you a dinosaur."; else { $("#how").textContent = "An AI invents it from your name."; }
  addEventListener("hashchange", () => location.reload());
}
