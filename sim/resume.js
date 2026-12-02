// Long measurements that survive a restart. Each finished run is appended to
// out/<tag>-cache-<code>.jsonl, keyed by a hash of src/engine, src/data and sim; run again on the
// same code, only the runs missing are played. Any change to that code starts a fresh file. The
// gate takes about three hours and the difficulty fit about one and a half; on 2026-12-02 the
// cloud container restarted under them five times, each time losing every run.
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export const codeHash = (() => {
  const h = createHash('sha256');
  const walk = (dir) => { for (const f of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p); else if (f.name.endsWith('.js')) { h.update(relative(root, p)); h.update(readFileSync(p)); }
  } };
  for (const d of ['src/engine', 'src/data', 'sim']) walk(join(root, d));
  return h.digest('hex').slice(0, 12);
})();

/** Plays every task ({ arm, seed }) on the workers, keeping each row on disk as it lands, and
 *  returns all rows: those kept from an earlier, cut-off run and those played now. */
export async function playResumable(tasks, tag) {
  const path = join(root, `out/${tag}-cache-${codeHash}.jsonl`);
  mkdirSync(dirname(path), { recursive: true });
  const kept = existsSync(path) ? readFileSync(path, 'utf8').split('\n').filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : [];
  const want = new Set(tasks.map((t) => `${t.arm.name}|${t.seed}`));
  const have = new Map(kept.filter((r) => want.has(`${r.arm}|${r.seed}`)).map((r) => [`${r.arm}|${r.seed}`, r]));
  const todo = tasks.filter((t) => !have.has(`${t.arm.name}|${t.seed}`));
  if (have.size) console.error(`resuming: ${have.size} runs kept in ${relative(root, path)}, ${todo.length} to play`);
  const n = Math.min(availableParallelism(), 8);
  const fresh = [];
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, fail) => {
    const w = new Worker(new URL('./worker.js', import.meta.url), { workerData: { tasks: todo.filter((_, i) => i % n === k), stream: true } });
    w.on('message', (m) => { if (m.row) { fresh.push(m.row); appendFileSync(path, JSON.stringify(m.row) + '\n'); } else ok(); });
    w.on('error', fail);
  })));
  return [...have.values(), ...fresh];
}
