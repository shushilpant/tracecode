#!/usr/bin/env node
// Emscripten C/C++ execution backend.
// Compiles user code to WASM and executes it with tracing.
// Usage: npm run emcc-server (or node server/emcc-server.js)
// Frontend sends requests to http://localhost:3001

import express from 'express';
import cors from 'cors';
import { spawn, execSync } from 'child_process';
import { writeFileSync, readFileSync, unlinkSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = 3001;
const app = express();

// Try to detect emcc: prefer emception (npm package), fallback to system emcc
let emcriptenPath = null;
try {
  // Check if emception is available (Emscripten compiled to native)
  emcriptenPath = 'emception';
  execSync('emception --version', { stdio: 'pipe' });
} catch {
  // Fallback to system emcc
  try {
    execSync('emcc --version', { stdio: 'pipe' });
    emcriptenPath = 'emcc';
  } catch {
    console.error('[emcc-server] ERROR: Neither emception nor emcc found in PATH');
    console.error('[emcc-server] Install Emscripten or emception npm package');
    process.exit(1);
  }
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Ensure temp dir exists
const tempDir = join(__dirname, '..', '.emcc-temp');
if (!existsSync(tempDir)) mkdirSync(tempDir, { recursive: true });

// ============================================================
// Compile C/C++ code to WASM and execute
// ============================================================
async function compileCCode(source, language, entry) {
  const timestamp = Date.now();
  const srcExt = language === 'c' ? '.c' : '.cpp';
  const srcFile = join(tempDir, `prog_${timestamp}${srcExt}`);
  const jsFile = join(tempDir, `prog_${timestamp}.js`);
  const wasmFile = join(tempDir, `prog_${timestamp}.wasm`);

  try {
    // Inject tracing hooks into the code
    const instrumented = injectTracing(source, language, entry);
    writeFileSync(srcFile, instrumented);

    // Compile with emscripten: produce JS+WASM
    await runCommand(emcriptenPath, [
      srcFile,
      '-o', jsFile,
      '-s', 'WASM=1',
      '-s', 'ENVIRONMENT=node',
      '-s', 'EXIT_RUNTIME=1',
      '-O1', // optimization level
      '--memory-init-file', '0',
    ]);

    // Load and execute the compiled module
    const jsCode = readFileSync(jsFile, 'utf-8');
    const result = await executeWasmModule(jsCode, entry, source, language);

    return result;
  } catch (err) {
    return {
      steps: [],
      error: {
        kind: 'compilation',
        message: String(err.message || err),
        line: 1,
      },
    };
  } finally {
    // Cleanup
    [srcFile, jsFile, wasmFile].forEach((f) => {
      try { unlinkSync(f); } catch {}
    });
  }
}

// ============================================================
// Inject tracing calls into C/C++ source
// ============================================================
function injectTracing(source, language, entry) {
  const lines = source.split('\n');
  const traced = [];
  let lineNum = 0;

  // Header: include stdio if not present
  if (!source.includes('#include')) {
    traced.push('#include <stdio.h>');
  }
  traced.push('');

  for (const line of lines) {
    lineNum++;
    traced.push(line);

    // Inject trace call before each executable statement (heuristic)
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('/*') &&
        !trimmed.startsWith('#') && !trimmed.startsWith('}') &&
        (trimmed.includes('=') || trimmed.includes('if') || trimmed.includes('for') ||
         trimmed.includes('while') || trimmed.includes('return'))) {
      // Insert trace marker in next iteration via printf
      traced.push(`  printf("[TRACE] line %d\\n", ${lineNum});`);
    }
  }

  return traced.join('\n');
}

// ============================================================
// Execute compiled WASM module
// ============================================================
async function executeWasmModule(jsCode, entry, originalSource, language) {
  return new Promise((resolve) => {
    const lines = originalSource.split('\n');
    let stdout = '';
    let steps = [];
    let currentLine = 0;

    // Create a sandbox to execute the module
    const sandbox = {
      console: {
        log: (...args) => {
          const msg = args.join(' ');
          stdout += msg + '\n';

          // Parse trace markers
          const match = msg.match(/\[TRACE\] line (\d+)/);
          if (match) {
            currentLine = parseInt(match[1]);
            steps.push({
              line: currentLine,
              event: 'step',
              stdout: stdout,
              callStack: [],
            });
          }
        },
      },
      process: { exit: (code) => {} },
    };

    try {
      // Execute the compiled module in sandbox
      const fn = new Function(...Object.keys(sandbox), jsCode);
      fn(...Object.values(sandbox));

      // Generate final step
      if (stdout) {
        steps.push({
          line: currentLine || 1,
          event: 'return',
          stdout: stdout,
          callStack: [],
          retVal: { prim: 0 }, // dummy return
        });
      }

      if (steps.length === 0) {
        steps.push({
          line: 1,
          event: 'return',
          stdout: stdout || '(no output)',
          callStack: [],
        });
      }

      resolve({ steps, error: null });
    } catch (err) {
      resolve({
        steps: [],
        error: {
          kind: 'runtime',
          message: String(err.message || err),
          line: currentLine || 1,
        },
      });
    }
  });
}

// ============================================================
// Helper: Run external command
// ============================================================
function runCommand(cmd, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { stdio: 'pipe' });
    let stderr = '';

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`${cmd} failed: ${stderr}`));
      } else {
        resolve();
      }
    });

    proc.on('error', (err) => {
      reject(err);
    });
  });
}

