// LeetCode 463. Island Perimeter: ba cách đếm chu vi của một hòn đảo.
// Chạy: node solution.ts

// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
function perimeterByCount(grid: number[][]): number {
  let perimeter = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== 1) continue
      perimeter += 4
      if (r > 0 && grid[r - 1][c] === 1) perimeter -= 2 // cặp với ô phía trên
      if (c > 0 && grid[r][c - 1] === 1) perimeter -= 2 // cặp với ô bên trái
    }
  }
  return perimeter
}

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

// Cách 2: với mỗi ô đất, đếm mặt nhìn ra nước hoặc ra ngoài lưới.
function perimeterBySides(grid: number[][]): number {
  const rows = grid.length, cols = grid[0].length
  let perimeter = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1) continue
      for (const [dr, dc] of DIRS) {
        const nr = r + dr, nc = c + dc
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 0) perimeter++
      }
    }
  }
  return perimeter
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
// Mỗi bước sang nước hoặc ra ngoài lưới là một cạnh của chu vi.
function perimeterByDfs(grid: number[][]): number {
  const rows = grid.length, cols = grid[0].length
  const seen = new Uint8Array(rows * cols)
  let start = -1
  for (let i = 0; i < rows * cols && start < 0; i++) {
    if (grid[Math.floor(i / cols)][i % cols] === 1) start = i
  }
  if (start < 0) return 0
  const stack = [start]
  seen[start] = 1
  let perimeter = 0
  while (stack.length > 0) {
    const cell = stack.pop()!
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 0) {
        perimeter++
      } else if (!seen[nr * cols + nc]) {
        seen[nr * cols + nc] = 1 // đánh dấu khi đưa vào ngăn xếp
        stack.push(nr * cols + nc)
      }
    }
  }
  return perimeter
}

// Đảo hình rắn 100 × 100: hàng chẵn toàn đất, hàng lẻ chỉ một ô nối ở hai mép xen kẽ.
function snakeGrid(n: number): number[][] {
  const grid = Array.from({ length: n }, () => new Array(n).fill(0))
  for (let r = 0; r < n; r++) {
    if (r % 2 === 0) grid[r].fill(1)
    else grid[r][r % 4 === 1 ? n - 1 : 0] = 1
  }
  return grid
}

// Park–Miller: tích lớn nhất cỡ 10¹⁴, vẫn chính xác trong số thực 64 bit.
let seed = 463
function nextRand(): number {
  seed = (seed * 48271) % 2147483647
  return seed
}

type Case = { name: string; grid: number[][]; want: number }
const cases: Case[] = [
  { name: 'một ô', grid: [[1]], want: 4 },
  { name: 'một ô cạnh nước', grid: [[1, 0]], want: 4 },
  { name: 'khối 2 × 2', grid: [[1, 1], [1, 1]], want: 8 },
  { name: 'dấu cộng', grid: [[0, 1, 0], [1, 1, 1], [0, 1, 0]], want: 12 },
  { name: 'một hàng 4 ô', grid: [[1, 1, 1, 1]], want: 10 },
  { name: 'chữ L', grid: [[1, 0], [1, 0], [1, 1]], want: 10 },
  { name: 'rắn 100 × 100', grid: snakeGrid(100), want: 10102 },
]

let ok = 0
const total = cases.length + 1
for (const { name, grid, want } of cases) {
  const got = [perimeterByCount(grid), perimeterBySides(grid), perimeterByDfs(grid)]
  if (got.every((g) => g === want)) ok++
  else console.log(`SAI ${name}: muốn ${want}, được ${got.join(', ')}`)
}

// 200 lưới ngẫu nhiên (có thể nhiều đảo): cách 1 và cách 2 đều tính tổng chu vi mọi ô đất.
let randomOk = true
for (let t = 0; t < 200; t++) {
  const rows = 1 + (nextRand() % 12), cols = 1 + (nextRand() % 12)
  const grid = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => (nextRand() % 100 < 45 ? 1 : 0)),
  )
  if (perimeterByCount(grid) !== perimeterBySides(grid)) randomOk = false
}
if (randomOk) ok++
else console.log('SAI: 200 lưới ngẫu nhiên')

console.log(`${ok}/${total} ca đúng`)
