function reverseString(n: number): number {
  const word = n.toString(2).padStart(32, "0");
  return parseInt(word.split("").reverse().join(""), 2);
}

function reverseBits(n: number): number {
  let reversed = 0;
  for (let step = 0; step < 32; step++) {
    reversed = (reversed << 1) | (n & 1);
    n >>>= 1;
  }
  return reversed;
}

function reverseGroups(word: number): number {
  word = ((word >>> 1) & 0x55555555) | ((word & 0x55555555) << 1);
  word = ((word >>> 2) & 0x33333333) | ((word & 0x33333333) << 2);
  word = ((word >>> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
  word = ((word >>> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
  return (word >>> 16) | (word << 16);
}

const cases = [
  [0, 0],
  [2, 0x40000000],
  [6, 0x60000000],
  [0x40000000, 2],
  [0x7ffffffe, 0x7ffffffe],
  [0x01020304, 0x20c04080],
  [0x55555554, 0x2aaaaaaa],
];
for (const [input, expected] of cases) {
  for (const solve of [reverseString, reverseBits, reverseGroups]) {
    if (solve(input) !== expected) throw new Error(`${solve.name}: ${input}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
