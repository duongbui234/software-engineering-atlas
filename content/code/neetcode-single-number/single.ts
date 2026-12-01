function singleByScan(nums: number[]): number {
  for (let i = 0; i < nums.length; i++) {
    let paired = false;
    for (let j = 0; j < nums.length; j++) {
      if (i !== j && nums[i] === nums[j]) {
        paired = true;
        break;
      }
    }
    if (!paired) return nums[i];
  }
  throw new Error("Expected one unpaired value");
}

function singleBySet(nums: number[]): number {
  const unpaired = new Set<number>();
  for (const value of nums) {
    if (!unpaired.delete(value)) unpaired.add(value);
  }
  for (const value of unpaired) return value;
  throw new Error("Expected one unpaired value");
}

function singleNumber(nums: number[]): number {
  let remaining = 0;
  for (const value of nums) remaining ^= value;
  return remaining;
}

const cases: [number[], number][] = [
  [[-7], -7],
  [[0, 6, 6], 0],
  [[11, -4, 11, 5, 5], -4],
  [[-2, -2, 9, 3, 3], 9],
  [[1, -30000, 1], -30000],
  [[-30000, 0, 30000, 0, -30000], 30000],
];
for (const [nums, expected] of cases) {
  for (const solve of [singleByScan, singleBySet, singleNumber]) {
    if (solve(nums) !== expected) throw new Error(`Case failed: ${nums}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
