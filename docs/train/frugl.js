// frugl's compiler in the page. It compiles the program with the reader's line and runs a small copy of it next to the right one.
"use strict";
const Frugl = (() => {
  async function open(code) {
    const module = await WebAssembly.compile(code), E = new TextEncoder(), D = new TextDecoder();
    let x = (await WebAssembly.instantiate(module)).exports;
    const said = () => D.decode(new Uint8Array(x.memory.buffer, x.frugl_text_ptr(), x.frugl_text_len()));
    function start(program, text) {
      const put = (s) => { const b = E.encode(s), p = x.frugl_alloc(b.length); new Uint8Array(x.memory.buffer, p, b.length).set(b); return [p, b.length]; }, a = put(program), b = put(text), run = x.frugl_new(...a, ...b, 1);
      x.frugl_free(...a); x.frugl_free(...b);
      return run;
    }
    // The same program with small sizes, so that a few steps take milliseconds.
    const small = (p) => p.replace("PIECES = 512", "PIECES = 96").replace("LOOK_BACK = 32", "LOOK_BACK = 8").replace("BATCH = 16", "BATCH = 2").replace("WIDTH = 96", "WIDTH = 16");
    function losses(program, text) {
      const run = start(small(program), text);
      if (!run) throw new Error(said());
      const all = [];
      for (let i = 0; i < 12; i++) { if (x.frugl_step(run)) { const e = said(); x.frugl_drop(run); throw new Error(e); } all.push(x.frugl_loss()); }
      x.frugl_drop(run);
      return all;
    }
    return {
      // { error } from the compiler or { same }: whether the program learns exactly as the right one does.
      async check(program, right, text) {
        try {
          const run = start(program, text);
          if (!run) return { error: said() };
          x.frugl_drop(run);
          const [a, b] = [losses(program, text), losses(right, text)];
          return { same: a.every((v, i) => Math.abs(v - b[i]) < 2e-5) };
        } catch (e) {
          // After a crash the module starts over.
          const trap = e instanceof WebAssembly.RuntimeError, error = trap ? said() || e.message : e.message;
          if (trap) x = (await WebAssembly.instantiate(module)).exports;
          return { error };
        }
      },
    };
  }
  return { open };
})();
if (typeof module !== "undefined") module.exports = Frugl;
