import { generateTemplate } from './src/utils/template.js';
import { problems } from './src/data/problems.js';

for (const p of problems) {
  for (const lang of ['javascript', 'python', 'java']) {
    try {
      const t = generateTemplate(p.starter[lang], lang);
      console.log("[" + p.id + "] [" + lang + "] success");
    } catch (e) {
      console.error("[" + p.id + "] [" + lang + "] ERROR:", e);
    }
  }
}
