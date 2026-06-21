import { runCode } from './src/engine/index.js';

async function test() {
  const code = \`class Solution {
    public void test(int n) {
      char[][] board = new char[n][n];
      for (int i = 0; i < n; i++) {
        board[i] = new char[n];
        for (int j = 0; j < n; j++) {
          board[i][j] = '.';
        }
      }
    }
  }\`;
  
  const entry = { className: 'Solution', fn: 'test', args: [4] };
  const res = await runCode('java', code, entry, () => {});
  console.log(res.error ? res.error : "SUCCESS");
}

test();
