// Turn a reference solution into an empty stub the user fills in themselves:
// keep the entry signature, blank the body. Lets people write their own
// solution instead of reading the answer. "Show Solution" restores the full code.

export function generateTemplate(code, language) {
  const lines = code.split('\n');

  if (language === 'python') {
    const sig = lines.find((l) => l.trim().startsWith('def '));
    if (!sig) return code;
    return `${sig}\n    # Write your solution here\n    pass`;
  }

  if (language === 'javascript') {
    const sig = lines.find((l) => l.trim().startsWith('function '));
    if (!sig) return code;
    const head = sig.split('{')[0].trimEnd();
    return `${head} {\n  // Write your solution here\n\n}`;
  }

  if (language === 'java') {
    const classLine = lines.find((l) => l.includes('class Solution'));
    const methodLine = lines.find((l) => /\b(public|private|protected)\b/.test(l) && !l.includes('class'));
    if (!classLine || !methodLine) return code;

    const head = methodLine.split('{')[0].trimEnd();
    return `${classLine.trim()}\n  ${head.trim()} {\n    // Write your solution here\n${javaDefaultReturn(head)}\n  }\n}`;
  }

  if (language === 'csharp') {
    const classLine = lines.find((l) => l.includes('class Solution'));
    const methodLine = lines.find((l) => /\b(public|private|protected)\b/.test(l) && !l.includes('class'));
    if (!classLine || !methodLine) return code;

    const head = methodLine.split('{')[0].trimEnd();
    return `${classLine.trim()}\n  ${head.trim()} {\n    // Write your solution here\n${csharpDefaultReturn(head)}\n  }\n}`;
  }

  if (language === 'c') {
    const sigLine = lines.find(l => l.includes('{') && !l.startsWith('//'));
    if (!sigLine) return code;
    const sig = sigLine.split('{')[0].trimEnd();
    return `${sig} {\n    // Write your solution here\n${cDefaultReturn(sig)}\n}`;
  }

  if (language === 'cpp') {
    const classLine = lines.find((l) => l.includes('class Solution'));
    const publicLine = lines.find((l) => l.includes('public:'));
    const methodLine = lines.find((l, i) => i > lines.indexOf(publicLine) && l.includes('{'));
    if (!classLine || !publicLine || !methodLine) return code;

    const head = methodLine.split('{')[0].trimEnd();
    return `${classLine.trim()}\n${publicLine}\n    ${head.trim()} {\n        // Write your solution here\n${cppDefaultReturn(head)}\n    }\n}`;
  }

  return code;
}

function cDefaultReturn(head) {
  const parts = head.split('(')[0].trim().split(/\s+/);
  const retType = parts.length >= 2 ? parts.slice(0, parts.length - 1).join(' ') : '';
  if (retType.includes('void') && !retType.includes('*')) return '';
  if (retType.includes('*')) return '    return NULL;';
  if (retType.includes('bool')) return '    return false;';
  if (retType.includes('double') || retType.includes('float')) return '    return 0.0;';
  return '    return 0;';
}

function cppDefaultReturn(head) {
  const parts = head.split('(')[0].trim().split(/\s+/);
  const retType = parts.length >= 2 ? parts[parts.length - 2] : '';
  if (retType === 'void') return '';
  if (retType.startsWith('vector<')) return '        return {};';
  if (retType === 'string') return '        return "";';
  if (retType === 'bool') return '        return false;';
  if (retType === 'double' || retType === 'float') return '        return 0.0;';
  if (retType.includes('*')) return '        return nullptr;';
  return '        return 0;';
}

// Pick a compilable default `return` from the method's declared return type.
function javaDefaultReturn(head) {
  // tokens before '(' -> [...modifiers, returnType, methodName]
  const parts = head.split('(')[0].trim().split(/\s+/);
  const retType = parts.length >= 2 ? parts[parts.length - 2] : '';

  if (retType === 'void') return '';
  if (retType.endsWith('[]')) return `    return ${retType.startsWith('int') || retType.startsWith('long') || retType.startsWith('double') || retType.startsWith('char') || retType.startsWith('boolean') ? `new ${retType}{}` : 'null'};`;
  if (/^List<|^Map<|^Set<|^ArrayList<|^HashMap</.test(retType)) return '    return new ArrayList<>();';
  if (retType === 'int' || retType === 'long' || retType === 'short' || retType === 'byte') return '    return 0;';
  if (retType === 'double' || retType === 'float') return '    return 0.0;';
  if (retType === 'boolean') return '    return false;';
  if (retType === 'char') return "    return ' ';";
  if (retType === 'String') return '    return "";';
  return '    return null;';
}

function csharpDefaultReturn(head) {
  const parts = head.split('(')[0].trim().split(/\s+/);
  const retType = parts.length >= 2 ? parts[parts.length - 2] : '';

  if (retType === 'void') return '';
  if (retType.endsWith('[]')) return `    return new ${retType.replace('[]', '')}[0];`;
  if (/^List<|^Dictionary<|^Stack<|^Queue</.test(retType)) return `    return new ${retType}();`;
  if (retType === 'int' || retType === 'long' || retType === 'short' || retType === 'byte') return '    return 0;';
  if (retType === 'double' || retType === 'float') return '    return 0.0;';
  if (retType === 'bool') return '    return false;';
  if (retType === 'char') return "    return ' ';";
  if (retType === 'string') return '    return "";';
  return '    return null;';
}
