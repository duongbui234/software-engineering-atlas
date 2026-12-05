// LC 145 Binary Tree Postorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
// Chạy: node solution.ts
class TreeNode {
  val: number
  left: TreeNode | null
  right: TreeNode | null
  constructor(val = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val
    this.left = left
    this.right = right
  }
}

// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function postorderRecursive(root: TreeNode | null): number[] {
  const out: number[] = []
  const walk = (node: TreeNode | null): void => {
    if (!node) return
    walk(node.left)
    walk(node.right)
    out.push(node.val)
  }
  walk(root)
  return out
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
function postorderStack(root: TreeNode | null): number[] {
  const out: number[] = []
  const stack: TreeNode[] = []
  let cur = root
  let prev: TreeNode | null = null
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const top = stack[stack.length - 1]
    if (top.right && top.right !== prev) {
      cur = top.right // cây con phải chưa đi: đi nó trước
    } else {
      out.push(top.val)
      prev = stack.pop()!
    }
  }
  return out
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
function postorderMorris(root: TreeNode | null): number[] {
  const out: number[] = []
  let cur = root
  while (cur) {
    if (!cur.right) {
      out.push(cur.val)
      cur = cur.left
      continue
    }
    let pred = cur.right
    while (pred.left && pred.left !== cur) pred = pred.left
    if (!pred.left) {
      out.push(cur.val)
      pred.left = cur
      cur = cur.right
    } else {
      pred.left = null
      cur = cur.left
    }
  }
  return out.reverse()
}

// build dựng cây từ mảng theo tầng kiểu LeetCode (null là chỗ trống).
function build(level: (number | null)[]): TreeNode | null {
  if (level.length === 0 || level[0] === null) return null
  const root = new TreeNode(level[0])
  const queue = [root]
  let i = 1
  for (let head = 0; i < level.length; head++) {
    const node = queue[head]
    if (level[i] !== null && level[i] !== undefined)
      queue.push((node.left = new TreeNode(level[i]!)))
    i++
    if (i < level.length && level[i] !== null) queue.push((node.right = new TreeNode(level[i]!)))
    i++
  }
  return root
}

// chain dựng cây lệch n nút, giá trị 1..n từ gốc xuống.
function chain(n: number, left: boolean): TreeNode | null {
  let root: TreeNode | null = null
  for (let v = n; v >= 1; v--)
    root = left ? new TreeNode(v, root, null) : new TreeNode(v, null, root)
  return root
}

// shape ghi lại hình cây (có dấu # cho chỗ trống) để kiểm Morris đã trả cây về như cũ.
function shape(node: TreeNode | null): string {
  return node ? `${node.val}(${shape(node.left)},${shape(node.right)})` : "#"
}

const range = (a: number, b: number) =>
  Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => (a <= b ? a + i : a - i))
const cases: [() => TreeNode | null, number[]][] = [
  [() => build([5, 3, 8, null, 4, 7]), [4, 3, 7, 8, 5]],
  [() => build([]), []],
  [() => build([1]), [1]],
  [() => build([2, 1, 3]), [1, 3, 2]],
  [() => build([0, -100, 100, -100, null, null, 0]), [-100, -100, 0, 100, 0]],
  [() => chain(100, true), range(100, 1)],
  [() => chain(100, false), range(100, 1)],
]

let ok = 0
for (const [make, want] of cases) {
  const root = make()
  const before = shape(root)
  const got = [postorderRecursive(root), postorderStack(root), postorderMorris(root)]
  const same = got.every((g) => g.join() === want.join()) && shape(root) === before
  if (same) ok++
  else console.log("sai:", want, got)
}
console.log(`${ok}/${cases.length} ca đúng`)
