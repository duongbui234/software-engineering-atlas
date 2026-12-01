function reverseText(x: number): number {
  const text = String(x);
  const negative = x < 0;
  const digits = [...(negative ? text.slice(1) : text)].reverse().join("").replace(/^0+/, "");
  const limit = negative ? "2147483648" : "2147483647";
  if (digits.length === limit.length && digits > limit) return 0;
  return digits === "" ? 0 : Number((negative ? "-" : "") + digits);
}

function reverseDigits(x: number): number {
  let acc = 0;
  while (x !== 0) {
    const digit = x % 10;
    x = Math.trunc(x / 10);
    if (acc > 214748364 || (acc === 214748364 && digit > 7)) return 0;
    if (acc < -214748364 || (acc === -214748364 && digit < -8)) return 0;
    acc = acc * 10 + digit;
  }
  return acc;
}

const cases = [
  [72, 27],
  [-907, -709],
  [32000, 23],
  [-4600, -64],
  [0, 0],
  [-2147483648, 0],
  [2147483647, 0],
  [1463847412, 2147483641],
  [-1463847412, -2147483641],
  [1563847412, 0],
  [-1563847412, 0],
  [1000000003, 0],
];
for (const [x, want] of cases) {
  if (reverseText(x) !== want || reverseDigits(x) !== want) {
    throw new Error(`Sai ở đầu vào ${x}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
