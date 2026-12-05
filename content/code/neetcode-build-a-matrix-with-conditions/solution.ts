// BEGIN SOLUTION
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
function orderByKahn(k: number, conditions: number[][]): number[] | null {
  const next: number[][] = Array.from({ length: k + 1 }, () => [])
  const indegree = new Array<number>(k + 1).fill(0)
  for (const [a, b] of conditions) {
    next[a].push(b)
    indegree[b]++
  }
  const order: number[] = []
  for (let x = 1; x <= k; x++) if (indegree[x] === 0) order.push(x)
  for (let head = 0; head < order.length; head++) {
    for (const y of next[order[head]]) {
      if (--indegree[y] === 0) order.push(y)
    }
  }
  return order.length === k ? order : null
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
function orderByDfs(k: number, conditions: number[][]): number[] | null {
  const next: number[][] = Array.from({ length: k + 1 }, () => [])
  for (const [a, b] of conditions) next[a].push(b)
  const color = new Array<number>(k + 1).fill(0) // 0 trắng, 1 xám, 2 đen
  const done: number[] = []
  // Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
  for (let s = 1; s <= k; s++) {
    if (color[s] !== 0) continue
    const stack: [number, number][] = [[s, 0]]
    color[s] = 1
    while (stack.length > 0) {
      const top = stack[stack.length - 1]
      const [x, i] = top
      if (i < next[x].length) {
        top[1]++
        const y = next[x][i]
        if (color[y] === 1) return null
        if (color[y] === 0) {
          color[y] = 1
          stack.push([y, 0])
        }
      } else {
        color[x] = 2
        done.push(x)
        stack.pop()
      }
    }
  }
  return done.reverse()
}

function buildWith(order: typeof orderByKahn) {
  return (k: number, rowConditions: number[][], colConditions: number[][]): number[][] => {
    const rows = order(k, rowConditions)
    const cols = order(k, colConditions)
    if (rows === null || cols === null) return []
    const row = new Array<number>(k + 1)
    const col = new Array<number>(k + 1)
    rows.forEach((x, i) => (row[x] = i))
    cols.forEach((x, j) => (col[x] = j))
    const matrix = Array.from({ length: k }, () => new Array<number>(k).fill(0))
    for (let x = 1; x <= k; x++) matrix[row[x]][col[x]] = x
    return matrix
  }
}

const buildMatrix = buildWith(orderByKahn)
const buildMatrixByDfs = buildWith(orderByDfs)
// END SOLUTION

// Đáp án không duy nhất: kiểm từng điều kiện thay vì so với một ma trận cố định.
function valid(k: number, rowConditions: number[][], colConditions: number[][], m: number[][]): boolean {
  if (m.length !== k) return false
  const row = new Array<number>(k + 1).fill(-1)
  const col = new Array<number>(k + 1).fill(-1)
  for (let i = 0; i < k; i++) {
    if (m[i].length !== k) return false
    for (let j = 0; j < k; j++) {
      const x = m[i][j]
      if (x === 0) continue
      if (x < 1 || x > k || row[x] !== -1) return false
      row[x] = i
      col[x] = j
    }
  }
  if (row.slice(1).includes(-1)) return false
  return rowConditions.every(([a, b]) => row[a] < row[b]) && colConditions.every(([a, b]) => col[a] < col[b])
}

const chain = (k: number) => Array.from({ length: k - 1 }, (_, i) => [i + 1, i + 2])
const many: number[][] = []
for (let i = 0; i < 10_000; i++) many.push([1 + (i % 399), 2 + (i % 399)])
// [k, rowConditions, colConditions, có đáp án không]
const cases: [number, number[][], number[][], boolean][] = [
  [3, [[1, 2], [3, 2]], [[2, 1], [3, 2]], true],
  [3, [[1, 2], [2, 3], [3, 1], [2, 3]], [[2, 1]], false],
  [3, [[1, 2]], [[2, 3], [3, 2]], false],
  [2, [[1, 2], [1, 2], [1, 2]], [[2, 1]], true],
  [4, [[4, 1]], [[1, 4]], true],
  [400, many, chain(400).reverse(), true],
  [400, chain(400), [...chain(400), [400, 1]], false],
]
let ok = 0
for (const [k, rc, cc, possible] of cases) {
  const good = [buildMatrix, buildMatrixByDfs].every((build) => {
    const m = build(k, rc, cc)
    return possible ? valid(k, rc, cc, m) : m.length === 0
  })
  if (good) ok++
}
console.log(`${ok}/${cases.length} ca đúng`)
