import fs from 'fs';
import path from 'path';

let content = fs.readFileSync(path.resolve('./src/data/problems.js'), 'utf8');

// We will add a 'template' object alongside 'starter' for each problem.
// A safe way is to find "starter: {" and inject "template: {" before it.

const pythonSig = (code) => {
  const lines = code.split('\\n');
  const sig = lines.find(l => l.trim().startsWith('def '));
  return sig ? sig + '\\n    pass' : code;
};

const jsSig = (code) => {
  const lines = code.split('\\n');
  const sig = lines.find(l => l.trim().startsWith('function '));
  return sig ? sig.split('{')[0] + '{\n  \n}' : code;
};

const javaSig = (code) => {
  const lines = code.split('\\n');
  const classLine = lines.find(l => l.includes('class Solution'));
  const methodLine = lines.find(l => l.includes('public') && !l.includes('class'));
  
  if (!classLine || !methodLine) return code;
  
  let ret = '    return null;';
  if (methodLine.includes('int ')) ret = '    return 0;';
  if (methodLine.includes('int[]')) ret = '    return new int[]{};';
  if (methodLine.includes('boolean ')) ret = '    return false;';
  if (methodLine.includes('double ')) ret = '    return 0.0;';
  if (methodLine.includes('ListNode')) ret = '    return null;';
  if (methodLine.includes('String ')) ret = '    return "";';
  
  return classLine + '\\n  ' + methodLine.split('{')[0] + '{\n' + ret + '\\n  }\\n}';
};

// We can just regex replace the whole file? It's better to use an AST or just carefully execute it.
// Actually, I can just dynamically generate templates in Workspace.jsx!
