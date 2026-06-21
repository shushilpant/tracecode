import fs from 'fs';

let content = fs.readFileSync('src/data/problems.js', 'utf8');

// Add csharp to LANGUAGES
if (!content.includes("{ id: 'csharp'")) {
  content = content.replace(
    "{ id: 'c', label: 'C', ext: 'c' },",
    "{ id: 'c', label: 'C', ext: 'c' },\n  { id: 'csharp', label: 'C#', ext: 'cs' },"
  );
}

// Update entry configs
content = content.replace(/java:\s*\{\s*className:\s*'([^']+)',\s*fn:\s*'([^']+)'\s*\}/g, (match, cls, fn) => {
  return `${match}, csharp: { className: '${cls}', fn: '${fn}' }`;
});

// Update starters
content = content.replace(/java:\s*`([\s\S]*?)`,(\s*)c:/g, (match, javaCode, whitespace) => {
  let csCode = javaCode;
  csCode = csCode.replace(/\bboolean\b/g, 'bool');
  csCode = csCode.replace(/\bString\b/g, 'string');
  csCode = csCode.replace(/\bHashMap\b/g, 'Dictionary');
  csCode = csCode.replace(/\bMap</g, 'Dictionary<');
  csCode = csCode.replace(/\bArrayList\b/g, 'List');
  csCode = csCode.replace(/Stack<Character>/g, 'Stack<char>');
  csCode = csCode.replace(/\.length\(\)/g, '.Length');
  csCode = csCode.replace(/\.length\b/g, '.Length');
  csCode = csCode.replace(/\.size\(\)/g, '.Count');
  csCode = csCode.replace(/\.charAt\(([^)]+)\)/g, '[$1]');
  csCode = csCode.replace(/\.isEmpty\(\)/g, '.Count == 0');
  csCode = csCode.replace(/\.push\(/g, '.Push(');
  csCode = csCode.replace(/\.pop\(\)/g, '.Pop()');
  csCode = csCode.replace(/\.containsKey\(/g, '.ContainsKey(');
  csCode = csCode.replace(/\.get\(([^)]+)\)/g, '[$1]');
  csCode = csCode.replace(/\.put\(([^,]+),\s*([^)]+)\)/g, '[$1] = $2');
  csCode = csCode.replace(/Math\.max/g, 'Math.Max');
  csCode = csCode.replace(/Math\.min/g, 'Math.Min');
  csCode = csCode.replace(/\.add\(/g, '.Add(');
  csCode = csCode.replace(/\.remove\(/g, '.Remove(');
  csCode = csCode.replace(/\.contains\(/g, '.Contains(');
  csCode = csCode.replace(/ListNode/g, 'ListNode'); // same
  csCode = csCode.replace(/TreeNode/g, 'TreeNode'); // same
  // Fix arrays: new int[]{...} is valid in both, but C# arrays are lowercase int[]
  csCode = csCode.replace(/Integer/g, 'int');
  csCode = csCode.replace(/Character/g, 'char');
  // For standard outputs or methods that might need capitalization:
  // e.g. "public class Solution" -> "public class Solution" (same)
  
  return `csharp: \`${csCode}\`,${whitespace}java: \`${javaCode}\`,${whitespace}c:`;
});

// Since the regex might have removed java: and replaced it with csharp:, wait:
// The regex was: replace `java: \`...\`, \n c:`
// with `csharp: \`...\`, \n java: \`...\`, \n c:`
// It's already correct in the return string.

fs.writeFileSync('src/data/problems.js', content);
console.log('Done translating java to csharp');
