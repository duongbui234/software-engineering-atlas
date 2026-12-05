// LC 997 Find the Town Judge: ba cách, cùng chạy trên một bộ ca.

// BEGIN SOLUTION
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
function findJudgeBrute(n: number, trust: number[][]): number {
  for (let p = 1; p <= n; p++) {
    let trustsSomeone = false
    let trustedBy = 0
    for (const [a, b] of trust) {
      if (a === p) trustsSomeone = true
      if (b === p) trustedBy++
    }
    if (!trustsSomeone && trustedBy === n - 1) return p
  }
  return -1
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
function findJudgeDegrees(n: number, trust: number[][]): number {
  const inDeg = new Array<number>(n + 1).fill(0)
  const outDeg = new Array<number>(n + 1).fill(0)
  for (const [a, b] of trust) {
    outDeg[a]++
    inDeg[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (outDeg[p] === 0 && inDeg[p] === n - 1) return p
  }
  return -1
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
function findJudge(n: number, trust: number[][]): number {
  const score = new Array<number>(n + 1).fill(0)
  for (const [a, b] of trust) {
    score[a]--
    score[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (score[p] === n - 1) return p
  }
  return -1
}
// END SOLUTION

const solvers = [findJudgeBrute, findJudgeDegrees, findJudge]

// Thị trấn n người: thẩm phán 777, mọi người khác tin 777, thêm cạnh ngẫu nhiên tới đủ 10⁴ cạnh.
let seed = 20261205
const rand = (n: number) => {
  seed = (seed * 48271) % 2147483647
  return seed % n
}
function bigTown(n: number, judge: number, edges: number): number[][] {
  const seen = new Set<number>()
  const trust: number[][] = []
  const add = (a: number, b: number) => {
    if (a === b || seen.has(a * 2000 + b)) return
    seen.add(a * 2000 + b)
    trust.push([a, b])
  }
  for (let p = 1; p <= n; p++) add(p, judge)
  while (trust.length < edges) {
    const a = 1 + rand(n)
    if (a !== judge) add(a, 1 + rand(n))
  }
  return trust
}

const cases: [number, number[][], number][] = [
  [1, [], 1],
  [2, [], -1],
  [4, [[1, 3], [2, 3], [4, 3]], 3],
  [4, [[1, 3], [2, 3], [4, 3], [3, 2]], -1],
  [4, [[1, 3], [2, 3]], -1],
  [3, [[1, 2], [2, 1], [3, 1], [3, 2]], -1],
  [5, [[1, 5], [2, 5], [3, 5], [4, 5], [5, 1]], -1],
  [1000, bigTown(1000, 777, 10000), 777],
]

let ok = 0
for (const [n, trust, expected] of cases) {
  if (solvers.every((solve) => solve(n, trust) === expected)) ok++
}

// Ca 9: 300 thị trấn ngẫu nhiên (nửa số có cài sẵn thẩm phán), ba cách phải ra cùng đáp án.
let randomOk = true
for (let t = 0; t < 300; t++) {
  const n = 1 + rand(8)
  const pairs: number[][] = []
  for (let a = 1; a <= n; a++) {
    for (let b = 1; b <= n; b++) if (a !== b) pairs.push([a, b])
  }
  let trust = pairs.filter(() => rand(3) === 0)
  if (t % 2 === 0) {
    const judge = 1 + rand(n)
    trust = trust.filter(([a]) => a !== judge)
    for (let p = 1; p <= n; p++) {
      if (p !== judge && !trust.some(([a, b]) => a === p && b === judge)) trust.push([p, judge])
    }
    if (findJudge(n, trust) !== judge) randomOk = false
  }
  const answers = solvers.map((solve) => solve(n, trust))
  if (answers.some((x) => x !== answers[0])) randomOk = false
}
if (randomOk) ok++

console.log(`${ok}/${cases.length + 1} ca đúng`)

// Đo trên thị trấn 1 000 người, 10⁴ cạnh tin.
const town = cases[7][1]
for (const solve of solvers) {
  const runs: number[] = []
  for (let r = 0; r < 5; r++) {
    const start = performance.now()
    solve(1000, town)
    runs.push(performance.now() - start)
  }
  runs.sort((x, y) => x - y)
  console.log(`${solve.name}: ${runs[2].toFixed(2)} ms (trung vị 5 lần)`)
}
