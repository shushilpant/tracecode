import { runCode } from './src/engine/index.js';
import { problems } from './src/data/problems.js';

const problem = problems.find(p => p.id === 'median-two-sorted');

async function test() {
  for (const lang of ['javascript', 'python', 'java']) {
    console.log('Testing ' + lang + '...');
    try {
      const code = problem.starter[lang];
      const entry = { ...problem.entry[lang], args: problem.testArgs };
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
