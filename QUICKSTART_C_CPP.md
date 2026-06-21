# C/C++ Quick Start

## TL;DR

```bash
# Terminal 1: Install Emscripten (one-time)
brew install emscripten        # macOS
# OR: apt-get install emscripten (Linux)
# OR: download from emscripten.org

# Terminal 1: Start backend
npm run emcc-server

# Terminal 2: Start frontend
npm run dev
# → http://localhost:5173
```

Then:
1. Select **C** or **C++** from dropdown
2. Write code
3. Click **Run**

## What Happens

- Code compiles to WebAssembly (via Emscripten)
- Executes in Node.js sandbox
- Shows stdout + pass/fail result
- Full step-by-step tracing is coming

## Supported

✓ Standard C/C++ (stdio, stdlib, string, vector, map, etc.)
✓ Arrays, pointers, structs, classes
✓ All data types (int, float, string, etc.)

✗ External libraries (only libc available)
✗ File I/O (sandboxed)
✗ Step-by-step variable inspection (yet)

## Errors

| Error | Fix |
|-------|-----|
| "backend not running" | `npm run emcc-server` in another terminal |
| "emcc: command not found" | Install Emscripten (see above) |
| Syntax error | Check your C/C++ code, shown in UI |

## Example C

```c
#include <stdio.h>

int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}
```

## Example C++

```cpp
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // your code
    }
};
```

See **C_CPP_SETUP.md** for full details.
