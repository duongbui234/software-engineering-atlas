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

// Đọc cây ra mảng theo tầng, bỏ các null ở cuối.
function levelOrder(?TreeNode $root): array {
    $out = [];
    $queue = [$root];
    for ($head = 0; $head < count($queue); $head++) {
        $node = $queue[$head];
        $out[] = $node?->val;
        if ($node) array_push($queue, $node->left, $node->right);
    }
    while ($out && end($out) === null) array_pop($out);
    return $out;
}

function isLeaf(TreeNode $node): bool {
    return $node->left === null && $node->right === null;
}

// BEGIN SOLUTION
// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
function onePass(TreeNode $node, int $target): int {
    $removed = 0;
    if ($node->left && isLeaf($node->left) && $node->left->val === $target) {
        $node->left = null;
        $removed++;
    }
    if ($node->right && isLeaf($node->right) && $node->right->val === $target) {
        $node->right = null;
        $removed++;
    }
    if ($node->left) $removed += onePass($node->left, $target);
    if ($node->right) $removed += onePass($node->right, $target);
    return $removed;
}

function removeByPasses(?TreeNode $root, int $target): ?TreeNode {
    while ($root) {
        if (isLeaf($root) && $root->val === $target) return null;
        if (onePass($root, $target) === 0) break;
    }
    return $root;
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
function removeLeafNodes(?TreeNode $node, int $target): ?TreeNode {
    if ($node === null) return null;
    $node->left = removeLeafNodes($node->left, $target);
    $node->right = removeLeafNodes($node->right, $target);
    return isLeaf($node) && $node->val === $target ? null : $node;
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
function removeIterative(?TreeNode $root, int $target): ?TreeNode {
    if ($root === null) return null;
    $order = [];
    $stack = [$root];
    while ($stack) {
        $node = array_pop($stack);
        $order[] = $node; // cha luôn đứng trước con trong order
        if ($node->left) $stack[] = $node->left;
        if ($node->right) $stack[] = $node->right;
    }
    $gone = []; // khóa là spl_object_id của nút đã gỡ
    for ($i = count($order) - 1; $i >= 0; $i--) {
        $node = $order[$i];
        if ($node->left && isset($gone[spl_object_id($node->left)])) $node->left = null;
        if ($node->right && isset($gone[spl_object_id($node->right)])) $node->right = null;
        if (isLeaf($node) && $node->val === $target) $gone[spl_object_id($node)] = true;
    }
    return isset($gone[spl_object_id($root)]) ? null : $root;
}
// END SOLUTION

// Chuỗi chỉ có con trái, mọi nút cùng giá trị.
function leftChain(int $n, int $val): TreeNode {
    $root = $node = new TreeNode($val);
    for ($k = 1; $k < $n; $k++) $node = $node->left = new TreeNode($val);
    return $root;
}

$seed = 1325;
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

$solvers = ['removeByPasses', 'removeLeafNodes', 'removeIterative'];
$fixed = [
    [[1, 2, 3, 2, null, 2, 4], 2, [1, null, 3, null, 4]],
    [[1, 3, 3, 3, 2], 3, [1, 3, null, null, 2]],
    [[1, 2, null, 2, null, 2], 2, [1]],
    [[1, 1, 1], 1, []],
    [[1, 2, 3], 1, [1, 2, 3]],
];
foreach ($fixed as [$arr, $target, $want]) {
    $good = true;
    foreach ($solvers as $solve) $good = $good && levelOrder($solve(build($arr), $target)) === $want;
    check(json_encode($arr), $good);
}

// Nút được giữ lại vẫn là chính nút cũ, không phải bản sao.
$keep = build([5, 2, 7]);
$keptRight = $keep->right;
check('giữ danh tính nút', removeLeafNodes($keep, 2) === $keep && $keep->right === $keptRight && $keep->left === null);

$agree = true;
for ($t = 0; $t < 300; $t++) {
    $length = 1 + rand_mod(14);
    $arr = [1 + rand_mod(3)];
    for ($k = 1; $k < $length; $k++) $arr[] = rand_mod(4) === 0 ? null : 1 + rand_mod(3);
    $target = 1 + rand_mod(3);
    $outs = array_map(fn ($solve) => levelOrder($solve(build($arr), $target)), $solvers);
    if ($outs[0] !== $outs[1] || $outs[0] !== $outs[2]) $agree = false;
}
check('300 cây ngẫu nhiên', $agree);

// Chuỗi 3 000 nút (giới hạn của đề) toàn giá trị target: xóa sạch.
check('chuỗi 3 000 nút', removeLeafNodes(leftChain(3_000, 5), 5) === null
    && removeIterative(leftChain(3_000, 5), 5) === null);

echo "$ok/$total ca đúng\n";
