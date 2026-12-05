<?php
// LeetCode 2709: Greatest Common Divisor Traversal.
// Chạy: php solution.php

function gcdInt(int $a, int $b): int {
    while ($b !== 0) [$a, $b] = [$b, $a % $b];
    return $a;
}

class DisjointSet {
    public array $parent;
    public array $size;
    public int $groups;

    public function __construct(int $n) {
        $this->parent = range(0, $n - 1);
        $this->size = array_fill(0, $n, 1);
        $this->groups = $n;
    }

    public function find(int $x): int {
        $root = $x;
        while ($this->parent[$root] !== $root) $root = $this->parent[$root];
        while ($this->parent[$x] !== $root) {
            $next = $this->parent[$x];
            $this->parent[$x] = $root;
            $x = $next;
        }
        return $root;
    }

    public function union(int $a, int $b): void {
        $ra = $this->find($a);
        $rb = $this->find($b);
        if ($ra === $rb) return;
        if ($this->size[$ra] < $this->size[$rb]) [$ra, $rb] = [$rb, $ra];
        $this->parent[$rb] = $ra;
        $this->size[$ra] += $this->size[$rb];
        $this->groups--;
    }
}

// Cách 1: thử mọi cặp chỉ số, nối khi GCD > 1. O(n² log V).
function canTraverseByPairs(array $nums): bool {
    $n = count($nums);
    $dsu = new DisjointSet($n);
    for ($i = 0; $i < $n; $i++)
        for ($j = $i + 1; $j < $n; $j++)
            if (gcdInt($nums[$i], $nums[$j]) > 1) $dsu->union($i, $j);
    return $dsu->groups === 1;
}

// Cách 2: sàng ước nguyên tố nhỏ nhất, nối chỉ số với chỉ số đầu tiên
// đã mang cùng thừa số nguyên tố.
function canTraverseAllPairs(array $nums): bool {
    $n = count($nums);
    if ($n === 1) return true;
    $maxV = max($nums);
    $spf = array_fill(0, $maxV + 1, 0);
    for ($i = 2; $i <= $maxV; $i++) {
        if ($spf[$i] !== 0) continue;
        for ($j = $i; $j <= $maxV; $j += $i) if ($spf[$j] === 0) $spf[$j] = $i;
    }
    $owner = array_fill(0, $maxV + 1, -1);
    $dsu = new DisjointSet($n);
    foreach ($nums as $i => $v) {
        if ($v === 1) return false;
        while ($v > 1) {
            $p = $spf[$v];
            if ($owner[$p] === -1) $owner[$p] = $i;
            else $dsu->union($owner[$p], $i);
            while ($v % $p === 0) $v = intdiv($v, $p);
        }
    }
    return $dsu->groups === 1;
}

$fixed = [
    [[15, 7, 21, 25], true],
    [[10, 7, 21], false],
    [[9], true],
    [[1, 1], false],
    [[4, 1, 8], false],
    [[6, 35], false],
    [[5, 10, 7, 14], true],
];
$cases = [];
foreach ($fixed as [$nums, $want]) {
    $cases[] = ['[' . implode(',', $nums) . ']',
        fn() => canTraverseAllPairs($nums) === $want && canTraverseByPairs($nums) === $want];
}
$cases[] = ['300 mảng ngẫu nhiên, hai cách khớp nhau', function (): bool {
    $x = 2709;
    $next = function () use (&$x): int { $x = $x * 48271 % 2147483647; return $x; };
    for ($t = 0; $t < 300; $t++) {
        $n = 1 + $next() % 60;
        $nums = [];
        for ($i = 0; $i < $n; $i++) $nums[] = 1 + $next() % 60;
        if (canTraverseAllPairs($nums) !== canTraverseByPairs($nums)) return false;
    }
    return true;
}];
$evens = [];
for ($i = 0; $i < 100000; $i++) $evens[] = 2 + ($i % 49999) * 2;
$cases[] = ['10⁵ số chẵn → true', fn() => canTraverseAllPairs($evens) === true];
$cases[] = ['10⁵ số chẵn và 99991 → false',
    fn() => canTraverseAllPairs([...array_slice($evens, 1), 99991]) === false];

$ok = 0;
foreach ($cases as [$name, $run]) {
    if ($run()) $ok++;
    else echo "sai: $name\n";
}
echo "$ok/" . count($cases) . " ca đúng\n";
