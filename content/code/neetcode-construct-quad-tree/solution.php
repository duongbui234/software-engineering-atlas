<?php
class Node {
    function __construct(
        public bool $val,
        public bool $isLeaf,
        public ?Node $topLeft = null,
        public ?Node $topRight = null,
        public ?Node $bottomLeft = null,
        public ?Node $bottomRight = null,
    ) {}
}

// BEGIN SOLUTION
// Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
function constructNaive(array $grid): Node {
    $build = function (int $r, int $c, int $size) use (&$build, $grid): Node {
        $first = $grid[$r][$c];
        for ($i = $r; $i < $r + $size; $i++) {
            for ($j = $c; $j < $c + $size; $j++) {
                if ($grid[$i][$j] !== $first) {
                    $h = intdiv($size, 2);
                    return new Node(true, false, $build($r, $c, $h), $build($r, $c + $h, $h),
                        $build($r + $h, $c, $h), $build($r + $h, $c + $h, $h));
                }
            }
        }
        return new Node($first === 1, true);
    };
    return $build(0, 0, count($grid));
}

// Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
function constructPrefix(array $grid): Node {
    $n = count($grid);
    $sum = array_fill(0, $n + 1, array_fill(0, $n + 1, 0));
    for ($i = 0; $i < $n; $i++) {
        for ($j = 0; $j < $n; $j++) {
            $sum[$i + 1][$j + 1] = $grid[$i][$j] + $sum[$i][$j + 1] + $sum[$i + 1][$j] - $sum[$i][$j];
        }
    }
    $build = function (int $r, int $c, int $size) use (&$build, $sum): Node {
        $ones = $sum[$r + $size][$c + $size] - $sum[$r][$c + $size] - $sum[$r + $size][$c] + $sum[$r][$c];
        if ($ones === 0 || $ones === $size * $size) return new Node($ones > 0, true);
        $h = intdiv($size, 2);
        return new Node(true, false, $build($r, $c, $h), $build($r, $c + $h, $h),
            $build($r + $h, $c, $h), $build($r + $h, $c + $h, $h));
    };
    return $build(0, 0, $n);
}

// Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
function construct(array $grid): Node {
    $build = function (int $r, int $c, int $size) use (&$build, $grid): Node {
        if ($size === 1) return new Node($grid[$r][$c] === 1, true);
        $h = intdiv($size, 2);
        $kids = [$build($r, $c, $h), $build($r, $c + $h, $h), $build($r + $h, $c, $h), $build($r + $h, $c + $h, $h)];
        foreach ($kids as $k) {
            if (!$k->isLeaf || $k->val !== $kids[0]->val) return new Node(true, false, ...$kids);
        }
        return new Node($kids[0]->val, true);
    };
    return $build(0, 0, count($grid));
}
// END SOLUTION

// Lá ghi 1 hoặc 0, nút trong ghi (bốn con theo thứ tự TL, TR, BL, BR).
function show(Node $n): string {
    if ($n->isLeaf) return $n->val ? "1" : "0";
    return "(" . show($n->topLeft) . show($n->topRight) . show($n->bottomLeft) . show($n->bottomRight) . ")";
}

$cases = [
    [[[1]], "1"],
    [[[0, 1], [1, 0]], "(0110)"],
    [array_fill(0, 4, [0, 0, 0, 0]), "0"],
    [[[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], "(1000)"],
    [[[0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 1, 1], [1, 1, 1, 1]], "(0(1001)11)"],
];
$solvers = ['constructNaive', 'constructPrefix', 'construct'];
$ok = 0;
foreach ($cases as [$grid, $expected]) {
    $good = true;
    foreach ($solvers as $f) $good = $good && show($f($grid)) === $expected;
    if ($good) $ok++;
}

// Ca lớn: lưới 64×64 ghép từ các khối 8×8 đồng màu (MINSTD, seed 42); ba cách phải ra cùng cây.
$seed = 42;
$blocks = [];
for ($i = 0; $i < 8; $i++) {
    for ($j = 0; $j < 8; $j++) {
        $seed = $seed * 48271 % 2147483647;
        $blocks[$i][$j] = $seed % 2;
    }
}
$big = [];
for ($i = 0; $i < 64; $i++) for ($j = 0; $j < 64; $j++) $big[$i][$j] = $blocks[$i >> 3][$j >> 3];
$first = show(constructNaive($big));
$same = !str_contains($first, "(0000)") && !str_contains($first, "(1111)");
foreach ($solvers as $f) $same = $same && show($f($big)) === $first;
if ($same) $ok++;
echo "$ok/" . (count($cases) + 1) . " ca đúng\n";
