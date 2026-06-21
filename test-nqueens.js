import { runCode } from './src/engine/index.js';
import { problems } from './src/data/problems.js';

const nqueens = problems.find(p => p.id === 'n-queens');

async function test() {
  for (const lang of ['javascript', 'python', 'java']) {
    console.log('Testing ' + lang + '...');
    try {
      const code = nqueens.starter[lang];
      const entry = { ...nqueens.entry[lang], args: nqueens.testArgs };
      const res = await runCode(lang, code, entry, () => {});
      if (res.error) {
        console.error(lang + ' error:', res.error);
      } else {
        const ret = res.steps[res.steps.length - 1].retVal;
        console.log(lang + ' success! Ret:', JSON.stringify(ret));
      }
    } catch (e) {
      console.error(lang + ' thrown error:', e);
    }
  }
}

test();
