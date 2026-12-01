import { deepStrictEqual, strictEqual } from "node:assert";

function digitSquareSum(n: number): number {
  let sum = 0;
  while (n > 0) {
    const digit = n % 10;
    sum += digit * digit;
    n = Math.trunc(n / 10);
  }
  return sum;
}

function isHappy(n: number): boolean {
  let slow = n;
  let fast = n;
  do {
    slow = digitSquareSum(slow);
    fast = digitSquareSum(digitSquareSum(fast));
  } while (slow !== fast);
  return slow === 1;
}

function plusOne(digits: number[]): number[] {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++;
      return digits;
    }
    digits[i] = 0;
  }
  return [1, ...digits];
}

function pow(base: number, exponent: number): number {
  if (exponent < 0) {
    base = 1 / base;
    exponent = -exponent;
  }
  let result = 1;
  while (exponent > 0) {
    if (exponent % 2 === 1) result *= base;
    exponent = Math.trunc(exponent / 2);
    if (exponent > 0) base *= base;
  }
  return result;
}

function multiply(a: string, b: string): string {
  const columns = new Array<number>(a.length + b.length).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      columns[i + j + 1] += Number(a[i]) * Number(b[j]);
    }
  }
  for (let i = columns.length - 1; i > 0; i--) {
    columns[i - 1] += Math.trunc(columns[i] / 10);
    columns[i] %= 10;
  }
  return columns.join("").replace(/^0+/, "") || "0";
}

function reverse(n: number): number {
  let result = 0;
  while (n !== 0) {
    const digit = n % 10;
    n = Math.trunc(n / 10);
    if (result > 214748364 || (result === 214748364 && digit > 7) ||
        result < -214748364 || (result === -214748364 && digit < -8)) return 0;
    result = result * 10 + digit;
  }
  return result;
}

strictEqual(isHappy(7), true);
strictEqual(isHappy(2), false);
deepStrictEqual(plusOne([2, 9, 9]), [3, 0, 0]);
deepStrictEqual(plusOne([9, 9]), [1, 0, 0]);
strictEqual(pow(2, -3), 0.125);
strictEqual(pow(-1, -2147483648), 1);
strictEqual(multiply("23", "47"), "1081");
strictEqual(multiply("0", "88"), "0");
strictEqual(reverse(-1200), -21);
strictEqual(reverse(1534236469), 0);
strictEqual(reverse(-2147483412), -2143847412);
console.log("11/11 ca đúng");
