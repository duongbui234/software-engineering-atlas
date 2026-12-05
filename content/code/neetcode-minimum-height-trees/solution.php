<?php

// BEGIN SOLUTION
function adjacency(int $n, array $edges): array {
    $adj = array_fill(0, $n, []);
    foreach ($edges as [$a, $b]) {
        $adj[$a][] = $b;
        $adj[$b][] = $a;
    }
    return $adj;
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
function distancesFrom(array $adj, int $start): array {
    $dist = array_fill(0, count($adj), -1);
    $dist[$start] = 0;
    $queue = [$start];
    for ($head = 0; $head < count($queue); $head++) {
        $x = $queue[$head];
        foreach ($adj[$x] as $y) {
            if ($dist[$y] === -1) {
                $dist[$y] = $dist[$x] + 1;
                $queue[] = $y;
            }
        }
    }
    return $dist;
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
function rootsByBruteForce(int $n, array $edges): array {
    $adj = adjacency($n, $edges);
    $heights = [];
    for ($r = 0; $r < $n; $r++) $heights[] = max(distancesFrom($adj, $r));
    return array_keys($heights, min($heights), true);
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
function findMinHeightTrees(int $n, array $edges): array {
    if ($n === 1) return [0];
    $adj = adjacency($n, $edges);
    $degree = array_map('count', $adj);
    $leaves = array_keys($degree, 1, true);
    $remaining = $n;
    while ($remaining > 2) {
        $remaining -= count($leaves);
        $nextLeaves = [];
        foreach ($leaves as $leaf) {
            foreach ($adj[$leaf] as $y) {
                if (--$degree[$y] === 1) $nextLeaves[] = $y;
            }
        }
        $leaves = $nextLeaves;
    }
    return $leaves;
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
function rootsByDiameter(int $n, array $edges): array {
    $adj = adjacency($n, $edges);
    $fromZero = distancesFrom($adj, 0);
    $a = array_search(max($fromZero), $fromZero, true);
    $fromA = distancesFrom($adj, $a);
    $b = array_search(max($fromA), $fromA, true);
    // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    $path = [$b];
    while (end($path) !== $a) {
        $x = end($path);
        foreach ($adj[$x] as $y) {
            if ($fromA[$y] === $fromA[$x] - 1) { $path[] = $y; break; }
        }
    }
    $mid = intdiv(count($path) - 1, 2);
    return count($path) % 2 === 1 ? [$path[$mid]] : [$path[$mid], $path[$mid + 1]];
}
// END SOLUTION

function sortedList(array $xs): array { sort($xs); return $xs; }

$solvers = ['rootsByBruteForce', 'findMinHeightTrees', 'rootsByDiameter'];
$cases = [
    [1, [], [0]],
    [2, [[0, 1]], [0, 1]],
    [4, [[1, 0], [1, 2], [1, 3]], [1]],
    [6, [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]], [3, 4]],
    [7, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]], [3]],
];
$ok = 0;
$total = count($cases) + 1;
foreach ($cases as [$n, $edges, $expected]) {
    $good = true;
    foreach ($solvers as $s) if (sortedList($s($n, $edges)) !== $expected) $good = false;
    if ($good) $ok++;
}
mt_srand(310);
$agree = true;
for ($t = 0; $t < 300; $t++) {
    $n = mt_rand(1, 60);
    $edges = [];
    for ($i = 1; $i < $n; $i++) $edges[] = [$i, mt_rand(0, $i - 1)];
    $a = sortedList(rootsByBruteForce($n, $edges));
    if ($a !== sortedList(findMinHeightTrees($n, $edges)) || $a !== sortedList(rootsByDiameter($n, $edges))) $agree = false;
}
if ($agree) $ok++;
echo "$ok/$total ca đúng\n";
