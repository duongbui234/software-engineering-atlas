// LeetCode 1489 · Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree
// Cách chính: Kruskal một lần lấy giá MST, rồi với từng cạnh chạy lại Kruskal khi bỏ nó và khi ép nó.
// Đối chiếu: duyệt mọi tập n - 1 cạnh (định nghĩa), và cách tìm cầu theo từng nhóm trọng số (để đo).
// Chạy: node solution.ts   (thêm --bench để đo)

// BEGIN SOLUTION
function findCriticalAndPseudoCriticalEdges(n: number, edges: number[][]): number[][] {
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2])

  // Giá MST khi bỏ cạnh `skip` và/hoặc ép cạnh `force` vào trước; Infinity nếu không nối hết.
  function mstWeight(skip: number, force: number): number {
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
  const critical: number[] = [], pseudo: number[] = []
  for (let i = 0; i < edges.length; i++) {
    if (mstWeight(i, -1) > base) critical.push(i) // thiếu nó thì đắt hơn hoặc đứt
    else if (mstWeight(-1, i) === base) pseudo.push(i) // có nó vẫn đạt giá tốt nhất
  }
  return [critical, pseudo]
}
// END SOLUTION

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

// Định nghĩa: liệt kê mọi tập n - 1 cạnh tạo thành cây, giữ các cây có giá nhỏ nhất.
function bruteForce(n: number, edges: number[][]): number[][] {
  const m = edges.length
  let best = Infinity
  const inAll = new Array(m).fill(true), inSome = new Array(m).fill(false)
  const pick: number[] = []
  function choose(start: number) {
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
  const critical: number[] = [], pseudo: number[] = []
  for (let i = 0; i < m; i++) {
    if (inAll[i]) critical.push(i)
    else if (inSome[i]) pseudo.push(i)
  }
  return [critical, pseudo]
}

// Cách nhanh hơn để đo: xét từng nhóm cùng trọng số trên đồ thị đã co theo các nhóm đỉnh.
// Cạnh nối hai đầu đã chung nhóm thì không bao giờ vào MST; cạnh còn lại là cầu => critical.
function byBridges(n: number, edges: number[][]): number[][] {
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2])
  const dsu = new DSU(n)
  const critical: number[] = [], pseudo: number[] = []
  const adj = new Map<number, [number, number][]>()
  const disc = new Map<number, number>(), low = new Map<number, number>()
  let timer = 0
  const isBridge = new Set<number>()
  function dfs(u: number, viaEdge: number) {
    disc.set(u, timer); low.set(u, timer); timer++
    for (const [v, e] of adj.get(u)!) {
      if (e === viaEdge) continue
      if (!disc.has(v)) {
        dfs(v, e)
        low.set(u, Math.min(low.get(u)!, low.get(v)!))
        if (low.get(v)! > disc.get(u)!) isBridge.add(e)
      } else low.set(u, Math.min(low.get(u)!, disc.get(v)!))
    }
  }
  for (let i = 0; i < order.length; ) {
    let j = i
    while (j < order.length && edges[order[j]][2] === edges[order[i]][2]) j++
    adj.clear(); disc.clear(); low.clear(); isBridge.clear()
    const candidates: number[] = []
    for (let k = i; k < j; k++) {
      const e = order[k]
      const a = dsu.find(edges[e][0]), b = dsu.find(edges[e][1])
      if (a === b) continue
      candidates.push(e)
      if (!adj.has(a)) adj.set(a, [])
      if (!adj.has(b)) adj.set(b, [])
      adj.get(a)!.push([b, e]); adj.get(b)!.push([a, e])
    }
    for (const u of adj.keys()) if (!disc.has(u)) dfs(u, -1)
    for (const e of candidates) (isBridge.has(e) ? critical : pseudo).push(e)
    for (const e of candidates) dsu.union(edges[e][0], edges[e][1])
    i = j
  }
  return [critical.sort((a, b) => a - b), pseudo.sort((a, b) => a - b)]
}

let seed = 2026
function rand(n: number): number {
  seed = (seed * 48271) % 2147483647
  return seed % n
}

function randomGraph(n: number, extraOneIn: number, maxW: number): number[][] {
  const edges: number[][] = []
  const has = new Set<number>()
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

const same = (x: number[][], y: number[][]) =>
  JSON.stringify(x.map((l) => [...l].sort((a, b) => a - b))) === JSON.stringify(y)

const cases: [number, number[][], number[][]][] = [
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
// Ca 7: 200 đồ thị nhỏ ngẫu nhiên, so với định nghĩa (duyệt mọi cây khung).
let agree = true
for (let t = 0; t < 200; t++) {
  const n = 2 + rand(5)
  const edges = randomGraph(n, 2, 3)
  const want = bruteForce(n, edges)
  if (!same(findCriticalAndPseudoCriticalEdges(n, edges), want) || !same(byBridges(n, edges), want)) agree = false
}
if (agree) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)

if (process.argv.includes("--bench")) {
  for (const [n, extra, maxW] of [[100, 50, 1000], [2000, 200, 50]]) {
    const edges = randomGraph(n, extra, maxW)
    let t0 = performance.now()
    const a = findCriticalAndPseudoCriticalEdges(n, edges)
    const t1 = performance.now() - t0
    t0 = performance.now()
    const b = byBridges(n, edges)
    const t2 = performance.now() - t0
    console.log(
      `n=${n}, m=${edges.length}: chạy lại Kruskal ${t1.toFixed(1)} ms, tìm cầu ${t2.toFixed(1)} ms, ` +
        `${a[0].length} critical, ${a[1].length} pseudo, khớp: ${same(a, b)}`,
    )
  }
}
