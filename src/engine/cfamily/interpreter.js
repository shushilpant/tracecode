// Tree-walking interpreter that executes the parsed AST one statement at a
// time, recording a serializable snapshot before each step. Shared by the
// Java and JavaScript tracers. Reference values carry stable ids so pointers,
// linked-list cycles and shared sub-structures render correctly.
import { parse } from './parser.js';
import { TraceSyntaxError } from './lexer.js';

const MAX_STEPS = 4000;

// ---- control-flow signals ----
class BreakSignal {}
class ContinueSignal {}
class ReturnSignal { constructor(value) { this.value = value; } }
class RuntimeError extends Error {
  constructor(message, line) { super(message); this.line = line; this.name = 'RuntimeError'; }
}

// ---- environment ----
class Env {
  constructor(parent = null) { this.vars = new Map(); this.parent = parent; }
  define(name, value) { this.vars.set(name, value); }
  has(name) { return this.vars.has(name) || (this.parent && this.parent.has(name)); }
  get(name) {
    if (this.vars.has(name)) return this.vars.get(name);
    if (this.parent) return this.parent.get(name);
    throw new RuntimeError(`'${name}' is not defined`);
  }
  set(name, value) {
    if (this.vars.has(name)) { this.vars.set(name, value); return; }
    if (this.parent && this.parent.has(name)) { this.parent.set(name, value); return; }
    this.vars.set(name, value); // implicit global (lenient)
  }
}

export function runCFamily(source, { entry, language } = {}) {
  const interp = new Interpreter(language);
  return interp.run(source, entry);
}

class Interpreter {
  constructor(language) {
    this.javaMode = language === 'java' || language === 'c' || language === 'cpp';
    this.steps = [];
    this.stdout = '';
    this.nextId = 1;
    this.classes = new Map();   // user-defined classes
    this.functions = new Map(); // top-level functions
    this.frames = [];           // [{ func, line, env }]
    this.stepCount = 0;
  }

  run(source, entry) {
    let ast;
    try {
      ast = parse(source);
    } catch (e) {
      if (e instanceof TraceSyntaxError) {
        return { steps: [], error: { message: e.message, line: e.line, kind: 'syntax' } };
      }
      throw e;
    }

    const global = new Env();
    this.global = global;

    // hoist top-level declarations
    for (const node of ast.body) {
      if (node.type === 'FunctionDecl') this.functions.set(node.name, node);
      else if (node.type === 'ClassDecl') this.classes.set(node.name, node);
    }
    this.installBuiltinClasses();

    try {
      // run any top-level non-declaration statements first (rare for LeetCode)
      this.frames.push({ func: 'main', line: 0, env: global });
      for (const node of ast.body) {
        if (node.type === 'FunctionDecl' || node.type === 'ClassDecl') continue;
        this.execStatement(node, global);
      }
      this.frames.pop();

      // drive the entry point with the materialized test inputs
      if (entry) {
        const args = (entry.args || []).map((spec) => this.materialize(spec));
        let result;
        if (entry.className) {
          const obj = this.instantiate(entry.className, [], { line: 0 });
          result = this.callMethodOnObject(obj, entry.fn, args, { line: 0 }, true);
        } else {
          const fn = this.functions.get(entry.fn);
          if (!fn) throw new RuntimeError(`Entry function '${entry.fn}' not found`);
          result = this.callUserFunction(fn, args, null, { line: fn.line }, true);
        }
        this.record(this.lastLine, 'return', { retValRaw: result });
      }
    } catch (e) {
      if (e instanceof RuntimeError) {
        this.record(e.line ?? this.lastLine, 'exception', { error: e.message });
        return { steps: this.steps, error: { message: e.message, line: e.line ?? this.lastLine, kind: 'runtime' } };
      }
      if (e instanceof StepLimitError) {
        this.record(this.lastLine, 'exception', { error: e.message });
        return { steps: this.steps, error: { message: e.message, line: this.lastLine, kind: 'limit' } };
      }
      if (e instanceof ReturnSignal) {
        return { steps: this.steps, error: null };
      }
      throw e;
    }
    return { steps: this.steps, error: null };
  }

  installBuiltinClasses() {
    // Provide ListNode / TreeNode unless the user defined their own.
    if (!this.classes.has('ListNode')) this.builtinListNode = true;
    if (!this.classes.has('TreeNode')) this.builtinTreeNode = true;
  }

