import assert from "node:assert/strict";

type Quad = [number, number, number, number];

function brute(nums: number[], target: number): Quad[] {
  const a = [...nums].sort((x, y) => x - y);
  const distinct = new Map<string, Quad>();
  for (let i = 0; i < a.length - 3; i++) {
    for (let j = i + 1; j < a.length - 2; j++) {
      for (let lo = j + 1; lo < a.length - 1; lo++) {
        for (let hi = lo + 1; hi < a.length; hi++) {
          const q: Quad = [a[i], a[j], a[lo], a[hi]];
          if (q[0] + q[1] + q[2] + q[3] === target) distinct.set(q.join(","), q);
        }
      }
    }
  }
  return [...distinct.values()];
}

function fourSum(nums: number[], target: number): Quad[] {
  const a = [...nums].sort((x, y) => x - y);
  const out: Quad[] = [];
  for (let i = 0; i < a.length - 3; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    for (let j = i + 1; j < a.length - 2; j++) {
      if (j > i + 1 && a[j] === a[j - 1]) continue;
      let lo = j + 1;
      let hi = a.length - 1;
      while (lo < hi) {
        const sum = a[i] + a[j] + a[lo] + a[hi];
        if (sum < target) lo++;
        else if (sum > target) hi--;
        else {
          out.push([a[i], a[j], a[lo], a[hi]]);
          lo++;
          hi--;
          while (lo < hi && a[lo] === a[lo - 1]) lo++;
          while (lo < hi && a[hi] === a[hi + 1]) hi--;
        }
      }
    }
  }
  return out;
}

const tests: [number[], number, Quad[]][] = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ];
const canonical = (rows: Quad[]) => rows.map(q => q.join(",")).sort();
for (const [nums, target, expected] of tests) {
  assert.deepEqual(canonical(brute(nums, target)), canonical(expected));
  assert.deepEqual(canonical(fourSum(nums, target)), canonical(expected));
}
console.log(`${tests.length}/${tests.length} ca đúng`);
