import assert from "node:assert/strict"

function scan(target: number, a: number[]): number {
  let best = a.length + 1
  for (let left = 0; left < a.length; left++) {
    let sum = 0
    for (let right = left; right < a.length; right++) {
      sum += a[right]
      if (sum >= target) {
        best = Math.min(best, right - left + 1)
        break
      }
    }
  }
  return best <= a.length ? best : 0
}

function prefixSearch(target: number, a: number[]): number {
  const prefix = [0]
  for (const x of a) prefix.push(prefix[prefix.length - 1] + x)
  const n = a.length
  let best = n + 1
  for (let left = 0; left < n; left++) {
    let lo = left + 1
    let hi = n + 1
    const need = prefix[left] + target
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2)
      if (prefix[mid] < need) lo = mid + 1
      else hi = mid
    }
    if (lo <= n) best = Math.min(best, lo - left)
  }
  return best <= n ? best : 0
}

function window(target: number, a: number[]): number {
  let left = 0
  let sum = 0
  let best = a.length + 1
  for (let right = 0; right < a.length; right++) {
    sum += a[right]
    while (sum >= target) {
      best = Math.min(best, right - left + 1)
      sum -= a[left++]
    }
  }
  return best <= a.length ? best : 0
}

const cases: [number, number[], number][] = [
  [7, [2, 1, 5, 2, 3, 2], 2],
  [15, [5, 5, 5], 3],
  [16, [5, 5, 5], 0],
  [9, [1, 9, 1], 1],
  [5, [1, 1, 1, 1, 1, 1], 5],
  [6, [1, 2, 3, 4, 5], 2],
  [1000000000, [10000, 10000, 10000], 0],
  [3, [1, 1, 1, 4], 1],
]
for (const [target, a, expected] of cases) {
  for (const solve of [scan, prefixSearch, window]) assert.equal(solve(target, a), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
