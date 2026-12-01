import assert from "node:assert/strict";

function mergeBySorting(a: number[], m: number, b: number[], n: number): void {
  for (let j = 0; j < n; j++) a[m + j] = b[j];
  a.sort((x, y) => x - y);
}

function mergeWithBuffer(a: number[], m: number, b: number[], n: number): void {
  const left = a.slice(0, m);
  let i = 0;
  let j = 0;
  for (let write = 0; write < m + n; write++) {
    if (i < m && (j === n || left[i] <= b[j])) a[write] = left[i++];
    else a[write] = b[j++];
  }
}

function merge(a: number[], m: number, b: number[], n: number): void {
  let i = m;
  let j = n;
  let write = m + n;
  while (j > 0) {
    write--;
    if (i > 0 && a[i - 1] > b[j - 1]) a[write] = a[--i];
    else a[write] = b[--j];
  }
}

const cases: [number[], number, number[], number[]][] = [
  [[3, 8, 0, 0], 2, [1, 10], [1, 3, 8, 10]],
  [[0, 0], 0, [-2, 0], [-2, 0]],
  [[-2, 8], 2, [], [-2, 8]],
  [[-6, 0, 0, 0], 2, [-5, 0], [-6, -5, 0, 0]],
  [[9, 12, 0, 0], 2, [-2, 3], [-2, 3, 9, 12]],
  [[1, 2, 0, 0], 2, [3, 4], [1, 2, 3, 4]],
  [[-1000000000, 0, 0], 1, [2, 1000000000], [-1000000000, 2, 1000000000]]
];
for (const solve of [mergeBySorting, mergeWithBuffer, merge]) {
  for (const [input, m, b, expected] of cases) {
    const a = input.slice();
    solve(a, m, b, b.length);
    assert.deepEqual(a, expected);
  }
}
console.log(`${cases.length * 3}/${cases.length * 3} ca đúng`);
