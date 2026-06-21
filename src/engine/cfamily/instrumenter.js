import { parse } from './parser.js';

export function instrument(source) {
  let ast;
  try {
    ast = parse(source);
  } catch (e) {
    // If it fails to parse with our strict subset, we just return the original source
    // It will compile, but without line-by-line tracing.
    return source;
  }
  const insertions = [];

  function walk(node) {
    if (!node) return;
    if (Array.isArray(node)) { node.forEach(walk); return; }

    if (node.type === 'Block') {
      for (const stmt of node.body) {
        if (stmt.start !== undefined) {
          insertions.push({ pos: stmt.start, text: ` __trace(${stmt.line}); ` });
        }
        walk(stmt);
      }
    } else {
      if (node.body) walk(node.body);
      if (node.cons) walk(node.cons);
      if (node.alt) walk(node.alt);
      if (node.methods) walk(node.methods);
      if (node.fields) walk(node.fields);
    }
  }

  walk(ast);

  // sort insertions descending by pos
  insertions.sort((a, b) => b.pos - a.pos);

  let result = source;
  for (const { pos, text } of insertions) {
    result = result.slice(0, pos) + text + result.slice(pos);
  }

  // Prepend the trace definition
  result = `
#ifdef __cplusplus
extern "C" {
#endif
  void __trace(int line);
#ifdef __cplusplus
}
#endif
` + result;

  return result;
}
