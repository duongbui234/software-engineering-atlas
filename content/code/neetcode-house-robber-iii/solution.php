<?php
declare(strict_types=1);

final class TreeNode {
    public ?TreeNode $left = null;
    public ?TreeNode $right = null;
    public function __construct(public int $val) {}
}

// Dựng cây từ mảng theo tầng kiểu LeetCode: null là chỗ trống.
function build(array $arr): ?TreeNode {
    if (count($arr) === 0 || $arr[0] === null) return null;
    $root = new TreeNode($arr[0]);
    $queue = [$root];
    $i = 1;
    for ($head = 0; $head < count($queue) && $i < count($arr); $head++) {
        $node = $queue[$head];
        if ($arr[$i] !== null) $queue[] = $node->left = new TreeNode($arr[$i]);
        $i++;
        if ($i < count($arr) && $arr[$i] !== null) $queue[] = $node->right = new TreeNode($arr[$i]);
        $i++;
    }
    return $root;
}

// BEGIN SOLUTION
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
function robBrute(?TreeNode $node): int {
    if ($node === null) return 0;
    $take = $node->val;
    if ($node->left) $take += robBrute($node->left->left) + robBrute($node->left->right);
    if ($node->right) $take += robBrute($node->right->left) + robBrute($node->right->right);
    return max($take, robBrute($node->left) + robBrute($node->right));
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo chính nút (spl_object_id).
function robMemo(?TreeNode $root): int {
    $memo = [];
    $go = function (?TreeNode $node) use (&$go, &$memo): int {
        if ($node === null) return 0;
        $id = spl_object_id($node);
        if (isset($memo[$id])) return $memo[$id];
        $take = $node->val;
        if ($node->left) $take += $go($node->left->left) + $go($node->left->right);
        if ($node->right) $take += $go($node->right->left) + $go($node->right->right);
        return $memo[$id] = max($take, $go($node->left) + $go($node->right));
    };
    return $go($root);
}

// Cách 3: mỗi nút trả một cặp [lấy nút này, bỏ nút này], duyệt hậu thứ tự.
function robPair(?TreeNode $node): array {
    if ($node === null) return [0, 0];
    [$lTake, $lSkip] = robPair($node->left);
    [$rTake, $rSkip] = robPair($node->right);
    return [$node->val + $lSkip + $rSkip, max($lTake, $lSkip) + max($rTake, $rSkip)];
}

function rob(?TreeNode $root): int {
    return max(robPair($root));
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
function robIterative(?TreeNode $root): int {
    if ($root === null) return 0;
    $order = [];
    $stack = [$root];
    while ($stack) {
        $node = array_pop($stack);
        $order[] = $node; // cha luôn đứng trước con trong order
        if ($node->left) $stack[] = $node->left;
        if ($node->right) $stack[] = $node->right;
    }
    $pairs = [];
    for ($i = count($order) - 1; $i >= 0; $i--) {
        $node = $order[$i];
        [$lTake, $lSkip] = $node->left === null ? [0, 0] : $pairs[spl_object_id($node->left)];
        [$rTake, $rSkip] = $node->right === null ? [0, 0] : $pairs[spl_object_id($node->right)];
        $pairs[spl_object_id($node)] = [$node->val + $lSkip + $rSkip, max($lTake, $lSkip) + max($rTake, $rSkip)];
    }
    return max($pairs[spl_object_id($root)]);
}
// END SOLUTION

// Chuỗi chỉ có con trái: 1, 2, 3, ... từ gốc xuống.
function leftChain(int $n): TreeNode {
    $root = $node = new TreeNode(1);
    for ($v = 2; $v <= $n; $v++) $node = $node->left = new TreeNode($v);
    return $root;
}

$seed = 2024;
function rand_mod(int $m): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed % $m;
}

$ok = 0;
$total = 0;
function check(string $name, bool $cond): void {
    global $ok, $total;
    $total++;
    if ($cond) $ok++;
    else echo "SAI: $name\n";
}

$fixed = [
    [[3, 2, 3, null, 3, null, 1], 7],
    [[3, 4, 5, 1, 3, null, 1], 9],
    [[7], 7],
    [[4, 1, null, 2, null, 3], 7],
    [[2, 1, 3, null, 4], 7],
];
foreach ($fixed as [$arr, $want]) {
    $root = build($arr);
    $got = [robBrute($root), robMemo($root), rob($root), robIterative($root)];
    check(json_encode($arr), $got === [$want, $want, $want, $want]);
}

$agree = true;
for ($t = 0; $t < 300; $t++) {
    $length = 1 + rand_mod(14);
    $arr = [rand_mod(21)];
    for ($k = 1; $k < $length; $k++) $arr[] = rand_mod(4) === 0 ? null : rand_mod(21);
    $root = build($arr);
    $a = robBrute($root);
    if ($a !== robMemo($root) || $a !== rob($root) || $a !== robIterative($root)) $agree = false;
}
check('300 cây ngẫu nhiên', $agree);

// Chuỗi n nút (n chẵn): chọn n, n - 2, ..., 2, tổng = n(n + 2) / 4.
$chain1k = leftChain(1_000);
check('chuỗi 1 000 nút', [robMemo($chain1k), rob($chain1k), robIterative($chain1k)] === [250_500, 250_500, 250_500]);
// Chuỗi 10 000 nút: bản tự giữ ngăn xếp.
check('chuỗi 10 000 nút', robIterative(leftChain(10_000)) === 25_005_000);

echo "$ok/$total ca đúng\n";