  // ---------------- statement execution ----------------
  execStatement(node, env) {
    if (!node) return;
    // remember the deepest env currently executing in this frame so block- and
    // loop-scoped variables are captured in snapshots, not just the params
    const fr = this.frames[this.frames.length - 1];
    if (fr) fr.curEnv = env;
    switch (node.type) {
      case 'Block': {
        const block = new Env(env);
        for (const s of node.body) this.execStatement(s, block);
        return;
      }
      case 'VarDecl': {
        this.record(node.line, 'line');
        const val = node.init ? this.evaluate(node.init, env) : undefined;
        env.define(node.name, val === undefined ? null : val);
        return;
      }
      case 'VarDeclGroup': {
        this.record(node.line, 'line');
        for (const d of node.decls) {
          const val = d.init ? this.evaluate(d.init, env) : null;
          env.define(d.name, val);
        }
        return;
      }
      case 'ExprStmt': {
        this.record(node.line, 'line');
        this.evaluate(node.expr, env);
        return;
      }
      case 'If': {
        this.record(node.line, 'line');
        if (truthy(this.evaluate(node.test, env))) this.execStatement(node.cons, env);
        else if (node.alt) this.execStatement(node.alt, env);
        return;
      }
      case 'While': {
        while (true) {
          this.record(node.line, 'line');
          if (!truthy(this.evaluate(node.test, env))) break;
          try { this.execStatement(node.body, env); }
          catch (sig) { if (sig instanceof BreakSignal) break; if (sig instanceof ContinueSignal) continue; throw sig; }
        }
        return;
      }
      case 'DoWhile': {
        while (true) {
          try { this.execStatement(node.body, env); }
          catch (sig) { if (sig instanceof BreakSignal) break; else if (!(sig instanceof ContinueSignal)) throw sig; }
          this.record(node.line, 'line');
          if (!truthy(this.evaluate(node.test, env))) break;
        }
        return;
      }
      case 'For': {
        const loopEnv = new Env(env);
        if (node.init) this.execStatement(node.init.type ? node.init : { type: 'ExprStmt', expr: node.init, line: node.line }, loopEnv);
        while (true) {
          this.record(node.line, 'line');
          if (node.test && !truthy(this.evaluate(node.test, loopEnv))) break;
          try { this.execStatement(node.body, loopEnv); }
          catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) { /* fall through to update */ }
            else throw sig;
          }
          if (node.update) this.evaluate(node.update, loopEnv);
        }
        return;
      }
      case 'ForEach': {
        const iterable = this.evaluate(node.iterable, env);
        const items = this.iterableItems(iterable, node);
        const loopEnv = new Env(env);
        for (const item of items) {
          loopEnv.define(node.varName, item);
          this.record(node.line, 'line');
          try { this.execStatement(node.body, loopEnv); }
          catch (sig) { if (sig instanceof BreakSignal) break; if (sig instanceof ContinueSignal) continue; throw sig; }
        }
        return;
      }
      case 'Return': {
        this.record(node.line, 'line');
        const val = node.arg ? this.evaluate(node.arg, env) : undefined;
        throw new ReturnSignal(val);
      }
      case 'Break': this.record(node.line, 'line'); throw new BreakSignal();
      case 'Continue': this.record(node.line, 'line'); throw new ContinueSignal();
      case 'FunctionDecl': this.functions.set(node.name, node); return;
      case 'ClassDecl': this.classes.set(node.name, node); return;
      default:
        throw new RuntimeError(`Cannot execute ${node.type}`, node.line);
    }
  }

  iterableItems(value, node) {
    if (isRef(value, 'array') || isRef(value, 'list')) return [...value.items];
    if (isRef(value, 'set')) return [...value.set];
    if (isRef(value, 'map')) return [...value.map.keys()];
    if (typeof value === 'string') return [...value];
    throw new RuntimeError('Value is not iterable', node.line);
  }

  // ---------------- expression evaluation ----------------
  evaluate(node, env) {
    switch (node.type) {
      case 'Num': return node.value;
      case 'Str': return node.value;
      case 'Bool': return node.value;
      case 'Null': return null;
      case 'This': return env.get('__this__');
      case 'Ident': {
        if (this.functions.has(node.name)) return { __ref: 'function', name: node.name };
        return env.get(node.name);
      }
      case 'ArrayLit': {
        const items = node.elements.map((e) => this.evaluate(e, env));
        return this.makeArray(items);
      }
      case 'ObjectLit': {
        const m = new Map();
        for (const [k, v] of node.entries) m.set(k, this.evaluate(v, env));
        return { __ref: 'map', id: this.id(), map: m };
      }
      case 'NewArray': {
        const size = this.evaluate(node.size, env);
        const items = new Array(size).fill(node.fill ?? 0);
        return this.makeArray(items);
      }
      case 'New': return this.instantiate(node.className, node.args.map((a) => this.evaluate(a, env)), node);
      case 'Ternary': return truthy(this.evaluate(node.test, env)) ? this.evaluate(node.cons, env) : this.evaluate(node.alt, env);
      case 'Logical': {
        const l = this.evaluate(node.left, env);
        if (node.op === '&&') return truthy(l) ? this.evaluate(node.right, env) : l;
        return truthy(l) ? l : this.evaluate(node.right, env);
      }
      case 'Unary': {
        const v = this.evaluate(node.arg, env);
        if (node.op === '!') return !truthy(v);
        if (node.op === '-') return -v;
        if (node.op === '+') return +v;
        if (node.op === '~') return ~v;
        return v;
      }
      case 'Update': return this.evalUpdate(node, env);
      case 'Binary': return this.evalBinary(node, env);
      case 'Assign': return this.evalAssign(node, env);
      case 'Member': return this.evalMember(node, env);
      case 'Index': {
        const obj = this.evaluate(node.object, env);
        const idx = this.evaluate(node.index, env);
        return this.readIndex(obj, idx, node);
      }
      case 'Call': return this.evalCall(node, env);
      default:
        throw new RuntimeError(`Cannot evaluate ${node.type}`, node.line);
    }
  }

  evalBinary(node, env) {
    const l = this.evaluate(node.left, env);
    const r = this.evaluate(node.right, env);
    switch (node.op) {
      case '+':
        if (typeof l === 'string' || typeof r === 'string') return stringify(l) + stringify(r);
        return l + r;
      case '-': return l - r;
      case '*': return l * r;
      case '/':
        // Java integer division truncates toward zero
        if (this.javaMode && Number.isInteger(l) && Number.isInteger(r)) return Math.trunc(l / r);
        return l / r;
      case '%': return l % r;
      case '<': return l < r;
      case '>': return l > r;
      case '<=': return l <= r;
      case '>=': return l >= r;
      case '==': case '===': return looseEq(l, r);
      case '!=': case '!==': return !looseEq(l, r);
      case '&': return l & r;
      case '|': return l | r;
      case '^': return l ^ r;
      case '<<': return l << r;
      case '>>': return l >> r;
      case '>>>': return l >>> r;
      default: throw new RuntimeError(`Unknown operator ${node.op}`, node.line);
    }
  }

  evalUpdate(node, env) {
    const target = node.arg;
    const old = this.evaluate(target, env);
    const updated = node.op === '++' ? old + 1 : old - 1;
    this.assignTo(target, updated, env);
    return node.prefix ? updated : old;
  }

  evalAssign(node, env) {
    let value;
    if (node.op === '=') {
      value = this.evaluate(node.value, env);
    } else {
      const cur = this.evaluate(node.target, env);
      const rhs = this.evaluate(node.value, env);
      const bin = node.op[0];
      value = bin === '+' ? (typeof cur === 'string' || typeof rhs === 'string' ? stringify(cur) + stringify(rhs) : cur + rhs)
        : bin === '-' ? cur - rhs : bin === '*' ? cur * rhs : bin === '/' ? cur / rhs : cur % rhs;
    }
    this.assignTo(node.target, value, env);
    return value;
  }

  assignTo(target, value, env) {
    if (target.type === 'Ident') { env.set(target.name, value); return; }
    if (target.type === 'Index') {
      const obj = this.evaluate(target.object, env);
      const idx = this.evaluate(target.index, env);
      this.writeIndex(obj, idx, value, target);
      return;
    }
    if (target.type === 'Member') {
      const obj = this.evaluate(target.object, env);
      if (isRef(obj, 'object')) { obj.fields[target.prop] = value; return; }
      throw new RuntimeError(`Cannot set property '${target.prop}'`, target.line);
    }
    throw new RuntimeError('Invalid assignment target', target.line);
  }

  readIndex(obj, idx, node) {
    if (isRef(obj, 'array') || isRef(obj, 'list')) {
      if (idx < 0 || idx >= obj.items.length) {
        throw new RuntimeError(`Index ${idx} out of bounds for length ${obj.items.length}`, node.line);
      }
      return obj.items[idx];
    }
    if (typeof obj === 'string') return obj[idx];
    if (isRef(obj, 'map')) return obj.map.has(idx) ? obj.map.get(idx) : null;
    throw new RuntimeError('Value is not indexable', node.line);
  }

  writeIndex(obj, idx, value, node) {
    if (isRef(obj, 'array') || isRef(obj, 'list')) {
      if (idx < 0 || idx >= obj.items.length) {
        throw new RuntimeError(`Index ${idx} out of bounds for length ${obj.items.length}`, node.line);
      }
      obj.items[idx] = value;
      return;
    }
    if (isRef(obj, 'map')) { obj.map.set(idx, value); return; }
    throw new RuntimeError('Value is not indexable', node.line);
  }

  evalMember(node, env) {
    // static constants like Integer.MAX_VALUE
    const path = pathOf(node);
    if (path && STATIC_CONSTS[path] !== undefined) return STATIC_CONSTS[path];

    const obj = this.evaluate(node.object, env);
    // length as a property (JS arrays/strings, Java arrays)
    if (node.prop === 'length') {
      if (isRef(obj, 'array') || isRef(obj, 'list')) return obj.items.length;
      if (typeof obj === 'string') return obj.length;
    }
    if (node.prop === 'size' && (isRef(obj, 'map') || isRef(obj, 'set'))) {
      return isRef(obj, 'map') ? obj.map.size : obj.set.size;
    }
    if (isRef(obj, 'object')) {
      if (node.prop in obj.fields) return obj.fields[node.prop];
      return null;
    }
    // JS object-literal property access (objects are string-keyed maps here)
    if (isRef(obj, 'map')) return obj.map.has(node.prop) ? obj.map.get(node.prop) : null;
    // bound method reference (resolved at Call time); return a marker
    return { __ref: 'method', object: obj, name: node.prop };
  }

  evalCall(node, env) {
    const path = pathOf(node.callee);
    // static / global built-ins addressed by dotted path
    if (path) {
      const fn = STATIC_BUILTINS[path] || GLOBAL_BUILTINS[path];
      if (fn) return fn(node.args.map((a) => this.evaluate(a, env)), this, node);
    }

    if (node.callee.type === 'Member') {
      const obj = this.evaluate(node.callee.object, env);
      const args = node.args.map((a) => this.evaluate(a, env));
      return this.callMethodOnObject(obj, node.callee.prop, args, node, false);
    }

    if (node.callee.type === 'Ident') {
      const name = node.callee.name;
      if (GLOBAL_BUILTINS[name]) return GLOBAL_BUILTINS[name](node.args.map((a) => this.evaluate(a, env)), this, node);
      const fn = this.functions.get(name);
      if (fn) return this.callUserFunction(fn, node.args.map((a) => this.evaluate(a, env)), null, node, false);
      // maybe a method of current `this`
      if (env.has('__this__')) {
        const self = env.get('__this__');
        if (isRef(self, 'object')) return this.callMethodOnObject(self, name, node.args.map((a) => this.evaluate(a, env)), node, false);
      }
      throw new RuntimeError(`'${name}' is not a function`, node.line);
    }
    throw new RuntimeError('Invalid call', node.line);
  }

  callUserFunction(fn, args, thisObj, node) {
    if (this.frames.length > 600) throw new RuntimeError('Maximum recursion depth exceeded', node.line);
    const fnEnv = new Env(this.global);
    fn.params.forEach((p, i) => fnEnv.define(p, args[i] === undefined ? null : args[i]));
    if (thisObj) fnEnv.define('__this__', thisObj);
    const frame = { func: fn.name, line: fn.line, env: fnEnv };
    this.frames.push(frame);
    this.record(fn.line, 'call');
    let result = undefined;
    try {
      this.execStatement(fn.body, fnEnv);
    } catch (sig) {
      if (sig instanceof ReturnSignal) result = sig.value;
      else { this.frames.pop(); throw sig; }
    }
    this.record(fn.line, 'return', { retValRaw: result });
    this.frames.pop();
    return result;
  }

  callMethodOnObject(obj, method, args, node) {
    // built-in instance methods on collections / strings
    const builtin = this.instanceMethod(obj, method, args);
    if (builtin !== NO_METHOD) return builtin;

    if (isRef(obj, 'object')) {
      const cls = this.classes.get(obj.className);
      if (cls) {
        const m = cls.methods.find((x) => x.name === method);
        if (m) return this.callUserFunction(m, args, obj, node);
      }
    }
    throw new RuntimeError(`'${method}' is not a method`, node.line);
  }

  instanceMethod(obj, method, args) {
    // ---- string ----
    if (typeof obj === 'string') {
      switch (method) {
        case 'length': return obj.length;
        case 'charAt': return obj[args[0]] ?? '';
        case 'charCodeAt': case 'codePointAt': return obj.charCodeAt(args[0]);
        case 'substring': return args[1] === undefined ? obj.substring(args[0]) : obj.substring(args[0], args[1]);
        case 'substr': return obj.substr(args[0], args[1]);
        case 'indexOf': return obj.indexOf(args[0]);
        case 'lastIndexOf': return obj.lastIndexOf(args[0]);
        case 'toUpperCase': return obj.toUpperCase();
        case 'toLowerCase': return obj.toLowerCase();
        case 'equals': return obj === args[0];
        case 'trim': return obj.trim();
        case 'startsWith': return obj.startsWith(args[0]);
        case 'endsWith': return obj.endsWith(args[0]);
        case 'contains': case 'includes': return obj.includes(args[0]);
        case 'replace': return obj.split(args[0]).join(args[1]);
        case 'repeat': return obj.repeat(args[0]);
        case 'split': return this.makeArray(args[0] === '' ? [...obj] : obj.split(args[0]));
        case 'toCharArray': return this.makeArray([...obj]);
        case 'compareTo': return obj < args[0] ? -1 : obj > args[0] ? 1 : 0;
        default: return NO_METHOD;
      }
    }
    // ---- array / list ----
    if (isRef(obj, 'array') || isRef(obj, 'list')) {
      const a = obj.items;
      switch (method) {
        case 'length': case 'size': return a.length;
        case 'push': case 'push_back': a.push(...args); return a.length;
        case 'pop': case 'pop_back': return a.pop();
        case 'shift': return a.shift();
        case 'unshift': a.unshift(...args); return a.length;
        case 'add': if (args.length === 2) { a.splice(args[0], 0, args[1]); } else { a.push(args[0]); } return true;
        case 'get': return a[args[0]];
        case 'set': { const old = a[args[0]]; a[args[0]] = args[1]; return old; }
        case 'remove': return a.splice(args[0], 1)[0];
        case 'indexOf': return a.indexOf(args[0]);
        case 'contains': case 'includes': return a.includes(args[0]);
        case 'isEmpty': case 'empty': return a.length === 0;
        case 'clear': a.length = 0; return null;
        case 'sort': a.sort((x, y) => (x > y ? 1 : x < y ? -1 : 0)); return null;
        case 'reverse': a.reverse(); return null;
        case 'join': return a.map(stringify).join(args[0] ?? ',');
        case 'peek': case 'peekLast': case 'back': case 'top': return a[a.length - 1];
        case 'peekFirst': case 'front': return a[0];
        case 'poll': case 'pollFirst': case 'removeFirst': return a.shift();
        case 'pollLast': case 'removeLast': return a.pop();
        case 'offer': case 'offerLast': case 'addLast': a.push(args[0]); return true;
        case 'offerFirst': case 'addFirst': a.unshift(args[0]); return true;
        case 'toArray': return this.makeArray([...a]);
        default: return NO_METHOD;
      }
    }
    // ---- map ----
    if (isRef(obj, 'map')) {
      const m = obj.map;
      switch (method) {
        case 'set': case 'put': m.set(args[0], args[1]); return args[1];
        case 'get': return m.has(args[0]) ? m.get(args[0]) : null;
        case 'getOrDefault': return m.has(args[0]) ? m.get(args[0]) : args[1];
        case 'has': case 'containsKey': case 'count': return m.has(args[0]);
        case 'containsValue': return [...m.values()].includes(args[0]);
        case 'delete': case 'remove': { const had = m.has(args[0]); m.delete(args[0]); return had; }
        case 'size': return m.size;
        case 'isEmpty': return m.size === 0;
        case 'clear': m.clear(); return null;
        case 'keys': case 'keySet': return this.makeArray([...m.keys()]);
        case 'values': return this.makeArray([...m.values()]);
        case 'merge': { const cur = m.has(args[0]) ? m.get(args[0]) : 0; m.set(args[0], cur + args[1]); return m.get(args[0]); }
        default: return NO_METHOD;
      }
    }
    // ---- StringBuilder ----
    if (isRef(obj, 'object') && obj.className === 'StringBuilder') {
      switch (method) {
        case 'append': obj.fields.__sb += stringify(args[0]); return obj;
        case 'toString': return obj.fields.__sb;
        case 'length': return obj.fields.__sb.length;
        case 'charAt': return obj.fields.__sb[args[0]] ?? '';
        case 'reverse': obj.fields.__sb = [...obj.fields.__sb].reverse().join(''); return obj;
        case 'deleteCharAt': obj.fields.__sb = obj.fields.__sb.slice(0, args[0]) + obj.fields.__sb.slice(args[0] + 1); return obj;
        case 'setCharAt': { const s = [...obj.fields.__sb]; s[args[0]] = args[1]; obj.fields.__sb = s.join(''); return null; }
        case 'insert': obj.fields.__sb = obj.fields.__sb.slice(0, args[0]) + stringify(args[1]) + obj.fields.__sb.slice(args[0]); return obj;
        default: return NO_METHOD;
      }
    }
    // ---- set ----
    if (isRef(obj, 'set')) {
      const s = obj.set;
      switch (method) {
        case 'add': case 'insert': { const had = s.has(args[0]); s.add(args[0]); return !had; }
        case 'has': case 'contains': case 'count': return s.has(args[0]);
        case 'delete': case 'remove': case 'erase': { const had = s.has(args[0]); s.delete(args[0]); return had; }
        case 'size': return s.size;
        case 'isEmpty': case 'empty': return s.size === 0;
        case 'clear': s.clear(); return null;
        default: return NO_METHOD;
      }
    }
    return NO_METHOD;
  }

  // ---------------- object construction ----------------
  instantiate(className, args, node) {
    switch (className) {
      case 'Map': case 'HashMap': case 'TreeMap': case 'LinkedHashMap': case 'unordered_map': case 'map': {
        const map = new Map();
        const seed = args[0];
        if (isRef(seed, 'array')) for (const pair of seed.items) { if (isRef(pair, 'array')) map.set(pair.items[0], pair.items[1]); }
        else if (isRef(seed, 'map')) for (const [k, v] of seed.map) map.set(k, v);
        return { __ref: 'map', id: this.id(), map };
      }
      case 'Set': case 'HashSet': case 'TreeSet': case 'LinkedHashSet': case 'unordered_set': case 'set': {
        const set = new Set();
        const seed = args[0];
        if (isRef(seed, 'array') || isRef(seed, 'list')) for (const x of seed.items) set.add(x);
        else if (isRef(seed, 'set')) for (const x of seed.set) set.add(x);
        return { __ref: 'set', id: this.id(), set };
      }
      case 'ArrayList': case 'LinkedList': case 'Stack': case 'List': case 'ArrayDeque': case 'Deque': case 'PriorityQueue': case 'Queue': case 'vector': case 'deque': case 'stack': case 'queue': case 'priority_queue': {
        const items = [];
        const seed = args[0];
        if (isRef(seed, 'array') || isRef(seed, 'list')) for (const x of seed.items) items.push(x);
        else if (isRef(seed, 'set')) for (const x of seed.set) items.push(x);
        return { __ref: 'list', id: this.id(), items };
      }
      case 'StringBuilder': case 'StringBuffer':
        return { __ref: 'object', id: this.id(), className: 'StringBuilder', fields: { __sb: '' } };
      default: break;
    }
    // user class
    const cls = this.classes.get(className);
    if (cls) {
      const obj = { __ref: 'object', id: this.id(), className, fields: {} };
      const initEnv = new Env(this.global);
      initEnv.define('__this__', obj);
      for (const f of cls.fields) obj.fields[f.name] = f.init ? this.evaluate(f.init, initEnv) : null;
      const ctor = cls.methods.find((m) => m.name === className || m.name === 'constructor');
      if (ctor) this.callUserFunction(ctor, args, obj, node, false);
      return obj;
    }
    // built-in ListNode / TreeNode
    if (className === 'ListNode') {
      return { __ref: 'object', id: this.id(), className: 'ListNode', fields: { val: args[0] ?? 0, next: args[1] ?? null } };
    }
    if (className === 'TreeNode') {
      return { __ref: 'object', id: this.id(), className: 'TreeNode', fields: { val: args[0] ?? 0, left: args[1] ?? null, right: args[2] ?? null } };
    }
    throw new RuntimeError(`Unknown class '${className}'`, node.line);
  }

  makeArray(items) { return { __ref: 'array', id: this.id(), items }; }
  makeList(items) { return { __ref: 'list', id: this.id(), items }; }
  id() { return this.nextId++; }

  // ---------------- materialize test inputs ----------------
  materialize(spec) {
    if (spec === null || typeof spec !== 'object') return spec;
    if (Array.isArray(spec)) return this.makeArray(spec.map((x) => this.materialize(x)));
    if (spec.__list !== undefined) return this.buildList(spec.__list, spec.cyclePos);
    if (spec.__tree !== undefined) return this.buildTree(spec.__tree);
    if (spec.__map !== undefined) {
      const m = new Map();
      for (const [k, v] of Object.entries(spec.__map)) m.set(k, this.materialize(v));
      return { __ref: 'map', id: this.id(), map: m };
    }
    if (spec.__raw !== undefined) return spec.__raw;
    return spec;
  }

  buildList(vals, cyclePos) {
    let head = null, prev = null;
    const nodes = [];
    for (const v of vals) {
      const node = { __ref: 'object', id: this.id(), className: 'ListNode', fields: { val: v, next: null } };
      nodes.push(node);
      if (!head) head = node; else prev.fields.next = node;
      prev = node;
    }
    if (cyclePos !== undefined && cyclePos >= 0 && prev) prev.fields.next = nodes[cyclePos];
    return head ?? null;
  }

  buildTree(vals) {
    if (!vals.length || vals[0] === null) return null;
    const make = (v) => ({ __ref: 'object', id: this.id(), className: 'TreeNode', fields: { val: v, left: null, right: null } });
    const root = make(vals[0]);
    const queue = [root];
    let i = 1;
    while (queue.length && i < vals.length) {
      const node = queue.shift();
      if (i < vals.length && vals[i] !== null) { node.fields.left = make(vals[i]); queue.push(node.fields.left); } i++;
      if (i < vals.length && vals[i] !== null) { node.fields.right = make(vals[i]); queue.push(node.fields.right); } i++;
    }
    return root;
  }

  // ---------------- snapshot recording ----------------
  record(line, event, extra = {}) {
    this.stepCount++;
    // Only enforce the cap on forward progress; terminal return/exception
    // records must always be allowed through so the error can be reported.
    if (this.stepCount > MAX_STEPS && (event === 'line' || event === 'call')) {
      throw new StepLimitError(`Step limit (${MAX_STEPS}) exceeded — possible infinite loop`);
    }
    this.lastLine = line;
    if (this.frames.length) this.frames[this.frames.length - 1].line = line;

    const heap = {};
    const callStack = this.frames.map((f) => ({
      func: f.func,
      line: f.line,
      vars: this.serializeScope(f.curEnv || f.env, heap),
    }));
    const top = callStack[callStack.length - 1] || { vars: {} };

    let retVal;
    if (event === 'return') {
      retVal = this.toDisplay(extra.retValRaw === undefined ? null : extra.retValRaw, heap);
    }

    this.steps.push({
      line,
      event,
      stdout: this.stdout,
      callStack,
      scopes: [{ name: top.func || 'main', vars: top.vars }],
      heap,
      retVal,
      error: extra.error,
    });
  }

  serializeScope(env, heap) {
    // walk from the deepest block scope up to (not including) the global scope,
    // letting inner declarations shadow outer ones
    const out = {};
    let thisObj;
    let e = env;
    while (e && e !== this.global) {
      for (const [k, v] of e.vars) {
        if (k === '__this__') { if (thisObj === undefined) thisObj = v; continue; }
        if (!(k in out)) out[k] = this.toDisplay(v, heap);
      }
      e = e.parent;
    }
    if (thisObj !== undefined) out['this'] = this.toDisplay(thisObj, heap);
    return out;
  }

  toDisplay(v, heap) {
    if (v === undefined) return { prim: null };
    if (v === null || typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') return { prim: v };
    if (v.__ref === 'function' || v.__ref === 'method') return { prim: `[fn ${v.name || ''}]` };
    const id = v.id;
    if (!(id in heap)) {
      const placeholder = {};
      heap[id] = placeholder;
      if (v.__ref === 'array' || v.__ref === 'list') {
        placeholder.kind = v.__ref;
        placeholder.items = v.items.map((x) => this.toDisplay(x, heap));
      } else if (v.__ref === 'map') {
        placeholder.kind = 'map';
        placeholder.entries = [...v.map.entries()].map(([k, val]) => [this.toDisplay(k, heap), this.toDisplay(val, heap)]);
      } else if (v.__ref === 'set') {
        placeholder.kind = 'set';
        placeholder.items = [...v.set].map((x) => this.toDisplay(x, heap));
      } else if (v.__ref === 'object') {
        if (v.className === 'StringBuilder') return { prim: v.fields.__sb };
        placeholder.kind = 'object';
        placeholder.className = v.className;
        placeholder.fields = Object.entries(v.fields).map(([k, val]) => [k, this.toDisplay(val, heap)]);
      }
    }
    return { ref: id };
  }

  print(s) { this.stdout += s; }
}

