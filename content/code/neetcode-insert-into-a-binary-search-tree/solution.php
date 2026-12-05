<?php
// LC 701 Insert into a Binary Search Tree: chèn đệ quy và chèn bằng vòng lặp.
// Chạy: php solution.php

class TreeNode {
    public function __construct(
        public int $val,
        public ?TreeNode $left = null,
        public ?TreeNode $right = null,
    ) {}
}

// Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào left/right.
function insertRecursive(?TreeNode $root, int $val): TreeNode {
    if ($root === null) return new TreeNode($val);
    if ($val < $root->val) $root->left = insertRecursive($root->left, $val);
    else $root->right = insertRecursive($root->right, $val);
    return $root;
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
function insertIntoBST(?TreeNode $root, int $val): TreeNode {
    $leaf = new TreeNode($val);
    if ($root === null) return $leaf;
    $node = $root;
    while (true) {
        if ($val < $node->val) {
            if ($node->left === null) { $node->left = $leaf; return $root; }
            $node = $node->left;
        } else {
            if ($node->right === null) { $node->right = $leaf; return $root; }
            $node = $node->right;
        }
    }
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

// BST hợp lệ: mọi nút nằm trong khoảng mở do tổ tiên đặt ra (ngăn xếp, chạy được mọi độ sâu).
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

// Sau khi chèn: cây vẫn là BST, trung thứ tự đúng dãy mong đợi, và mọi nút cũ vẫn còn.
function ok(?TreeNode $root, array $expected, array $oldNodes): bool {
    $nodes = inorderNodes($root);
    $vals = array_map(fn($n) => $n->val, $nodes);
    $kept = [];
    foreach ($nodes as $n) $kept[spl_object_id($n)] = true;
    foreach ($oldNodes as $n) if (!isset($kept[spl_object_id($n)])) return false;
    return isBST($root) && $vals === $expected;
}

const METHODS = ['insertRecursive', 'insertIntoBST'];

function bothWays(array $arr, int $val): bool {
    $expected = array_values(array_filter($arr, fn($v) => $v !== null));
    $expected[] = $val;
    sort($expected);
    foreach (METHODS as $insert) {
        $root = fromLevel($arr);
        $old = inorderNodes($root);
        $out = $insert($root, $val);
        if (!ok($out, $expected, $old) || ($root !== null && $out !== $root)) return false;
    }
    return true;
}

// Bộ sinh số MINSTD, giống các bản ngôn ngữ khác.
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
        $val = rnd(201) - 100;
        while (in_array($val, $vals, true)) $val = rnd(201) - 100;
        $expected = [...$vals, $val];
        sort($expected);
        foreach (METHODS as $insert) {
            $root = null;
            foreach ($vals as $v) $root = insertIntoBST($root, $v);
            $old = inorderNodes($root);
            if (!ok($insert($root, $val), $expected, $old)) return false;
        }
    }
    return true;
}

// Chuỗi lệch 10^4 nút (chèn theo thứ tự tăng): bản vòng lặp không tốn ngăn xếp gọi hàm.
function chainCase(): bool {
    $n = 10_000;
    $root = new TreeNode(1);
    $tail = $root;
    for ($v = 2; $v <= $n; $v++) { $tail->right = new TreeNode($v); $tail = $tail->right; }
    $out = insertIntoBST($root, $n + 1);
    return $out === $root && $tail->right?->val === $n + 1 && isBST($out);
}

$results = [
    bothWays([4, 2, 7, 1, 3], 5),
    bothWays([], 5),
    bothWays([40, 20, 60, 10, 30, 50, 70], 25),
    bothWays([8, null, 12, null, 15], -3),
    randomCase(),
    chainCase(),
];
echo count(array_filter($results)) . '/' . count($results) . " ca đúng\n";
