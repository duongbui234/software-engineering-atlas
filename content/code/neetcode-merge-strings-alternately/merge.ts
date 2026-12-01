import { strictEqual } from "node:assert";

function mergeByIndex(a: string, b: string): string {
  const out: string[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) out.push(a[i]);
    if (i < b.length) out.push(b[i]);
  }
  return out.join("");
}

function mergeAlternately(a: string, b: string): string {
  const out: string[] = [];
  const paired = Math.min(a.length, b.length);
  for (let i = 0; i < paired; i++) out.push(a[i], b[i]);
  return out.join("") + a.slice(paired) + b.slice(paired);
}

const cases = [
  ["xy", "ab", "xayb"], ["sun", "t", "stun"], ["e", "fg", "efg"],
  ["q", "r", "qr"], ["aaa", "bb", "ababa"],
  ["a".repeat(100), "b".repeat(100), "ab".repeat(100)],
];
for (const [a, b, expected] of cases) {
  strictEqual(mergeByIndex(a, b), expected);
  strictEqual(mergeAlternately(a, b), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
