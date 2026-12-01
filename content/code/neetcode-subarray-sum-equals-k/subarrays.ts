import assert from "node:assert/strict";

function scan(nums: number[], k: number): number {
  let count = 0;
  for (let lo = 0; lo < nums.length; lo++) {
    let sum = 0;
    for (let hi = lo; hi < nums.length; hi++) {
      sum += nums[hi];
      if (sum === k) count++;
    }
  }
  return count;
}

function subarraySum(nums: number[], k: number): number {
  const freq = new Map<number, number>([[0, 1]]);
  let prefix = 0;
  let count = 0;
  for (const value of nums) {
    prefix += value;
    count += freq.get(prefix - k) ?? 0;
    freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
  }
  return count;
}

const tests: [number[], number, number][] = [
  [[2, -2, 2], 2, 3], [[0, 0, 0], 0, 6], [[7], 0, 0], [[-2, 0, -2], -2, 4],
  [[7], 7, 1], [[0, 1, 0, 1], 1, 6],
];
for (const [nums, k, expected] of tests) {
  assert.equal(scan(nums, k), expected);
  assert.equal(subarraySum(nums, k), expected);
}
console.log(`${tests.length}/${tests.length} ca đúng`);
