function sumOneBitAtATime(a: number, b: number): number {
  let out = 0;
  let carry = 0;
  for (let flag = 1; flag !== 0; flag <<= 1) {
    const left = (a & flag) === 0 ? 0 : 1;
    const right = (b & flag) === 0 ? 0 : 1;
    const different = left ^ right;
    if (different ^ carry) out |= flag;
    carry = (left & right) | (different & carry);
  }
  return out;
}

function getSum(a: number, b: number): number {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

const cases = [
  [0, 0, 0], [5, 3, 8], [18, 9, 27], [-1, 1, 0],
  [-9, 4, -5], [-6, -13, -19], [-1000, -1000, -2000],
  [1000, 1000, 2000], [511, 1, 512], [0, -23, -23],
];
for (const [a, b, expected] of cases) {
  for (const solve of [sumOneBitAtATime, getSum]) {
    if (solve(a, b) !== expected) throw new Error(`${solve.name}: ${a}, ${b}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
