import assert from 'node:assert/strict'

// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(n) {
  const best = Array(n + 1).fill(Infinity)
  best[0] = 0
  for (let i = 1; i <= n; i++) {
    for (let k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1)
  }
  return best[n]
}

// Cách 2: BFS trên phần còn thiếu. Tầng thứ d là các số còn lại sau d số chính phương.
function numSquaresBfs(n) {
  const seen = new Uint8Array(n + 1)
  let level = [n]
  seen[n] = 1
  for (let depth = 1; ; depth++) {
    const next = []
    for (const rest of level) {
      for (let k = 1; k * k <= rest; k++) {
        const left = rest - k * k
        if (left === 0) return depth
        if (!seen[left]) {
          seen[left] = 1
          next.push(left)
        }
      }
    }
    level = next
  }
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
function isSquare(x) {
  const r = Math.floor(Math.sqrt(x))
  return r * r === x
}
function numSquaresMath(n) {
  if (isSquare(n)) return 1
  let m = n
  while (m % 4 === 0) m /= 4
  if (m % 8 === 7) return 4
  for (let k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2
  return 3
}

const cases = [
  [1, 1], [2, 2], [3, 3], [4, 1], [7, 4], [12, 3], [13, 2],
  [43, 3], [9999, 4], [10000, 1], [9975, 4], [7168, 4],
]
let ok = 0
for (const [n, expected] of cases) {
  assert.equal(numSquaresDp(n), expected)
  assert.equal(numSquaresBfs(n), expected)
  assert.equal(numSquaresMath(n), expected)
  ok++
}
// Ca cuối: cách toán khớp với một bảng DP dùng chung cho mọi n từ 1 đến 10 000.
const table = Array(10001).fill(Infinity)
table[0] = 0
for (let i = 1; i <= 10000; i++)
  for (let k = 1; k * k <= i; k++) table[i] = Math.min(table[i], table[i - k * k] + 1)
for (let n = 1; n <= 10000; n++) assert.equal(numSquaresMath(n), table[n])
ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
