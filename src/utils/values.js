// Helpers for interpreting the engine's { prim } / { ref } display values
// against a step's heap. Used by the visualizer, state panel and result check.

export function isPrim(v) { return v && Object.prototype.hasOwnProperty.call(v, 'prim'); }
export function isRef(v) { return v && Object.prototype.hasOwnProperty.call(v, 'ref'); }

export function nodeOf(v, heap) {
  if (!isRef(v)) return null;
  return heap[v.ref] || null;
}

// Classify a value for rendering.
export function kindOf(v, heap) {
  if (isPrim(v)) return 'primitive';
  const node = nodeOf(v, heap);
  if (!node) return 'primitive';
  if (node.kind === 'object') {
    const names = node.fields.map(([k]) => k);
    if (names.includes('val') && names.includes('next')) return 'linkedlist';
    if (names.includes('val') && (names.includes('left') || names.includes('right'))) return 'tree';
    return 'object';
  }
  return node.kind; // array | list | map | set
}

// Short inline label for a value.
export function shortStr(v, heap, depth = 0) {
  if (isPrim(v)) return primStr(v.prim);
  const node = nodeOf(v, heap);
  if (!node) return 'null';
  if (depth > 2) return '…';
  switch (node.kind) {
    case 'array': case 'list':
      return '[' + node.items.map((x) => shortStr(x, heap, depth + 1)).join(', ') + ']';
    case 'set':
      return '{' + node.items.map((x) => shortStr(x, heap, depth + 1)).join(', ') + '}';
    case 'map':
      return '{' + node.entries.map(([k, val]) => `${shortStr(k, heap, depth + 1)}: ${shortStr(val, heap, depth + 1)}`).join(', ') + '}';
    case 'object': {
      const names = node.fields.map(([k]) => k);
      if (names.includes('val')) return `${node.className}(${shortStr(node.fields.find(([k]) => k === 'val')[1], heap, depth + 1)})`;
      return `${node.className} {…}`;
    }
    default: return '?';
  }
}

export function primStr(p) {
  if (p === null || p === undefined) return 'null';
  if (typeof p === 'boolean') return p ? 'true' : 'false';
  if (typeof p === 'string') return JSON.stringify(p);
  return String(p);
}

// Follow a linked list from a head value, detecting cycles.
export function followList(head, heap, max = 60) {
  const out = [];
  const seen = new Map();
  let cur = head;
  while (cur && isRef(cur) && out.length < max) {
    if (seen.has(cur.ref)) {
      out[out.length - 1].cycleTo = seen.get(cur.ref);
      break;
    }
    const node = nodeOf(cur, heap);
    if (!node || node.kind !== 'object') break;
    const fields = Object.fromEntries(node.fields);
    seen.set(cur.ref, out.length);
    out.push({ id: cur.ref, val: fields.val, nextRef: fields.next });
    cur = fields.next;
  }
  return out;
}

// Convert a display value (+heap) into plain JS for comparison.
export function plain(value, heap, seen = new Set()) {
  if (!value) return value;
  if (isPrim(value)) return value.prim;
  const node = heap[value.ref];
  if (!node) return null;
  if (seen.has(value.ref)) return '<cycle>';
  seen.add(value.ref);
  if (node.kind === 'array' || node.kind === 'list' || node.kind === 'set') {
    return node.items.map((x) => plain(x, heap, new Set(seen)));
  }
  if (node.kind === 'map') {
    return Object.fromEntries(node.entries.map(([k, v]) => [plain(k, heap, new Set(seen)), plain(v, heap, new Set(seen))]));
  }
  if (node.kind === 'object') {
    const f = Object.fromEntries(node.fields);
    // a singly linked list serializes to the array of its values
    if ('val' in f && 'next' in f && node.fields.length === 2) {
      const arr = [];
      const vis = new Set();
      let cur = value;
      while (cur && isRef(cur) && cur.ref != null && !vis.has(cur.ref)) {
        vis.add(cur.ref);
        const n = heap[cur.ref];
        if (!n) break;
        const fm = Object.fromEntries(n.fields);
        arr.push(plain(fm.val, heap));
        cur = fm.next && isRef(fm.next) ? fm.next : null;
      }
      return arr;
    }
    const obj = {};
    for (const [k, v] of node.fields) obj[k] = plain(v, heap, new Set(seen));
    return obj;
  }
  return null;
}

export function resultsMatch(got, expected) {
  return JSON.stringify(got) === JSON.stringify(expected);
}

// Names that conventionally index into arrays — used to draw pointer badges.
const POINTER_NAMES = new Set(['i', 'j', 'k', 'lo', 'hi', 'low', 'high', 'left', 'right', 'mid', 'start', 'end', 'l', 'r', 'p', 'q']);
export function isPointerName(name) { return POINTER_NAMES.has(name); }
