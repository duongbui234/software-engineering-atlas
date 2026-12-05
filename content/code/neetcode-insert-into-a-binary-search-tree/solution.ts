// LC 701 Insert into a Binary Search Tree: chèn đệ quy và chèn bằng vòng lặp.
// Chạy: node solution.ts

class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

// Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
function insertRecursive(root: TreeNode | null, val: number): TreeNode {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertRecursive(root.left, val);
  else root.right = insertRecursive(root.right, val);
  return root;
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
function insertIntoBST(root: TreeNode | null, val: number): TreeNode {
  const leaf = new TreeNode(val);
  if (!root) return leaf;
  let node = root;
  while (true) {
    if (val < node.val) {
      if (!node.left) { node.left = leaf; return root; }
      node = node.left;
    } else {
      if (!node.right) { node.right = leaf; return root; }
      node = node.right;
    }
  }
}

// ---------- kiểm tra ----------

function fromLevel(arr: (number | null)[]): TreeNode | null {
  if (arr.length === 0 || arr[0] === null) return null;
  const root = new TreeNode(arr[0]);
  const queue = [root];
  let i = 1;
  for (let q = 0; q < queue.length && i < arr.length; q++) {
    const node = queue[q];
    const l = arr[i++];
    if (l !== null && l !== undefined) { node.left = new TreeNode(l); queue.push(node.left); }
    const r = i < arr.length ? arr[i++] : null;
    if (r !== null && r !== undefined) { node.right = new TreeNode(r); queue.push(node.right); }
  }
  return root;
}

function inorderNodes(root: TreeNode | null): TreeNode[] {
  const out: TreeNode[] = [];
  const stack: TreeNode[] = [];
  let node = root;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; }
    node = stack.pop()!;
    out.push(node);
    node = node.right;
  }
  return out;
}

// BST hợp lệ: mọi nút nằm trong khoảng mở do tổ tiên đặt ra (ngăn xếp, chạy được mọi độ sâu).
function isBST(root: TreeNode | null): boolean {
  const stack: [TreeNode | null, number, number][] = [[root, -Infinity, Infinity]];
  while (stack.length) {
    const [node, lo, hi] = stack.pop()!;
    if (!node) continue;
    if (node.val <= lo || node.val >= hi) return false;
    stack.push([node.left, lo, node.val], [node.right, node.val, hi]);
  }
  return true;
}

// Sau khi chèn: cây vẫn là BST, trung thứ tự đúng dãy mong đợi, và mọi nút cũ vẫn còn.
function ok(root: TreeNode | null, expected: number[], oldNodes: TreeNode[]): boolean {
  const nodes = inorderNodes(root);
  const kept = new Set(nodes);
  return isBST(root)
    && nodes.length === expected.length
    && nodes.every((n, i) => n.val === expected[i])
    && oldNodes.every((n) => kept.has(n));
}

function bothWays(arr: (number | null)[], val: number): boolean {
  const expected = [...arr.filter((v): v is number => v !== null), val].sort((a, b) => a - b);
  for (const insert of [insertRecursive, insertIntoBST]) {
    const root = fromLevel(arr);
    const old = inorderNodes(root);
    const out = insert(root, val);
    if (!ok(out, expected, old)) return false;
    if (root && out !== root) return false; // gốc cũ vẫn là gốc
  }
  return true;
}

// Bộ sinh số MINSTD: nhân 48271 theo modulo 2^31 − 1, vừa số nguyên 53 bit của JS.
let seed = 12345;
const rand = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };

function randomCase(): boolean {
  for (let t = 0; t < 300; t++) {
    const size = rand(40);
    const vals = new Set<number>();
    while (vals.size < size) vals.add(rand(201) - 100);
    let val = rand(201) - 100;
    while (vals.has(val)) val = rand(201) - 100;
    for (const insert of [insertRecursive, insertIntoBST]) {
      let root: TreeNode | null = null;
      for (const v of vals) root = insertIntoBST(root, v);
      const old = inorderNodes(root);
      const out = insert(root, val);
      if (!ok(out, [...vals, val].sort((a, b) => a - b), old)) return false;
    }
  }
  return true;
}

// Chuỗi lệch 10^4 nút (chèn theo thứ tự tăng): bản vòng lặp không tốn ngăn xếp gọi hàm.
function chainCase(): boolean {
  const n = 10_000;
  const root = new TreeNode(1);
  let tail = root;
  for (let v = 2; v <= n; v++) { tail.right = new TreeNode(v); tail = tail.right; }
  const out = insertIntoBST(root, n + 1);
  return out === root && tail.right?.val === n + 1 && isBST(out);
}

const results = [
  bothWays([4, 2, 7, 1, 3], 5),
  bothWays([], 5),
  bothWays([40, 20, 60, 10, 30, 50, 70], 25),
  bothWays([8, null, 12, null, 15], -3),
  randomCase(),
  chainCase(),
];
console.log(`${results.filter(Boolean).length}/${results.length} ca đúng`);
