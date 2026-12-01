function missingByScan(nums: number[]): number {
  for (let candidate = 0; candidate <= nums.length; candidate++) {
    if (!nums.includes(candidate)) return candidate;
  }
  throw new Error("Expected one missing value");
}

function missingByMarker(nums: number[]): number {
  const seen = new Uint8Array(nums.length + 1);
  for (const value of nums) seen[value] = 1;
  return seen.indexOf(0);
}

function missingBySum(nums: number[]): number {
  const n = nums.length;
  let remaining = n * (n + 1) / 2;
  for (const value of nums) remaining -= value;
  return remaining;
}

function missingNumber(nums: number[]): number {
  let remaining = nums.length;
  for (let i = 0; i < nums.length; i++) remaining ^= i ^ nums[i];
  return remaining;
}

const cases: [number[], number][] = [
  [[0], 1],
  [[1], 0],
  [[4, 2, 1, 0], 3],
  [[3, 2, 1], 0],
  [[4, 2, 0, 1, 3], 5],
  [[5, 6, 0, 2, 1, 4], 3],
  [[2, 0], 1],
];
for (const [nums, expected] of cases) {
  for (const solve of [missingByScan, missingByMarker, missingBySum, missingNumber]) {
    if (solve(nums) !== expected) throw new Error(`Case failed: ${nums}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
