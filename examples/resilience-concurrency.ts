/**
 * Bound concurrent work: mapWithConcurrency keeps input order and a cap, and Semaphore shares one
 * cap across code paths. Calls no model.
 */
import { Semaphore, mapWithConcurrency } from "loopzero-sdk/concurrency";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 1. Five jobs, at most two at a time. Later jobs finish first, the results keep input order.
let active = 0;
let peak = 0;
const lengths = await mapWithConcurrency(["a", "bb", "ccc", "dddd", "eeeee"], 2, async (word, index) => {
  active += 1;
  peak = Math.max(peak, active);
  await sleep(50 - index * 10);
  active -= 1;
  return word.length;
});
console.log(`results: ${lengths.join(", ")}; peak in flight: ${peak}`);

// 2. One semaphore shared by two callers: a third acquire waits for a release.
const uploads = Semaphore.create(2);
const first = await uploads.acquire();
const second = await uploads.acquire();
const third = uploads.acquire();
console.log(`held: ${uploads.inFlight()}, held + waiting: ${uploads.pending()}`);
first();
const releaseThird = await third;
console.log(`after one release, held: ${uploads.inFlight()}, held + waiting: ${uploads.pending()}`);
second();
releaseThird();

// 3. The first error rejects the map, but jobs already queued still start.
const started: number[] = [];
try {
  await mapWithConcurrency([1, 2, 3, 4], 1, async (n) => {
    started.push(n);
    await sleep(10);
    if (n === 1) throw new Error(`job ${n} failed`);
    return n;
  });
} catch (err) {
  console.log(`rejected with "${(err as Error).message}" after starting: ${started.join(", ")}`);
}
await sleep(100);
console.log(`started by the time the queue drained: ${started.join(", ")}`);
