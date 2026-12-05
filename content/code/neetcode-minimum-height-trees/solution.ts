// BEGIN SOLUTION
function adjacency(n: number, edges: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  return adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
function distancesFrom(adj: number[][], start: number): number[] {
  const dist = new Array<number>(adj.length).fill(-1)
  dist[start] = 0
  const queue = [start]
  for (let head = 0; head < queue.length; head++) {
    const x = queue[head]
    for (const y of adj[x]) {
      if (dist[y] === -1) {
        dist[y] = dist[x] + 1
        queue.push(y)
      }
    }
  }
  return dist
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
function rootsByBruteForce(n: number, edges: number[][]): number[] {
  const adj = adjacency(n, edges)
  let best = Infinity
  let roots: number[] = []
  for (let r = 0; r < n; r++) {
    const height = Math.max(...distancesFrom(adj, r))
    if (height < best) {
      best = height
      roots = [r]
    } else if (height === best) roots.push(r)
  }
  return roots
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
function findMinHeightTrees(n: number, edges: number[][]): number[] {
  if (n === 1) return [0]
  const adj = adjacency(n, edges)
  const degree = adj.map((list) => list.length)
  let leaves: number[] = []
  for (let i = 0; i < n; i++) if (degree[i] === 1) leaves.push(i)
  let remaining = n
  while (remaining > 2) {
    remaining -= leaves.length
    const nextLeaves: number[] = []
    for (const leaf of leaves) {
      for (const y of adj[leaf]) {
        if (--degree[y] === 1) nextLeaves.push(y)
      }
    }
    leaves = nextLeaves
  }
  return leaves
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
function rootsByDiameter(n: number, edges: number[][]): number[] {
  const adj = adjacency(n, edges)
  const fromZero = distancesFrom(adj, 0)
  const a = fromZero.indexOf(Math.max(...fromZero))
  const fromA = distancesFrom(adj, a)
  const b = fromA.indexOf(Math.max(...fromA))
  // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
  const path = [b]
  while (path[path.length - 1] !== a) {
    const x = path[path.length - 1]
    path.push(adj[x].find((y) => fromA[y] === fromA[x] - 1)!)
  }
  const mid = Math.floor((path.length - 1) / 2)
  return path.length % 2 === 1 ? [path[mid]] : [path[mid], path[mid + 1]]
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

function randomTree(n: number, rand: () => number): number[][] {
  const edges: number[][] = []
  for (let i = 1; i < n; i++) edges.push([i, Math.floor(rand() * i)])
  return edges
}

const sorted = (xs: number[]) => [...xs].sort((x, y) => x - y).join(",")
const solvers = [rootsByBruteForce, findMinHeightTrees, rootsByDiameter]
const cases: [number, number[][], number[]][] = [
  [1, [], [0]],
  [2, [[0, 1]], [0, 1]],
  [4, [[1, 0], [1, 2], [1, 3]], [1]],
  [6, [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]], [3, 4]],
  [7, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], [3]],
]
let ok = 0
let total = 0
for (const [n, edges, expected] of cases) {
  total++
  if (solvers.every((solve) => sorted(solve(n, edges)) === sorted(expected))) ok++
}
// 300 cây ngẫu nhiên: ba cách phải trả cùng tập gốc.
const rand = mulberry32(310)
total++
let agree = true
for (let t = 0; t < 300; t++) {
  const n = 1 + Math.floor(rand() * 60)
  const edges = randomTree(n, rand)
  const answers = solvers.map((solve) => sorted(solve(n, edges)))
  if (answers[0] !== answers[1] || answers[1] !== answers[2]) agree = false
}
if (agree) ok++

// Đo ở giới hạn đề: đường thẳng 2·10⁴ đỉnh, trường hợp xấu nhất cho cách thử từng gốc.
const n = 20_000
const line = Array.from({ length: n - 1 }, (_, i) => [i, i + 1])
for (const solve of solvers) {
  const start = performance.now()
  const roots = solve(n, line)
  console.log(`${solve.name}: ${(performance.now() - start).toFixed(1)} ms, gốc ${roots}`)
}
console.log(`${ok}/${total} ca đúng`)
