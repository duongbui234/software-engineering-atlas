function plusOneFull(digits: number[]): number[] {
  const result = Array<number>(digits.length + 1).fill(0)
  let carry = 1
  for (let i = digits.length - 1; i >= 0; i--) {
    const sum = digits[i] + carry
    result[i + 1] = sum % 10
    carry = Math.trunc(sum / 10)
  }
  result[0] = carry
  return carry === 0 ? result.slice(1) : result
}

function plusOne(digits: number[]): number[] {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++
      return digits
    }
    digits[i] = 0
  }
  return [1, ...digits]
}

const cases: [number[], number[]][] = [
  [[0], [1]],
  [[8], [9]],
  [[1, 2, 9, 9], [1, 3, 0, 0]],
  [[9, 0, 9], [9, 1, 0]],
  [[9], [1, 0]],
  [Array(100).fill(9), [1, ...Array(100).fill(0)]],
  [[1, ...Array(99).fill(0)], [1, ...Array(98).fill(0), 1]],
]
for (const [digits, want] of cases) {
  for (const solve of [plusOneFull, plusOne]) {
    if (String(solve([...digits])) !== String(want)) throw new Error(String(digits))
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
