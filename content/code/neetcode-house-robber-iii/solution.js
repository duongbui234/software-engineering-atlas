class TreeNode {
  constructor(val) {
    this.val = val
    this.left = null
    this.right = null
  }
}

// Dựng cây từ mảng theo tầng kiểu LeetCode: null là chỗ trống.
function build(arr) {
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

// BEGIN SOLUTION
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
function robBrute(node) {
  if (!node) return 0
  let take = node.val
  if (node.left) take += robBrute(node.left.left) + robBrute(node.left.right)
  if (node.right) take += robBrute(node.right.left) + robBrute(node.right.right)
  return Math.max(take, robBrute(node.left) + robBrute(node.right))
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút.
function robMemo(root) {
  const memo = new Map()
  const go = (node) => {
    if (!node) return 0
    if (memo.has(node)) return memo.get(node)
    let take = node.val
    if (node.left) take += go(node.left.left) + go(node.left.right)
    if (node.right) take += go(node.right.left) + go(node.right.right)
    const best = Math.max(take, go(node.left) + go(node.right))
    memo.set(node, best)
    return best
  }
  return go(root)
}

// Cách 3: mỗi nút trả một cặp [lấy nút này, bỏ nút này], duyệt hậu thứ tự.
function rob(root) {
  const pair = (node) => {
    if (!node) return [0, 0]
    const [lTake, lSkip] = pair(node.left)
    const [rTake, rSkip] = pair(node.right)
    return [node.val + lSkip + rSkip, Math.max(lTake, lSkip) + Math.max(rTake, rSkip)]
  }
  return Math.max(...pair(root))
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
function robIterative(root) {
  if (!root) return 0
  const order = []
  const stack = [root]
  while (stack.length > 0) {
    const node = stack.pop()
    order.push(node) // cha luôn đứng trước con trong order
    if (node.left) stack.push(node.left)
    if (node.right) stack.push(node.right)
  }
  const pairs = new Map([[null, [0, 0]]])
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i]
    const [lTake, lSkip] = pairs.get(node.left)
    const [rTake, rSkip] = pairs.get(node.right)
    pairs.set(node, [node.val + lSkip + rSkip, Math.max(lTake, lSkip) + Math.max(rTake, rSkip)])
  }
  return Math.max(...pairs.get(root))
}
// END SOLUTION

// Chuỗi chỉ có con trái: 1, 2, 3, ... từ gốc xuống.
function leftChain(n) {
  const root = new TreeNode(1)
  let node = root
  for (let v = 2; v <= n; v++) node = node.left = new TreeNode(v)
  return root
}

let seed = 2024
const rand = (m) => (seed = (seed * 48271) % 2147483647) % m

let ok = 0
let total = 0
function check(name, cond) {
  total++
  if (cond) ok++
  else console.log('SAI:', name)
}

const fixed = [
  [[3, 2, 3, null, 3, null, 1], 7],
  [[3, 4, 5, 1, 3, null, 1], 9],
  [[7], 7],
  [[4, 1, null, 2, null, 3], 7],
  [[2, 1, 3, null, 4], 7],
]
for (const [arr, want] of fixed) {
  const root = build(arr)
  const got = [robBrute(root), robMemo(root), rob(root), robIterative(root)]
  check(JSON.stringify(arr), got.every((x) => x === want))
}

let agree = true
for (let t = 0; t < 300; t++) {
  const len = 1 + rand(14)
  const arr = [rand(21)]
  for (let k = 1; k < len; k++) arr.push(rand(4) === 0 ? null : rand(21))
  const root = build(arr)
  const a = robBrute(root)
  if (a !== robMemo(root) || a !== rob(root) || a !== robIterative(root)) agree = false
}
check('300 cây ngẫu nhiên', agree)

// Chuỗi n nút (n chẵn): chọn n, n - 2, ..., 2, tổng = n(n + 2) / 4.
const chain1k = leftChain(1_000)
check('chuỗi 1 000 nút', [robMemo(chain1k), rob(chain1k), robIterative(chain1k)].every((x) => x === 250_500))
// Chuỗi 10 000 nút: đệ quy có thể tràn ngăn xếp của Node, bản tự giữ ngăn xếp thì không.
check('chuỗi 10 000 nút', robIterative(leftChain(10_000)) === 25_005_000)

console.log(`${ok}/${total} ca đúng`)
