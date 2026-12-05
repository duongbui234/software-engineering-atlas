<?php
// LC 450 Delete Node in a BST: dựng lại từ trung thứ tự, đệ quy chép giá trị nút kế tiếp,
// và vòng lặp nối lại chính nút kế tiếp (giữ danh tính nút).
// Chạy: php solution.php

class TreeNode {
    public function __construct(
        public int $val,
        public ?TreeNode $left = null,
        public ?TreeNode $right = null,
    ) {}
}

// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
function deleteByRebuild(?TreeNode $root, int $key): ?TreeNode {
    $vals = [];
    foreach (inorderNodes($root) as $n) if ($n->val !== $key) $vals[] = $n->val;
    $build = function (int $lo, int $hi) use (&$build, $vals): ?TreeNode {
        if ($lo > $hi) return null;
        $mid = intdiv($lo + $hi, 2);
        return new TreeNode($vals[$mid], $build($lo, $mid - 1), $build($mid + 1, $hi));
    };
    return $build(0, count($vals) - 1);
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
function deleteRecursive(?TreeNode $root, int $key): ?TreeNode {
    if ($root === null) return null;
    if ($key < $root->val) { $root->left = deleteRecursive($root->left, $key); return $root; }
    if ($key > $root->val) { $root->right = deleteRecursive($root->right, $key); return $root; }
    if ($root->left === null) return $root->right;
    if ($root->right === null) return $root->left;
    $succ = $root->right;
    while ($succ->left !== null) $succ = $succ->left;
    $root->val = $succ->val;
    $root->right = deleteRecursive($root->right, $succ->val);
    return $root;
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
function deleteNode(?TreeNode $root, int $key): ?TreeNode {
    $parent = null;
    $node = $root;
    while ($node !== null && $node->val !== $key) {
        $parent = $node;
        $node = $key < $node->val ? $node->left : $node->right;
    }
    if ($node === null) return $root; // key không có trong cây
    if ($node->left === null) $replacement = $node->right;
    elseif ($node->right === null) $replacement = $node->left;
    else {
        $succParent = $node;
        $succ = $node->right;
        while ($succ->left !== null) { $succParent = $succ; $succ = $succ->left; }
        if ($succParent !== $node) {
            $succParent->left = $succ->right; // succ không có con trái; con phải của nó lên thế chỗ
            $succ->right = $node->right;
        }
        $succ->left = $node->left;
        $replacement = $succ;
    }
    if ($parent === null) return $replacement;
    if ($parent->left === $node) $parent->left = $replacement;
    else $parent->right = $replacement;
    return $root;
}

// ---------- kiểm tra ----------

function fromLevel(array $arr): ?TreeNode {
    if (count($arr) === 0 || $arr[0] === null) return null;
    $root = new TreeNode($arr[0]);
    $queue = [$root];
    $i = 1;
    for ($q = 0; $q < count($queue) && $i < count($arr); $q++) {
        $node = $queue[$q];
        if ($arr[$i] !== null) { $node->left = new TreeNode($arr[$i]); $queue[] = $node->left; }
        $i++;
        if ($i < count($arr) && $arr[$i] !== null) { $node->right = new TreeNode($arr[$i]); $queue[] = $node->right; }
        $i++;
    }
    return $root;
}

function inorderNodes(?TreeNode $root): array {
    $out = [];
    $stack = [];
    $node = $root;
    while ($node !== null || $stack) {
        while ($node !== null) { $stack[] = $node; $node = $node->left; }
        $node = array_pop($stack);
        $out[] = $node;
        $node = $node->right;
    }
    return $out;
}

function isBST(?TreeNode $root): bool {
    $stack = [[$root, -INF, INF]];
    while ($stack) {
        [$node, $lo, $hi] = array_pop($stack);
        if ($node === null) continue;
        if ($node->val <= $lo || $node->val >= $hi) return false;
        $stack[] = [$node->left, $lo, $node->val];
        $stack[] = [$node->right, $node->val, $hi];
    }
    return true;
}

function insert(?TreeNode $root, int $val): TreeNode {
    $leaf = new TreeNode($val);
    if ($root === null) return $leaf;
    $node = $root;
    while (true) {
        if ($val < $node->val) { if ($node->left === null) { $node->left = $leaf; return $root; } $node = $node->left; }
        else { if ($node->right === null) { $node->right = $leaf; return $root; } $node = $node->right; }
    }
}

function vals(?TreeNode $root): array {
    return array_map(fn($n) => $n->val, inorderNodes($root));
}

// Chạy cả ba cách trên bản sao riêng. Với cách 3 còn kiểm: các nút còn lại đúng là nút cũ trừ nút có key.
function allWays(callable $make, int $key): bool {
    $expected = array_values(array_filter(vals($make()), fn($v) => $v !== $key));
    $same = fn($root) => isBST($root) && vals($root) === $expected;
    if (!$same(deleteByRebuild($make(), $key))) return false;
    if (!$same(deleteRecursive($make(), $key))) return false;
    $root = $make();
    $before = array_filter(inorderNodes($root), fn($n) => $n->val !== $key);
    $after = deleteNode($root, $key);
    $left = [];
    foreach (inorderNodes($after) as $n) $left[spl_object_id($n)] = true;
    foreach ($before as $n) if (!isset($left[spl_object_id($n)])) return false;
    return $same($after);
}

$seed = 12345;
function rnd(int $n): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $n;
}

function randomCase(): bool {
    for ($t = 0; $t < 300; $t++) {
        $size = rnd(40);
        $vals = [];
        while (count($vals) < $size) {
            $v = rnd(201) - 100;
            if (!in_array($v, $vals, true)) $vals[] = $v;
        }
        // 3/4 số lần xóa một khóa có thật, còn lại một khóa ngẫu nhiên (thường không có).
        $key = $vals && rnd(4) ? $vals[rnd(count($vals))] : rnd(201) - 100;
        $make = function () use ($vals): ?TreeNode {
            $r = null;
            foreach ($vals as $v) $r = insert($r, $v);
            return $r;
        };
        if (!allWays($make, $key)) return false;
    }
    return true;
}

// Chuỗi lệch 10^4 nút: xóa nút giữa bằng vòng lặp, không tốn ngăn xếp gọi hàm.
function chainCase(): bool {
    $n = 10_000;
    $root = new TreeNode(1);
    $tail = $root;
    for ($v = 2; $v <= $n; $v++) { $tail->right = new TreeNode($v); $tail = $tail->right; }
    $out = deleteNode($root, 5_000);
    $vs = vals($out);
    return $out === $root && count($vs) === $n - 1 && !in_array(5_000, $vs, true) && isBST($out);
}

$sample = [5, 3, 6, 2, 4, null, 7];
$results = [
    allWays(fn() => fromLevel($sample), 3),
    allWays(fn() => fromLevel($sample), 0),
    allWays(fn() => fromLevel([]), 0),
    allWays(fn() => fromLevel([5]), 5),
    allWays(fn() => fromLevel([5, 3, 8, null, null, null, 9]), 5), // nút kế tiếp là con phải
    allWays(fn() => fromLevel([50, 30, 70, 20, 40, 60, 80, null, null, null, null, 55, 65]), 50), // nút kế tiếp nằm sâu
    allWays(fn() => fromLevel([50, 30, 70, 20, 40, 60, 80]), 20), // xóa lá
    randomCase(),
    chainCase(),
];
echo count(array_filter($results)) . '/' . count($results) . " ca đúng\n";
