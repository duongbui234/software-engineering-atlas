import assert from "node:assert/strict";

function deduplicateByShift(nums: number[]): number {
  let end = nums.length;
  let read = 1;
  while (read < end) {
    if (nums[read] !== nums[read - 1]) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeDuplicates(nums: number[]): number {
  let write = 0;
  for (const value of nums) {
    if (write === 0 || value !== nums[write - 1]) nums[write++] = value;
  }
  return write;
}

const cases: [number[], number[]][] = [
  [[7], [7]],
  [[-8, -8, -5, -5, 6], [-8, -5, 6]],
  [[7, 7, 7, 7], [7]],
  [[-2, -1, 0, 1], [-2, -1, 0, 1]],
  [[-100, -100, 0, 100, 100], [-100, 0, 100]],
  [[1, 1, 1, 2, 2, 3], [1, 2, 3]]
];
for (const solve of [deduplicateByShift, removeDuplicates]) {
  for (const [input, expected] of cases) {
    const nums = input.slice();
    const k = solve(nums);
    assert.equal(k, expected.length);
    assert.deepEqual(nums.slice(0, k), expected);
  }
}
console.log(`${cases.length * 2}/${cases.length * 2} ca đúng`);
