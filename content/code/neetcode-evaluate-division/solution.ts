// LeetCode 399. Evaluate Division: DFS mỗi truy vấn và union-find có trọng số.
// Chạy: node solution.ts

type Pair = [string, string]

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
function calcByDfs(equations: Pair[], values: number[], queries: Pair[]): number[] {
  const adj = new Map<string, [string, number][]>()
  equations.forEach(([a, b], i) => {
    if (!adj.has(a)) adj.set(a, [])
    if (!adj.has(b)) adj.set(b, [])
    adj.get(a)!.push([b, values[i]])
    adj.get(b)!.push([a, 1 / values[i]])
  })
  return queries.map(([c, d]) => {
    if (!adj.has(c) || !adj.has(d)) return -1
    const seen = new Set([c])
    const stack: [string, number][] = [[c, 1]]
    while (stack.length > 0) {
      const [x, product] = stack.pop()!
      if (x === d) return product
      for (const [y, w] of adj.get(x)!) {
        if (!seen.has(y)) {
          seen.add(y)
          stack.push([y, product * w])
        }
      }
    }
    return -1
  })
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
function calcByWeightedDsu(equations: Pair[], values: number[], queries: Pair[]): number[] {
  const parent = new Map<string, string>()
  const ratio = new Map<string, number>()
  const find = (x: string): string => {
    const p = parent.get(x)!
    if (p === x) return x
    const root = find(p)
    ratio.set(x, ratio.get(x)! * ratio.get(p)!)
    parent.set(x, root)
    return root
  }
  equations.forEach(([a, b], i) => {
    for (const v of [a, b]) {
      if (!parent.has(v)) {
        parent.set(v, v)
        ratio.set(v, 1)
      }
    }
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) {
      parent.set(ra, rb)
      // ra / rb = (a / b) · (b / rb) / (a / ra)
      ratio.set(ra, (values[i] * ratio.get(b)!) / ratio.get(a)!)
    }
  })
  return queries.map(([c, d]) => {
    if (!parent.has(c) || !parent.has(d)) return -1
    if (find(c) !== find(d)) return -1
    return ratio.get(c)! / ratio.get(d)!
  })
}

// ---- kiểm tra ----
type Case = [Pair[], number[], Pair[], number[]]

function generated(): Case {
  // 30 biến với giá trị ẩn h_i; mỗi phương trình nối v_i với một biến trước nó.
  const h = (i: number) => (i % 5) + 1 + i / 10
  const equations: Pair[] = []
  const values: number[] = []
  for (let i = 1; i < 30; i++) {
    const j = (i * 7 + 3) % i
    equations.push([`v${i}`, `v${j}`])
    values.push(h(i) / h(j))
  }
  const queries: Pair[] = []
  const want: number[] = []
  for (let i = 0; i < 30; i += 3) {
    for (let j = 0; j < 30; j += 4) {
      queries.push([`v${i}`, `v${j}`])
      want.push(h(i) / h(j))
    }
  }
  queries.push(["v1", "zz"])
  want.push(-1)
  return [equations, values, queries, want]
}

const cases: Case[] = [
  [
    [["x", "y"], ["y", "z"]],
    [3, 4],
    [["x", "z"], ["z", "x"], ["y", "x"], ["x", "x"], ["w", "w"], ["x", "w"]],
    [12, 1 / 12, 1 / 3, 1, -1, -1],
  ],
  [
    [["p", "q"], ["r", "s"]],
    [2, 5],
    [["p", "s"], ["q", "p"], ["s", "r"]],
    [-1, 0.5, 0.2],
  ],
  [
    [["a", "b"], ["b", "c"], ["a", "c"]],
    [2, 3, 6],
    [["c", "a"], ["b", "b"]],
    [1 / 6, 1],
  ],
  [
    [["a", "b"], ["c", "d"], ["b", "d"]],
    [2, 3, 5],
    [["a", "c"], ["d", "a"], ["c", "b"]],
    [10 / 3, 1 / 10, 3 / 5],
  ],
  [[["k1", "k2"]], [1.5], [["k2", "k1"], ["k1", "k3"]], [2 / 3, -1]],
  [[["1", "01"], ["01", "10"]], [2, 3], [["1", "10"], ["10", "1"], ["01", "01"], ["1", "2"]], [6, 1 / 6, 1, -1]],
  generated(),
]

const close = (got: number, want: number) => Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want))

let ok = 0
for (const [equations, values, queries, want] of cases) {
  const a = calcByDfs(equations, values, queries)
  const b = calcByWeightedDsu(equations, values, queries)
  if (want.every((w, i) => close(a[i], w) && close(b[i], w))) ok++
  else console.log("sai:", JSON.stringify(equations).slice(0, 60), a, b)
}
console.log(`${ok}/${cases.length} ca đúng`)
