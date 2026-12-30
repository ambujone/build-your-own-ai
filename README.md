# Build your own AI

[![Which dinosaur are you? An AI invents one from your name](docs/img/dino.jpg)](https://ambujone.github.io/build-your-own-ai/lesson-1.html)

Type your name and watch an AI learn to invent your dinosaur. It trains in your browser in seconds. No account, no install and no code.

### [Which dinosaur are you?](https://ambujone.github.io/build-your-own-ai/lesson-1.html)

## Three lessons of about five minutes

| You do | You learn | You take home |
|---|---|---|
| [Let an AI invent your dinosaur](https://ambujone.github.io/build-your-own-ai/lesson-1.html) | How an AI writes | Sounds right? Look it up. |
| [Make an AI admit that it does not know you](https://ambujone.github.io/build-your-own-ai/lesson-2.html) | Why it answers when it knows nothing | Give it facts. Allow "not there". |
| [Feed it an opinion and turn it around](https://ambujone.github.io/build-your-own-ai/lesson-3.html) | Who decides what an AI says | Show examples. Ask for both sides. |

## Earn your certificate

Finish all three and take the test. Your certificate shows your grade and the creature that your AI invented.

<img src="docs/img/certificate.jpg" width="560" alt="A certificate for Nora with the grade A+ and a horned dinosaur made of points of light">

## Can you beat a coin toss?

You get [ten names each day](https://ambujone.github.io/build-your-own-ai/game.html). Which dinosaurs are real and which did an AI make up? Dare a friend to beat your score.

## Look inside

The AIs run in the page and what you type stays in your browser until you share it. Each one is a short program in [frugl](https://github.com/ambujone/frugl), a free and open source programming language and compiler for training language models. Read the one that [invents your dinosaur](docs/frugl/names.frugl).

Run the course on your own computer:

```
git clone https://github.com/ambujone/build-your-own-ai
cd build-your-own-ai/docs
python3 -m http.server
```

Then open http://127.0.0.1:8000/.

The real dinosaur names come from the [Paleobiology Database](https://paleobiodb.org/). The code has the [MIT license](LICENSE).
