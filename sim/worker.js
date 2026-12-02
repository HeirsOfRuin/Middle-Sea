// One of gate.js's workers: plays the tasks it is handed and sends back their rows.
import { parentPort, workerData } from 'node:worker_threads';
import { runArm, row } from './runs.js';

// With `stream`, each row is sent as it is played ({ row }), then { done }: gate.js keeps them on
// disk so a run cut off by a restart resumes. Without it, all rows are sent at the end.
const out = [];
for (const { arm, seed } of workerData.tasks) {
  const r = row(arm, seed, runArm(arm, seed));
  if (workerData.stream) parentPort.postMessage({ row: r }); else out.push(r);
}
parentPort.postMessage(workerData.stream ? { done: true } : out);
