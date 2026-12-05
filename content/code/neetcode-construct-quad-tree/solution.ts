class QuadNode {
  val: boolean
  isLeaf: boolean
  topLeft: QuadNode | null
  topRight: QuadNode | null
  bottomLeft: QuadNode | null
  bottomRight: QuadNode | null

  constructor(
    val: boolean,
    isLeaf: boolean,
    topLeft: QuadNode | null = null,
    topRight: QuadNode | null = null,
    bottomLeft: QuadNode | null = null,
    bottomRight: QuadNode | null = null,
  ) {
    this.val = val
    this.isLeaf = isLeaf
    this.topLeft = topLeft
    this.topRight = topRight
    this.bottomLeft = bottomLeft
    this.bottomRight = bottomRight
  }
}

// BEGIN SOLUTION
// Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
function constructNaive(grid: number[][]): QuadNode {
  function build(r: number, c: number, size: number): QuadNode {
    const first = grid[r][c]
    let uniform = true
    for (let i = r; i < r + size && uniform; i++) {
      for (let j = c; j < c + size; j++) {
        if (grid[i][j] !== first) {
          uniform = false
          break
        }
      }
    }
    if (uniform) return new QuadNode(first === 1, true)
    const h = size / 2
    return new QuadNode(true, false,
      build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h))
  }
  return build(0, 0, grid.length)
}

// Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
function constructPrefix(grid: number[][]): QuadNode {
  const n = grid.length
  const sum = Array.from({ length: n + 1 }, () => new Array<number>(n + 1).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      sum[i + 1][j + 1] = grid[i][j] + sum[i][j + 1] + sum[i + 1][j] - sum[i][j]
    }
  }
  function build(r: number, c: number, size: number): QuadNode {
    const ones = sum[r + size][c + size] - sum[r][c + size] - sum[r + size][c] + sum[r][c]
    if (ones === 0 || ones === size * size) return new QuadNode(ones > 0, true)
    const h = size / 2
    return new QuadNode(true, false,
      build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h))
  }
  return build(0, 0, n)
}

// Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
function construct(grid: number[][]): QuadNode {
  function build(r: number, c: number, size: number): QuadNode {
    if (size === 1) return new QuadNode(grid[r][c] === 1, true)
    const h = size / 2
    const kids = [build(r, c, h), build(r, c + h, h), build(r + h, c, h), build(r + h, c + h, h)]
    if (kids.every((k) => k.isLeaf && k.val === kids[0].val)) return new QuadNode(kids[0].val, true)
    return new QuadNode(true, false, ...kids)
  }
  return build(0, 0, grid.length)
}
// END SOLUTION

// Lá ghi 1 hoặc 0, nút trong ghi (bốn con theo thứ tự TL, TR, BL, BR).
function show(node: QuadNode): string {
  if (node.isLeaf) return node.val ? "1" : "0"
  return `(${[node.topLeft!, node.topRight!, node.bottomLeft!, node.bottomRight!].map(show).join("")})`
}

const cases: [number[][], string][] = [
  [[[1]], "1"],
  [[[0, 1], [1, 0]], "(0110)"],
  [Array.from({ length: 4 }, () => [0, 0, 0, 0]), "0"],
  [[[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], "(1000)"],
  [[[0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 1, 1], [1, 1, 1, 1]], "(0(1001)11)"],
]

let ok = 0
for (const [grid, expected] of cases) {
  if ([constructNaive, constructPrefix, construct].every((f) => show(f(grid)) === expected)) ok++
}

// Ca lớn: lưới 64×64 ghép từ các khối 8×8 đồng màu (MINSTD, seed 42); ba cách phải ra cùng cây.
let seed = 42
const next = () => (seed = (seed * 48271) % 2147483647)
const blocks = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => next() % 2))
const big = Array.from({ length: 64 }, (_, i) => Array.from({ length: 64 }, (_, j) => blocks[i >> 3][j >> 3]))
const shapes = [constructNaive, constructPrefix, construct].map((f) => show(f(big)))
if (shapes.every((s) => s === shapes[0]) && !shapes[0].includes("(0000)") && !shapes[0].includes("(1111)")) ok++
console.log(`${ok}/${cases.length + 1} ca đúng`)
