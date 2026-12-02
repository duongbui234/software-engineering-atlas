import assert from "node:assert/strict";

function scan(a: number[], x: number): number {
  for (let i = 0; i < a.length; i++) if (a[i] >= x) return i;
  return a.length;
}

function lowerBound(a: number[], x: number): number {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const cases: [number[], number, number][] = [
  [[-8, -2, 4, 11], 4, 2],
  [[-8, -2, 4, 11], 0, 2],
  [[-8, -2, 4, 11], -10, 0],
  [[-8, -2, 4, 11], 20, 4],
  [[3], 2, 0],
  [[3], 4, 1],
];
for (const [a, x, expected] of cases) {
  assert.strictEqual(scan(a, x), expected);
  assert.strictEqual(lowerBound(a, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
