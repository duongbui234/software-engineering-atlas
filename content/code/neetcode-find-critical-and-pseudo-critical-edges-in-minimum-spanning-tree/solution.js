// LeetCode 1489 · Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree
// Kruskal một lần lấy giá MST, rồi với từng cạnh chạy lại Kruskal khi bỏ nó và khi ép nó.
// Đối chiếu với định nghĩa: duyệt mọi tập n - 1 cạnh trên đồ thị nhỏ.
// Chạy: node solution.js

class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i)
    this.size = new Array(n).fill(1)
  }
  find(x) {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]]
      x = this.parent[x]
    }
    return x
  }
  union(a, b) {
    a = this.find(a); b = this.find(b)
    if (a === b) return false
    if (this.size[a] < this.size[b]) [a, b] = [b, a]
    this.parent[b] = a
    this.size[a] += this.size[b]
    return true
  }
}

// BEGIN SOLUTION
function findCriticalAndPseudoCriticalEdges(n, edges) {
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2])

  function mstWeight(skip, force) {
    const dsu = new DSU(n)
    let weight = 0, used = 0
    if (force >= 0) {
      const [a, b, w] = edges[force]
      dsu.union(a, b)
      weight += w
      used++
    }
    for (const i of order) {
      if (i === skip) continue
      const [a, b, w] = edges[i]
      if (dsu.union(a, b)) {
        weight += w
        used++
      }
    }
    return used === n - 1 ? weight : Infinity
  }

  const base = mstWeight(-1, -1)
  const critical = [], pseudo = []
  for (let i = 0; i < edges.length; i++) {
    if (mstWeight(i, -1) > base) critical.push(i) // thiếu nó thì đắt hơn hoặc đứt
    else if (mstWeight(-1, i) === base) pseudo.push(i) // có nó vẫn đạt giá tốt nhất
  }
  return [critical, pseudo]
}
// END SOLUTION

function bruteForce(n, edges) {
  const m = edges.length
  let best = Infinity
  const inAll = new Array(m).fill(false), inSome = new Array(m).fill(false)
  const pick = []
  function choose(start) {
    if (pick.length === n - 1) {
      const dsu = new DSU(n)
      let w = 0
      for (const i of pick) {
        if (!dsu.union(edges[i][0], edges[i][1])) return
        w += edges[i][2]
      }
      if (w < best) {
        best = w
        for (let i = 0; i < m; i++) inAll[i] = inSome[i] = pick.includes(i)
      } else if (w === best) {
        for (let i = 0; i < m; i++) {
          if (pick.includes(i)) inSome[i] = true
          else inAll[i] = false
        }
      }
      return
    }
    for (let i = start; i < m; i++) {
      pick.push(i)
      choose(i + 1)
      pick.pop()
    }
  }
  choose(0)
  const critical = [], pseudo = []
  for (let i = 0; i < m; i++) {
    if (inAll[i]) critical.push(i)
    else if (inSome[i]) pseudo.push(i)
  }
  return [critical, pseudo]
}

let seed = 2026
function rand(n) {
  seed = (seed * 48271) % 2147483647
  return seed % n
}

function randomGraph(n, extraOneIn, maxW) {
  const edges = [], has = new Set()
  for (let v = 1; v < n; v++) {
    const u = rand(v)
    edges.push([u, v, 1 + rand(maxW)])
    has.add(u * n + v)
  }
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      if (!has.has(a * n + b) && rand(extraOneIn) === 0) edges.push([a, b, 1 + rand(maxW)])
    }
  }
  return edges
}

const same = (x, y) => JSON.stringify(x.map((l) => [...l].sort((a, b) => a - b))) === JSON.stringify(y)

const cases = [
  [3, [[0, 1, 1], [1, 2, 2], [0, 2, 3]], [[0, 1], []]],
  [3, [[0, 1, 1], [1, 2, 1], [0, 2, 1]], [[], [0, 1, 2]]],
  [4, [[0, 1, 5], [1, 2, 3], [2, 3, 7]], [[0, 1, 2], []]],
  [4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1], [0, 2, 2]], [[], [0, 1, 2, 3]]],
  [5, [[0, 1, 1], [1, 2, 1], [2, 0, 1], [2, 3, 4], [3, 4, 2], [2, 4, 2]], [[4, 5], [0, 1, 2]]],
  [2, [[0, 1, 1000]], [[0], []]],
]
let ok = 0
for (const [n, edges, want] of cases) {
  if (same(findCriticalAndPseudoCriticalEdges(n, edges), want)) ok++
  else console.log("sai:", n, JSON.stringify(edges))
}
let agree = true
for (let t = 0; t < 200; t++) {
  const n = 2 + rand(5)
  const edges = randomGraph(n, 2, 3)
  if (!same(findCriticalAndPseudoCriticalEdges(n, edges), bruteForce(n, edges))) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
