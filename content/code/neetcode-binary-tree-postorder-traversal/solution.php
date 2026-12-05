<?php
// LC 145 Binary Tree Postorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
// Chạy: php -d xdebug.mode=off solution.php

class TreeNode {
    public function __construct(
        public int $val = 0,
        public ?TreeNode $left = null,
        public ?TreeNode $right = null,
    ) {}
}

// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
function postorderRecursive(?TreeNode $root): array {
    $out = [];
    $walk = function (?TreeNode $node) use (&$walk, &$out): void {
        if ($node === null) return;
        $walk($node->left);
        $walk($node->right);
        $out[] = $node->val;
    };
    $walk($root);
    return $out;
}

// Cách 2: một ngăn xếp và nút vừa thăm (prev). Chỉ thăm đỉnh khi cây con phải đã xong.
function postorderStack(?TreeNode $root): array {
    $out = [];
    $stack = [];
    $cur = $root;
    $prev = null;
    while ($cur !== null || $stack) {
        while ($cur !== null) {
            $stack[] = $cur;
            $cur = $cur->left;
        }
        $top = end($stack);
        if ($top->right !== null && $top->right !== $prev) {
            $cur = $top->right; // cây con phải chưa đi: đi nó trước
        } else {
            $out[] = $top->val;
            $prev = array_pop($stack);
        }
    }
    return $out;
}

// Cách 3: Morris soi gương. Duyệt gốc → phải → trái bằng cầu trên con trỏ left, rồi đảo kết quả.
function postorderMorris(?TreeNode $root): array {
    $out = [];
    $cur = $root;
    while ($cur !== null) {
        if ($cur->right === null) {
            $out[] = $cur->val;
            $cur = $cur->left;
            continue;
        }
        $pred = $cur->right;
        while ($pred->left !== null && $pred->left !== $cur) $pred = $pred->left;
        if ($pred->left === null) {
            $out[] = $cur->val;
            $pred->left = $cur;
            $cur = $cur->right;
        } else {
            $pred->left = null;
            $cur = $cur->left;
        }
    }
    return array_reverse($out);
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
    [fn() => build([5, 3, 8, null, 4, 7]), [4, 3, 7, 8, 5]],
    [fn() => build([]), []],
    [fn() => build([1]), [1]],
    [fn() => build([2, 1, 3]), [1, 3, 2]],
    [fn() => build([0, -100, 100, -100, null, null, 0]), [-100, -100, 0, 100, 0]],
    [fn() => chain(100, true), range(100, 1)],
    [fn() => chain(100, false), range(100, 1)],
];

$ok = 0;
foreach ($cases as [$make, $want]) {
    $root = $make();
    $before = shape($root);
    $got = [postorderRecursive($root), postorderStack($root), postorderMorris($root)];
    $same = shape($root) === $before;
    foreach ($got as $g) $same = $same && $g === $want;
    if ($same) $ok++;
    else echo 'sai: ', json_encode([$want, $got]), "\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";
