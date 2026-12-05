<?php
// LC 144 Binary Tree Preorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
// Chạy: php -d xdebug.mode=off solution.php

class TreeNode {
    public function __construct(
        public int $val = 0,
        public ?TreeNode $left = null,
        public ?TreeNode $right = null,
    ) {}
}

// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function preorderRecursive(?TreeNode $root): array {
    $out = [];
    $walk = function (?TreeNode $node) use (&$walk, &$out): void {
        if ($node === null) return;
        $out[] = $node->val;
        $walk($node->left);
        $walk($node->right);
    };
    $walk($root);
    return $out;
}

// Cách 2: ngăn xếp tự quản lý. Lấy nút ra thì thăm ngay, đẩy phải trước để trái ra trước.
function preorderStack(?TreeNode $root): array {
    $out = [];
    $stack = $root === null ? [] : [$root];
    while ($stack) {
        $node = array_pop($stack);
        $out[] = $node->val;
        if ($node->right !== null) $stack[] = $node->right;
        if ($node->left !== null) $stack[] = $node->left;
    }
    return $out;
}

// Cách 3: Morris. Giống trung thứ tự, chỉ dời lúc thăm lên lần đầu tới nút.
function preorderMorris(?TreeNode $root): array {
    $out = [];
    $cur = $root;
    while ($cur !== null) {
        if ($cur->left === null) {
            $out[] = $cur->val;
            $cur = $cur->right;
            continue;
        }
        $pred = $cur->left;
        while ($pred->right !== null && $pred->right !== $cur) $pred = $pred->right;
        if ($pred->right === null) {
            $out[] = $cur->val; // lần đầu tới: thăm, bắc cầu về rồi đi trái
            $pred->right = $cur;
            $cur = $cur->left;
        } else {
            $pred->right = null; // lần hai: chỉ gỡ cầu và sang phải
            $cur = $cur->right;
        }
    }
    return $out;
}

// build dựng cây từ mảng theo tầng kiểu LeetCode (null là chỗ trống).
function build(array $level): ?TreeNode {
    if (!$level || $level[0] === null) return null;
    $root = new TreeNode($level[0]);
    $queue = new SplQueue();
    $queue->enqueue($root);
    for ($i = 1; $i < count($level); ) {
        $node = $queue->dequeue();
        if ($level[$i] !== null) $queue->enqueue($node->left = new TreeNode($level[$i]));
        $i++;
        if ($i < count($level) && $level[$i] !== null) $queue->enqueue($node->right = new TreeNode($level[$i]));
        $i++;
    }
    return $root;
}

// chain dựng cây lệch n nút, giá trị 1..n từ gốc xuống.
function chain(int $n, bool $left): ?TreeNode {
    $root = null;
    for ($v = $n; $v >= 1; $v--) $root = $left ? new TreeNode($v, $root) : new TreeNode($v, null, $root);
    return $root;
}

// shape ghi lại hình cây (có # cho chỗ trống) để kiểm Morris đã trả cây về như cũ.
function shape(?TreeNode $node): string {
    return $node === null ? '#' : "{$node->val}(" . shape($node->left) . ',' . shape($node->right) . ')';
}

$cases = [
    [fn() => build([5, 3, 8, null, 4, 7]), [5, 3, 4, 8, 7]],
    [fn() => build([]), []],
    [fn() => build([1]), [1]],
    [fn() => build([2, 1, 3]), [2, 1, 3]],
    [fn() => build([0, -100, 100, -100, null, null, 0]), [0, -100, -100, 100, 0]],
    [fn() => chain(100, true), range(1, 100)],
    [fn() => chain(100, false), range(1, 100)],
];

$ok = 0;
foreach ($cases as [$make, $want]) {
    $root = $make();
    $before = shape($root);
    $got = [preorderRecursive($root), preorderStack($root), preorderMorris($root)];
    $same = shape($root) === $before;
    foreach ($got as $g) $same = $same && $g === $want;
    if ($same) $ok++;
    else echo 'sai: ', json_encode([$want, $got]), "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";
