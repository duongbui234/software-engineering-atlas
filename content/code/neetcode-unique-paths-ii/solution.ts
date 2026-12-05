// LeetCode 63. Unique Paths II: đếm đường đi qua lưới có vật cản.
type Grid = number[][]

// ---- lời giải
// Đi từ ô (r, c) tới đích có bao nhiêu đường? Mọi giá trị đều ≤ đáp án.
function pathsMemo(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  const cache = new Map<number, number>()
  function walk(r: number, c: number): number {
    if (r >= m || c >= n || grid[r][c] === 1) return 0
    if (r === m - 1 && c === n - 1) return 1
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    const total = walk(r + 1, c) + walk(r, c + 1)
    cache.set(key, total)
    return total
  }
  return walk(0, 0)
}

// Một hàng: row[c] là số đường từ góc xuất phát tới ô (r, c).
function pathsRow(grid: Grid): number {
  const n = grid[0].length
  const row = Array(n).fill(0)
  row[0] = 1
  for (const line of grid) {
    for (let c = 0; c < n; c++) {
      if (line[c] === 1) row[c] = 0
      else if (c > 0) row[c] += row[c - 1]
    }
  }
  return row[n - 1]
}
// ---- hết lời giải

// Bảng đầy đủ: không đặt sẵn viền bằng 1, mỗi ô tự lấy ô trên và ô trái nếu có.
function pathsTable(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  const ways = Array.from({ length: m }, () => Array(n).fill(0))
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 1) continue
      if (r === 0 && c === 0) ways[r][c] = 1
      else ways[r][c] = (r > 0 ? ways[r - 1][c] : 0) + (c > 0 ? ways[r][c - 1] : 0)
    }
  }
  return ways[m - 1][n - 1]
}

function pathsBrute(grid: Grid, r = 0, c = 0, visits = { calls: 0 }): number {
  visits.calls++
  const m = grid.length, n = grid[0].length
  if (r >= m || c >= n || grid[r][c] === 1) return 0
  if (r === m - 1 && c === n - 1) return 1
  return pathsBrute(grid, r + 1, c, visits) + pathsBrute(grid, r, c + 1, visits)
}

// ---- kiểm tra
function filled(m: number, n: number, v = 0): Grid {
  return Array.from({ length: m }, () => Array(n).fill(v))
}

// Lưới 100 × 100 có tường ở cột 98 (hàng 1..99): đáp án là 1,
// nhưng phần lưới bên trái tường có ô lên tới C(195, 97) ≈ 10⁵⁷ đường.
const walled = filled(100, 100)
for (let r = 1; r < 100; r++) walled[r][98] = 1

const cases: [Grid, number][] = [
  [[[0, 0, 0], [0, 1, 0], [0, 0, 0]], 2],
  [[[0, 1], [0, 0]], 1],
  [[[1]], 0],
  [[[0]], 1],
  [[[0, 0], [0, 1]], 0],
  [[[0, 1, 0, 0]], 0],
  [[[0], [0], [1], [0]], 0],
  [filled(17, 18), 1166803110],
  [walled, 1],
]

let seed = 20261205
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647

let ok = 0
for (const [grid, expected] of cases) {
  if (pathsMemo(grid) === expected && pathsRow(grid) === expected && pathsTable(grid) === expected) ok++
}
// Ca cuối: 300 lưới ngẫu nhiên tới 8 × 8, khoảng 1/4 ô là vật cản, so với vét cạn.
let agree = true
for (let t = 0; t < 300; t++) {
  const m = 1 + Math.floor(rand() * 8), n = 1 + Math.floor(rand() * 8)
  const grid = Array.from({ length: m }, () => Array.from({ length: n }, () => (rand() < 0.25 ? 1 : 0)))
  const want = pathsBrute(grid)
  if (pathsMemo(grid) !== want || pathsRow(grid) !== want || pathsTable(grid) !== want) agree = false
}
if (agree) ok++
const total = cases.length + 1
console.log(`${ok}/${total} ca đúng`)

// Đo: vét cạn và ghi nhớ trên lưới 13 × 13 không vật cản.
const open = filled(13, 13)
const brute = { calls: 0 }
let t0 = performance.now()
pathsBrute(open, 0, 0, brute)
const bruteMs = performance.now() - t0
t0 = performance.now()
for (let i = 0; i < 1000; i++) pathsRow(open)
const rowMs = (performance.now() - t0) / 1000
console.log(`Lưới 13×13: vét cạn ${brute.calls} lượt gọi, ${bruteMs.toFixed(1)} ms; một hàng ${rowMs.toFixed(4)} ms`)
// Ô lớn nhất bên trái tường của lưới 100 × 100 (không tới được đích).
const big = (() => {
  const row = Array(100).fill(0)
  row[0] = 1
  let peak = 0
  for (const line of walled) {
    for (let c = 0; c < 100; c++) {
      if (line[c] === 1) row[c] = 0
      else if (c > 0) row[c] += row[c - 1]
      peak = Math.max(peak, row[c])
    }
  }
  return peak
})()
console.log(`Lưới có tường: ô lớn nhất ${big.toExponential(3)} đường, đáp án vẫn là ${pathsRow(walled)}`)
