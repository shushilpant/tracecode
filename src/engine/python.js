// Python tracer powered by Pyodide (CPython compiled to WebAssembly).
// Runs the user's real Python under sys.settrace and emits the same step
// format the C-family interpreter produces, so the UI stays language-agnostic.

const PYODIDE_VERSION = '0.26.4';
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodidePromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Failed to load Pyodide runtime'));
    document.head.appendChild(s);
  });
}

export function pyodideStatus() {
  return pyodidePromise ? 'loading-or-ready' : 'idle';
}

export async function getPyodide(onProgress) {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    if (!window.loadPyodide) {
      onProgress?.('Downloading Python runtime…');
      await loadScript(`${PYODIDE_URL}pyodide.js`);
    }
    onProgress?.('Starting Python…');
    const py = await window.loadPyodide({ indexURL: PYODIDE_URL });
    return py;
  })();
  return pyodidePromise;
}

const HARNESS = String.raw`
import sys, json, io

USER_SRC = __user_src__
ENTRY = json.loads(__entry__)
MAX_STEPS = 4000

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def _build_list(vals, cyclePos=None):
    head = None; prev = None; nodes = []
    for v in vals:
        n = ListNode(v); nodes.append(n)
        if head is None: head = n
        else: prev.next = n
        prev = n
    if cyclePos is not None and cyclePos >= 0 and prev is not None:
        prev.next = nodes[cyclePos]
    return head

def _build_tree(vals):
    if not vals or vals[0] is None: return None
    root = TreeNode(vals[0]); q = [root]; i = 1
    while q and i < len(vals):
        node = q.pop(0)
        if i < len(vals) and vals[i] is not None:
            node.left = TreeNode(vals[i]); q.append(node.left)
        i += 1
        if i < len(vals) and vals[i] is not None:
            node.right = TreeNode(vals[i]); q.append(node.right)
        i += 1
    return root

def _materialize(spec):
    if isinstance(spec, dict):
        if '__list' in spec: return _build_list(spec['__list'], spec.get('cyclePos'))
        if '__tree' in spec: return _build_tree(spec['__tree'])
        if '__map' in spec: return {k: _materialize(v) for k, v in spec['__map'].items()}
        if '__raw' in spec: return spec['__raw']
        return spec
    if isinstance(spec, list): return [_materialize(x) for x in spec]
    return spec

def _to_display(v, heap):
    if v is None or isinstance(v, (bool, int, float, str)):
        return {'prim': v}
    key = str(id(v))
    if key not in heap:
        if isinstance(v, (list, tuple)):
            node = {'kind': 'array', 'items': []}; heap[key] = node
            node['items'] = [_to_display(x, heap) for x in v]
        elif isinstance(v, dict):
            node = {'kind': 'map', 'entries': []}; heap[key] = node
            node['entries'] = [[_to_display(k, heap), _to_display(val, heap)] for k, val in v.items()]
        elif isinstance(v, (set, frozenset)):
            node = {'kind': 'set', 'items': []}; heap[key] = node
            node['items'] = [_to_display(x, heap) for x in v]
        elif hasattr(v, '__dict__'):
            node = {'kind': 'object', 'className': type(v).__name__, 'fields': []}; heap[key] = node
            node['fields'] = [[k, _to_display(val, heap)] for k, val in vars(v).items()]
        else:
            return {'prim': repr(v)}
    return {'ref': key}

_out = io.StringIO()
_steps = []
_count = [0]
_user_ns = {'ListNode': ListNode, 'TreeNode': TreeNode}

class _StepLimit(Exception):
    pass

def _tracer(frame, event, arg):
    if frame.f_code.co_filename != '<user>':
        return _tracer
    if event not in ('line', 'call', 'return', 'exception'):
        return _tracer
    _count[0] += 1
    if _count[0] > MAX_STEPS and event in ('line', 'call'):
        raise _StepLimit()
    heap = {}
    stack = []
    f = frame
    while f is not None:
        if f.f_code.co_filename == '<user>':
            vars_ = {}
            for k, val in f.f_locals.items():
                if k.startswith('__'):
                    continue
                vars_[k] = _to_display(val, heap)
            stack.append({'func': f.f_code.co_name, 'line': f.f_lineno, 'vars': vars_})
        f = f.f_back
    stack.reverse()
    top = stack[-1] if stack else {'func': 'main', 'vars': {}}
    rec = {
        'line': frame.f_lineno,
        'event': event,
        'stdout': _out.getvalue(),
        'callStack': stack,
        'scopes': [{'name': top.get('func', 'main'), 'vars': top.get('vars', {})}],
        'heap': heap,
    }
    if event == 'return':
        rec['retVal'] = _to_display(arg, heap)
    if event == 'exception' and arg:
        rec['error'] = str(arg[1])
    _steps.append(rec)
    return _tracer

_result = {'steps': _steps, 'error': None}

try:
    _code = compile(USER_SRC, '<user>', 'exec')
    exec(_code, _user_ns)
except SyntaxError as e:
    _result = {'steps': [], 'error': {'message': str(e.msg), 'line': e.lineno or 1, 'kind': 'syntax'}}
else:
    _args = [_materialize(a) for a in ENTRY.get('args', [])]
    _old = sys.stdout
    sys.stdout = _out
    try:
        sys.settrace(_tracer)
        if ENTRY.get('className'):
            _cls = _user_ns.get(ENTRY['className'])
            _inst = _cls()
            _ret = getattr(_inst, ENTRY['fn'])(*_args)
        else:
            _fn = _user_ns.get(ENTRY['fn'])
            _ret = _fn(*_args)
        sys.settrace(None)
    except _StepLimit:
        sys.settrace(None)
        _result['error'] = {'message': 'Step limit (%d) exceeded — possible infinite loop' % MAX_STEPS,
                            'line': _steps[-1]['line'] if _steps else 1, 'kind': 'limit'}
    except Exception as e:
        sys.settrace(None)
        import traceback
        tb = e.__traceback__
        ln = 1
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == '<user>':
                ln = tb.tb_lineno
            tb = tb.tb_next
        _result['error'] = {'message': '%s: %s' % (type(e).__name__, e), 'line': ln, 'kind': 'runtime'}
    finally:
        sys.stdout = _old

json.dumps(_result)
`;

export async function runPython(source, entry, onProgress) {
  const py = await getPyodide(onProgress);
  onProgress?.('Tracing execution…');
  py.globals.set('__user_src__', source);
  py.globals.set('__entry__', JSON.stringify(entry || {}));
  const jsonStr = await py.runPythonAsync(HARNESS);
  py.globals.delete('__user_src__');
  py.globals.delete('__entry__');
  return JSON.parse(jsonStr);
}
