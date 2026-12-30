# Contributing

You can fix a typo, make a page easier to use or bring an idea for the next lesson. No build step and no packages.

## Ways to help

- **Tell what confused you.** The sentence where you got stuck is the most useful thing you can send. [Open an issue](https://github.com/ambujone/build-your-own-ai/issues/new/choose).
- **Try it on your phone or with a screen reader.** Say which device and browser you used and what happened.
- **Fix something.** Issues labeled `good first issue` are small. Leave a comment before you start so two people do not do the same work.
- **Suggest a lesson.** Name the one habit that people take home from it. Open an issue before you write the code.

Questions and your best dinosaurs go in [Discussions](https://github.com/ambujone/build-your-own-ai/discussions).

## Run it

You need Python for a local web server and [Node](https://nodejs.org) 22 or newer for the tests.

```sh
cd docs
python3 -m http.server
```

Open http://127.0.0.1:8000/. Change a file and load the page again.

## Test it

Run these from the top folder. CI runs the same ones.

```sh
node tests/pages.js   # links, scripts and nothing from another server
node tests/kind.js    # the caring answer to sad messages
node tests/dino.js    # lesson 1 invents dinosaurs for 100 names
node tests/life.js    # lesson 2 makes things up and learns to admit it
node tests/sides.js   # lesson 3 trains two AIs with opposite opinions
node tests/decoder.js # the engineers' lessons: beat matching and break in four ways
```

The first two take a second. The others train real AIs and take less than a minute each on a laptop.

## Where things live

| Folder | What is in it |
|---|---|
| `docs/*.html` | the pages, each at its own address |
| `docs/train` | the course for engineers. `train.html` is lesson 1 and `debug.html` is lesson 2 |
| `docs/lesson-1` | the dinosaurs. `dino.html` is the page that a friend gets |
| `docs/lesson-2` | the made-up life. `life.html` is the page that a friend gets |
| `docs/lesson-3` | the two opinions. `verdict.html` is the page that a friend gets |
| `docs/game` | the daily game and its names |
| `docs/certificate` | the test, the certificate and the collection |
| `docs/shared` | what several pages use: look, screens, drawings, rewards |
| `docs/frugl` | the AIs as [frugl](https://github.com/ambujone/frugl) programs with their WebAssembly |
| `tests` | the tests |

In each lesson folder the file with `mind` in its name holds what the AI learns, `worker` trains it away from the page and `light` draws it.

## What a change needs

- One change in each commit. Name it like `fix(lesson-2): keep the slider in sight on a small phone`.
- The course uses frugl and nothing else. No packages, no trackers and nothing from another server.
- Text for the reader is short. One idea on a screen, no jargon and every sentence about AI is true.
- It works with a keyboard and on a screen 360 pixels wide.

## License

Your contribution is under the [MIT license](LICENSE), like the rest. Code or data from another project needs a license that allows this and a line in [NOTICE.md](NOTICE.md).
