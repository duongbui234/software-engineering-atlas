<?php
// LeetCode 463. Island Perimeter: ba cách đếm chu vi của một hòn đảo.
// Chạy: php solution.php

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
function perimeterByCount(array $grid): int {
    $perimeter = 0;
    foreach ($grid as $r => $row) {
        foreach ($row as $c => $cell) {
            if ($cell !== 1) continue;
            $perimeter += 4;
            if ($r > 0 && $grid[$r - 1][$c] === 1) $perimeter -= 2; // cặp với ô phía trên
            if ($c > 0 && $row[$c - 1] === 1) $perimeter -= 2;      // cặp với ô bên trái
        }
    }
    return $perimeter;
}

function isWater(array $grid, int $r, int $c): bool {
    return $r < 0 || $r >= count($grid) || $c < 0 || $c >= count($grid[0]) || $grid[$r][$c] === 0;
}

// Cách 2: với mỗi ô đất, đếm mặt nhìn ra nước hoặc ra ngoài lưới.
function perimeterBySides(array $grid): int {
    $perimeter = 0;
    foreach ($grid as $r => $row) {
        foreach ($row as $c => $cell) {
            if ($cell !== 1) continue;
            foreach (DIRS as [$dr, $dc]) {
                if (isWater($grid, $r + $dr, $c + $dc)) $perimeter++;
            }
        }
    }
    return $perimeter;
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
function perimeterByDfs(array $grid): int {
    $rows = count($grid);
    $cols = count($grid[0]);
    $start = -1;
    for ($i = 0; $i < $rows * $cols && $start < 0; $i++) {
        if ($grid[intdiv($i, $cols)][$i % $cols] === 1) $start = $i;
    }
    if ($start < 0) return 0;
    $seen = [$start => true];
    $stack = [$start];
    $perimeter = 0;
    while ($stack) {
        $cell = array_pop($stack);
        $r = intdiv($cell, $cols);
        $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr;
            $nc = $c + $dc;
            if (isWater($grid, $nr, $nc)) {
                $perimeter++;
            } elseif (!isset($seen[$nr * $cols + $nc])) {
                $seen[$nr * $cols + $nc] = true; // đánh dấu khi đưa vào ngăn xếp
                $stack[] = $nr * $cols + $nc;
            }
        }
    }
    return $perimeter;
}

// Hàng chẵn toàn đất, hàng lẻ chỉ một ô nối ở hai mép xen kẽ.
function snakeGrid(int $n): array {
    $grid = [];
    for ($r = 0; $r < $n; $r++) {
        $grid[$r] = array_fill(0, $n, $r % 2 === 0 ? 1 : 0);
        if ($r % 2 === 1) $grid[$r][$r % 4 === 1 ? $n - 1 : 0] = 1;
    }
    return $grid;
}

$seed = 463;
function nextRand(): int {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed;
}

$cases = [
    ['một ô', [[1]], 4],
    ['một ô cạnh nước', [[1, 0]], 4],
    ['khối 2 × 2', [[1, 1], [1, 1]], 8],
    ['dấu cộng', [[0, 1, 0], [1, 1, 1], [0, 1, 0]], 12],
    ['một hàng 4 ô', [[1, 1, 1, 1]], 10],
    ['chữ L', [[1, 0], [1, 0], [1, 1]], 10],
    ['rắn 100 × 100', snakeGrid(100), 10102],
];

$ok = 0;
$total = count($cases) + 1;
foreach ($cases as [$name, $grid, $want]) {
    $got = [perimeterByCount($grid), perimeterBySides($grid), perimeterByDfs($grid)];
    if ($got === [$want, $want, $want]) $ok++;
    else echo "SAI $name: muốn $want, được " . implode(', ', $got) . "\n";
}

$randomOk = true;
for ($t = 0; $t < 200; $t++) {
    $rows = 1 + nextRand() % 12;
    $cols = 1 + nextRand() % 12;
    $grid = [];
    for ($r = 0; $r < $rows; $r++) {
        for ($c = 0; $c < $cols; $c++) $grid[$r][$c] = nextRand() % 100 < 45 ? 1 : 0;
    }
    if (perimeterByCount($grid) !== perimeterBySides($grid)) $randomOk = false;
}
if ($randomOk) $ok++;
else echo "SAI: 200 lưới ngẫu nhiên\n";

echo "$ok/$total ca đúng\n";
