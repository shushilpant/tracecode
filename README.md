# TraceCode

A code-execution visualizer that helps CS students stop memorizing LeetCode and
**see why their code runs (or fails)**. It executes real **Python**, **JavaScript**
and **Java** line by line, visualizing variables, pointers, hash maps, linked
lists, recursion stacks and bugs live — and lets you scrub forward and backward
through every step.

Inspired by [tracecode.app](https://tracecode.app/).

## Features

- **Line-by-line execution** with time-travel: step forward, step back, scrub, play.
- **Three languages, one trace format**
  - **Python** runs as real CPython in the browser via **Pyodide** + `sys.settrace`.
  - **Java** and **JavaScript** share a custom tree-walking interpreter
    (lexer → Pratt parser → stepper) that handles the common LeetCode subset:
    classes/methods, arrays, `HashMap`/`Map`, `Stack`/`ArrayList`, `Set`,
    `StringBuilder`, recursion, `ListNode`/`TreeNode`, Java integer division, etc.
- **Live visualizer**: arrays with index **pointer badges** (`i`, `lo`, `hi`, …),
  hash maps, sets, **linked lists with cycle detection**, binary trees, and a
  **recursion call-stack**.
- **Guided Mode** — a per-problem walkthrough whose stages light up as the
  matching line executes.
- **Code Assist** — static lints that flag likely bugs (assignment in a
  condition, missing `return`, infinite loops, unused variables) and
  problem-specific *missing logic*.
- **Semantic engine** — detects the algorithm (hash map, two pointers, binary
  search, sliding window, BFS/DP, brute force) and estimates time complexity.
- **Correctness check** — runs your solution against the sample input and shows
  Correct / Wrong answer / error.

## Architecture

```
src/
  engine/
    index.js              # runCode(language, source, entry) dispatcher
    python.js             # Pyodide loader + settrace harness  (Python)
    semantic.js           # algorithm detection + Code Assist lints
    cfamily/              # shared Java + JavaScript engine
      lexer.js            #   tokenizer
      parser.js           #   recursive-descent + Pratt parser
      interpreter.js      #   stepping tree-walker -> trace steps
  components/             # editor, controls, visualizer, panels
  utils/values.js         # display-value/heap helpers
  data/problems.js        # problem catalog (starter code x3 langs, guided beats)
```

All three engines emit one **step format**:

```
{ line, event, stdout, callStack:[{func,line,vars}], heap:{ id: node }, retVal?, error? }
```

where a value is `{ prim }` or `{ ref:id }` and heap nodes are arrays, maps,
sets, or objects — so the UI is fully language-agnostic and references (pointers,
cycles, shared sub-structures) render correctly.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
```

The Python runtime (Pyodide, ~10 MB) downloads from a CDN on first Python run.

## Deploy to the internet (Netlify)

The app is a static single-page app — Python (Pyodide), JavaScript and Java all
run **in the browser**, so no server is needed to host it for others. `netlify.toml`
is already configured (build command, `dist` publish dir, SPA fallback, caching).

**Option A — Git (recommended):**

1. Push this repo to GitHub/GitLab.
2. On [Netlify](https://app.netlify.com/) → *Add new site → Import from Git*, pick the repo.
3. Build settings are auto-detected from `netlify.toml`. Deploy.

**Option B — CLI:**

```bash
npm i -g netlify-cli
npm run build
netlify deploy --prod   # publishes ./dist
```

That's it — anyone with the URL can use it.

### Language support when hosted

| Language            | Works on static host? | Notes |
| ------------------- | --------------------- | ----- |
| Python              | ✅ | Pyodide loads from CDN in-browser |
| JavaScript, Java    | ✅ | Built-in interpreter |
| C / C++             | ⚠️ | Needs cross-origin isolation; see the commented COOP/COEP block in `netlify.toml` |
| C#                  | ➖ | Needs the Node backend; degrades to a friendly message unless `VITE_BACKEND_URL` is set |

**C# backend (optional):** to enable C# online, deploy `server/emcc-server.js`
(needs Node + the .NET SDK) to a host that runs Node, then set
`VITE_BACKEND_URL=https://your-backend` as a Netlify environment variable and
redeploy. See `.env.example`. Left unset, C# shows an "unavailable" message and
every other language keeps working.

## C/C++ Support (Optional)

To enable C and C++ code execution:

```bash
# 1. Install Emscripten (one-time)
brew install emscripten  # macOS
# or: apt-get install emscripten (Linux)
# or: https://emscripten.org/download.html

# 2. Start the backend (in another terminal)
npm run emcc-server

# 3. Then open http://localhost:5173, select C or C++, and run!
```

See **C_CPP_SETUP.md** for details. Without the backend, C/C++ languages are still available for reading/editing but won't execute.
