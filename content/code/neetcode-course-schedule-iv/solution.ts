// BEGIN SOLUTION
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
function graphOf(n: number, prerequisites: number[][]): number[][] {
  const next: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of prerequisites) next[a].push(b)
  return next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
function checkByDfs(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const next = graphOf(n, prerequisites)
  return queries.map(([u, v]) => {
    const seen = new Array<boolean>(n).fill(false)
    const stack = [u]
    seen[u] = true
    while (stack.length > 0) {
      const x = stack.pop()!
      for (const y of next[x]) {
        if (y === v) return true
        if (!seen[y]) {
          seen[y] = true
          stack.push(y)
        }
      }
    }
    return false
  })
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
function checkByFloyd(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const reach = Array.from({ length: n }, () => new Array<boolean>(n).fill(false))
  for (const [a, b] of prerequisites) reach[a][b] = true
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (!reach[i][k]) continue
      for (let j = 0; j < n; j++) {
        if (reach[k][j]) reach[i][j] = true
      }
    }
  }
  return queries.map(([u, v]) => reach[u][v])
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
function checkIfPrerequisite(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const next = graphOf(n, prerequisites)
  const indegree = new Array<number>(n).fill(0)
  for (const [, b] of prerequisites) indegree[b]++
  // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
  const before = Array.from({ length: n }, () => new Array<boolean>(n).fill(false))
  const queue: number[] = []
  for (let i = 0; i < n; i++) if (indegree[i] === 0) queue.push(i)
  for (let head = 0; head < queue.length; head++) {
    const a = queue[head]
    for (const b of next[a]) {
      before[b][a] = true
      for (let c = 0; c < n; c++) if (before[a][c]) before[b][c] = true
      if (--indegree[b] === 0) queue.push(b)
    }
  }
  return queries.map(([u, v]) => before[v][u])
}
// END SOLUTION

function mulberry32(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// DAG ngẫu nhiên: xáo nhãn rồi chỉ nối từ vị trí nhỏ sang vị trí lớn.
function randomDag(n: number, p: number, rand: () => number): number[][] {
  const label = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[label[i], label[j]] = [label[j], label[i]]
  }
  const edges: number[][] = []
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) if (rand() < p) edges.push([label[i], label[j]])
  }
  return edges
}

const solvers = [checkByDfs, checkByFloyd, checkIfPrerequisite]
const cases: [number, number[][], number[][], boolean[]][] = [
  [2, [[1, 0]], [[0, 1], [1, 0]], [false, true]],
  [2, [], [[1, 0], [0, 1]], [false, false]],
  [3, [[1, 2], [1, 0], [2, 0]], [[1, 0], [1, 2]], [true, true]],
  [4, [[0, 1], [1, 2], [2, 3]], [[0, 3], [3, 0], [1, 3]], [true, false, true]],
  [5, [[0, 1], [0, 2], [3, 4]], [[0, 4], [3, 4], [1, 2], [0, 2]], [false, true, false, true]],
]
let ok = 0
let total = 0
for (const [n, pre, queries, expected] of cases) {
  total++
  if (solvers.every((solve) => JSON.stringify(solve(n, pre, queries)) === JSON.stringify(expected))) ok++
}
// Ca ngẫu nhiên: 200 DAG, ba cách phải trả cùng đáp án.
const rand = mulberry32(1462)
total++
let agree = true
for (let t = 0; t < 200; t++) {
  const n = 2 + Math.floor(rand() * 30)
  const pre = randomDag(n, rand() * 0.4, rand)
  const queries = Array.from({ length: 40 }, () => {
    const u = Math.floor(rand() * n)
    let v = Math.floor(rand() * (n - 1))
    if (v >= u) v++
    return [u, v]
  })
  const answers = solvers.map((solve) => JSON.stringify(solve(n, pre, queries)))
  if (answers[0] !== answers[1] || answers[1] !== answers[2]) agree = false
}
if (agree) ok++

// Đo ở giới hạn đề: 100 môn, 4 950 điều kiện (đồ thị đầy đủ), 10⁴ câu hỏi.
const big = randomDag(100, 1, mulberry32(7))
const bigQueries = Array.from({ length: 10_000 }, (_, i) => [i % 100, (i * 37 + 1) % 100]).filter(([u, v]) => u !== v)
for (const solve of solvers) {
  const times: number[] = []
  for (let run = 0; run < 5; run++) {
    const start = performance.now()
    solve(100, big, bigQueries)
    times.push(performance.now() - start)
  }
  times.sort((x, y) => x - y)
  console.log(`${solve.name}: trung vị ${times[2].toFixed(1)} ms`)
}
console.log(`${ok}/${total} ca đúng`)
