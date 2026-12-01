import assert from "node:assert/strict"

function brute(nums) {
  for (const candidate of nums) {
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 2 > nums.length) return candidate
  }
  throw new Error("missing majority")
}

function frequency(nums) {
  const counts = new Map()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  for (const [value, count] of counts) {
    if (count * 2 > nums.length) return value
  }
  throw new Error("missing majority")
}

function vote(nums) {
  let candidate = 0
  let balance = 0
  for (const value of nums) {
    if (balance === 0) candidate = value
    balance += value === candidate ? 1 : -1
  }
  return candidate
}

const cases = [[[7], 7], [[0, -1, 0, -1, -1], -1], [[9, 8, 7, 9, 9], 9], [[2, 1, 1, 2, 2, 2], 2], [[1000000000, -1000000000, 1000000000], 1000000000]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) assert.equal(solve(nums), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
