// LeetCode 1631 · Path With Minimum Effort
// Ba cách: Dijkstra minimax, tìm nhị phân trên ngưỡng + BFS, Kruskal + Union-Find.
// Chạy: node solution.js

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

// BEGIN SOLUTION
function minimumEffortDijkstra(heights) {
  const rows = heights.length, cols = heights[0].length
  const best = new Array(rows * cols).fill(Infinity)
  best[0] = 0
  const heap = new MinHeap()
  heap.push(0, 0)
  while (heap.size > 0) {
    const [effort, cell] = heap.pop()
    if (effort > best[cell]) continue // bản ghi cũ
    if (cell === rows * cols - 1) return effort
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const next = Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]))
      if (next < best[nr * cols + nc]) {
        best[nr * cols + nc] = next
        heap.push(next, nr * cols + nc)
      }
    }
  }
  return 0
}

function minimumEffortBinarySearch(heights) {
  let lo = 0, hi = 1_000_000
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (reachable(heights, mid)) hi = mid
    else lo = mid + 1
  }
  return lo
}

function reachable(heights, limit) {
  const rows = heights.length, cols = heights[0].length
  const seen = new Uint8Array(rows * cols)
  const queue = [0]
  seen[0] = 1
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head]
    if (cell === rows * cols - 1) return true
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const id = nr * cols + nc
      if (seen[id] || Math.abs(heights[nr][nc] - heights[r][c]) > limit) continue
      seen[id] = 1
      queue.push(id)
    }
  }
  return false
}

function minimumEffortKruskal(heights) {
  const rows = heights.length, cols = heights[0].length
  const last = rows * cols - 1
  if (last === 0) return 0
  const edges = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) edges.push([Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1])
      if (r + 1 < rows) edges.push([Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c])
    }
  }
  edges.sort((a, b) => a[0] - b[0])
  const parent = Array.from({ length: rows * cols }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (const [w, a, b] of edges) {
    parent[find(a)] = find(b)
    if (find(0) === find(last)) return w
  }
  return 0
}
// END SOLUTION

class MinHeap {
  keys = []
  vals = []
  get size() { return this.keys.length }
  push(k, v) {
    this.keys.push(k); this.vals.push(v)
    let i = this.keys.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (this.keys[p] <= this.keys[i]) break
      this.swap(i, p); i = p
    }
  }
  pop() {
    const top = [this.keys[0], this.vals[0]]
    const k = this.keys.pop(), v = this.vals.pop()
    if (this.keys.length > 0) {
      this.keys[0] = k; this.vals[0] = v
      let i = 0
      for (;;) {
        const l = 2 * i + 1, r = l + 1
        let m = i
        if (l < this.keys.length && this.keys[l] < this.keys[m]) m = l
        if (r < this.keys.length && this.keys[r] < this.keys[m]) m = r
        if (m === i) break
        this.swap(i, m); i = m
      }
    }
    return top
  }
  swap(a, b) {
    ;[this.keys[a], this.keys[b]] = [this.keys[b], this.keys[a]]
    ;[this.vals[a], this.vals[b]] = [this.vals[b], this.vals[a]]
  }
}

let seed = 2026
function rand(n) {
  seed = (seed * 48271) % 2147483647
  return seed % n
}

const cases = [
  [[[5]], 0],
  [[[1, 10, 1], [1, 10, 1], [1, 1, 1]], 0],
  [[[1, 3], [6, 2]], 2],
  [[[1, 9, 1, 2, 3], [2, 9, 2, 9, 4], [3, 4, 3, 9, 5]], 1],
  [[[1, 4, 2, 8]], 6],
  [[[3], [3], [10]], 7],
]
const solvers = [minimumEffortDijkstra, minimumEffortBinarySearch, minimumEffortKruskal]
let ok = 0
for (const [grid, want] of cases) {
  if (solvers.every((f) => f(grid) === want)) ok++
  else console.log("sai:", JSON.stringify(grid))
}
let agree = true
for (let t = 0; t < 300; t++) {
  const rows = 1 + rand(6), cols = 1 + rand(6)
  const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 1 + rand(20)))
  const a = minimumEffortDijkstra(grid)
  if (minimumEffortBinarySearch(grid) !== a || minimumEffortKruskal(grid) !== a) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
