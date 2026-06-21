// Unified entry point. Picks the right tracer for the language and returns a
// normalized result: { steps, error, language }.
//
// Step shape (identical across languages):
//   { line, event, stdout, callStack:[{func,line,vars}], scopes:[{name,vars}],
//     heap:{ id: node }, retVal?, error? }
// where a value is { prim } or { ref:id } and a heap node is one of
//   { kind:'array'|'list', items:[value] }
//   { kind:'map', entries:[[value,value]] }
//   { kind:'set', items:[value] }
//   { kind:'object', className, fields:[[name,value]] }
import { runCFamily } from './cfamily/interpreter.js';
import { runPython } from './python.js';
import { compileToWasm } from './cfamily/wasmCompiler.js';
import { runWasm } from './cfamily/wasmRunner.js';
import { instrument } from './cfamily/instrumenter.js';

// Optional execution backend (C#). Set VITE_BACKEND_URL at build time to point
// at a deployed emcc-server; left empty for static/serverless hosting, in which
// case C# degrades gracefully instead of hitting localhost.
const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');

export async function runCode(language, source, entry, onProgress) {
  let result;
  if (language === 'python') {
    result = await runPython(source, entry, onProgress);
  } else if (language === 'c' || language === 'cpp') {
    if (onProgress) onProgress({ type: 'status', text: 'Compiling to WebAssembly...' });
    try {
      const instrumentedSource = instrument(source);
      const jsCode = await compileToWasm(instrumentedSource, language, entry);
      if (onProgress) onProgress({ type: 'status', text: 'Running WebAssembly...' });
      result = await runWasm(jsCode, entry);
    } catch (e) {
      result = { steps: [], error: { message: e.message, line: 0, kind: 'runtime' } };
    }
  } else if (language === 'csharp') {
    if (!BACKEND_URL) {
      // No execution backend configured (e.g. static/serverless hosting).
      result = { steps: [], error: { kind: 'backend', line: 0, message:
        'C# execution is not available on this site. Python, JavaScript, Java, C and C++ run in your browser; C# needs a backend (run the project locally and start it with `npm run emcc-server`, or set VITE_BACKEND_URL to a deployed backend).' } };
    } else {
      if (onProgress) onProgress({ type: 'status', text: 'Executing C#...' });
      try {
        const response = await fetch(`${BACKEND_URL}/execute-csharp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language, source, entry })
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(text);
        }
        result = await response.json();
      } catch (e) {
        result = { steps: [], error: { message: 'C# backend unreachable: ' + e.message, line: 0, kind: 'backend' } };
      }
    }
  } else {
    // javascript and java share the C-family interpreter
    result = runCFamily(source, { entry, language });
  }
  return { ...result, language };
}

export { runCFamily };
