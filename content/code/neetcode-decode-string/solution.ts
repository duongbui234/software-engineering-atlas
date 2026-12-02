import { deepStrictEqual } from "node:assert";

function decodeString(s: string): string {
  const frames: { prefix: string[]; count: number }[] = [];
  let text: string[] = [];
  let count = 0;
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") {
      count = count * 10 + Number(ch);
    } else if (ch === "[") {
      frames.push({ prefix: text, count });
      text = [];
      count = 0;
    } else if (ch === "]") {
      const frame = frames.pop()!;
      frame.prefix.push(text.join("").repeat(frame.count));
      text = frame.prefix;
    } else {
      text.push(ch);
    }
  }
  return text.join("");
}

const cases : [string, string][] = [
  ["2[x3[y]]z", "xyyyxyyyz"],
  ["a12[b]c", "abbbbbbbbbbbbc"],
  ["3[ab]2[z]m", "abababzzm"],
  ["leaf", "leaf"],
  ["1[1[x]]", "x"],
  ["2[a2[b]c]", "abbcabbc"],
  ["10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"],
];
for (const [input, expected] of cases) {
  deepStrictEqual(decodeString(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
