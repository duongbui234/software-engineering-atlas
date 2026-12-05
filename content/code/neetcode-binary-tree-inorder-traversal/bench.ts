// Đo ba cách duyệt trung thứ tự trên cây lớn: cây ngẫu nhiên 10⁶ nút và chuỗi lệch trái 10⁶ nút.
// Chạy: node bench.ts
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
function inorderRecursive(root: TreeNode | null): number[] {
  const out: number[] = []
  const walk = (node: TreeNode | null): void => {
    if (!node) return
    walk(node.left)
    out.push(node.val)
    walk(node.right)
  }
  walk(root)
  return out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
function inorderStack(root: TreeNode | null): number[] {
  const out: number[] = []
  const stack: TreeNode[] = []
  let cur = root
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur)
      cur = cur.left
    }
    const node = stack.pop()!
    out.push(node.val)
    cur = node.right
  }
  return out
}

// Cách 3: Morris. Mượn con trỏ right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
function inorderMorris(root: TreeNode | null): number[] {
  const out: number[] = []
  let cur = root
  while (cur) {
    if (!cur.left) {
      out.push(cur.val)
      cur = cur.right
      continue
    }
    let pred = cur.left
    while (pred.right && pred.right !== cur) pred = pred.right
    if (!pred.right) {
      pred.right = cur // lần đầu tới: bắc cầu về rồi đi trái
      cur = cur.left
    } else {
      pred.right = null // lần hai: gỡ cầu, thăm nút, sang phải
      out.push(cur.val)
      cur = cur.right
    }
  }
  return out
}

// mulberry32: sinh số ngẫu nhiên có hạt giống, để mỗi lần chạy dựng cùng một cây.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Cây ngẫu nhiên: mỗi nút mới treo vào chỗ trống của một nút có sẵn chọn ngẫu nhiên.
function randomTree(n: number): TreeNode {
  const rand = mulberry32(42)
  const root = new TreeNode(0)
  const open: TreeNode[] = [root]
  for (let v = 1; v < n; v++) {
    const i = Math.floor(rand() * open.length)
    const parent = open[i]
    const child = new TreeNode(v)
    if (!parent.left && (!parent.right || rand() < 0.5)) parent.left = child
    else parent.right = child
    if (parent.left && parent.right) ((open[i] = open[open.length - 1]), open.pop())
    open.push(child)
  }
  return root
}

function leftChain(n: number): TreeNode {
  let root = new TreeNode(n)
  for (let v = n - 1; v >= 1; v--) root = new TreeNode(v, root, null)
  return root
}

function height(root: TreeNode): number {
  let h = 0
  for (let level = [root]; level.length > 0; h++)
    level = level.flatMap((n) => [n.left, n.right].filter((c) => c !== null))
  return h
}

const runs: [string, (r: TreeNode | null) => number[]][] = [
  ["đệ quy", inorderRecursive],
  ["ngăn xếp", inorderStack],
  ["Morris", inorderMorris],
]
for (const [label, root] of [
  ["ngẫu nhiên", randomTree(1_000_000)],
  ["chuỗi lệch", leftChain(1_000_000)],
] as const) {
  console.log(`${label}: 10⁶ nút, cao ${height(root)}`)
  for (const [name, fn] of runs) {
    const times: number[] = []
    let note = ""
    for (let k = 0; k < 6; k++) {
      const t0 = performance.now()
      try {
        fn(root)
      } catch (e) {
        note = (e as Error).constructor.name
        break
      }
      if (k > 0) times.push(performance.now() - t0) // lần đầu chỉ để chạy nóng
    }
    times.sort((a, b) => a - b)
    console.log(`  ${name}: ${note || times[2].toFixed(1) + " ms (trung vị 5 lần)"}`)
  }
}
