import assert from "node:assert/strict";

function countByShift(n: number): number {
  let count = 0;
  while (n !== 0) {
    count += n & 1;
    n >>>= 1;
  }
  return count;
}

function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

const cases = [[0, 0], [1, 1], [3, 2], [21, 3], [42, 3], [1023, 10], [2 ** 30, 1], [2 ** 31 - 1, 31]];
for (const [n, expected] of cases) {
  assert.equal(countByShift(n), expected);
  assert.equal(hammingWeight(n), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
