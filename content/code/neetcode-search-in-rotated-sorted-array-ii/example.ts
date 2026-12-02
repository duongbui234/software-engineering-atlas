import assert from "node:assert/strict";

function scan(a: number[], x: number): boolean {
  return a.includes(x);
}

function search(a: number[], x: number): boolean {
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] === x) return true;
    if (a[lo] === a[mid] && a[mid] === a[hi]) {
      lo++;
      hi--;
    } else if (a[lo] <= a[mid]) {
      if (a[lo] <= x && x < a[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (a[mid] < x && x <= a[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return false;
}

const cases: [number[], number, boolean][] = [
  [[5, 5, 6, 7, 0, 1, 5], 0, true],
  [[5, 5, 6, 7, 0, 1, 5], 3, false],
  [[3, 1, 3, 3, 3], 1, true],
  [[3, 3, 3, 1, 3], 1, true],
  [[6], 6, true],
  [[6], 3, false],
  [[1, 1, 1, 1, 1], 2, false],
  [[0, 2, 2, 4, 7], 7, true],
];
for (const [a, x, expected] of cases) {
  assert.strictEqual(scan(a, x), expected);
  assert.strictEqual(search(a, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
