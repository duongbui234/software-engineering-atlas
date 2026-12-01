import assert from "node:assert/strict";

function removeByShift(nums: number[], val: number): number {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] !== val) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeElement(nums: number[], val: number): number {
  let write = 0;
  for (const value of nums) {
    if (value !== val) nums[write++] = value;
  }
  return write;
}

function removeByTail(nums: number[], val: number): number {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] === val) nums[read] = nums[--end];
    else read++;
  }
  return end;
}

const cases: [number[], number, number[]][] = [
  [[], 3, []],
  [[4, 2, 4, 6, 4], 4, [2, 6]],
  [[5, 5, 5], 5, []],
  [[3, 1, 3], 100, [3, 1, 3]],
  [[7, 4, 4], 4, [7]],
  [[4, 9, 9], 4, [9, 9]],
  [[2, 4, 4, 1], 4, [2, 1]]
];
for (const solve of [removeByShift, removeElement, removeByTail]) {
  for (const [input, val, expected] of cases) {
    const nums = input.slice();
    const k = solve(nums, val);
    const prefix = nums.slice(0, k);
    if (solve === removeByTail) prefix.sort((a, b) => a - b);
    const want = solve === removeByTail ? expected.slice().sort((a, b) => a - b) : expected;
    assert.equal(k, want.length);
    assert.deepEqual(prefix, want);
  }
}
console.log(`${cases.length * 3}/${cases.length * 3} ca đúng`);
