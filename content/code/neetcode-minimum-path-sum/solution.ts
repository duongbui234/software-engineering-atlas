// LeetCode 64. Minimum Path Sum: tổng nhỏ nhất từ góc trên trái tới góc dưới phải.
type Grid = number[][]

// ---- lời giải
// Từ ô (r, c) tới đích tốn ít nhất bao nhiêu?
function minMemo(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  const cache = new Map<number, number>()
  function cost(r: number, c: number): number {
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
function minRow(grid: Grid): number {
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
function minInPlace(grid: Grid): number {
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

function minBrute(grid: Grid, r = 0, c = 0, visits = { calls: 0 }): number {
  visits.calls++
  const m = grid.length, n = grid[0].length
  if (r === m - 1 && c === n - 1) return grid[r][c]
  let best = Infinity
  if (r + 1 < m) best = Math.min(best, minBrute(grid, r + 1, c, visits))
  if (c + 1 < n) best = Math.min(best, minBrute(grid, r, c + 1, visits))
  return grid[r][c] + best
}

// Tham lam: mỗi bước chọn ô kề nhỏ hơn. Sai, chỉ để đối chiếu.
function greedy(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  let r = 0, c = 0, total = grid[0][0]
  while (r < m - 1 || c < n - 1) {
    if (r === m - 1) c++
    else if (c === n - 1) r++
    else if (grid[r + 1][c] < grid[r][c + 1]) r++
    else c++
    total += grid[r][c]
  }
  return total
}

// Dijkstra với đống nhị phân, coi lưới như đồ thị có trọng số ở đỉnh.
function minDijkstra(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  const dist = new Array(m * n).fill(Infinity)
  const heap: [number, number][] = []
  const push = (d: number, v: number) => {
    heap.push([d, v])
    let i = heap.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (heap[p][0] <= heap[i][0]) break
      ;[heap[p], heap[i]] = [heap[i], heap[p]]
      i = p
    }
  }
  const pop = (): [number, number] => {
    const top = heap[0], last = heap.pop()!
    if (heap.length > 0) {
      heap[0] = last
      let i = 0
      for (;;) {
        const l = 2 * i + 1, r = l + 1
        let s = i
        if (l < heap.length && heap[l][0] < heap[s][0]) s = l
        if (r < heap.length && heap[r][0] < heap[s][0]) s = r
        if (s === i) break
        ;[heap[s], heap[i]] = [heap[i], heap[s]]
        i = s
      }
    }
    return top
  }
  dist[0] = grid[0][0]
  push(dist[0], 0)
  while (heap.length > 0) {
    const [d, v] = pop()
    if (d > dist[v]) continue
    const r = Math.floor(v / n), c = v % n
    for (const [nr, nc] of [[r + 1, c], [r, c + 1]]) {
      if (nr < m && nc < n && d + grid[nr][nc] < dist[nr * n + nc]) {
        dist[nr * n + nc] = d + grid[nr][nc]
        push(dist[nr * n + nc], nr * n + nc)
      }
    }
  }
  return dist[m * n - 1]
}

// ---- kiểm tra
const filled = (m: number, n: number, v: number): Grid => Array.from({ length: m }, () => Array(n).fill(v))
const copy = (g: Grid): Grid => g.map((line) => [...line])

const cases: [Grid, number][] = [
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

// Đo: tham lam sai ở đâu, vét cạn đắt thế nào, Dijkstra so với một hàng.
console.log(`Tham lam trên ca thứ hai: ${greedy(cases[1][0])}, đáp án ${minRow(cases[1][0])}`)
const small = Array.from({ length: 13 }, () => Array.from({ length: 13 }, () => Math.floor(rand() * 10)))
const visits = { calls: 0 }
let t0 = performance.now()
minBrute(small, 0, 0, visits)
console.log(`Lưới 13×13: vét cạn ${visits.calls} lượt gọi, ${(performance.now() - t0).toFixed(1)} ms`)
const big = Array.from({ length: 200 }, () => Array.from({ length: 200 }, () => Math.floor(rand() * 201)))
const time = (f: () => number, runs: number) => {
  const ms: number[] = []
  let answer = 0
  for (let i = 0; i < runs; i++) {
    const s = performance.now()
    answer = f()
    ms.push(performance.now() - s)
  }
  ms.sort((a, b) => a - b)
  return [answer, ms[Math.floor(runs / 2)]]
}
const [a1, rowMs] = time(() => minRow(big), 21)
const [a2, dijMs] = time(() => minDijkstra(big), 21)
console.log(`Lưới 200×200: một hàng ${rowMs.toFixed(2)} ms, Dijkstra ${dijMs.toFixed(2)} ms, cùng đáp án ${a1 === a2 ? a1 : 'KHÁC'}`)
