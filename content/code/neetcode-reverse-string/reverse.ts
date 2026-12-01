import { strictEqual } from "node:assert";

function reverseWithCopy(s: string[]): void {
  const original = s.slice();
  for (let i = 0; i < s.length; i++) s[i] = original[s.length - 1 - i];
}

function reverseString(s: string[]): void {
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    const first = s[left];
    s[left] = s[right];
    s[right] = first;
    left++;
    right--;
  }
}

const cases = [
  ["r", "r"], ["zx", "xz"], ["atlas", "salta"], ["AaBb", "bBaA"],
  ["A 9!", "!9 A"], ["aaaa", "aaaa"],
  ["a".repeat(50000) + "B".repeat(50000), "B".repeat(50000) + "a".repeat(50000)],
];
for (const [input, expected] of cases) {
  for (const solve of [reverseWithCopy, reverseString]) {
    const letters = input.split("");
    strictEqual(solve(letters), undefined);
    strictEqual(letters.join(""), expected);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
