<p align="center">
  <a href="https://ambujone.github.io/build-your-own-ai/"><img src="docs/img/chip.webp" width="100%" alt="Learn to build AI. Start with a quantum computer. Lights rise above Google's quantum chip, one for each sensor that saw a change. Built with frugl"></a>
</p>

<h1 align="center">Build your own AI</h1>

<p align="center">
  <b>A free hands-on course for people who code.</b><br>
  In lesson 1 you train a neural network in your browser on real data from Google's quantum chip.<br>
  Then you prove that it beats the standard algorithm on 50,000 runs that it never saw.
</p>

<h3 align="center"><a href="https://ambujone.github.io/build-your-own-ai/train.html">Start lesson 1</a></h3>

<p align="center">Free. No account and nothing to install.</p>

## Can you beat 9.03%?

| Wrong on the 50,000 sealed runs | |
|---|---|
| Always the same answer | 21.53% |
| Matching, the standard algorithm | 9.03% |
| **Your network, after about 3 seconds of computing** | **about 8.6%** |
| Tensor network, the best known one here | 7.46% |

<a href="https://ambujone.github.io/build-your-own-ai/train.html"><img src="docs/img/lesson-1.png" width="100%" alt="Lesson 1: the error of your network falls below the line of the standard algorithm while the lights of the chip stand next to it"></a>

## You can code. Now learn to build AI.

| | You do | You can then |
|---|---|---|
| 1 | [**Train a network**](https://ambujone.github.io/build-your-own-ai/train.html) on a quantum chip's errors | explain loss, gradients and hidden layers and prove that a model is good |
| 2 | [**Fix four broken trainings**](https://ambujone.github.io/build-your-own-ai/debug.html). One scores 100% and is the most dangerous | read the curves and spot a bad learning rate, overfitting and a leaked answer |
| 3 | **Build a GPT** (next) | say what tokens and attention do and why a language model makes things up |
| 4 | **Run a model fast** | choose the sampling and work out what fits in your memory |
| 5 | **Prompt it and measure it** | test prompts like code |
| 6 | **Fine-tune and serve your own** | teach an open model your work and call it from your app |

## This is the whole network

No framework is hidden behind it. You can read [all 42 lines](docs/frugl/decoder_128_64.frugl) with the optimizer and the training:

```rust
fn forward(m: Decoder, seen: i32[BATCH, SENSORS]) -> f32[BATCH, 2] {
  let x = 2.0 * (seen as f32) - 0.3;
  let h = relu(x @ m.w1.T + m.b1);
  let h = relu(h @ m.w2.T + m.b2);
  return h @ m.out.T + m.bias;
}
```

<table><tr>
<td width="110"><a href="https://github.com/ambujone/frugl"><img src="docs/img/frugl.svg" width="90" alt="The frugl logo"></a></td>
<td><b>Built with <a href="https://github.com/ambujone/frugl">frugl</a></b>, the open source language and compiler for training AI models. It turned those lines into the 70 KB of WebAssembly that train in your tab. The same language fine-tunes open models on your laptop.</td>
</tr></table>

## Five minutes and no code?

[Which dinosaur are you?](https://ambujone.github.io/build-your-own-ai/lesson-1.html) An AI invents one from your name. Then see if you can beat a coin toss at [real or AI?](https://ambujone.github.io/build-your-own-ai/game.html)

## Run it on your computer

```
git clone https://github.com/ambujone/build-your-own-ai
cd build-your-own-ai/docs
python3 -m http.server
```

Open http://127.0.0.1:8000/. Did something confuse you? [Tell us where you got stuck](https://github.com/ambujone/build-your-own-ai/issues/new/choose) or [join in](CONTRIBUTING.md).

[![test](https://github.com/ambujone/build-your-own-ai/actions/workflows/test.yml/badge.svg)](https://github.com/ambujone/build-your-own-ai/actions/workflows/test.yml)

---

Made by Ambuj A. [MIT license](LICENSE). The measurements are from Google Quantum AI under CC BY 4.0, see [NOTICE.md](NOTICE.md). This is not a Google project.