class StepLimitError extends Error {}
const NO_METHOD = Symbol('no-method');

// ---------------- helpers ----------------
function isRef(v, kind) { return v && typeof v === 'object' && v.__ref === kind; }
function truthy(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === 'number') return v !== 0;
  return Boolean(v);
}
function looseEq(a, b) {
  if (a === null || b === null) return a === b || (a == null && b == null);
  return a === b;
}
function stringify(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'object' && v.__ref === 'array') return '[' + v.items.map(stringify).join(', ') + ']';
  if (typeof v === 'object' && v.__ref === 'object' && v.className === 'StringBuilder') return v.fields.__sb;
  return String(v);
}
function pathOf(node) {
  if (node.type === 'Ident') return node.name;
  if (node.type === 'Member') {
    const base = pathOf(node.object);
    return base ? `${base}.${node.prop}` : null;
  }
  return null;
}

const STATIC_CONSTS = {
  'Integer.MAX_VALUE': 2147483647,
  'Integer.MIN_VALUE': -2147483648,
  'INT_MAX': 2147483647,
  'INT_MIN': -2147483648,
  'Long.MAX_VALUE': Number.MAX_SAFE_INTEGER,
  'Long.MIN_VALUE': Number.MIN_SAFE_INTEGER,
  'Double.MAX_VALUE': Number.MAX_VALUE,
  'Double.MIN_VALUE': Number.MIN_VALUE,
  'Math.PI': Math.PI,
  'Math.E': Math.E,
  'Number.MAX_SAFE_INTEGER': Number.MAX_SAFE_INTEGER,
  'Infinity': Infinity,
};

