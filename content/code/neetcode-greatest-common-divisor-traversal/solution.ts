// LeetCode 2709: Greatest Common Divisor Traversal.
// Chạy: node solution.ts

function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b]
  return a
}

class DisjointSet {
  parent: number[]
  size: number[]
  groups: number
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i)
    this.size = new Array(n).fill(1)
    this.groups = n
  }
  find(x: number): number {
    let root = x
    while (this.parent[root] !== root) root = this.parent[root]
    while (this.parent[x] !== root) {
      const next = this.parent[x]
      this.parent[x] = root
      x = next
    }
    return root
  }
  union(a: number, b: number): void {
    let ra = this.find(a)
    let rb = this.find(b)
    if (ra === rb) return
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra]
    this.parent[rb] = ra
    this.size[ra] += this.size[rb]
    this.groups--
  }
}

// Cách 1: thử mọi cặp chỉ số, nối khi GCD > 1. O(n² log V).
function canTraverseByPairs(nums: number[]): boolean {
  const n = nums.length
  const dsu = new DisjointSet(n)
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (gcd(nums[i], nums[j]) > 1) dsu.union(i, j)
    }
  }
  return dsu.groups === 1
}

// Cách 2: phân tích từng số bằng sàng ước nguyên tố nhỏ nhất,
// nối chỉ số với chỉ số đầu tiên đã mang cùng thừa số nguyên tố.
function canTraverseAllPairs(nums: number[]): boolean {
  const n = nums.length
  if (n === 1) return true
  let maxV = 0
  for (const v of nums) maxV = Math.max(maxV, v)
  const spf = new Int32Array(maxV + 1)
  for (let i = 2; i <= maxV; i++) {
    if (spf[i] !== 0) continue
    for (let j = i; j <= maxV; j += i) if (spf[j] === 0) spf[j] = i
  }
  const owner = new Int32Array(maxV + 1).fill(-1)
  const dsu = new DisjointSet(n)
  for (let i = 0; i < n; i++) {
    let v = nums[i]
    if (v === 1) return false
    while (v > 1) {
      const p = spf[v]
      if (owner[p] === -1) owner[p] = i
      else dsu.union(owner[p], i)
      while (v % p === 0) v /= p
    }
  }
  return dsu.groups === 1
}

function lcg(seed: number): () => number {
  let x = seed
  return () => {
    x = (x * 48271) % 2147483647
    return x
  }
}

type Case = [string, () => boolean]
const fixed: [number[], boolean][] = [
  [[15, 7, 21, 25], true],
  [[10, 7, 21], false],
  [[9], true],
  [[1, 1], false],
  [[4, 1, 8], false],
  [[6, 35], false],
  [[5, 10, 7, 14], true],
]
const cases: Case[] = fixed.map(([nums, want]) => [
  `[${nums.join(",")}]`,
  () => canTraverseAllPairs(nums) === want && canTraverseByPairs(nums) === want,
])
cases.push([
  "300 mảng ngẫu nhiên, hai cách khớp nhau",
  () => {
    const next = lcg(2709)
    for (let t = 0; t < 300; t++) {
      const n = 1 + (next() % 60)
      const nums = Array.from({ length: n }, () => 1 + (next() % 60))
      if (canTraverseAllPairs(nums) !== canTraverseByPairs(nums)) return false
    }
    return true
  },
])
const evens = Array.from({ length: 100000 }, (_, i) => 2 + (i % 49999) * 2)
cases.push(["10⁵ số chẵn → true", () => canTraverseAllPairs(evens) === true])
cases.push([
  "10⁵ số chẵn và 99991 → false",
  () => canTraverseAllPairs([...evens.slice(1), 99991]) === false,
])

let ok = 0
for (const [name, run] of cases) {
  const pass = run()
  if (pass) ok++
  else console.log(`sai: ${name}`)
}
console.log(`${ok}/${cases.length} ca đúng`)

// Đo: n số ngẫu nhiên trong [1, 10⁵].
if (process.argv.includes("--do")) {
  const next = lcg(42)
  for (const n of [1000, 3000, 10000, 100000]) {
    const nums = Array.from({ length: n }, () => 2 + (next() % 99999))
    let t = performance.now()
    const fast = canTraverseAllPairs(nums)
    const tFast = performance.now() - t
    let line = `n=${n}: sàng ${tFast.toFixed(1)} ms`
    if (n <= 10000) {
      t = performance.now()
      const slow = canTraverseByPairs(nums)
      line += `, mọi cặp ${(performance.now() - t).toFixed(1)} ms, khớp=${slow === fast}`
    }
    console.log(line)
  }
}
