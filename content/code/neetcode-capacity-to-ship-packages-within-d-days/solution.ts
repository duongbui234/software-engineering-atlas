import { strictEqual } from "node:assert";

function fits(weights: number[], days: number, capacity: number): boolean {
  let used = 1;
  let load = 0;
  for (const weight of weights) {
    if (load + weight > capacity) {
      if (++used > days) return false;
      load = 0;
    }
    load += weight;
  }
  return true;
}

function linearShip(weights: number[], days: number): number {
  let capacity = weights.reduce((heaviest, weight) => Math.max(heaviest, weight), 0);
  while (!fits(weights, days, capacity)) capacity++;
  return capacity;
}

function shipWithinDays(weights: number[], days: number): number {
  let lo = 0;
  let hi = 0;
  for (const weight of weights) {
    lo = Math.max(lo, weight);
    hi += weight;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(weights, days, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases: [number[], number, number][] = [
  [[9], 1, 9], [[8, 2, 5, 3], 2, 10], [[7, 4, 1, 8], 3, 8],
  [[7, 4, 1, 8], 1, 20], [[7, 4, 1, 8], 4, 8],
  [[3, 3, 3, 3, 3], 2, 9], [[1, 1, 1, 40], 2, 40],
];
for (const [weights, days, expected] of cases) {
  strictEqual(linearShip(weights, days), expected);
  strictEqual(shipWithinDays(weights, days), expected);
}
strictEqual(shipWithinDays(Array(50_000).fill(500), 1), 25_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
