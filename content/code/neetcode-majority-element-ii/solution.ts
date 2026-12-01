import assert from "node:assert/strict"

function brute(nums: number[]): number[] {
  const result: number[] = []
  for (const candidate of nums) {
    if (result.includes(candidate)) continue
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 3 > nums.length) result.push(candidate)
  }
  return result
}

function frequency(nums: number[]): number[] {
  const counts = new Map<number, number>()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  const result: number[] = []
  for (const [value, count] of counts) {
    if (count * 3 > nums.length) result.push(value)
  }
  return result
}

function vote(nums: number[]): number[] {
  let first = 0, second = 0, a = 0, b = 0
  for (const value of nums) {
    if (a > 0 && value === first) a++
    else if (b > 0 && value === second) b++
    else if (a === 0) { first = value; a = 1 }
    else if (b === 0) { second = value; b = 1 }
    else { a--; b-- }
  }

  let firstCount = 0, secondCount = 0
  for (const value of nums) {
    if (a > 0 && value === first) firstCount++
    else if (b > 0 && value === second) secondCount++
  }
  const result: number[] = []
  if (firstCount * 3 > nums.length) result.push(first)
  if (secondCount * 3 > nums.length) result.push(second)
  return result
}

const cases: [number[], number[]][] = [[[0], [0]], [[0, -4], [-4, 0]], [[5, 6, 7], []], [[1, 2, 3, 4, 5, 6, 7], []], [[2, 2, 1, 7, 8, 9], []], [[0, 1, 3, 0, 1, 0, 1], [0, 1]], [[-6, -6, 8, 3, 4, 1, 2, -6], [-6]], [[5, 5, 6, 7, 6, 8], []]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) {
    assert.deepEqual(solve(nums).sort((a, b) => a - b), expected)
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
