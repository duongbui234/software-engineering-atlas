import assert from "node:assert/strict";

function countBitsByShift(n: number): number[] {
  const counts = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    for (let bits = i; bits !== 0; bits >>>= 1) {
      counts[i] += bits & 1;
    }
  }
  return counts;
}

function countBits(n: number): number[] {
  const counts = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    counts[i] = counts[i >>> 1] + (i & 1);
  }
  return counts;
}

const cases = [0, 1, 3, 6, 7, 8, 16, 100000];
for (const n of cases) {
  const expected = Array.from({ length: n + 1 }, (_, i) => i.toString(2).split("1").length - 1);
  assert.deepEqual(countBitsByShift(n), expected);
  assert.deepEqual(countBits(n), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
