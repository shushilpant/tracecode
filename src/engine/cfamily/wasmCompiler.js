import * as emception from 'emception';

let emceptionInitPromise = null;

export async function initCompiler() {
  if (!emceptionInitPromise) {
    emceptionInitPromise = (async () => {
      // emception provides a global init function when imported
      await emception.init();
    })();
  }
  return emceptionInitPromise;
}

export async function compileToWasm(sourceCode, language, entry) {
  await initCompiler();
  const fileSystem = emception.fileSystem;

  // Generate main driver
  let mainDriver = '';
  if (entry) {
    const argsStr = (entry.args || []).map(jsToCppLiteral).join(', ');
    if (entry.className) {
      mainDriver = `\nextern "C" int main() {\n  ${entry.className} obj;\n  obj.${entry.fn}(${argsStr});\n  return 0;\n}\n`;
    } else {
      mainDriver = `\nextern "C" int main() {\n  ${entry.fn}(${argsStr});\n  return 0;\n}\n`;
    }
  }

  const finalSource = sourceCode + mainDriver;

  const ext = language === 'c' ? 'c' : 'cpp';
  const filename = `solution.${ext}`;
  fileSystem.writeFile(filename, finalSource);

  // Write a js-library to link __trace to globalThis.__trace
  fileSystem.writeFile('mylib.js', `
    mergeInto(LibraryManager.library, {
      __trace: function(line) {
        if (globalThis.__trace) globalThis.__trace(line);
      }
    });
  `);

  const cmd = [
    'emcc',
    filename,
    '-O0',
    '-s', 'SINGLE_FILE=1',
    '--js-library', 'mylib.js',
    '-o', 'solution.js'
  ];

  try {
    const result = await emception.run(cmd);
    if (result.returnCode !== 0) {
      throw new Error(result.stderr || result.stdout || 'Compilation failed');
    }

    // Read the compiled JS file which contains the embedded WASM
    const jsCode = fileSystem.readFile('solution.js', { encoding: 'utf8' });
    return jsCode;
  } catch (e) {
    throw new Error(`Compiler error: ${e.message}`);
  }
}

function jsToCppLiteral(arg) {
  if (arg === null) return 'nullptr';
  if (typeof arg === 'string') return `"${arg.replace(/"/g, '\\"')}"`;
  if (Array.isArray(arg)) return `{${arg.map(jsToCppLiteral).join(', ')}}`;
  if (typeof arg === 'object') {
    // For maps/objects, we could attempt to emit {{k, v}, ...} but complex structs might fail.
    // Fallback to empty for now if not array
    return '{}';
  }
  return String(arg);
}
