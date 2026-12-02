import assert from "node:assert/strict"

function scan(s: string, low: number, high: number): boolean {
  const reachable = Array<boolean>(s.length).fill(false)
  reachable[0] = true
  for (let i = 1; i < s.length; i++) {
    if (s[i] === "1") continue
    for (let j = Math.max(0, i - high); j <= i - low; j++) {
      if (reachable[j]) {
        reachable[i] = true
        break
      }
    }
  }
  return reachable[s.length - 1]
}

function frontier(s: string, low: number, high: number): boolean {
  const queue = [0]
  let scanned = 0
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head]
    if (i === s.length - 1) return true
    const end = Math.min(s.length - 1, i + high)
    for (let j = Math.max(i + low, scanned + 1); j <= end; j++) {
      if (s[j] === "0") queue.push(j)
    }
    scanned = end
  }
  return false
}

function window(s: string, low: number, high: number): boolean {
  const reachable = Array<boolean>(s.length).fill(false)
  reachable[0] = true
  let count = 0
  for (let i = 1; i < s.length; i++) {
    const enter = i - low
    const leave = i - high - 1
    if (enter >= 0 && reachable[enter]) count++
    if (leave >= 0 && reachable[leave]) count--
    reachable[i] = s[i] === "0" && count > 0
  }
  return reachable[s.length - 1]
}

const cases: [string, number, number, boolean][] = [
  ["0010010", 2, 3, true],
  ["0011110", 2, 3, false],
  ["00", 1, 1, true],
  ["01", 1, 1, false],
  ["000100", 2, 2, false],
  ["00100", 1, 2, true],
  ["0101000", 2, 3, true],
  ["0000001", 1, 5, false],
  ["0000000", 4, 4, false],
]
for (const [s, low, high, expected] of cases) {
  for (const solve of [scan, frontier, window]) assert.equal(solve(s, low, high), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
