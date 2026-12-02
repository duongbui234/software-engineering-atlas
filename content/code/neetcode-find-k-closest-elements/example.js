import assert from "node:assert/strict";

function rank(a, k, x) {
  return a.slice().sort((u, v) => Math.abs(u - x) - Math.abs(v - x) || u - v)
    .slice(0, k).sort((u, v) => u - v);
}

function trim(a, k, x) {
  let lo = 0;
  let hi = a.length - 1;
  while (hi - lo + 1 > k) {
    if (x - a[lo] <= a[hi] - x) hi--;
    else lo++;
  }
  return a.slice(lo, hi + 1);
}

function windowSearch(a, k, x) {
  let lo = 0;
  let hi = a.length - k;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (x - a[mid] > a[mid + k] - x) lo = mid + 1;
    else hi = mid;
  }
  return a.slice(lo, lo + k);
}

const cases = [
  [[-3, -1, 1, 3, 5], 2, 0, [-1, 1]],
  [[1, 2, 4, 5, 6, 7], 3, 5, [4, 5, 6]],
  [[2, 3, 3, 3, 8], 3, 4, [3, 3, 3]],
  [[1, 1, 7, 11], 1, 9, [7]],
  [[-8, -3, -3, 2], 2, -10, [-8, -3]],
  [[-8, -3, -3, 2], 2, 20, [-3, 2]],
  [[2, 2, 4], 3, 0, [2, 2, 4]],
];
for (const [a, k, x, expected] of cases) {
  assert.deepStrictEqual(rank(a, k, x), expected);
  assert.deepStrictEqual(trim(a, k, x), expected);
  assert.deepStrictEqual(windowSearch(a, k, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
