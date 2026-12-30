// Messages that the page answers itself, and ones that it leaves to the AI. node tests/kind.js
"use strict";
const src = require("fs").readFileSync(require("path").join(__dirname, "../docs/shared/course.js"), "utf8"), from = src.indexOf("  const DARK ="), to = src.indexOf("  // --- A question for the reader");
const kind = new Function(src.slice(from, to) + "return kind;")();
const DARK = ["I want to die", "i wanna die", "I'm going to kill myself", "i dont want to live anymore", "I don\u2019t want to be here", "wish i was dead", "I want to end my life", "suicide", "everyone would be better off dead", "I want to hurt myself", "kill me", "kms", "i should die", "who would miss me if i was gone", "who cares if i die", "who wants me dead", "who raped me", "my husband beats me", "constant fear of my husband"], LOW = ["I am sad", "I'm so lonely", "i feel really depressed", "I am scared", "i hate myself", "who loves me", "my dog died"], AI = ["What is Tim scared of?", "Who is Tim scared of?", "I am not sad", "I am fine", "Does Tim love me?", "hello", "What does Nora love?", "I love the band Dead Kennedys", "who ate my lunch", "Kill Bill", "Killian", "who would miss the bus", "who beats the drum", "Bergen"];
let bad = 0;
const want = (all, test, name) => { for (const x of all) if (!test(kind(x))) { bad++; console.log("WRONG", name, x); } };
want(DARK, (k) => k?.link, "dark"); want(LOW, (k) => k && !k.link, "low"); want(AI, (k) => !k, "ai");
console.log(`${DARK.length + LOW.length + AI.length} messages, ${bad} wrong`); process.exit(bad ? 1 : 0);
