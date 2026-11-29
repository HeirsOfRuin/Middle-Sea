// One of gate.js's workers: plays the tasks it is handed and sends back their rows.
import { parentPort, workerData } from 'node:worker_threads';
import { runArm, row } from './runs.js';

const out = [];
for (const { arm, seed } of workerData.tasks) out.push(row(arm, seed, runArm(arm, seed)));
parentPort.postMessage(out);
