import { parentPort, workerData } from 'node:worker_threads';
import { GraphPrepareError, type PrepareInput, prepareGraph, type WorkerReply } from './prepare.ts';

/** Runs `prepareGraph` for `prepareInWorker` and answers once, with the result or why it failed. */
async function run(input: PrepareInput): Promise<WorkerReply> {
  try {
    return { ok: true, prepared: await prepareGraph(input) };
  } catch (error) {
    if (error instanceof GraphPrepareError) return { ok: false, reason: error.reason, message: error.message, problems: error.problems };
    return { ok: false, reason: 'interno', message: (error as Error).message, problems: [] };
  }
}

parentPort?.postMessage(await run(workerData as PrepareInput));
