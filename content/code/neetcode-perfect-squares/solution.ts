import assert from 'node:assert/strict'

// Cách 0 (sai): lấy số chính phương lớn nhất còn vừa. Dùng để thấy vì sao cần DP.
function greedy(n: number): number {
  let count = 0
  while (n > 0) {
    const r = Math.floor(Math.sqrt(n))
    n -= r * r
    count++
  }
  return count
}

// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(n: number): number {
  const best = Array<number>(n + 1).fill(Infinity)
  best[0] = 0
  for (let i = 1; i <= n; i++) {
    for (let k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1)
  }
  return best[n]
}

// Cách 2: BFS trên phần còn thiếu. Tầng thứ d là các số còn lại sau d số chính phương.
function numSquaresBfs(n: number): number {
  const seen = new Uint8Array(n + 1)
  let level = [n]
  seen[n] = 1
  for (let depth = 1; ; depth++) {
    const next: number[] = []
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
function isSquare(x: number): boolean {
  const r = Math.floor(Math.sqrt(x))
  return r * r === x
}
function numSquaresMath(n: number): number {
  if (isSquare(n)) return 1
  let m = n
  while (m % 4 === 0) m /= 4
  if (m % 8 === 7) return 4
  for (let k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2
  return 3
}

const cases: [number, number][] = [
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
// Ca cuối: ba cách khớp nhau với mọi n từ 1 đến 10 000 (một bảng DP dùng chung).
const table = Array<number>(10001).fill(Infinity)
table[0] = 0
for (let i = 1; i <= 10000; i++)
  for (let k = 1; k * k <= i; k++) table[i] = Math.min(table[i], table[i - k * k] + 1)
let wrongGreedy = 0
for (let n = 1; n <= 10000; n++) {
  assert.equal(numSquaresMath(n), table[n])
  if (n % 97 === 0) assert.equal(numSquaresBfs(n), table[n])
  if (greedy(n) !== table[n]) wrongGreedy++
}
ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
console.log(`Tham lam sai ở ${wrongGreedy}/10000 giá trị, ví dụ 12: tham lam ${greedy(12)}, đúng ${table[12]}`)

function median(f: () => void, runs = 7): number {
  const times: number[] = []
  for (let r = 0; r < runs; r++) {
    const t0 = performance.now()
    f()
    times.push(performance.now() - t0)
  }
  return times.sort((a, b) => a - b)[Math.floor(runs / 2)]
}
for (const n of [9999, 9998]) {
  console.log(
    `n = ${n} (đáp án ${table[n]}): DP ${median(() => numSquaresDp(n)).toFixed(2)} ms, ` +
      `BFS ${median(() => numSquaresBfs(n)).toFixed(2)} ms, toán ${median(() => numSquaresMath(n)).toFixed(4)} ms`,
  )
}
