# C/C++ Support Setup

CodeZero now supports C and C++ with full tracing via Emscripten. Here's how to set it up.

## Quick Start

### 1. Install Emscripten

The C/C++ backend requires Emscripten (which includes the `emcc` compiler).

**macOS (Homebrew):**
```bash
brew install emscripten
```

**Ubuntu/Debian:**
```bash
sudo apt-get install emscripten
```

**Windows (WSL recommended) or Manual:**
Visit [emscripten.org/download.html](https://emscripten.org/download.html)

Verify installation:
```bash
emcc --version
```

### 2. Start the Backend Server

In one terminal, start the Emscripten execution backend:
```bash
npm run emcc-server
```

You should see:
```
[emcc-server] listening on http://localhost:3001
[emcc-server] requires: emscripten (emcc) in PATH
```

### 3. Start the Frontend

In another terminal, run the app as normal:
```bash
npm run dev
```

Then open http://localhost:5173

## Usage

- Select **C** or **C++** from the language dropdown
- Write or view a solution
- Click **Run** to compile and execute
- See trace steps, output, and correctness check

## How It Works

1. **Frontend** → sends C/C++ code to the backend via HTTP
2. **Backend** (Node.js + Emscripten)
   - Compiles code to WebAssembly using `emcc`
   - Injects tracing calls (line numbers, stdout capture)
   - Executes the WASM module
   - Returns execution steps
3. **Frontend** → displays results (output, final result, pass/fail)

## Limitations

- **Stepping/Variable tracing**: Currently shows output and final result. Full step-by-step variable inspection is future work (requires DWARF debug info parsing).
- **Includes**: Standard library headers (stdio, stdlib, string, vector, etc.) are available via Emscripten's libc.
- **External libraries**: Only C standard library available (no custom libs).
- **Performance**: First compile takes ~2-5 seconds (Emscripten startup). Subsequent compiles are faster.

## Troubleshooting

**Error: "C/C++ backend not running"**
- Make sure `npm run emcc-server` is running in another terminal
- Check http://localhost:3001/health in your browser

**Error: "emcc: command not found"**
- Emscripten is not installed or not in PATH
- Run `which emcc` to check
- Reinstall Emscripten if needed

**Compilation errors**
- Check your C/C++ code syntax
- Emscripten uses standard C/C++ (no platform-specific code)
- Error message shown in the UI will indicate the issue

## Example: C Solution

```c
int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    int* res = (int*)malloc(2 * sizeof(int));
    *returnSize = 2;
    
    for (int i = 0; i < numsSize; i++) {
        for (int j = i + 1; j < numsSize; j++) {
            if (nums[i] + nums[j] == target) {
                res[0] = i;
                res[1] = j;
                return res;
            }
        }
    }
    return res;
}
```

## Example: C++ Solution

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); i++) {
            int complement = target - nums[i];
            if (seen.count(complement)) {
                return {seen[complement], i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};
```

## Architecture

```
Frontend (React)
    ↓ (POST /execute)
Backend (Node.js + Express)
    ↓ (spawn emcc process)
Emscripten (LLVM toolchain)
    ↓ (produces WASM)
WASM Module (executed in Node.js)
    ↓ (returns steps + stdout)
Frontend (display results)
```
