class TreeNode {
  val: number
  left: TreeNode | null = null
  right: TreeNode | null = null

  constructor(val: number) {
    this.val = val
  }
}

// Dựng cây từ mảng theo tầng kiểu LeetCode: null là chỗ trống.
function build(arr: (number | null)[]): TreeNode | null {
  if (arr.length === 0 || arr[0] === null) return null
  const root = new TreeNode(arr[0])
  const queue = [root]
  let i = 1
  for (let head = 0; head < queue.length && i < arr.length; head++) {
    const node = queue[head]
    const l = arr[i++]
    if (l !== null && l !== undefined) queue.push((node.left = new TreeNode(l)))
    const r = i < arr.length ? arr[i++] : null
    if (r !== null && r !== undefined) queue.push((node.right = new TreeNode(r)))
  }
  return root
}

// Đọc cây ra mảng theo tầng, bỏ các null ở cuối.
function serialize(root: TreeNode | null): (number | null)[] {
  const out: (number | null)[] = []
  const queue: (TreeNode | null)[] = [root]
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head]
    out.push(node ? node.val : null)
    if (node) queue.push(node.left, node.right)
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop()
  return out
}

let visits = 0
const isLeaf = (node: TreeNode) => node.left === null && node.right === null

// BEGIN SOLUTION
// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
function removeByPasses(root: TreeNode | null, target: number): TreeNode | null {
  const pass = (node: TreeNode): number => {
    visits++
    let removed = 0
    if (node.left && isLeaf(node.left) && node.left.val === target) {
      node.left = null
      removed++
    }
    if (node.right && isLeaf(node.right) && node.right.val === target) {
      node.right = null
      removed++
    }
    if (node.left) removed += pass(node.left)
    if (node.right) removed += pass(node.right)
    return removed
  }
  while (root) {
    if (isLeaf(root) && root.val === target) return null
    if (pass(root) === 0) break
  }
  return root
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
function removeLeafNodes(node: TreeNode | null, target: number): TreeNode | null {
  visits++
  if (!node) return null
  node.left = removeLeafNodes(node.left, target)
  node.right = removeLeafNodes(node.right, target)
  return isLeaf(node) && node.val === target ? null : node
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
function removeIterative(root: TreeNode | null, target: number): TreeNode | null {
  if (!root) return null
  const order: TreeNode[] = []
  const stack = [root]
  while (stack.length > 0) {
    const node = stack.pop()!
    order.push(node) // cha luôn đứng trước con trong order
    if (node.left) stack.push(node.left)
    if (node.right) stack.push(node.right)
  }
  const gone = new Set<TreeNode>()
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i]
    if (node.left && gone.has(node.left)) node.left = null
    if (node.right && gone.has(node.right)) node.right = null
    if (isLeaf(node) && node.val === target) gone.add(node)
  }
  return gone.has(root) ? null : root
}
// END SOLUTION

// Chuỗi chỉ có con trái, mọi nút cùng giá trị.
function leftChain(n: number, val: number): TreeNode {
  const root = new TreeNode(val)
  let node = root
  for (let k = 1; k < n; k++) node = node.left = new TreeNode(val)
  return root
}

let seed = 1325
const rand = (m: number) => (seed = (seed * 48271) % 2147483647) % m

let ok = 0
let total = 0
function check(name: string, cond: boolean) {
  total++
  if (cond) ok++
  else console.log('SAI:', name)
}

const solvers = [removeByPasses, removeLeafNodes, removeIterative]
const fixed: [(number | null)[], number, (number | null)[]][] = [
  [[1, 2, 3, 2, null, 2, 4], 2, [1, null, 3, null, 4]],
  [[1, 3, 3, 3, 2], 3, [1, 3, null, null, 2]],
  [[1, 2, null, 2, null, 2], 2, [1]],
  [[1, 1, 1], 1, []],
  [[1, 2, 3], 1, [1, 2, 3]],
]
for (const [arr, target, want] of fixed) {
  const outs = solvers.map((solve) => JSON.stringify(serialize(solve(build(arr), target))))
  check(JSON.stringify(arr), outs.every((s) => s === JSON.stringify(want)))
}

// Nút được giữ lại vẫn là chính nút cũ, không phải bản sao.
const keep = build([5, 2, 7])!
const keptRight = keep.right
check('giữ danh tính nút', removeLeafNodes(keep, 2) === keep && keep.right === keptRight && keep.left === null)

let agree = true
for (let t = 0; t < 300; t++) {
  const len = 1 + rand(14)
  const arr: (number | null)[] = [1 + rand(3)]
  for (let k = 1; k < len; k++) arr.push(rand(4) === 0 ? null : 1 + rand(3))
  const target = 1 + rand(3)
  const outs = solvers.map((solve) => JSON.stringify(serialize(solve(build(arr), target))))
  if (outs[0] !== outs[1] || outs[0] !== outs[2]) agree = false
}
check('300 cây ngẫu nhiên', agree)

// Chuỗi 3 000 nút (giới hạn của đề) toàn giá trị target: xóa sạch.
check('chuỗi 3 000 nút', removeLeafNodes(leftChain(3_000, 5), 5) === null && removeIterative(leftChain(3_000, 5), 5) === null)

console.log(`${ok}/${total} ca đúng`)

// Đo: số lần thăm nút trên chuỗi 3 000 nút cùng giá trị target.
for (const solve of [removeByPasses, removeLeafNodes]) {
  visits = 0
  const t0 = performance.now()
  solve(leftChain(3_000, 5), 5)
  console.log(`${solve.name}: ${visits} lần thăm, ${(performance.now() - t0).toFixed(1)} ms`)
}
