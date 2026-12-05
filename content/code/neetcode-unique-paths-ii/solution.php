<?php
// LeetCode 63. Unique Paths II: đếm đường đi qua lưới có vật cản.
declare(strict_types=1);

// ---- lời giải
function pathsMemo(array $grid): int {
    $m = count($grid);
    $n = count($grid[0]);
    $cache = [];
    $walk = function (int $r, int $c) use (&$walk, &$cache, $grid, $m, $n): int {
        if ($r >= $m || $c >= $n || $grid[$r][$c] === 1) return 0;
        if ($r === $m - 1 && $c === $n - 1) return 1;
        $key = $r * $n + $c;
        return $cache[$key] ??= $walk($r + 1, $c) + $walk($r, $c + 1);
    };
    return $walk(0, 0);
}

function pathsRow(array $grid): int {
    $n = count($grid[0]);
    $row = array_fill(0, $n, 0);
    $row[0] = 1;
    foreach ($grid as $line) {
        for ($c = 0; $c < $n; $c++) {
            if ($line[$c] === 1) $row[$c] = 0;
            elseif ($c > 0) $row[$c] += $row[$c - 1];
        }
    }
    return $row[$n - 1];
}
// ---- hết lời giải

function pathsTable(array $grid): int {
    $m = count($grid);
    $n = count($grid[0]);
    $ways = array_fill(0, $m, array_fill(0, $n, 0));
    for ($r = 0; $r < $m; $r++) {
        for ($c = 0; $c < $n; $c++) {
            if ($grid[$r][$c] === 1) continue;
            if ($r === 0 && $c === 0) $ways[$r][$c] = 1;
            else $ways[$r][$c] = ($r > 0 ? $ways[$r - 1][$c] : 0) + ($c > 0 ? $ways[$r][$c - 1] : 0);
        }
    }
    return $ways[$m - 1][$n - 1];
}

function pathsBrute(array $grid, int $r = 0, int $c = 0): int {
    $m = count($grid);
    $n = count($grid[0]);
    if ($r >= $m || $c >= $n || $grid[$r][$c] === 1) return 0;
    if ($r === $m - 1 && $c === $n - 1) return 1;
    return pathsBrute($grid, $r + 1, $c) + pathsBrute($grid, $r, $c + 1);
}

// ---- kiểm tra
function filled(int $m, int $n): array {
    return array_fill(0, $m, array_fill(0, $n, 0));
}

$seed = 20261205;
function rnd(): float {
    global $seed;
    $seed = $seed * 48271 % 2147483647;
    return $seed / 2147483647;
}

$walled = filled(100, 100);
for ($r = 1; $r < 100; $r++) $walled[$r][98] = 1;

$cases = [
    [[[0, 0, 0], [0, 1, 0], [0, 0, 0]], 2],
    [[[0, 1], [0, 0]], 1],
    [[[1]], 0],
    [[[0]], 1],
    [[[0, 0], [0, 1]], 0],
    [[[0, 1, 0, 0]], 0],
    [[[0], [0], [1], [0]], 0],
    [filled(17, 18), 1166803110],
    [$walled, 1],
];
$ok = 0;
foreach ($cases as [$grid, $want]) {
    if (pathsMemo($grid) === $want && pathsRow($grid) === $want && pathsTable($grid) === $want) $ok++;
}
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $m = 1 + (int) (rnd() * 8);
    $n = 1 + (int) (rnd() * 8);
    $g = filled($m, $n);
    for ($r = 0; $r < $m; $r++) for ($c = 0; $c < $n; $c++) if (rnd() < 0.25) $g[$r][$c] = 1;
    $want = pathsBrute($g);
    if (pathsMemo($g) !== $want || pathsRow($g) !== $want || pathsTable($g) !== $want) $agree = false;
}
if ($agree) $ok++;
echo $ok . '/' . (count($cases) + 1) . " ca đúng\n";
