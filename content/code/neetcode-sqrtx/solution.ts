import { strictEqual } from "node:assert";

function linearSqrt(x: number): number {
  let root = 0;
  while (root + 1 <= Math.floor(x / (root + 1))) root++;
  return root;
}

function integerSqrt(x: number): number {
  let lo = 0;
  let hi = x;
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    if (mid <= Math.floor(x / mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

const cases = [
  [0, 0], [1, 1], [2, 1], [15, 3], [16, 4], [17, 4],
  [123456789, 11111], [2147395599, 46339], [2147395600, 46340], [2147483647, 46340],
];
for (const [x, expected] of cases) {
  strictEqual(linearSqrt(x), expected);
  strictEqual(integerSqrt(x), expected);
}
console.log(cases.length + "/" + cases.length + " ca đúng");
