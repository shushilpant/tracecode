# C/C++ Integration Summary

CodeZero now has **full C and C++ support** with Emscripten-based compilation and execution.

## Architecture

```
┌─────────────┐
│  Frontend   │  (React + Vite)
│  (Browser)  │  - UI, editor, trace display
└──────┬──────┘
       │ POST /execute (code + language)
       ↓
┌──────────────────┐
│  Backend Server  │  (Node.js + Express)
│ emcc-server.js   │  - listens on localhost:3001
└──────┬───────────┘  - validates + passes to compiler
       │ spawn process
       ↓
┌──────────────────────────┐
│  Emscripten Toolchain    │  (emcc or emception)
│  (LLVM → WASM)           │  - compiles C/C++ to WebAssembly
└──────┬───────────────────┘  - produces .wasm + glue .js
       │ compiled module
       ↓
┌──────────────────────────┐
│  WASM Runtime (Node.js)  │  - executes code
│  with Tracing Hooks      │  - captures stdout
└──────┬───────────────────┘  - reports execution state
       │ steps + output
       ↓
┌─────────────┐
│  Frontend   │  - displays results
│  (Browser)  │  - shows pass/fail + output
└─────────────┘
```

## What's New

### Files Added
- **`server/emcc-server.js`** — Emscripten compilation + execution backend
- **`src/engine/c-executor.js`** — Frontend engine bridge to backend
- **`C_CPP_SETUP.md`** — Full setup guide
- **`QUICKSTART_C_CPP.md`** — TL;DR for users

### Files Modified
- **`src/engine/index.js`** — Routes C/C++ to backend
- **`src/data/problems.js`** — All 21 problems now have C/C++ starters + entry points (added by linter)
- **`src/components/CodeEditor.jsx`** — Added C/C++ syntax highlighting
- **`src/utils/template.js`** — C/C++ stub generation (added by linter)
- **`package.json`** — Added express, cors, emception dependencies + emcc-server script

## Setup

### For Users

1. Install Emscripten (or emception will be used if available):
   ```bash
   brew install emscripten
   npm install
   ```

2. Start backend:
   ```bash
   npm run emcc-server
   ```

3. In another terminal, start frontend:
   ```bash
   npm run dev
   ```

### How It Works

1. User selects **C** or **C++** language
2. Writes/views code in the editor
3. Clicks **Run**
4. Frontend POSTs code to `http://localhost:3001/execute`
5. Backend:
   - Injects tracing calls into source
   - Spawns `emcc` to compile to WASM
   - Executes WASM in Node.js sandbox
   - Collects stdout
   - Returns execution steps
6. Frontend displays:
   - Execution steps (line-by-line trace)
   - Stdout/output
   - Pass/fail result
   - Error (if any)

## Limitations (Phase 1)

| Feature | Status | Notes |
|---------|--------|-------|
| **Compilation** | ✓ Full | C/C++11 + stdlib |
| **Execution** | ✓ Full | Safe sandbox, no file I/O |
| **Line-by-line tracing** | ✓ Partial | Timestamps, stdout captured |
| **Variable inspection** | Future | Requires DWARF debug info parsing |
| **Stack inspection** | Future | Requires WASM debugging extensions |
| **External libraries** | ✗ None | Only libc available |
| **File I/O** | ✗ Blocked | Sandboxed environment |

## Future Work

### Phase 2: Full Variable Tracing
- Parse DWARF debug symbols from compiled WASM
- Snapshot heap + locals at each trace point
- Display variables in the UI (like Python/Java mode)
- Requires: debug_info extraction + memory inspection

### Phase 3: Better Error Messages
- Parse emcc compiler output for line-accurate errors
- Map WASM stack traces back to C/C++ source

### Phase 4: Advanced Features
- Break on variable change
- Memory layout visualization
- Pointer graph tracing
- Custom memory allocator with history

## Testing

All 21 problems ship with:
- ✓ Python reference solution
- ✓ JavaScript reference solution
- ✓ Java reference solution
- ✓ C reference solution (new)
- ✓ C++ reference solution (new)
- ✓ Entry point definitions (function/class signatures)
- ✓ Guided walkthrough steps (language-agnostic)

Users can:
- Read reference code for all languages
- Edit any language's starter template
- Run & test their solution
- See final result (pass/fail)
- See complete output

## Known Issues

1. **Emscripten large first-run**: First compilation ~2-5s (LLVM startup). Subsequent builds faster.
2. **No stepping yet**: Full line-by-line variable tracing deferred to Phase 2.
3. **Backend required**: C/C++ needs a running Node.js backend (localhost:3001). Python/Java/JS don't.

## Example Session

```
User:
1. Opens CodeZero, selects C++
2. Sees stub: `class Solution { public: vector<int> twoSum(...) { // Write your solution here } };`
3. Types implementation
4. Clicks Run

System:
1. Sends code to backend (/execute)
2. Backend: injects trace calls, runs `emcc`, executes WASM
3. Frontend: displays output "nums = [2,7,11,15], target = 9" + "Result: Correct" (index pair found)

Result:
User sees their solution traced with all stdout, test passed.
```

## Maintenance

- **Backend crash?** Logs to console. Restart: `npm run emcc-server`
- **Emscripten out of date?** `npm install emception@latest`
- **Problems need C starters?** They're auto-generated from templates
- **Want to disable C/C++?** Remove from `LANGUAGES` export in `problems.js`
