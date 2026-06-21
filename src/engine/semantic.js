// Static analysis: algorithm-aware feedback ("semantic engine") plus Code
// Assist lints that flag likely bugs and missing logic. Language-agnostic
// pattern detection runs on the source text; deeper structural lints reuse the
// C-family parser when the language is Java/JavaScript.
import { parse } from './cfamily/parser.js';

// ------------------------------------------------------------------
// Algorithm + complexity detection (works on raw source, all languages)
// ------------------------------------------------------------------
const ALGO_NOTES = {
  hashmap: 'Hash map lookups turn an O(n²) scan into O(n) by trading space for time.',
  twoPointer: 'Two pointers sweep the data in a single O(n) pass with no extra space.',
  binarySearch: 'Halving the search range each step gives O(log n).',
  bfs: 'Queue-based breadth-first traversal — explores level by level.',
  dfs: 'Depth-first traversal via recursion or an explicit stack.',
  dp: 'Dynamic programming caches overlapping subproblems in a table.',
  slidingWindow: 'A moving window expands/contracts in a single O(n) pass.',
  recursion: 'Recursive decomposition — watch the base case and call depth.',
  bruteForce: 'Nested scan over all pairs — correct but O(n²); a hash map is often faster.',
};

function detectAlgorithms(src) {
  const s = src;
  const has = (re) => re.test(s);
  const signals = [];

  const usesHashMap = has(/new\s+Map|HashMap|defaultdict|\bdict\(|\{\s*\}|\.put\(|\.containsKey|\.getOrDefault|Counter\(/) ||
    (has(/\.get\(/) && has(/\.set\(/));
  const usesSet = has(/new\s+Set|HashSet|\bset\(\)|\.add\(/) && has(/\.(has|contains)\(/);
  const pointerPairs = [['left', 'right'], ['lo', 'hi'], ['low', 'high'], ['slow', 'fast'], ['start', 'end']];
  const usesTwoPointer = pointerPairs.some(([a, b]) => new RegExp(`\\b${a}\\b`).test(s) && new RegExp(`\\b${b}\\b`).test(s)) &&
    has(/while|for/);
  const usesBinarySearch = has(/mid/) && has(/(left|lo|low)/) && has(/(right|hi|high)/) && has(/(\/\s*2|>>\s*1)/);
  const usesQueue = has(/Queue|deque|LinkedList|\.shift\(\)|\.poll\(|popleft/);
  const usesStack = has(/Stack|\.pop\(\)|\.push\(/);
  const usesDP = has(/\bdp\b|memo|cache|new\s+int\[.*\]\[.*\]|\[\[.*for/);
  const usesSlidingWindow = (has(/window/) || (has(/\bright\b/) && has(/\bleft\b/))) && has(/sum|count|max|min/);

  if (usesHashMap) signals.push('hashmap');
  if (usesSet) signals.push('set');
  if (usesTwoPointer) signals.push('twoPointer');
  if (usesBinarySearch) signals.push('binarySearch');
  if (usesQueue) signals.push('bfs');
  if (usesDP) signals.push('dp');
  if (usesSlidingWindow) signals.push('slidingWindow');

  return { signals, usesHashMap, usesSet, usesStack, usesQueue, usesDP };
}

function loopDepth(node, depth = 0) {
  if (!node || typeof node !== 'object') return depth;
  let max = depth;
  const isLoop = node.type === 'For' || node.type === 'While' || node.type === 'ForEach' || node.type === 'DoWhile';
  const childDepth = isLoop ? depth + 1 : depth;
  for (const key of Object.keys(node)) {
    const child = node[key];
    if (Array.isArray(child)) for (const c of child) max = Math.max(max, loopDepth(c, childDepth));
    else if (child && typeof child === 'object' && child.type) max = Math.max(max, loopDepth(child, childDepth));
  }
  return max;
}

// ------------------------------------------------------------------
// Structural lints (C-family via AST)
// ------------------------------------------------------------------
function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  visit(node);
  for (const key of Object.keys(node)) {
    const child = node[key];
    if (Array.isArray(child)) for (const c of child) walk(c, visit);
    else if (child && typeof child === 'object' && child.type) walk(child, visit);
  }
}

function collectFunctions(ast) {
  const fns = [];
  walk(ast, (n) => { if (n.type === 'FunctionDecl') fns.push(n); });
  return fns;
}

function hasNode(node, pred) {
  let found = false;
  walk(node, (n) => { if (pred(n)) found = true; });
  return found;
}

function lintCFamily(source, problem) {
  const signals = [];
  let ast;
  try {
    ast = parse(source);
  } catch (e) {
    signals.push({ severity: 'error', line: e.line, message: `Syntax error: ${e.message}` });
    return signals;
  }

  const fns = collectFunctions(ast);
  const entryName = problem?.entry?.fn;

  for (const fn of fns) {
    const isEntry = fn.name === entryName;
    // missing return
    if (problem?.returns !== false && isEntry) {
      if (!hasNode(fn.body, (n) => n.type === 'Return' && n.arg)) {
        signals.push({ severity: 'warn', line: fn.line, message: `'${fn.name}' may be missing a 'return' of its result.` });
      }
    }
    // assignment inside a condition: if (x = y)
    walk(fn.body, (n) => {
      if ((n.type === 'If' || n.type === 'While' || n.type === 'DoWhile') && n.test && n.test.type === 'Assign' && n.test.op === '=') {
        signals.push({ severity: 'error', line: n.line, message: `Assignment '=' used in a condition — did you mean '=='?` });
      }
    });
    // infinite-loop risk: while(true)/for(;;) with no break/return inside
    walk(fn.body, (n) => {
      const cond = n.test;
      const alwaysTrue = (n.type === 'While' || n.type === 'For') &&
        (cond == null || (cond.type === 'Bool' && cond.value === true));
      if (alwaysTrue) {
        const escapes = hasNode(n.body, (x) => x.type === 'Break' || x.type === 'Return');
        if (!escapes) signals.push({ severity: 'warn', line: n.line, message: 'Loop has no exit condition or break — it may run forever.' });
      }
    });
  }

  // unused variable (whole-program approximation)
  const declared = new Map(); // name -> line
  const reads = new Set();
  walk(ast, (n) => {
    if (n.type === 'VarDecl') declared.set(n.name, n.line);
    if (n.type === 'VarDeclGroup') for (const d of n.decls) declared.set(d.name, d.line);
  });
  walk(ast, (n) => {
    if (n.type === 'Ident') reads.add(n.name);
    if (n.type === 'Member' && n.object.type === 'Ident') reads.add(n.object.name);
    if (n.type === 'Index' && n.object.type === 'Ident') reads.add(n.object.name);
  });
  for (const [name, line] of declared) {
    if (!reads.has(name)) signals.push({ severity: 'info', line, message: `Variable '${name}' is declared but never used.` });
  }

  return signals;
}

function lintPython(source, problem) {
  const signals = [];
  const lines = source.split('\n');
  const entryName = problem?.entry?.fn;
  // missing return in the entry def
  if (entryName && problem?.returns !== false) {
    const defRe = new RegExp(`def\\s+${entryName}\\s*\\(`);
    const defIdx = lines.findIndex((l) => defRe.test(l));
    if (defIdx >= 0 && !/\breturn\b\s+\S/.test(source.slice(source.indexOf('def ' + entryName)))) {
      signals.push({ severity: 'warn', line: defIdx + 1, message: `'${entryName}' may be missing a 'return' of its result.` });
    }
  }
  // while True without break/return
  lines.forEach((l, i) => {
    if (/while\s+True\s*:/.test(l)) {
      const rest = lines.slice(i + 1).join('\n');
      if (!/\b(break|return)\b/.test(rest)) {
        signals.push({ severity: 'warn', line: i + 1, message: 'while True has no break/return — it may run forever.' });
      }
    }
  });
  // mutable-default / common gotcha: using == None
  lines.forEach((l, i) => {
    if (/==\s*None|!=\s*None/.test(l)) signals.push({ severity: 'info', line: i + 1, message: "Prefer 'is None' / 'is not None' over '== None'." });
  });
  return signals;
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------
export function analyzeCode(source, language, problem) {
  const algo = detectAlgorithms(source);

  // structural lints
  let signals = language === 'python' ? lintPython(source, problem) : lintCFamily(source, problem);

  // problem-specific "missing logic" hints
  if (problem?.concepts) {
    for (const concept of problem.concepts) {
      const present = algo.signals.includes(concept.key) ||
        (concept.match && new RegExp(concept.match, 'i').test(source));
      if (!present && concept.suggest) {
        signals.push({ severity: 'hint', line: null, message: concept.suggest });
      }
    }
  }

  // complexity estimate (best-effort, C-family only for nesting)
  let complexity = null;
  let depth = 0;
  if (language !== 'python') {
    try {
      const ast = parse(source);
      depth = loopDepth(ast);
      const time = algo.usesHashMap && depth <= 1 ? 'O(n)' : depth === 0 ? 'O(1)' : depth === 1 ? 'O(n)' : `O(n^${depth})`;
      complexity = { time, note: depth >= 2 && !algo.usesHashMap ? 'A hash map could collapse the nested scan to O(n).' : '' };
    } catch { /* ignore */ }
  }

  // genuine brute force = nested loops with no smarter structure
  if (depth >= 2 && !algo.usesHashMap && !algo.usesSet && !algo.signals.includes('binarySearch')) {
    algo.signals.push('bruteForce');
  }

  // choose the dominant algorithm for the explanation card
  let algorithm = null;
  const order = ['binarySearch', 'twoPointer', 'slidingWindow', 'hashmap', 'bfs', 'dp', 'set', 'bruteForce'];
  const found = order.find((k) => algo.signals.includes(k));
  if (found) {
    algorithm = { key: found, name: prettyName(found), note: ALGO_NOTES[found] || '' };
  }

  return { signals, algorithm, complexity, detected: algo.signals };
}

function prettyName(key) {
  return {
    hashmap: 'Hash Map', twoPointer: 'Two Pointers', binarySearch: 'Binary Search',
    bfs: 'Breadth-First Search', dfs: 'Depth-First Search', dp: 'Dynamic Programming',
    slidingWindow: 'Sliding Window', set: 'Hash Set', recursion: 'Recursion', bruteForce: 'Brute Force',
  }[key] || key;
}
