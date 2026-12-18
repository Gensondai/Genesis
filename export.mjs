// Genesis site exporter. Turns the engine's state after a cycle, plus the recent cycle records
// and the world log, into data/snapshot.json for the public website. Conversations and letters to the owner are never exported.
// Usage: node export.mjs STATE_JSON OUT_JSON cycles=FILE worldlog=FILE  (Node built-ins only, no network)
import fs from 'node:fs';
const [stateFile, outFile, ...pairs] = process.argv.slice(2);
if (!stateFile || !outFile) { console.error('usage: node export.mjs STATE_JSON OUT_JSON cycles=FILE worldlog=FILE'); process.exit(1); }
const SKIP = new Set(['conversations', 'messages', 'archive', 'system', 'cycles', 'worldlog', 'probe']);
const docs = {};
const st = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
for (const [p, d] of Object.entries(st.docs || {})) if (d.data && d.op !== 'merge' && !SKIP.has(p.split('/')[0]) && p.split('/').length === 2) docs[p] = d.data;
for (const arg of pairs) {
  const i = arg.indexOf('='), col = arg.slice(0, i), file = arg.slice(i + 1);
  if (!['cycles', 'worldlog'].includes(col)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    let j; try { j = JSON.parse(line); } catch { continue; }
    if (j && j.id && j.data) docs[`${col}/${j.id}`] = j.data;
  }
}
fs.writeFileSync(outFile, JSON.stringify({ exportedAt: new Date().toISOString(), docs }));
console.log(`exported ${Object.keys(docs).length} documents to ${outFile}`);
