<?php
// LeetCode 64. Minimum Path Sum: tổng nhỏ nhất từ góc trên trái tới góc dưới phải.
declare(strict_types=1);

// ---- lời giải
function minMemo(array $grid): int {
    $m = count($grid);
    $n = count($grid[0]);
    $cache = [];
    $cost = function (int $r, int $c) use (&$cost, &$cache, $grid, $m, $n): int {
        if ($r === $m - 1 && $c === $n - 1) return $grid[$r][$c];
        $key = $r * $n + $c;
        if (isset($cache[$key])) return $cache[$key];
        $best = PHP_INT_MAX;
        if ($r + 1 < $m) $best = min($best, $cost($r + 1, $c));
        if ($c + 1 < $n) $best = min($best, $cost($r, $c + 1));
        return $cache[$key] = $grid[$r][$c] + $best;
    };
    return $cost(0, 0);
}

function minRow(array $grid): int {
    $n = count($grid[0]);
    $row = array_fill(0, $n, PHP_INT_MAX);
    $row[0] = 0;
    foreach ($grid as $line) {
        $row[0] += $line[0];
        for ($c = 1; $c < $n; $c++) $row[$c] = min($row[$c], $row[$c - 1]) + $line[$c];
    }
    return $row[$n - 1];
}
// ---- hết lời giải

// Mảng PHP được truyền theo giá trị, nên bản "tại chỗ" này chỉ sửa bản sao của nó.
function minInPlace(array $grid): int {
    $m = count($grid);
    $n = count($grid[0]);
    for ($r = 0; $r < $m; $r++) {
        for ($c = 0; $c < $n; $c++) {
            if ($r === 0 && $c === 0) continue;
            if ($r === 0) $grid[$r][$c] += $grid[$r][$c - 1];
            elseif ($c === 0) $grid[$r][$c] += $grid[$r - 1][$c];
            else $grid[$r][$c] += min($grid[$r - 1][$c], $grid[$r][$c - 1]);
        }
    }
    return $grid[$m - 1][$n - 1];
}

function minBrute(array $grid, int $r = 0, int $c = 0): int {
    $m = count($grid);
    $n = count($grid[0]);
    if ($r === $m - 1 && $c === $n - 1) return $grid[$r][$c];
    $best = PHP_INT_MAX;
    if ($r + 1 < $m) $best = min($best, minBrute($grid, $r + 1, $c));
    if ($c + 1 < $n) $best = min($best, minBrute($grid, $r, $c + 1));
    return $grid[$r][$c] + $best;
}

// ---- kiểm tra
function filled(int $m, int $n, int $v): array {
    return array_fill(0, $m, array_fill(0, $n, $v));
}

$seed = 20261205;
function rnd(): float {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed / 2147483647;
}

$cases = [
    [[[2, 4, 1], [1, 7, 3], [5, 1, 2]], 11],
    [[[1, 2, 9], [5, 9, 9], [1, 1, 1]], 9],
    [[[0]], 0],
    [[[3, 1, 4, 1, 5]], 14],
    [[[3], [1], [4]], 8],
    [filled(200, 200, 200), 79800],
    [filled(200, 200, 0), 0],
    [[[1, 9, 9, 9], [1, 9, 1, 1], [1, 1, 1, 9], [9, 9, 1, 1]], 7],
];
$ok = 0;
foreach ($cases as [$grid, $want]) {
    $before = $grid;
    if (minMemo($grid) === $want && minRow($grid) === $want && minInPlace($grid) === $want && $grid === $before) $ok++;
}
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $m = 1 + (int) (rnd() * 7);
    $n = 1 + (int) (rnd() * 7);
    $g = filled($m, $n, 0);
    for ($r = 0; $r < $m; $r++) for ($c = 0; $c < $n; $c++) $g[$r][$c] = (int) (rnd() * 10);
    $want = minBrute($g);
    if (minMemo($g) !== $want || minRow($g) !== $want || minInPlace($g) !== $want) $agree = false;
}
if ($agree) $ok++;
echo $ok . '/' . (count($cases) + 1) . " ca đúng\n";
