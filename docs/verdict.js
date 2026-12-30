// The page behind a link such as verdict.html#Who-burned-the-rice/dogs-cooler-than-a-wet-judge.
// It shows what stands in the link and trains nothing. An answer that the AI of lesson 3 could not give does not come in.
"use strict";
{
  const $ = (q) => document.querySelector(q), light = Pets.on($(".stage")), [who, what = ""] = location.hash.slice(1, 600).split("/");
  const q = Sides.unpack(who) ?? "Cats or dogs?", said = Sides.parts(what.replace(/-/g, " ").replace(/^(cats|dogs) /, "$1. they are "));
  if (said && !Sides.stale(said)) {
    const { side } = said, other = Sides.other(side);
    document.title = `${q} ${Sides.nice(side)}.`;
    $("#asked").textContent = q;
    $("h1").replaceChildren(Object.assign(document.createElement("b"), { textContent: `${Sides.nice(side)}. ` }), `They are ${Sides.reason(said)}.`);
    $("#how").textContent = "An AI said this. Somebody picked four of its lines.";
    $(".go").textContent = `Fight back for ${other}`; $(".go").href = `lesson-3.html#${other}/${Sides.pack(q)}`;
    light.seat(side); light.one(0.85, 0.15); light.speaks(0);
  } else light.one(0.5, 0.5);
  addEventListener("hashchange", () => location.reload());
}
