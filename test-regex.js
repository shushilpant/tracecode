import { runCode } from './src/engine/index.js';
import { problems } from './src/data/problems.js';

const regex = problems.find(p => p.id === 'regular-expression-matching');

async function test() {
  const lang = 'java';
  console.log('Testing ' + lang + '...');
  try {
    const code = regex.starter[lang];
    const entry = { ...regex.entry[lang], args: regex.testArgs };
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

test();
