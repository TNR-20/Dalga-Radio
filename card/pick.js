// The share cards' places, for the build: tools/seo.py runs `node card/pick.js` with {key: station} on stdin and
// reads {key: place} back. card/brain.js is the brain bundle tools/seo.py writes first (tools/brain_bundle.py, plus
// an export), so this picks with the pixel page's own code. (Node: the Cloudflare build has it; without it, tools/seo.py
// takes each country's first place instead.)
import brain from './brain.js';
import { placeFor } from './place.js';

let text = '';
for await (const chunk of process.stdin) text += chunk;
const out = {};
for (const [key, station] of Object.entries(JSON.parse(text))) out[key] = await placeFor(brain, station);
process.stdout.write(JSON.stringify(out));
