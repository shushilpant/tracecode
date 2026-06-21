// Lexer for a C-family subset shared by JavaScript and Java tracers.
// Tokenizes a useful subset that covers most LeetCode-style solutions.

const KEYWORDS = new Set([
  // declarations / control flow (both languages)
  'let', 'const', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
  'do', 'break', 'continue', 'new', 'true', 'false', 'null', 'class',
  // Java type + modifier keywords are treated as keywords but mostly ignored
  'int', 'long', 'double', 'float', 'boolean', 'char', 'String', 'void',
  'public', 'private', 'protected', 'static', 'final', 'this', 'extends',
  'import', 'package',
  // NOTE: this lexer only feeds the JS + Java tracer (C/C++ go to emception),
  // so C++ container type names (map/set/stack/queue/vector/pair/…) are NOT
  // reserved here — they are common variable names in JS/Java code.
  'bool', 'auto', 'using', 'namespace'
]);

// Multi-char operators, longest first so the scanner is greedy.
const OPERATORS = [
  '===', '!==', '>>>', '**=',
  '==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=',
  '%=', '<<', '>>', '->', '=>', '::',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '&', '|', '^', '~', '?', ':',
  '(', ')', '{', '}', '[', ']', ',', ';', '.', '#',
];

export function tokenize(src) {
  const tokens = [];
  let i = 0;
  let line = 1;
  const n = src.length;

  const push = (type, value, ln, start, end) => tokens.push({ type, value, line: ln, start, end });

  while (i < n) {
    const startIdx = i;
    const c = src[i];

    // newlines
    if (c === '\n') { line++; i++; continue; }
    // other whitespace
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }

    // line comment
    if (c === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') i++;
      continue;
    }
    // block comment
    if (c === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') line++;
        i++;
      }
      i += 2;
      continue;
    }

    // string literal (single, double, or template-ish backtick treated as plain)
    if (c === '"' || c === "'" || c === '`') {
      const quote = c;
      const startLine = line;
      let str = '';
      i++;
      while (i < n && src[i] !== quote) {
        if (src[i] === '\\') {
          const next = src[i + 1];
          const map = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', '`': '`', '0': '\0' };
          str += map[next] !== undefined ? map[next] : next;
          i += 2;
        } else {
          if (src[i] === '\n') line++;
          str += src[i];
          i++;
        }
      }
      i++; // closing quote
      // a single-char literal in single quotes is a Java char; keep as string
      push('string', str, startLine, startIdx, i);
      continue;
    }

    // number literal
    if (isDigit(c) || (c === '.' && isDigit(src[i + 1]))) {
      let num = '';
      while (i < n && (isDigit(src[i]) || src[i] === '.' || src[i] === 'e' || src[i] === 'E' ||
             ((src[i] === '+' || src[i] === '-') && (src[i - 1] === 'e' || src[i - 1] === 'E')))) {
        num += src[i];
        i++;
      }
      // swallow Java numeric suffixes (L, f, d)
      if (i < n && 'LlFfDd'.includes(src[i])) i++;
      push('number', parseFloat(num), line, startIdx, i);
      continue;
    }

    // identifier / keyword
    if (isIdentStart(c)) {
      let id = '';
      while (i < n && isIdentPart(src[i])) { id += src[i]; i++; }
      push(KEYWORDS.has(id) ? 'keyword' : 'identifier', id, line, startIdx, i);
      continue;
    }

    // operators / punctuation
    let matched = null;
    for (const op of OPERATORS) {
      if (src.startsWith(op, i)) { matched = op; break; }
    }
    if (matched) {
      push('op', matched, line, startIdx, startIdx + matched.length);
      i += matched.length;
      continue;
    }

    throw new TraceSyntaxError(`Unexpected character '${c}'`, line);
  }

  push('eof', null, line, n, n);
  return tokens;
}

export class TraceSyntaxError extends Error {
  constructor(message, line) {
    super(message);
    this.name = 'SyntaxError';
    this.line = line;
  }
}

function isDigit(c) { return c >= '0' && c <= '9'; }
function isIdentStart(c) { return /[A-Za-z_$]/.test(c); }
function isIdentPart(c) { return /[A-Za-z0-9_$]/.test(c); }
