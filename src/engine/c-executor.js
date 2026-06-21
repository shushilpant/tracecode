// C/C++ execution via Emscripten backend server.
// NOTE: unused — the active C/C++ path compiles in-browser (cfamily/wasmCompiler).
// Kept for an optional server-side path; backend URL comes from VITE_BACKEND_URL.

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');

export async function runC(source, entry, onProgress) {
  try {
    // Check if backend is alive
    const healthCheck = await fetch(`${BACKEND_URL}/health`).catch(() => null);
    if (!healthCheck) {
      return {
        steps: [],
        error: {
          kind: 'backend',
          message: 'C/C++ backend not running. Start it with: npm run emcc-server',
          line: 1,
        },
      };
    }

    onProgress?.('Compiling C code...');

    // Send code to backend for compilation and execution
    const response = await fetch(`${BACKEND_URL}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: entry.language || 'c',
        source,
        entry,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        steps: [],
        error: {
          kind: 'backend',
          message: errorData.error || 'Backend error',
          line: 1,
        },
      };
    }

    onProgress?.('Executing...');
    const result = await response.json();

    // Ensure result has the expected shape
    return {
      steps: result.steps || [],
      error: result.error || null,
    };
  } catch (err) {
    return {
      steps: [],
      error: {
        kind: 'runtime',
        message: `C/C++ execution failed: ${err.message}. Backend running on localhost:3001?`,
        line: 1,
      },
    };
  }
}

export async function runCpp(source, entry, onProgress) {
  // C++ uses same backend as C
  return runC(source, { ...entry, language: 'cpp' }, onProgress);
}
