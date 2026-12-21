// Every share card of the site, drawn by the build: tools/seo.py (publish_cards) runs
//   node card/batch.js <cards.json> <folder>
// with cards.json = {"version": <the drawing's>, "cards": {"radio/south-africa/classic-fm.png": {name, sub, place}}},
// and gets each card as a file under <folder>, ready to upload to the cards' own site (cards.dalgaradio.com). About
// 6 ms a card, shared out between the machine's cores (9,793 cards: 13 s on 8).
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

if (isMainThread) {
  const [list, folder] = process.argv.slice(2);
  const cards = Object.entries(JSON.parse(fs.readFileSync(list, 'utf8')).cards);
  const cores = os.availableParallelism ? os.availableParallelism() : os.cpus().length;
  const n = Math.max(1, Math.min(cores, 8, Math.ceil(cards.length / 200)));
  const started = Date.now();
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((resolve, reject) => {
    const share = cards.filter((_, j) => j % n === i);
    const worker = new Worker(new URL(import.meta.url), { workerData: { cards: share, folder } });
    worker.on('error', reject);
    worker.on('exit', code => (code ? reject(new Error(`card worker ${i} stopped (${code})`)) : resolve()));
  })));
  console.log(`Cards: ${cards.length} drawn in ${((Date.now() - started) / 1000).toFixed(1)} s (${n} at a time)`);
} else {
  const { drawCard } = await import('./draw.js');
  const made = new Set();
  for (const [file, card] of workerData.cards) {
    const to = path.join(workerData.folder, file);
    const dir = path.dirname(to);
    if (!made.has(dir)) { fs.mkdirSync(dir, { recursive: true }); made.add(dir); }
    fs.writeFileSync(to, await drawCard(card));
  }
}
