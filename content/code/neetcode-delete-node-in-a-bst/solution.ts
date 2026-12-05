// LC 450 Delete Node in a BST: dựng lại từ trung thứ tự, đệ quy chép giá trị nút kế tiếp,
// và vòng lặp nối lại chính nút kế tiếp (giữ danh tính nút).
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

// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
function deleteByRebuild(root: TreeNode | null, key: number): TreeNode | null {
  const vals = inorderNodes(root).map((n) => n.val).filter((v) => v !== key);
  const build = (lo: number, hi: number): TreeNode | null => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return new TreeNode(vals[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, vals.length - 1);
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
function deleteRecursive(root: TreeNode | null, key: number): TreeNode | null {
  if (!root) return null;
  if (key < root.val) { root.left = deleteRecursive(root.left, key); return root; }
  if (key > root.val) { root.right = deleteRecursive(root.right, key); return root; }
  if (!root.left) return root.right;
  if (!root.right) return root.left;
  let succ = root.right;
  while (succ.left) succ = succ.left;
  root.val = succ.val;
  root.right = deleteRecursive(root.right, succ.val);
  return root;
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
function deleteNode(root: TreeNode | null, key: number): TreeNode | null {
  let parent: TreeNode | null = null;
  let node = root;
  while (node && node.val !== key) {
    parent = node;
    node = key < node.val ? node.left : node.right;
  }
  if (!node) return root; // key không có trong cây
  let replacement: TreeNode | null;
  if (!node.left) replacement = node.right;
  else if (!node.right) replacement = node.left;
  else {
    let succParent = node;
    let succ = node.right;
    while (succ.left) { succParent = succ; succ = succ.left; }
    if (succParent !== node) {
      succParent.left = succ.right; // succ không có con trái; con phải của nó lên thế chỗ
      succ.right = node.right;
    }
    succ.left = node.left;
    replacement = succ;
  }
  if (!parent) return replacement;
  if (parent.left === node) parent.left = replacement;
  else parent.right = replacement;
  return root;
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

function insert(root: TreeNode | null, val: number): TreeNode {
  const leaf = new TreeNode(val);
  if (!root) return leaf;
  let node = root;
  while (true) {
    if (val < node.val) { if (!node.left) { node.left = leaf; return root; } node = node.left; }
    else { if (!node.right) { node.right = leaf; return root; } node = node.right; }
  }
}

// Chạy cả ba cách trên bản sao riêng. Với cách 3 còn kiểm: các nút còn lại đúng là nút cũ trừ nút có key.
function allWays(make: () => TreeNode | null, key: number): boolean {
  const expected = inorderNodes(make()).map((n) => n.val).filter((v) => v !== key);
  const same = (root: TreeNode | null) => {
    const vals = inorderNodes(root).map((n) => n.val);
    return isBST(root) && vals.length === expected.length && vals.every((v, i) => v === expected[i]);
  };
  if (!same(deleteByRebuild(make(), key))) return false;
  if (!same(deleteRecursive(make(), key))) return false;
  const root = make();
  const before = inorderNodes(root).filter((n) => n.val !== key);
  const after = deleteNode(root, key);
  const left = new Set(inorderNodes(after));
  return same(after) && before.every((n) => left.has(n));
}

let seed = 12345;
const rand = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };

function randomCase(): boolean {
  for (let t = 0; t < 300; t++) {
    const size = rand(40);
    const vals = new Set<number>();
    while (vals.size < size) vals.add(rand(201) - 100);
    const list = [...vals];
    // 3/4 số lần xóa một khóa có thật, còn lại một khóa ngẫu nhiên (thường không có).
    const key = list.length && rand(4) ? list[rand(list.length)] : rand(201) - 100;
    const make = () => { let r: TreeNode | null = null; for (const v of list) r = insert(r, v); return r; };
    if (!allWays(make, key)) return false;
  }
  return true;
}

// Chuỗi lệch 10^4 nút: xóa nút giữa bằng vòng lặp, không tốn ngăn xếp gọi hàm.
function chainCase(): boolean {
  const n = 10_000;
  const root = new TreeNode(1);
  let tail = root;
  for (let v = 2; v <= n; v++) { tail.right = new TreeNode(v); tail = tail.right; }
  const out = deleteNode(root, 5_000);
  const vals = inorderNodes(out).map((x) => x.val);
  return out === root && vals.length === n - 1 && !vals.includes(5_000) && isBST(out);
}

const sample = [5, 3, 6, 2, 4, null, 7];
const results = [
  allWays(() => fromLevel(sample), 3),
  allWays(() => fromLevel(sample), 0),
  allWays(() => fromLevel([]), 0),
  allWays(() => fromLevel([5]), 5),
  allWays(() => fromLevel([5, 3, 8, null, null, null, 9]), 5), // nút kế tiếp là con phải
  allWays(() => fromLevel([50, 30, 70, 20, 40, 60, 80, null, null, null, null, 55, 65]), 50), // nút kế tiếp nằm sâu
  allWays(() => fromLevel([50, 30, 70, 20, 40, 60, 80]), 20), // xóa lá
  randomCase(),
  chainCase(),
];
console.log(`${results.filter(Boolean).length}/${results.length} ca đúng`);

// Đo: cây 10^5 nút chèn theo thứ tự ngẫu nhiên, xóa 100 khóa.
{
  const n = 100_000;
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = rand(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  const keys = Array.from({ length: 100 }, () => rand(n));
  for (const [name, del] of [["dựng lại", deleteByRebuild], ["nối lại nút", deleteNode]] as const) {
    let root: TreeNode | null = null;
    for (const v of order) root = insert(root, v);
    const t0 = performance.now();
    for (const k of keys) root = del(root, k);
    console.log(`xóa 100 khóa trên cây 10^5 nút, ${name}: ${(performance.now() - t0).toFixed(1)} ms`);
  }
}
