import { deepStrictEqual, strictEqual } from "node:assert";

function singleNumber(nums: number[]): number {
  let result = 0;
  for (const n of nums) result ^= n;
  return result;
}

function missingNumber(nums: number[]): number {
  let result = nums.length;
  for (let i = 0; i < nums.length; i++) result ^= i ^ nums[i];
  return result;
}

function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

function countBits(n: number): number[] {
  const counts = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) counts[i] = 1 + counts[i & (i - 1)];
  return counts;
}

function reverseBits(n: number): number {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);
    n >>>= 1;
  }
  return result >>> 0;
}

function getSum(a: number, b: number): number {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

strictEqual(singleNumber([4, -7, 8, 4, 8]), -7);
strictEqual(singleNumber([0, 6, 6]), 0);
strictEqual(missingNumber([4, 1, 0, 3]), 2);
strictEqual(missingNumber([1]), 0);
strictEqual(missingNumber([0]), 1);
strictEqual(hammingWeight(44), 3);
strictEqual(hammingWeight(2147483647), 31);
strictEqual(hammingWeight(0), 0);
deepStrictEqual(countBits(5), [0, 1, 1, 2, 1, 2]);
deepStrictEqual(countBits(0), [0]);
strictEqual(reverseBits(6), 1610612736);
strictEqual(reverseBits(1), 2147483648);
strictEqual(reverseBits(0), 0);
strictEqual(getSum(7, 1), 8);
strictEqual(getSum(-1, 1), 0);
strictEqual(getSum(-28, -3), -31);
console.log("16/16 ca đúng");
