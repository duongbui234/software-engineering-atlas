import assert from "node:assert/strict"

function scan(a: number[], k: number): boolean {
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - k); j < i; j++) {
      if (a[j] === a[i]) return true
    }
  }
  return false
}

function lastIndex(a: number[], k: number): boolean {
  const last = new Map<number, number>()
  for (let i = 0; i < a.length; i++) {
    const previous = last.get(a[i])
    if (previous !== undefined && i - previous <= k) return true
    last.set(a[i], i)
  }
  return false
}

function window(a: number[], k: number): boolean {
  const seen = new Set<number>()
  for (let i = 0; i < a.length; i++) {
    if (i > k) seen.delete(a[i - k - 1])
    if (seen.has(a[i])) return true
    seen.add(a[i])
  }
  return false
}

const cases: [number[], number, boolean][] = [
  [[7, -2, 7], 2, true],
  [[7, -2, 7], 1, false],
  [[9, 9], 0, false],
  [[0, 4, 0, 0], 1, true],
  [[-1000000000, 1000000000, -1000000000], 4, true],
  [[5], 25, false],
  [[6, 1, 4, 6], 3, true],
  [[6, 1, 4, 6], 2, false],
]
for (const [a, k, expected] of cases) {
  for (const solve of [scan, lastIndex, window]) assert.equal(solve(a, k), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
