function digitSquareSum(n: number): number {
  let sum = 0
  while (n > 0) {
    const digit = n % 10
    sum += digit * digit
    n = Math.trunc(n / 10)
  }
  return sum
}

function happySet(n: number): boolean {
  const seen = new Set<number>()
  while (n !== 1 && !seen.has(n)) {
    seen.add(n)
    n = digitSquareSum(n)
  }
  return n === 1
}

function happyFloyd(n: number): boolean {
  let slow = n
  let fast = n
  do {
    slow = digitSquareSum(slow)
    fast = digitSquareSum(digitSquareSum(fast))
  } while (slow !== fast)
  return slow === 1
}

const cases: [number, boolean][] = [[1, true], [7, true], [23, true], [4, false], [11, false], [2147483647, false]]
for (const [n, want] of cases) {
  if (happySet(n) !== want || happyFloyd(n) !== want) throw new Error(String(n))
}
for (let n = 1; n <= 10000; n++) {
  if (happySet(n) !== happyFloyd(n)) throw new Error(String(n))
}
console.log(`${cases.length}/${cases.length} ca đúng`)
