// Recursive-descent + Pratt parser producing an AST for the C-family subset.
// Deliberately lenient so the same parser handles JS (`let x = 1`) and
// Java (`int x = 1;`, methods, classes) without separate grammars.
import { tokenize, TraceSyntaxError } from './lexer.js';

const TYPE_KEYWORDS = new Set([
  'int', 'long', 'double', 'float', 'boolean', 'char', 'String', 'void',
  'bool', 'auto'
]);
const MODIFIERS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'virtual']);

export function parse(src) {
  const tokens = tokenize(src);
  let pos = 0;

  const peek = (k = 0) => tokens[pos + k];
  const at = (type, value) => {
    const t = tokens[pos];
    if (t.type !== type) return false;
    return value === undefined || t.value === value;
  };
  const next = () => tokens[pos++];
  const expect = (type, value) => {
    const t = tokens[pos];
    if (t.type !== type || (value !== undefined && t.value !== value)) {
      throw new TraceSyntaxError(`Expected ${value ?? type} but found '${t.value ?? t.type}'`, t.line);
    }
    return tokens[pos++];
  };
  const eat = (type, value) => { if (at(type, value)) { return next(); } return null; };

  // ---- top level ----
  function parseProgram() {
    const body = [];
    while (!at('eof')) {
      // skip stray semicolons, imports, package decls
      if (eat('op', ';')) continue;
      if (at('keyword', 'import') || at('keyword', 'package')) { skipToSemicolon(); continue; }
      if (eat('op', '#')) {
        if (eat('identifier', 'include')) {
          if (at('string')) next();
          else if (at('op', '<')) skipBalanced('<', '>');
        }
        continue;
      }
      if (at('keyword', 'using')) { skipToSemicolon(); continue; }
      body.push(parseTopLevel());
    }
    return { type: 'Program', body };
  }

  function skipToSemicolon() {
    while (!at('eof') && !at('op', ';')) next();
    eat('op', ';');
  }

  function parseTopLevel() {
    skipModifiers();
    if (at('keyword', 'class')) return parseClass();
    if (at('keyword', 'function')) return parseFunction();
    // Java method or field at top level (rare without class) → treat as member
    return parseMemberOrStatement();
  }

  function skipModifiers() {
    while (at('keyword') && MODIFIERS.has(peek().value)) {
      next();
      eat('op', ':');
    }
  }

  function parseClass() {
    const line = expect('keyword', 'class').line;
    const name = expect('identifier').value;
    // skip `extends X` / `implements Y`
    while (!at('op', '{') && !at('eof')) next();
    expect('op', '{');
    const fields = [];
    const methods = [];
    while (!at('op', '}') && !at('eof')) {
      if (eat('op', ';')) continue;
      skipModifiers();
      const member = parseMember();
      if (member.type === 'FunctionDecl') methods.push(member);
      else if (member.type === 'VarDecl') fields.push(member);
      else if (Array.isArray(member)) { for (const m of member) fields.push(m); }
    }
    expect('op', '}');
    return { type: 'ClassDecl', name, fields, methods, line };
  }

  // Parse a class member: either a method or one-or-more field declarations.
  function parseMember() {
    const startLine = peek().line;
    // JS-style method shorthand: `name(params) { ... }`
    if (at('identifier') && peek(1).type === 'op' && peek(1).value === '(') {
      return parseMethodNamed(next().value, startLine);
    }
    // constructor: identifier matching class name followed by '('
    // (handled by the JS-style branch above)

    // Java: [type] name ( ... )  -> method ; [type] name [= init] ; -> field(s)
    skipType();
    const name = expect('identifier').value;
    if (at('op', '(')) {
      return parseMethodNamed(name, startLine);
    }
    // field declaration list
    return parseVarDeclTail(name, startLine, true);
  }

  function parseMethodNamed(name, line) {
    const params = parseParams();
    const body = parseBlock();
    return { type: 'FunctionDecl', name, params, body, line };
  }

  function parseMemberOrStatement() {
    return parseStatement();
  }

  function parseFunction() {
    const line = expect('keyword', 'function').line;
    const name = expect('identifier').value;
    const params = parseParams();
    const body = parseBlock();
    return { type: 'FunctionDecl', name, params, body, line };
  }

  function parseParams() {
    expect('op', '(');
    const params = [];
    while (!at('op', ')') && !at('eof')) {
      // each param: [type tokens] name  — keep only the final identifier
      let lastIdent = null;
      while (!at('op', ',') && !at('op', ')') && !at('eof')) {
        if (at('identifier')) lastIdent = peek().value;
        // handle generics <...> and array [] in types
        if (at('op', '<')) { skipBalanced('<', '>'); continue; }
        if (at('op', '[')) { skipBalanced('[', ']'); continue; }
        next();
      }
      if (lastIdent) params.push(lastIdent);
      eat('op', ',');
    }
    expect('op', ')');
    return params;
  }

  // ---- statements ----
  function parseBlock() {
    const lineToken = expect('op', '{');
    const line = lineToken.line;
    const body = [];
    while (!at('op', '}') && !at('eof')) {
      if (eat('op', ';')) continue;
      body.push(parseStatement());
    }
    expect('op', '}');
    return { type: 'Block', body, line, start: lineToken.start };
  }

  function parseStatement() {
    const t = peek();
    if (at('op', '{')) return parseBlock();
    if (at('keyword', 'if')) return parseIf();
    if (at('keyword', 'for')) return parseFor();
    if (at('keyword', 'while')) return parseWhile();
    if (at('keyword', 'do')) return parseDoWhile();
    if (at('keyword', 'return')) return parseReturn();
    if (at('keyword', 'break')) { const t2 = next(); eat('op', ';'); return { type: 'Break', line: t2.line, start: t2.start }; }
    if (at('keyword', 'continue')) { const t2 = next(); eat('op', ';'); return { type: 'Continue', line: t2.line, start: t2.start }; }
    if (at('keyword', 'function')) return parseFunction();
    if (at('keyword', 'class')) return parseClass();

    // declaration vs expression
    if (isDeclarationStart()) return parseVarDecl();

    const expr = parseExpression();
    eat('op', ';');
    return { type: 'ExprStmt', expr, line: t.line, start: t.start };
  }

  function isDeclarationStart() {
    // JS keywords
    if (at('keyword', 'let') || at('keyword', 'const') || at('keyword', 'var')) return true;
    // Java primitive/String type keyword followed by something that becomes a name
    if (at('keyword') && TYPE_KEYWORDS.has(peek().value)) return true;
    // Java reference type: Identifier (generics)? ([])? Identifier ...
    if (at('identifier')) {
      let k = 1;
      // skip C++ scope resolution std::
      while (peek(k) && peek(k).value === '::') { k += 2; }
      // skip generics
      if (peek(k) && peek(k).type === 'op' && peek(k).value === '<') {
        let depth = 0;
        while (peek(k) && peek(k).type !== 'eof') {
          if (peek(k).value === '<') depth++;
          else if (peek(k).value === '>') { depth--; if (depth === 0) { k++; break; } }
          k++;
        }
      }
      // skip array []
      while (peek(k) && peek(k).type === 'op' && peek(k).value === '[' &&
             peek(k + 1) && peek(k + 1).value === ']') k += 2;
      // skip C++ pointers/references
      while (peek(k) && (peek(k).value === '*' || peek(k).value === '&')) k++;
      
      // now must be an identifier (the variable name) then '=' or ';' or ','
      if (peek(k) && peek(k).type === 'identifier') {
        const after = peek(k + 1);
        if (after && after.type === 'op' && (after.value === '=' || after.value === ';' || after.value === ',')) {
          return true;
        }
      }
    }
    return false;
  }

  function skipType() {
    // consume a (possibly generic, possibly array) type
    if (at('keyword') && TYPE_KEYWORDS.has(peek().value)) next();
    else if (at('identifier')) next();
    while (eat('op', '::')) { if (at('identifier')) next(); } // C++ scope
    if (at('op', '<')) skipBalanced('<', '>');
    while (at('op', '[') && peek(1).value === ']') { next(); next(); }
    while (at('op', '*') || at('op', '&')) next(); // C++ pointers/refs
  }

  function parseVarDecl() {
    const t = peek();
    const line = t.line;
    // drop the declaration keyword/type
    if (at('keyword', 'let') || at('keyword', 'const') || at('keyword', 'var')) next();
    else skipType();
    const name = expect('identifier').value;
    return parseVarDeclTail(name, line, false);
  }

  // Parses the part after the first variable name, supporting `a = 1, b = 2;`.
  function parseVarDeclTail(firstName, line, isField) {
    const decls = [];
    let name = firstName;
    while (true) {
      // allow array brackets after name (Java `int arr[]`)
      while (at('op', '[') && peek(1).value === ']') { next(); next(); }
      let init = null;
      if (eat('op', '=')) init = parseAssignment();
      decls.push({ type: 'VarDecl', name, init, line, isField, start: peek().start });
      if (eat('op', ',')) { name = expect('identifier').value; continue; }
      break;
    }
    eat('op', ';');
    return decls.length === 1 ? decls[0] : { type: 'VarDeclGroup', decls, line, start: decls[0].start };
  }

  function parseIf() {
    const t = expect('keyword', 'if');
    const line = t.line;
    expect('op', '(');
    const test = parseExpression();
    expect('op', ')');
    const cons = parseStatement();
    let alt = null;
    if (eat('keyword', 'else')) alt = parseStatement();
    return { type: 'If', test, cons, alt, line, start: t.start };
  }

  function parseFor() {
    const t = expect('keyword', 'for');
    const line = t.line;
    expect('op', '(');
    // detect for-each: `(Type? name : iterable)`
    const save = pos;
    let forEach = null;
    try {
      // optional type
      if ((at('keyword') && TYPE_KEYWORDS.has(peek().value)) || at('identifier')) {
        const tSave = pos;
        if (at('keyword') && TYPE_KEYWORDS.has(peek().value)) next();
        else next();
        if (at('op', '<')) skipBalanced('<', '>');
        while (at('op', '[') && peek(1).value === ']') { next(); next(); }
        if (at('identifier') && peek(1).value === ':') {
          const varName = next().value;
          next(); // ':'
          const iterable = parseExpression();
          expect('op', ')');
          const body = parseStatement();
          forEach = { type: 'ForEach', varName, iterable, body, line, start: t.start };
        } else {
          pos = tSave;
        }
      }
    } catch { pos = save; forEach = null; }
    if (forEach) return forEach;

    // classic C-style for
    let init = null;
    if (!at('op', ';')) {
      init = isDeclarationStart() ? parseVarDeclNoSemi() : { type: 'ExprStmt', expr: parseExpression(), line };
    }
    expect('op', ';');
    let test = at('op', ';') ? null : parseExpression();
    expect('op', ';');
    let update = at('op', ')') ? null : parseExpression();
    expect('op', ')');
    const body = parseStatement();
    return { type: 'For', init, test, update, body, line, start: t.start };
  }

  function parseVarDeclNoSemi() {
    const line = peek().line;
    if (at('keyword', 'let') || at('keyword', 'const') || at('keyword', 'var')) next();
    else skipType();
    const name = expect('identifier').value;
    const decls = [];
    let nm = name;
    while (true) {
      let init = null;
      if (eat('op', '=')) init = parseAssignment();
      decls.push({ type: 'VarDecl', name: nm, init, line });
      if (eat('op', ',')) { nm = expect('identifier').value; continue; }
      break;
    }
    return decls.length === 1 ? decls[0] : { type: 'VarDeclGroup', decls, line };
  }

  function parseWhile() {
    const t = expect('keyword', 'while');
    const line = t.line;
    expect('op', '(');
    const test = parseExpression();
    expect('op', ')');
    const body = parseStatement();
    return { type: 'While', test, body, line, start: t.start };
  }

  function parseDoWhile() {
    const t = expect('keyword', 'do');
    const line = t.line;
    const body = parseStatement();
    expect('keyword', 'while');
    expect('op', '(');
    const test = parseExpression();
    expect('op', ')');
    eat('op', ';');
    return { type: 'DoWhile', test, body, line, start: t.start };
  }

  function parseReturn() {
    const t = expect('keyword', 'return');
    const line = t.line;
    let arg = null;
    if (!at('op', ';') && !at('op', '}')) arg = parseExpression();
    eat('op', ';');
    return { type: 'Return', arg, line, start: t.start };
  }

  // ---- expressions (precedence climbing) ----
  function parseExpression() { return parseAssignment(); }

  function parseAssignment() {
    const left = parseTernary();
    if (at('op') && ['=', '+=', '-=', '*=', '/=', '%='].includes(peek().value)) {
      const op = next().value;
      const value = parseAssignment();
      return { type: 'Assign', op, target: left, value, line: left.line };
    }
    return left;
  }

  function parseTernary() {
    const test = parseBinary(0);
    if (eat('op', '?')) {
      const cons = parseAssignment();
      expect('op', ':');
      const alt = parseAssignment();
      return { type: 'Ternary', test, cons, alt, line: test.line };
    }
    return test;
  }

  const BINOPS = [
    ['||'],
    ['&&'],
    ['|'],
    ['^'],
    ['&'],
    ['==', '!=', '===', '!=='],
    ['<', '>', '<=', '>='],
    ['<<', '>>', '>>>'],
    ['+', '-'],
    ['*', '/', '%'],
  ];

  function parseBinary(level) {
    if (level >= BINOPS.length) return parseUnary();
    let left = parseBinary(level + 1);
    while (at('op') && BINOPS[level].includes(peek().value)) {
      const op = next().value;
      const right = parseBinary(level + 1);
      const isLogical = op === '&&' || op === '||';
      left = { type: isLogical ? 'Logical' : 'Binary', op, left, right, line: left.line };
    }
    return left;
  }

  function parseUnary() {
    if (at('op') && ['!', '-', '+', '~'].includes(peek().value)) {
      const op = next().value;
      const arg = parseUnary();
      return { type: 'Unary', op, arg, line: arg.line };
    }
    if (at('op', '++') || at('op', '--')) {
      const op = next().value;
      const arg = parseUnary();
      return { type: 'Update', op, arg, prefix: true, line: arg.line };
    }
    return parsePostfix();
  }

  function parsePostfix() {
    let node = parsePrimary();
    while (true) {
      if (at('op', '.')) {
        const line = next().line;
        const prop = (at('identifier') || at('keyword')) ? next().value : expect('identifier').value;
        node = { type: 'Member', object: node, prop, line };
      } else if (at('op', '[')) {
        const line = next().line;
        const index = parseExpression();
        expect('op', ']');
        node = { type: 'Index', object: node, index, line };
      } else if (at('op', '(')) {
        const line = peek().line;
        const args = parseArgs();
        node = { type: 'Call', callee: node, args, line };
      } else if (at('op', '++') || at('op', '--')) {
        const op = next().value;
        node = { type: 'Update', op, arg: node, prefix: false, line: node.line };
      } else break;
    }
    return node;
  }

  function parseArgs() {
    expect('op', '(');
    const args = [];
    while (!at('op', ')') && !at('eof')) {
      args.push(parseAssignment());
      if (!eat('op', ',')) break;
    }
    expect('op', ')');
    return args;
  }

  function parsePrimary() {
    const t = peek();
    if (at('number')) { next(); return { type: 'Num', value: t.value, line: t.line }; }
    if (at('string')) { next(); return { type: 'Str', value: t.value, line: t.line }; }
    if (at('keyword', 'true')) { next(); return { type: 'Bool', value: true, line: t.line }; }
    if (at('keyword', 'false')) { next(); return { type: 'Bool', value: false, line: t.line }; }
    if (at('keyword', 'null')) { next(); return { type: 'Null', line: t.line }; }
    if (at('keyword', 'this')) { next(); return { type: 'This', line: t.line }; }
    if (at('keyword', 'new')) return parseNew();

    if (at('op', '(')) {
      next();
      const expr = parseExpression();
      expect('op', ')');
      return expr;
    }
    // JS object literal
    if (at('op', '{')) return parseObjectLiteral();
    // JS array literal
    if (at('op', '[')) {
      const line = next().line;
      const elements = [];
      while (!at('op', ']') && !at('eof')) {
        elements.push(parseAssignment());
        if (!eat('op', ',')) break;
      }
      expect('op', ']');
      return { type: 'ArrayLit', elements, line };
    }
    if (at('identifier')) { next(); return { type: 'Ident', name: t.value, line: t.line }; }
    // allow type keywords used as identifiers (e.g. String.valueOf)
    if (at('keyword')) { next(); return { type: 'Ident', name: t.value, line: t.line }; }

    throw new TraceSyntaxError(`Unexpected token '${t.value ?? t.type}'`, t.line);
  }

  function parseObjectLiteral() {
    const line = expect('op', '{').line;
    const entries = [];
    while (!at('op', '}') && !at('eof')) {
      let key;
      if (at('string') || at('number')) key = String(next().value);
      else if (at('identifier') || at('keyword')) key = next().value;
      else throw new TraceSyntaxError('Invalid object key', peek().line);
      expect('op', ':');
      const value = parseAssignment();
      entries.push([key, value]);
      if (!eat('op', ',')) break;
    }
    expect('op', '}');
    return { type: 'ObjectLit', entries, line };
  }

  function parseNew() {
    const line = expect('keyword', 'new').line;
    // class/type name (may be dotted, e.g. java.util.ArrayList) — keep last segment
    let className = (at('identifier') || at('keyword')) ? next().value : expect('identifier').value;
    while (at('op', '.')) { next(); className = expect('identifier').value; }
    // generics
    if (at('op', '<')) skipBalanced('<', '>');

    // array creation: new int[n] or new int[]{...}
    if (at('op', '[')) {
      next();
      if (at('op', ']')) {
        next();
        // new int[]{1,2,3}
        if (at('op', '{')) {
          const elements = parseBraceList();
          return { type: 'ArrayLit', elements, line };
        }
        return { type: 'NewArray', size: { type: 'Num', value: 0, line }, line };
      }
      const size = parseExpression();
      expect('op', ']');
      // trailing dims ignored beyond first
      while (at('op', '[')) { skipBalanced('[', ']'); }
      return { type: 'NewArray', size, fill: defaultFor(className), line };
    }

    const args = at('op', '(') ? parseArgs() : [];
    return { type: 'New', className, args, line };
  }

  function parseBraceList() {
    expect('op', '{');
    const elements = [];
    while (!at('op', '}') && !at('eof')) {
      elements.push(parseAssignment());
      if (!eat('op', ',')) break;
    }
    expect('op', '}');
    return elements;
  }

  function defaultFor(type) {
    if (['int', 'long', 'double', 'float', 'char'].includes(type)) return 0;
    if (type === 'boolean') return false;
    return null;
  }

  function skipBalanced(open, close) {
    expect('op', open);
    let depth = 1;
    while (depth > 0 && !at('eof')) {
      if (at('op', open)) depth++;
      else if (at('op', close)) depth--;
      next();
    }
  }

  return parseProgram();
}
