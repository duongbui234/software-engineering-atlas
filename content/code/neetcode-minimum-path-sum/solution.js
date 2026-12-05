// LeetCode 64. Minimum Path Sum: tổng nhỏ nhất từ góc trên trái tới góc dưới phải.
// ---- lời giải
// Từ ô (r, c) tới đích tốn ít nhất bao nhiêu?
function minMemo(grid) {
  const m = grid.length, n = grid[0].length
  const cache = new Map()
  function cost(r, c) {
    if (r === m - 1 && c === n - 1) return grid[r][c]
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    let best = Infinity
    if (r + 1 < m) best = Math.min(best, cost(r + 1, c))
    if (c + 1 < n) best = Math.min(best, cost(r, c + 1))
    cache.set(key, grid[r][c] + best)
    return grid[r][c] + best
  }
  return cost(0, 0)
}

// Một hàng: row[c] là tổng nhỏ nhất từ góc xuất phát tới ô (r, c).
function minRow(grid) {
  const n = grid[0].length
  const row = Array(n).fill(Infinity)
  row[0] = 0
  for (const line of grid) {
    row[0] += line[0]
    for (let c = 1; c < n; c++) row[c] = Math.min(row[c], row[c - 1]) + line[c]
  }
  return row[n - 1]
}
// ---- hết lời giải

// Ghi đè ngay trên lưới đầu vào: O(1) bộ nhớ phụ, nhưng làm hỏng dữ liệu của người gọi.
function minInPlace(grid) {
  const m = grid.length, n = grid[0].length
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (r === 0 && c === 0) continue
      const up = r > 0 ? grid[r - 1][c] : Infinity
      const left = c > 0 ? grid[r][c - 1] : Infinity
      grid[r][c] += Math.min(up, left)
    }
  }
  return grid[m - 1][n - 1]
}

function minBrute(grid, r = 0, c = 0, visits = { calls: 0 }) {
  visits.calls++
  const m = grid.length, n = grid[0].length
  if (r === m - 1 && c === n - 1) return grid[r][c]
  let best = Infinity
  if (r + 1 < m) best = Math.min(best, minBrute(grid, r + 1, c, visits))
  if (c + 1 < n) best = Math.min(best, minBrute(grid, r, c + 1, visits))
  return grid[r][c] + best
}

// ---- kiểm tra
const filled = (m, n, v) => Array.from({ length: m }, () => Array(n).fill(v))
const copy = (g) => g.map((line) => [...line])

const cases = [
  [[[2, 4, 1], [1, 7, 3], [5, 1, 2]], 11],
  [[[1, 2, 9], [5, 9, 9], [1, 1, 1]], 9],
  [[[0]], 0],
  [[[3, 1, 4, 1, 5]], 14],
  [[[3], [1], [4]], 8],
  [filled(200, 200, 200), 79800],
  [filled(200, 200, 0), 0],
  [[[1, 9, 9, 9], [1, 9, 1, 1], [1, 1, 1, 9], [9, 9, 1, 1]], 7],
]

let seed = 20261205
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647

let ok = 0
for (const [grid, want] of cases) {
  const before = JSON.stringify(grid)
  const same = minMemo(grid) === want && minRow(grid) === want && minInPlace(copy(grid)) === want
  if (same && JSON.stringify(grid) === before) ok++
}
// Ca cuối: 300 lưới ngẫu nhiên tới 7 × 7, giá trị 0..9, so với vét cạn.
let agree = true
for (let t = 0; t < 300; t++) {
  const m = 1 + Math.floor(rand() * 7), n = 1 + Math.floor(rand() * 7)
  const grid = Array.from({ length: m }, () => Array.from({ length: n }, () => Math.floor(rand() * 10)))
  const want = minBrute(grid)
  if (minMemo(grid) !== want || minRow(grid) !== want || minInPlace(copy(grid)) !== want) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)

