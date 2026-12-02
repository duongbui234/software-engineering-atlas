import { deepStrictEqual } from "node:assert";

function calPoints(operations: string[]): number {
  const scores: number[] = [];
  for (const op of operations) {
    const n = scores.length;
    if (op === "C") scores.pop();
    else if (op === "D") scores.push(2 * scores[n - 1]);
    else if (op === "+") scores.push(scores[n - 2] + scores[n - 1]);
    else scores.push(Number(op));
  }
  return scores.reduce((sum, score) => sum + score, 0);
}

const cases : [string[], number][] = [
  [["-4", "6", "+", "D", "C", "+"], 12],
  [["7", "C"], 0],
  [["-3", "D", "+"], -18],
  [["1", "2", "+", "+"], 11],
  [["3", "C", "-8", "D"], -24],
  [["0", "D", "C", "0", "+"], 0],
  [["30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"], 983010000],
];
for (const [input, expected] of cases) {
  deepStrictEqual(calPoints(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