// ============================================================
// Execute C# code
// ============================================================
async function executeCSharp(source, entry) {
  const timestamp = Date.now();
  const csFile = join(tempDir, `Program_${timestamp}.cs`);

  try {
    // Inject tracing
    const lines = source.split('\\n');
    const traced = [];
    let lineNum = 0;
    
    // Auto-inject using System if not present
    if (!source.includes('using System;')) {
      traced.push('using System;');
      traced.push('using System.Collections.Generic;');
    }
    
    for (const line of lines) {
      lineNum++;
      traced.push(line);
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('/*') &&
          !trimmed.startsWith('#') && !trimmed.startsWith('}') && !trimmed.startsWith('{') &&
          (trimmed.includes('=') || trimmed.includes('if') || trimmed.includes('for') ||
           trimmed.includes('while') || trimmed.includes('return'))) {
        traced.push(`        Console.WriteLine("[TRACE] line " + ${lineNum});`);
      }
    }
    
    // Append a driver code to call the entry
    if (entry) {
      const argsStr = (entry.args || []).map(arg => {
        if (Array.isArray(arg)) return 'new int[] { ' + arg.join(', ') + ' }'; // simplify for int arrays
        if (typeof arg === 'string') return '"' + arg + '"';
        return arg;
      }).join(', ');
      
      traced.push(`
public class EntryPoint {
    public static void Main(string[] args) {
        var obj = new ${entry.className || 'Solution'}();
        obj.${entry.fn}(${argsStr});
    }
}
      `);
    }

    writeFileSync(csFile, traced.join('\\n'));

    // Compile and run C# code. If dotnet SDK is installed, we can use `dotnet build` but it requires a csproj.
    // However, C# scripts or older mono `mcs` + `mono` could be used.
    // Instead of full csproj, let's just make a temp csproj.
    const projDir = join(tempDir, `Project_${timestamp}`);
    mkdirSync(projDir, { recursive: true });
    writeFileSync(join(projDir, 'Program.cs'), traced.join('\\n'));
    writeFileSync(join(projDir, 'Project.csproj'), \`
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net8.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
</Project>
\`);

    const output = await runCommandWithStdout('dotnet', ['run', '--project', projDir]);
    
    // Parse stdout for trace markers
    let steps = [];
    let currentLine = 1;
    let stdoutLines = output.split('\\n');
    let realStdout = '';

    for (const msg of stdoutLines) {
      if (!msg.trim()) continue;
      const match = msg.match(/\\[TRACE\\] line (\\d+)/);
      if (match) {
        currentLine = parseInt(match[1]);
        steps.push({
          line: currentLine,
          event: 'step',
          stdout: realStdout,
          callStack: [],
        });
      } else {
        realStdout += msg + '\\n';
      }
    }

    if (steps.length === 0) {
      steps.push({ line: 1, event: 'return', stdout: realStdout, callStack: [] });
    } else {
      steps.push({ line: currentLine, event: 'return', stdout: realStdout, callStack: [], retVal: { prim: 0 } });
    }

    return { steps, error: null };
  } catch (err) {
    return {
      steps: [],
      error: { kind: 'runtime', message: String(err.message || err), line: 1 }
    };
  } finally {
    // Cleanup if possible
    try { unlinkSync(csFile); } catch {}
  }
}

function runCommandWithStdout(cmd, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { stdio: 'pipe' });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', d => stdout += d.toString());
    proc.stderr.on('data', d => stderr += d.toString());
    proc.on('close', code => {
      if (code !== 0) reject(new Error(stderr || stdout || 'Command failed'));
      else resolve(stdout);
    });
    proc.on('error', reject);
  });
}

// API Endpoints
// ============================================================

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', server: 'emcc-backend', port: PORT });
});

// Compile and run C# code
app.post('/execute-csharp', async (req, res) => {
  const { source, entry } = req.body;
  if (!source) return res.status(400).json({ error: 'source is required' });
  const result = await executeCSharp(source, entry);
  res.json(result);
});

// Compile and run C/C++ code
app.post('/execute', async (req, res) => {
  const { language, source, entry } = req.body;

  if (!['c', 'cpp'].includes(language)) {
    return res.status(400).json({ error: 'Language must be c or cpp' });
  }

  if (!source) {
    return res.status(400).json({ error: 'source is required' });
  }

  const result = await compileCCode(source, language, entry);
  res.json(result);
});

// Start server
app.listen(PORT, () => {
  console.log(\`[emcc-server] ✓ listening on http://localhost:\${PORT}\`);
  console.log(\`[emcc-server] ✓ using: \${emcriptenPath}\`);
  console.log(\`[emcc-server] ✓ ready to compile & execute C/C++ and C#\`);
});
