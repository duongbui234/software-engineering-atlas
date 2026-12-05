// LeetCode 1631 · Path With Minimum Effort
// Ba cách: Dijkstra minimax, tìm nhị phân trên ngưỡng + BFS, Kruskal + Union-Find.
// Chạy: node solution.ts

// BEGIN SOLUTION
// Cách 1: Dijkstra, giá của một đường là bước chênh lớn nhất trên đường.
function minimumEffortDijkstra(heights: number[][]): number {
  const rows = heights.length, cols = heights[0].length
  const best = new Array<number>(rows * cols).fill(Infinity)
  best[0] = 0
  const heap = new MinHeap()
  heap.push(0, 0)
  while (heap.size > 0) {
    const [effort, cell] = heap.pop()
    if (effort > best[cell]) continue // bản ghi cũ, đã có giá tốt hơn
    if (cell === rows * cols - 1) return effort
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const step = Math.abs(heights[nr][nc] - heights[r][c])
      const next = Math.max(effort, step)
      if (next < best[nr * cols + nc]) {
        best[nr * cols + nc] = next
        heap.push(next, nr * cols + nc)
      }
    }
  }
  return 0
}

// Cách 2: tìm ngưỡng nhỏ nhất mà BFS chỉ đi qua bước chênh <= ngưỡng vẫn tới đích.
function minimumEffortBinarySearch(heights: number[][]): number {
  let lo = 0, hi = 1_000_000
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (reachable(heights, mid)) hi = mid
    else lo = mid + 1
  }
  return lo
}

function reachable(heights: number[][], limit: number): boolean {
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

// Cách 3: xếp cạnh theo bước chênh, nối dần đến khi góc đầu và góc cuối chung nhóm.
function minimumEffortKruskal(heights: number[][]): number {
  const rows = heights.length, cols = heights[0].length
  const edges: [number, number, number][] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) edges.push([Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1])
      if (r + 1 < rows) edges.push([Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c])
    }
  }
  edges.sort((a, b) => a[0] - b[0])
  const dsu = new DSU(rows * cols)
  const last = rows * cols - 1
  if (last === 0) return 0
  for (const [w, a, b] of edges) {
    dsu.union(a, b)
    if (dsu.find(0) === dsu.find(last)) return w
  }
  return 0
}
// END SOLUTION

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

class MinHeap {
  keys: number[] = []
  vals: number[] = []
  get size() { return this.keys.length }
  push(k: number, v: number) {
    this.keys.push(k); this.vals.push(v)
    let i = this.keys.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (this.keys[p] <= this.keys[i]) break
      this.swap(i, p); i = p
    }
  }
  pop(): [number, number] {
    const top: [number, number] = [this.keys[0], this.vals[0]]
    const k = this.keys.pop()!, v = this.vals.pop()!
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
  swap(a: number, b: number) {
    ;[this.keys[a], this.keys[b]] = [this.keys[b], this.keys[a]]
    ;[this.vals[a], this.vals[b]] = [this.vals[b], this.vals[a]]
  }
}

class DSU {
  parent: Int32Array
  size: Int32Array
  constructor(n: number) {
    this.parent = new Int32Array(n).map((_, i) => i)
    this.size = new Int32Array(n).fill(1)
  }
  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]]
      x = this.parent[x]
    }
    return x
  }
  union(a: number, b: number): boolean {
    a = this.find(a); b = this.find(b)
    if (a === b) return false
    if (this.size[a] < this.size[b]) [a, b] = [b, a]
    this.parent[b] = a
    this.size[a] += this.size[b]
    return true
  }
}

// Sinh số giả ngẫu nhiên Park-Miller, giống nhau ở mọi ngôn ngữ.
let seed = 2026
function rand(n: number): number {
  seed = (seed * 48271) % 2147483647
  return seed % n
}

const cases: [number[][], number][] = [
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
// Ca 7: 300 lưới ngẫu nhiên, ba cách phải cho cùng đáp án.
let agree = true
for (let t = 0; t < 300; t++) {
  const rows = 1 + rand(6), cols = 1 + rand(6)
  const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 1 + rand(20)))
  const a = minimumEffortDijkstra(grid)
  if (minimumEffortBinarySearch(grid) !== a || minimumEffortKruskal(grid) !== a) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)

// Đo thời gian trên lưới 100 × 100 (giới hạn của đề) và 1000 × 1000.
if (process.argv.includes("--bench")) {
  for (const n of [100, 1000]) {
    const grid = Array.from({ length: n }, () => Array.from({ length: n }, () => 1 + rand(1_000_000)))
    for (const f of solvers) {
      const t0 = performance.now()
      const answer = f(grid)
      console.log(`${n}×${n} ${f.name}: ${answer}, ${(performance.now() - t0).toFixed(1)} ms`)
    }
  }
}
