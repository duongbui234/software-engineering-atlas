import { strictEqual } from "node:assert";

function prefixSums(nums: number[]): number[] {
  const prefix = [0];
  for (const value of nums) prefix.push(prefix[prefix.length - 1] + value);
  return prefix;
}

function splitBrute(nums: number[], k: number): number {
  const n = nums.length;
  const prefix = prefixSums(nums);
  function solve(start: number, groups: number): number {
    if (groups === 1) return prefix[n] - prefix[start];
    let best = Infinity;
    for (let end = start + 1; end <= n - groups + 1; end++) {
      const head = prefix[end] - prefix[start];
      best = Math.min(best, Math.max(head, solve(end, groups - 1)));
    }
    return best;
  }
  return solve(0, k);
}

function splitDp(nums: number[], k: number): number {
  const n = nums.length;
  const prefix = prefixSums(nums);
  let previous = prefix;
  for (let groups = 2; groups <= k; groups++) {
    const current = Array(n + 1).fill(Infinity);
    for (let end = groups; end <= n; end++) {
      for (let cut = groups - 1; cut < end; cut++) {
        const last = prefix[end] - prefix[cut];
        current[end] = Math.min(current[end], Math.max(previous[cut], last));
      }
    }
    previous = current;
  }
  return previous[n];
}

function fits(nums: number[], k: number, limit: number): boolean {
  let groups = 1;
  let sum = 0;
  for (const value of nums) {
    if (sum + value > limit) {
      if (++groups > k) return false;
      sum = 0;
    }
    sum += value;
  }
  return true;
}

function splitArray(nums: number[], k: number): number {
  let lo = 0;
  let hi = 0;
  for (const value of nums) {
    lo = Math.max(lo, value);
    hi += value;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(nums, k, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases: [number[], number, number][] = [
  [[7, 0, 4, 5, 2], 4, 7], [[8, 2, 5, 3], 2, 10], [[0, 0, 0], 3, 0],
  [[7], 1, 7], [[1, 2, 6, 1], 2, 7], [[5, 1, 0, 4, 2], 1, 12],
  [[5, 1, 0, 4, 2], 5, 5], [[2, 2, 2, 2, 2], 2, 6],
];
for (const [nums, k, expected] of cases) {
  strictEqual(splitBrute(nums, k), expected);
  strictEqual(splitDp(nums, k), expected);
  strictEqual(splitArray(nums, k), expected);
}
strictEqual(splitArray(Array(1000).fill(1_000_000), 50), 20_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