function printArgs(args, interp, joiner = ' ', nl = true) {
  const text = args.map((a) => stringify(a)).join(joiner);
  interp.print(text + (nl ? '\n' : ''));
  return null;
}

const STATIC_BUILTINS = {
  'System.out.println': (args, interp) => printArgs(args, interp, ' ', true),
  'System.out.print': (args, interp) => printArgs(args, interp, ' ', false),
  'console.log': (args, interp) => printArgs(args, interp, ' ', true),
  'console.error': (args, interp) => printArgs(args, interp, ' ', true),
  'console.warn': (args, interp) => printArgs(args, interp, ' ', true),
  'Math.max': (a) => Math.max(...a),
  'Math.min': (a) => Math.min(...a),
  'Math.abs': (a) => Math.abs(a[0]),
  'Math.floor': (a) => Math.floor(a[0]),
  'Math.ceil': (a) => Math.ceil(a[0]),
  'Math.round': (a) => Math.round(a[0]),
  'Math.sqrt': (a) => Math.sqrt(a[0]),
  'Math.pow': (a) => Math.pow(a[0], a[1]),
  'Math.sign': (a) => Math.sign(a[0]),
  'Math.trunc': (a) => Math.trunc(a[0]),
  'Math.random': () => Math.random(),
  'Integer.parseInt': (a) => parseInt(a[0], a[1] || 10),
  'Integer.valueOf': (a) => parseInt(a[0], 10),
  'Integer.toString': (a) => String(a[0]),
  'Integer.compare': (a) => (a[0] < a[1] ? -1 : a[0] > a[1] ? 1 : 0),
  'Integer.max': (a) => Math.max(a[0], a[1]),
  'Integer.min': (a) => Math.min(a[0], a[1]),
  'Double.parseDouble': (a) => parseFloat(a[0]),
  'String.valueOf': (a) => stringify(a[0]),
  'Boolean.parseBoolean': (a) => a[0] === 'true',
  'Character.isDigit': (a) => /[0-9]/.test(a[0]),
  'Character.isLetter': (a) => /[a-zA-Z]/.test(a[0]),
  'Character.isLetterOrDigit': (a) => /[a-zA-Z0-9]/.test(a[0]),
  'Character.toLowerCase': (a) => String(a[0]).toLowerCase(),
  'Character.toUpperCase': (a) => String(a[0]).toUpperCase(),
  'Arrays.sort': (a) => { if (a[0] && a[0].items) a[0].items.sort((x, y) => x - y); return null; },
  'Arrays.fill': (a) => { if (a[0] && a[0].items) a[0].items.fill(a[1]); return null; },
  'Arrays.toString': (a) => '[' + (a[0]?.items || []).map(stringify).join(', ') + ']',
  'Collections.reverse': (a) => { if (a[0] && a[0].items) a[0].items.reverse(); return null; },
  'Collections.sort': (a) => { if (a[0] && a[0].items) a[0].items.sort((x, y) => x - y); return null; },
  'Collections.max': (a) => Math.max(...(a[0]?.items || [])),
  'Collections.min': (a) => Math.min(...(a[0]?.items || [])),
};

const GLOBAL_BUILTINS = {
  parseInt: (a) => parseInt(a[0], a[1] || 10),
  parseFloat: (a) => parseFloat(a[0]),
  Number: (a) => Number(a[0]),
  String: (a) => stringify(a[0]),
  Boolean: (a) => Boolean(a[0]),
  isNaN: (a) => isNaN(a[0]),
  print: (args, interp) => printArgs(args, interp, ' ', true),
};
