import { strictEqual } from "node:assert";

type Guess = (candidate: number) => number;

function linearGuess(n: number, guess: Guess): number {
  for (let i = 1; i <= n; i++) {
    if (guess(i) === 0) return i;
  }
  throw new Error("No match");
}

function guessNumber(n: number, guess: Guess): number {
  let lo = 1;
  let hi = n;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const response = guess(mid);
    if (response === 0) return mid;
    if (response > 0) lo = mid + 1;
    else hi = mid - 1;
  }
  throw new Error("No match");
}

const cases = [[1,1], [2,2], [9,1], [9,9], [11,6], [1000,1000], [2147483647,2147483646], [2147483647,2147483647]];
for (const [n, pick] of cases) {
  let calls = 0;
  const judge = (mid: number) => {
    if (mid < 1 || mid > n) throw new Error("Out of range");
    calls++;
    return Math.sign(pick - mid);
  };
  strictEqual(guessNumber(n, judge), pick);
  if (calls > 31) throw new Error("Too many calls");
  if (n <= 1000) {
    calls = 0;
    strictEqual(linearGuess(n, judge), pick);
    strictEqual(calls, pick);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
