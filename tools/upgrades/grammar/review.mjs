// Prints the script for a native reviewer and the list of what awaits review: node tools/upgrades/grammar/review.mjs
import { readFileSync } from 'node:fs';
const { briefs } = JSON.parse(readFileSync(new URL('../../../src/upgrades/grammar/briefs.json', import.meta.url)));
console.log(`# Grammar review script\n
For each pattern: read the sentences aloud. For each one say: natural / unnatural (write the natural form), and whether another natural answer to the same scene is missing. Check the Vietnamese and the English say the same thing.\n`);
for (const b of briefs) console.log(`## ${b.name} (${b.action}) — ${b.review}
- Scene: ${b.prerequisite}; second context: ${b.second.en}
- Sentences: ${b.responses.join(' / ')}${b.paraphrases.length ? ` | also natural? ${b.paraphrases.join(' / ')}` : ''}
- Common mistake: ${b.mistake.en}
- Explanation VI: ${b.explain.vi}
- Explanation EN: ${b.explain.en}
- [ ] natural  [ ] explanation correct  [ ] missing answers: ______  Reviewer and date: ______
`);
console.log(`Awaiting review: ${briefs.filter(b => b.review !== 'reviewed').map(b => b.name).join(', ')}; and the three playable puzzles (src/upgrades/grammar/puzzles.ts).`);
