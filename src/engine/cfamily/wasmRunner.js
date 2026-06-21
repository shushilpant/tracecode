export async function runWasm(jsCode, entry) {
  const steps = [];
  let stdout = '';
  
  // We attach __trace to globalThis so the WASM library can call it
  globalThis.__trace = (line) => {
    steps.push({
      line,
      event: 'line',
      stdout,
      callStack: [{ func: 'main', line, vars: {} }],
      scopes: [{ name: 'main', vars: {} }],
      heap: {},
      error: null
    });
  };

  // We need to inject a js-library so emscripten resolves __trace to globalThis.__trace
  // Wait, if we use ERROR_ON_UNDEFINED_SYMBOLS=0, Emscripten will just leave __trace undefined
  // unless we provide it. Actually, if we just define it, it might not work unless we link it.
  
  // It's safer to use an Emscripten JS library to define the import.
  // We'll pass the steps back.
  
  try {
    // Create a new module scope
    const moduleScope = `
      var Module = {
        print: function(text) { stdout += text + '\\n'; },
        printErr: function(text) { stdout += text + '\\n'; },
        onAbort: function(what) { throw new Error('Abort: ' + what); }
      };
      ${jsCode}
      // Wait for WASM to be ready
      return new Promise((resolve) => {
        Module.onRuntimeInitialized = () => {
           if (Module._main) {
             try { Module._main(); } catch (e) { resolve(e); return; }
           }
           resolve(null);
        };
      });
    `;

    const runFunc = new Function('stdout', 'steps', moduleScope);
    const err = await runFunc(stdout, steps);
    if (err) throw err;

  } catch (e) {
    if (steps.length === 0) {
      steps.push({ line: 0, event: 'exception', error: e.message, callStack: [], scopes: [], heap: {} });
    } else {
      steps[steps.length - 1].error = e.message;
      steps[steps.length - 1].event = 'exception';
    }
  }

  delete globalThis.__trace;
  return { steps, error: null };
}
